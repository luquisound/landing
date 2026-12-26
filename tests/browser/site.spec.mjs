import { test as base, expect } from '@playwright/test';

const test = base.extend({
  runtimeGuard: [async ({ context, page, baseURL }, use) => {
    const externalRequests = [];
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    // A smoke test must never deliver a consultation or visit an external service.
    await context.route('**/*', async route => {
      if (new URL(route.request().url()).origin !== new URL(baseURL).origin) {
        externalRequests.push(route.request().url());
        await route.abort();
      } else {
        await route.fallback();
      }
    });
    await use();
    expect(externalRequests, 'Unexpected external requests').toEqual([]);
    expect(pageErrors, 'Uncaught browser errors').toEqual([]);
  }, { auto: true }],
});

async function interceptWhatsApp(context) {
  const destinations = [];
  await context.route('https://wa.me/**', async route => {
    destinations.push(new URL(route.request().url()));
    await route.fulfill({ status: 200, contentType: 'text/html', body: '<p>Intercepted consultation</p>' });
  });
  return destinations;
}

async function expectWhatsApp(context, destinations, action, message) {
  const previousCount = destinations.length;
  const popupPromise = context.waitForEvent('page');
  await action();
  const popup = await popupPromise;
  await expect.poll(() => destinations.length).toBe(previousCount + 1);
  const destination = destinations.at(-1);
  expect(destination.origin).toBe('https://wa.me');
  expect(destination.pathname).toBe('/5491173581958');
  expect(destination.searchParams.get('text')).toBe(message);
  await popup.close();
}

test('consultation validates input and opens WhatsApp with an encoded message', async ({ context, page }) => {
  const destinations = await interceptWhatsApp(context);
  await page.clock.setFixedTime(new Date('2031-06-01T12:00:00Z'));
  await page.goto('/contacto.html?interes=Insonorizaci%C3%B3n');
  const vehicle = page.getByLabel('¿Qué auto tenés?');
  const year = page.getByLabel('Año', { exact: true });
  const idea = page.getByLabel('Tu idea (opcional)', { exact: true });
  const consult = page.getByRole('button', { name: 'Consultar por WhatsApp' });
  await expect(page.getByLabel('¿Qué te interesa?')).toHaveValue('Insonorización');
  await expect(vehicle).toBeFocused();

  await consult.click();
  await expect(vehicle).toBeFocused();
  await year.fill('2015');
  await vehicle.fill('   ');
  await consult.click();
  await expect(vehicle).toBeFocused();
  await expect(vehicle).toHaveJSProperty('validationMessage', 'Completá este campo.');

  const vehicleText = '  Volkswagen Golf & GTI  ';
  const ideaText = '  Mejorar audio + vibraciones. ¿Qué recomendás? #consulta  ';
  await vehicle.fill(vehicleText);
  await year.fill('');
  await consult.click();
  await expect(year).toBeFocused();
  expect(await year.evaluate(element => element.validity.valueMissing)).toBe(true);
  for (const invalidYear of ['    ', '20', '20a4', '1899', '0000', '2032']) {
    await year.fill(invalidYear);
    await expect(year).toHaveJSProperty('validationMessage', 'Ingresá un año entre 1900 y 2031.');
    await consult.click();
    await expect(year).toBeFocused();
  }
  await year.fill('2015');
  await year.evaluate(element => { element.value = '2032'; });
  await consult.click();
  await expect(year).toHaveJSProperty('validationMessage', 'Ingresá un año entre 1900 y 2031.');
  expect(destinations).toEqual([]);

  await year.fill('2015');
  await idea.fill(ideaText);
  const message = `Hola Luquisound. Tengo un ${vehicleText.trim()} 2015.\n\nMe interesa: Insonorización.\n\nMi idea: ${ideaText.trim()}`;
  await expectWhatsApp(context, destinations, () => consult.click(), message);

  await expect(page.locator('#consultation-form')).toBeVisible();
  await expect(vehicle).toHaveValue(vehicleText);
  await expect(year).toHaveValue('2015');
  await expect(idea).toHaveValue(ideaText);
});

test('consultation accepts year boundaries and optional ideas on keyboard resubmission', async ({ context, page }) => {
  const destinations = await interceptWhatsApp(context);
  await page.clock.setFixedTime(new Date('2031-06-01T12:00:00Z'));
  await page.goto('/contacto.html');
  const vehicle = page.getByLabel('¿Qué auto tenés?');
  const year = page.getByLabel('Año', { exact: true });
  const idea = page.getByLabel('Tu idea (opcional)', { exact: true });
  await expect(page.getByLabel('¿Qué te interesa?')).toHaveValue('Asesoramiento');
  await expect(page.locator('label[for="vehicle-year"]')).toBeVisible();
  await vehicle.fill('Chevrolet Corsa');
  await year.fill('1900');
  await expectWhatsApp(context, destinations, () => vehicle.press('Enter'),
    'Hola Luquisound. Tengo un Chevrolet Corsa 1900.\n\nMe interesa: Asesoramiento.');

  await vehicle.fill('Volkswagen Golf');
  await page.clock.setFixedTime(new Date('2032-06-01T12:00:00Z'));
  await year.fill('2032');
  await idea.fill('   ');
  await page.getByLabel('¿Qué te interesa?').selectOption('Personalización');
  await expectWhatsApp(context, destinations, () => year.press('Enter'),
    'Hola Luquisound. Tengo un Volkswagen Golf 2032.\n\nMe interesa: Personalización.');
  await expect(page.locator('#consultation-form')).toBeVisible();
  await expect(vehicle).toHaveValue('Volkswagen Golf');
  await expect(idea).toHaveValue('   ');
});

test('work consultations identify the selected case in WhatsApp', async ({ context, page }) => {
  const destinations = await interceptWhatsApp(context);
  for (const [id, title, interest] of [
    ['ford-mustang-insonorizacion', 'Ford Mustang', 'Insonorización'],
    ['bmw-335i', 'BMW 335i', 'Asesoramiento'],
    ['abarth-admision', 'Abarth · Admisión', 'Asesoramiento'],
    ['suv-gris', 'Fiat Fastback · Audio e iluminación', 'Asesoramiento'],
    ['chevrolet-camaro-ss', 'Chevrolet Camaro SS', 'Personalización'],
    ['audi-tt-8j', 'Audi TT 8J negro', 'Asesoramiento'],
  ]) {
    await page.goto('/trabajos.html?trabajo=' + id);
    await page.locator('#project-consult').click();
    await expect(page.locator('#interest')).toHaveValue(interest);
    await page.locator('#vehicle').fill('Renault Clio');
    await page.locator('#vehicle-year').fill('2015');
    await expectWhatsApp(context, destinations, () => page.locator('#whatsapp-consultation').click(),
      `Hola Luquisound. Tengo un Renault Clio 2015.\n\nMe interesa: ${interest}.\n\nVi en la web el trabajo «${title}».`);
  }
});

test('a contact link with an unknown work ID keeps the standard consultation', async ({ context, page }) => {
  const destinations = await interceptWhatsApp(context);
  await page.goto('/contacto.html?trabajo=trabajo-inexistente');
  await page.locator('#vehicle').fill('Renault Clio');
  await page.locator('#vehicle-year').fill('2015');
  await expectWhatsApp(context, destinations, () => page.locator('#whatsapp-consultation').click(),
    'Hola Luquisound. Tengo un Renault Clio 2015.\n\nMe interesa: Asesoramiento.');
});

test('the complete contact page fits common viewports without covering its links or fields', async ({ page, isMobile }) => {
  const sizes = isMobile
    ? [[320, 568], [360, 480], [390, 844], [480, 320], [568, 320], [812, 375]]
    : [[768, 1024], [1024, 600], [1280, 480], [1366, 768], [1440, 900]];
  await page.goto('/contacto.html');
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await expect.poll(() => page.evaluate(() => {
      const root = document.documentElement;
      if (root.scrollWidth > innerWidth || root.scrollHeight > innerHeight) return false;
      const header = document.getElementById('site-header').getBoundingClientRect();
      const float = document.getElementById('floating-whatsapp').getBoundingClientRect();
      return [...document.querySelectorAll('main :is(input, select, textarea, button, a)')].every(control => {
        const rect = control.getBoundingClientRect();
        const clearOfFloat = rect.right <= float.left || rect.left >= float.right || rect.bottom <= float.top || rect.top >= float.bottom;
        return clearOfFloat && rect.height >= 44 && rect.top >= header.bottom && rect.bottom <= innerHeight;
      });
    }), { message: `Contact layout at ${width}×${height}` }).toBe(true);
  }
});

test('focused consultation controls stay below the header on short and enlarged-text screens', async ({ page }) => {
  for (const [width, height, fontSize] of [[360, 480, 16], [812, 375, 32]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/contacto.html');
    await page.evaluate(size => { document.documentElement.style.fontSize = `${size}px`; }, fontSize);
    await page.evaluate(() => document.fonts.ready);
    for (const control of [page.getByLabel('¿Qué auto tenés?'), page.getByLabel('Año', { exact: true }),
      page.getByRole('button', { name: 'Consultar por WhatsApp' })]) {
      await control.focus();
      await expect.poll(() => control.evaluate(element => {
        const rect = element.getBoundingClientRect();
        const header = document.getElementById('site-header').getBoundingClientRect();
        return rect.top >= header.bottom && rect.bottom <= innerHeight
          && element.contains(document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2));
      }), { message: `Focused consultation control is obscured at ${width}x${height}, ${fontSize}px text` }).toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('contact keeps the active field and floating link above an overlay keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/contacto.html');
  const idea = page.getByLabel('Tu idea (opcional)');
  await idea.fill('Mejorar el audio');
  await page.evaluate(() => {
    Object.defineProperty(visualViewport, 'height', { configurable: true, value: 370 });
    visualViewport.dispatchEvent(new Event('resize'));
  });
  await expect.poll(() => idea.evaluate(element => {
    const field = element.getBoundingClientRect();
    const float = document.getElementById('floating-whatsapp').getBoundingClientRect();
    return field.top >= document.getElementById('site-header').getBoundingClientRect().bottom
      && field.bottom <= float.top && float.bottom <= visualViewport.height;
  })).toBe(true);
  await page.evaluate(() => {
    delete visualViewport.height;
    visualViewport.dispatchEvent(new Event('resize'));
  });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollHeight <= innerHeight)).toBe(true);
  await expect(idea).toHaveValue('Mejorar el audio');
});

test('mobile menu links navigate by pointer, touch and keyboard', async ({ page, isMobile }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [name, route] of [['Servicios', '/servicios.html'], ['Trabajos', '/trabajos.html']]) {
    await page.goto('/');
    const menu = page.locator('#menu-toggle');
    const link = page.getByRole('navigation').getByRole('link', { name, exact: true });
    if (isMobile) {
      await menu.tap();
      await link.tap();
    } else {
      await menu.click();
      await link.click();
    }
    await expect(page).toHaveURL(new RegExp(`${route}$`));
    await expect(page.getByRole('heading', { level: 1 })).toContainText(name);

    await page.goto('/');
    await menu.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('navigation').getByRole('link', { name: 'Inicio', exact: true })).toBeFocused();
    await page.keyboard.press('Tab');
    if (name === 'Trabajos') await page.keyboard.press('Tab');
    await expect(link).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(new RegExp(`${route}$`));
  }
  await page.goto('/contacto.html');
  await page.locator('#menu-toggle').click();
  await page.getByRole('navigation').getByRole('link', { name: 'Contacto', exact: true }).focus();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('¿Qué auto tenés?')).toBeFocused();
  await expect(page.getByRole('navigation')).toBeHidden();
});

test('floating WhatsApp stays visible while editing and scrolling and opens the direct chat', async ({ context, page }) => {
  const destinations = await interceptWhatsApp(context);
  for (const [width, enlargedText] of [[360, false], [1280, false], [360, true]]) {
    await page.setViewportSize({ width, height: 480 });
    await page.goto('/contacto.html');
    if (enlargedText) await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    await page.evaluate(() => document.fonts.ready);
    const floating = page.getByRole('link', { name: 'Abrir WhatsApp directamente' });
    await expect(floating).toBeVisible();
    await expect(floating).toBeInViewport({ ratio: 1 });
    const bounds = await floating.boundingBox();
    expect(bounds.width).toBeGreaterThanOrEqual(44);
    expect(bounds.height).toBeGreaterThanOrEqual(44);

    const vehicle = page.getByLabel('¿Qué auto tenés?');
    await vehicle.fill('Renault Clio');
    await expect(floating).toBeVisible();
    await vehicle.evaluate(element => element.blur());
    const submit = page.getByRole('button', { name: 'Consultar por WhatsApp' });
    await submit.evaluate(element => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await expect(submit).toBeInViewport({ ratio: 1 });
    await expect(floating).toBeVisible();
    expect(await floating.boundingBox()).toEqual(bounds);
    expect(await submit.evaluate(element => {
      const rect = element.getBoundingClientRect();
      return element.contains(document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2));
    })).toBe(true);
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    if (enlargedText) expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
    await expect(floating).toBeVisible();
    expect(await floating.boundingBox()).toEqual(bounds);
    const count = destinations.length;
    const popupPromise = context.waitForEvent('page');
    await floating.click();
    const popup = await popupPromise;
    await expect.poll(() => destinations.length).toBe(count + 1);
    expect(destinations.at(-1).href).toBe('https://wa.me/5491173581958');
    await popup.close();
    await expect(vehicle).toHaveValue('Renault Clio');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('all pages share persistent top navigation and prototype sharing metadata', async ({ page }) => {
  const routes = ['/', '/servicios.html', '/trabajos.html', '/contacto.html'];
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: 780 });
    for (const route of routes) {
      await page.goto(route);
      const navigation = page.getByRole('navigation', { name: 'Navegación principal' });
      const menu = page.locator('#menu-toggle');
      const header = page.locator('#site-header');
      if (width < 1000) {
        await expect(navigation).toBeHidden();
        await menu.click();
        await expect(navigation).toBeVisible();
        await expect(menu).toHaveAttribute('aria-expanded', 'true');
      }
      await expect(navigation.getByRole('link')).toHaveText(['Inicio', 'Servicios', 'Trabajos', 'Contacto']);
      await expect(navigation.locator('[aria-current="page"]')).toHaveCount(1);
      if (width < 1000) {
        await page.keyboard.press('Escape');
        await expect(navigation).toBeHidden();
        await expect(menu).toBeFocused();
        await expect(menu).toHaveAttribute('aria-expanded', 'false');
      }
      const before = await header.boundingBox();
      await page.evaluate(() => window.scrollTo({ top: 220, behavior: 'instant' }));
      const after = await header.boundingBox();
      expect(after.y, `Header moved on ${route}`).toBeCloseTo(before.y, 1);
      await expect(header).toBeInViewport({ ratio: 1 });
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
      const canonical = `https://luquisound.com${route}`;
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', canonical);
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', canonical);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /^https:\/\/luquisound\.com\/assets\//);
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
    }
  }
});

test.describe('contact without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('provides a direct WhatsApp alternative', async ({ page }) => {
    await page.goto('/contacto.html');
    await expect(page.getByRole('button', { name: 'Consultar por WhatsApp' })).toBeHidden();
    await expect(page.getByLabel('¿Qué auto tenés?')).toBeDisabled();
    await expect(page.getByRole('link', { name: 'consultarnos directamente por WhatsApp' }))
      .toHaveAttribute('href', 'https://wa.me/5491173581958');
    await expect(page.getByRole('link', { name: 'Abrir WhatsApp directamente' })).toBeVisible();
  });
});

test('service dialogs restore history and focus, then preselect the consultation', async ({ page }) => {
  await page.goto('/servicios.html');
  const opener = page.getByRole('link', { name: 'Ver detalle de Insonorización', exact: true });
  const dialog = page.getByRole('dialog', { name: 'Insonorización', exact: true });
  await opener.click();
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(/\?servicio=insonorizacion$/);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/\/servicios\.html$/);
  await expect(opener).toBeFocused();

  await page.goForward();
  await expect(dialog).toBeVisible();
  await dialog.getByRole('link', { name: 'Consultar', exact: true }).click();
  await expect(page).toHaveURL(/\/contacto\.html\?interes=/);
  await expect(page.getByLabel('¿Qué te interesa?')).toHaveValue('Insonorización');
  await expect(page.getByLabel('¿Qué auto tenés?')).toBeFocused();
});

test('a service example survives initial loading, Back from Work and a direct reload', async ({ page }) => {
  const pending = Promise.withResolvers();
  await page.route('**/assets/soundproofing.jpg', async route => {
    await pending.promise;
    await route.continue();
  });
  const example = page.getByRole('button', { name: 'Peugeot 206', exact: true });
  try {
    await page.goto('/servicios.html', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-open-service="audio"]').click();
    await example.click();
    await expect(example).toHaveAttribute('aria-pressed', 'true');
  } finally {
    pending.resolve();
  }
  await page.waitForLoadState('load');
  await expect(example).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL(/servicios\.html\?servicio=audio&trabajo=peugeot-206$/);
  await page.locator('#service-dialog-work-links').getByRole('link', { name: 'Peugeot 206' }).click();
  await expect(page.locator('#project-title')).toHaveText('Peugeot 206');
  await page.goBack();
  await expect(example).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(example).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/\/servicios\.html$/);
});

test('restoring a cached service keeps the chosen example and open treatment', async ({ page }) => {
  await page.goto('/servicios.html?servicio=insonorizacion');
  const example = page.getByRole('button', { name: 'Chevrolet Silverado', exact: true });
  await example.click();
  const sector = page.locator('.service-sector').first();
  await sector.locator('summary').click();
  await page.evaluate(() => {
    window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
  });
  await expect(sector).toHaveJSProperty('open', true);
  await expect(example).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#service-dialog-image')).toBeVisible();
});

test('closing a shared work focuses the visible filter, including cases outside it', async ({ page }) => {
  for (const query of ['', 'categoria=insonorizacion&columnas=2&']) {
    await page.goto('/trabajos.html?' + query + 'trabajo=ram-multimedia');
    await expect(page.locator('#project-title')).toHaveText('RAM · Multimedia');
    await page.keyboard.press('Escape');
    const filter = page.locator('.filter[aria-pressed="true"]');
    await expect(filter).toBeFocused();
    await expect(filter).toBeInViewport({ ratio: 1 });
    expect(await filter.evaluate(node => node.getBoundingClientRect().top >=
      document.getElementById('site-header').getBoundingClientRect().bottom)).toBe(true);
    expect(new URL(page.url()).search).toBe(query ? '?categoria=insonorizacion&columnas=2' : '');
  }
});

test('changing work from the footer starts at the new photo and keeps focus visible', async ({ page, isMobile }) => {
  await page.goto('/trabajos.html');
  const opener = page.locator('.card-mustang');
  await opener.click();
  const dialog = page.locator('#project-dialog');
  const image = dialog.locator('#project-image');
  await expect(image).toBeVisible();
  await dialog.locator('#project-next').click();
  await expect(image).toHaveAttribute('src', 'assets/case-silverado-piso.jpg');
  await expect(dialog).toHaveJSProperty('scrollTop', 0);
  await expect(image).toBeInViewport({ ratio: 0.99 });
  await expect(dialog.locator(':focus')).toBeInViewport();
  if (isMobile) await expect(dialog.locator('[data-close-dialog]')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(opener).toBeFocused();
});

test('work filters, photo navigation and Back preserve the selected gallery', async ({ page }) => {
  await page.goto('/trabajos.html');
  const filter = page.getByRole('button', { name: /^Insonorización/ });
  const mustang = page.getByRole('link', { name: 'Ver el trabajo de insonorización del Ford Mustang', exact: true });
  const golf = page.getByRole('link', { name: 'Ver el trabajo del Volkswagen Golf R32', exact: true });
  await filter.click();
  await expect(filter).toHaveAttribute('aria-pressed', 'true');
  await expect(golf).toBeHidden();
  await expect(page).toHaveURL(/\?categoria=insonorizacion$/);
  await mustang.click();
  const dialog = page.getByRole('dialog', { name: 'Ford Mustang', exact: true });
  const photo = dialog.locator('#project-image');
  await expect(photo).toBeVisible();
  const firstSource = await photo.getAttribute('src');
  await dialog.getByRole('button', { name: 'Foto o video siguiente', exact: true }).click();
  await expect(photo).not.toHaveAttribute('src', firstSource);
  await dialog.getByRole('button', { name: 'Foto o video anterior', exact: true }).click();
  await expect(photo).toHaveAttribute('src', firstSource);

  await page.goBack();
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/\?categoria=insonorizacion$/);
  await expect(filter).toHaveAttribute('aria-pressed', 'true');
  await expect(mustang).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL(/\/trabajos\.html$/);
  await expect(golf).toBeVisible();
});

test('closing a work releases its selected video and can reopen the same case', async ({ page }) => {
  await page.goto('/trabajos.html?trabajo=bmw-335i');
  const dialog = page.getByRole('dialog', { name: 'BMW 335i', exact: true });
  const video = page.locator('#project-video');
  await expect(dialog.locator('#project-image')).toBeVisible();
  await dialog.getByRole('button', { name: 'Foto o video siguiente', exact: true }).click();
  await expect(video).toBeVisible();
  await expect(video).toHaveAttribute('src', 'assets/case-bmw.mp4');
  await dialog.getByRole('button', { name: 'Cerrar trabajo', exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(video).not.toHaveAttribute('src');
  await expect(video).toHaveJSProperty('paused', true);
  await expect(page).toHaveURL(/\/trabajos\.html$/);

  await page.getByRole('link', { name: 'Ver el trabajo del BMW 335i', exact: true }).click();
  await expect(dialog.locator('#project-image')).toBeVisible();
  await expect(video).toBeHidden();
});

test('a failed service video offers retry and clears the error on recovery or change', async ({ page }) => {
  let failVideo = true;
  await page.route('**/assets/case-bmw.mp4', route => failVideo ? route.abort() : route.continue());
  await page.goto('/servicios.html');
  await page.getByRole('link', { name: 'Ver detalle de Insonorización', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Insonorización', exact: true });
  await dialog.getByRole('button', { name: 'BMW 335i', exact: true }).click();
  const video = dialog.locator('#service-dialog-video');
  await video.evaluate(element => element.play().catch(() => {}));
  const error = dialog.locator('#service-dialog-error');
  const retry = dialog.getByRole('button', { name: 'Reintentar', exact: true });
  await expect(error).toBeVisible();
  await expect(error).toContainText(/video/i);
  await expect(retry).toBeVisible();

  failVideo = false;
  await retry.click();
  await expect(error).toBeHidden();
  await expect(retry).toBeHidden();
  await expect.poll(() => video.evaluate(element => element.readyState)).toBeGreaterThanOrEqual(2);
  await expect(video).toHaveJSProperty('paused', false);

  failVideo = true;
  await dialog.getByRole('button', { name: 'BMW 335i', exact: true }).click();
  await video.evaluate(element => element.play().catch(() => {}));
  await expect(error).toBeVisible();
  await dialog.getByRole('button', { name: 'Ford Mustang', exact: true }).click();
  await expect(error).toBeHidden();
  await expect(retry).toBeHidden();
  await expect(video).not.toHaveAttribute('src');
  await expect(video).toHaveJSProperty('paused', true);
  await expect(dialog.locator('#service-dialog-image')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('the home features three real cases with working deep links and reduced-motion posters', async ({ page }) => {
  const videoRequests = [];
  page.on('request', request => { if (new URL(request.url()).pathname.endsWith('.mp4')) videoRequests.push(request.url()); });
  await page.goto('/');
  const video = page.locator('#hero-video');
  await expect(video).not.toHaveAttribute('src');
  await expect(video).toHaveJSProperty('paused', true);
  await expect(video).toHaveJSProperty('controls', false);
  await expect(video).toHaveJSProperty('loop', true);
  await page.getByRole('link', { name: 'Ver trabajos', exact: true }).click();
  await expect(page).toHaveURL(/#trabajos-destacados$/);
  const headingGap = await page.locator('.featured-heading').evaluate(heading =>
    heading.getBoundingClientRect().top - document.getElementById('site-header').getBoundingClientRect().bottom);
  expect(headingGap).toBeCloseTo(24, 0);
  const cases = [
    ['ford-mustang-insonorizacion', 'Ford Mustang'],
    ['bmw-335i', 'BMW 335i'],
    ['mercedes-c63s', 'Mercedes-Benz C63s'],
  ];
  for (const [id, title] of cases) {
    const link = page.locator(`#trabajos-destacados a[href="trabajos.html?trabajo=${id}"]`);
    await expect(link).toHaveCount(1);
    await link.click();
    await expect(page.getByRole('dialog', { name: title, exact: true })).toBeVisible();
    await page.goBack();
    await expect(page.locator('#trabajos-destacados')).toBeVisible();
  }
  expect(videoRequests).toEqual([]);
});

test('the featured work and both footer links fit after following the home anchor', async ({ page, isMobile }) => {
  const sizes = isMobile
    ? [[320, 480], [360, 640], [390, 844], [480, 320], [812, 375]]
    : [[768, 1024], [1024, 600], [1280, 720], [1440, 900]];
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    await page.getByRole('link', { name: 'Ver trabajos', exact: true }).click();
    await expect(async () => {
      const layout = await page.evaluate(() => {
        const headerBottom = document.getElementById('site-header').getBoundingClientRect().bottom;
        const headingTop = document.querySelector('.featured-heading').getBoundingClientRect().top;
        const links = [...document.querySelectorAll('#trabajos-destacados a')];
        return {
          headingGap: headingTop - headerBottom,
          remainingScroll: document.documentElement.scrollHeight - scrollY - innerHeight,
          linksVisible: links.map(link => {
            const rect = link.getBoundingClientRect();
            return rect.height >= 44 && rect.top >= headerBottom && rect.bottom <= innerHeight;
          }),
        };
      });
      expect(Math.abs(layout.headingGap - 24), 'Heading offset error').toBeLessThanOrEqual(1);
      expect(layout.remainingScroll, 'Scroll below the featured work').toBeLessThanOrEqual(1);
      expect(layout.linksVisible).toEqual([true, true, true, true, true]);
    }, `Featured work at ${width}×${height}`).toPass({ timeout: 5000 });
    if (width >= 700) {
      const covers = await page.locator('.featured-image').evaluateAll(images => images.map(image => {
        const { width, height } = image.getBoundingClientRect();
        return width / height;
      }));
      for (const ratio of covers) expect(ratio).toBeCloseTo(4 / 3, 2);
    }
  }
});

test('home and portfolio reflow with enlarged text on narrow and landscape screens', async ({ page }) => {
  for (const [width, height] of [[320, 568], [812, 375]]) {
    await page.setViewportSize({ width, height });
    for (const route of ['/', '/trabajos.html']) {
      await page.goto(route);
      await page.evaluate(() => { document.documentElement.style.fontSize = '32px'; });
      await page.evaluate(() => document.fonts.ready);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        { message: `Horizontal overflow on ${route} at ${width}x${height} with enlarged text` }).toBe(true);
      const target = route === '/' ? page.locator('#trabajos-destacados a').first() : page.locator('.project-card').first();
      await target.focus();
      await expect.poll(() => target.evaluate(element => {
        const rect = element.getBoundingClientRect();
        const top = Math.max(rect.top, document.getElementById('site-header').getBoundingClientRect().bottom);
        const bottom = Math.min(rect.bottom, innerHeight);
        return bottom > top && element.contains(document.elementFromPoint(rect.left + rect.width / 2, (top + bottom) / 2));
      })).toBe(true);
    }
  }
});

test.describe('home video with motion enabled', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('loops without controls, pauses when covered or hidden and resumes on return', async ({ page }) => {
    await page.goto('/');
    const video = page.locator('#hero-video');
    await expect(video).toHaveAttribute('src', /assets\/(?:hero-desktop|workshop-mobile)\.mp4$/);
    await expect(video).toHaveJSProperty('loop', true);
    await expect(video).toHaveJSProperty('controls', false);
    await expect.poll(() => video.evaluate(element => element.currentTime)).toBeGreaterThan(0);
    await page.locator('#trabajos-destacados').scrollIntoViewIfNeeded();
    await expect(video).toHaveJSProperty('paused', true);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await expect(video).toHaveJSProperty('paused', false);
    const resumedAt = await video.evaluate(element => element.currentTime);
    await expect.poll(() => video.evaluate(element => element.currentTime)).not.toBe(resumedAt);
    // Simulate the document visibility event independently of headless window focus.
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await expect(video).toHaveJSProperty('paused', true);
    await page.evaluate(() => {
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await expect(video).toHaveJSProperty('paused', false);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(video).toHaveJSProperty('paused', true);
    await expect(video).not.toHaveAttribute('src');
  });

  test('data-saving preference keeps the poster without requesting video', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'connection', { configurable: true,
        value: { saveData: true, addEventListener() {} } });
    });
    const videoRequests = [];
    page.on('request', request => { if (new URL(request.url()).pathname.endsWith('.mp4')) videoRequests.push(request.url()); });
    await page.goto('/');
    await expect(page.locator('#hero-video')).not.toHaveAttribute('src');
    await expect(page.locator('#hero-video')).toHaveJSProperty('paused', true);
    await expect(page.locator('.hero-poster')).toBeVisible();
    expect(videoRequests).toEqual([]);
  });
});

test('the first painted layout has a stable header, gallery filters and contact button', async ({ page }) => {
  await page.addInitScript(() => {
    const positions = () => ['#site-header', 'main', '#gallery', '#whatsapp-consultation'].map(selector => {
      const node = document.querySelector(selector);
      if (!node) return null;
      const { top, height } = node.getBoundingClientRect();
      return [top, height];
    });
    window.layoutAtPaint = new Promise(resolve => {
      function measure() {
        if (document.querySelector('main')) resolve(positions());
        else requestAnimationFrame(measure);
      }
      requestAnimationFrame(measure);
    });
    window.currentLayout = positions;
  });
  for (const url of ['/trabajos.html', '/contacto.html', '/servicios.html', '/']) {
    await page.goto(url);
    const [first, settled] = await page.evaluate(async () => {
      await document.fonts.ready;
      return [await window.layoutAtPaint, window.currentLayout()];
    });
    for (const [index, rect] of settled.entries()) {
      if (!rect) continue;
      expect(first[index], url).not.toBeNull();
      expect(Math.abs(first[index][0] - rect[0]), url + ' top').toBeLessThanOrEqual(1);
      // The gallery grid can rebalance as fonts finish loading.
      if (index !== 1) expect(Math.abs(first[index][1] - rect[1]), url + ' height').toBeLessThanOrEqual(1);
    }
  }
});

for (const [id, file] of [
  ['ford-mustang-insonorizacion', 'case-mustang-tunel.jpg'],
  ['bmw-335i', 'case-bmw.jpg'],
]) {
  test('a direct work reserves the image area and defers unrelated gallery covers for ' + id, async ({ page }) => {
    const requested = [];
    page.on('request', request => {
      if (request.url().endsWith('.jpg')) requested.push(request.url().split('/').at(-1));
    });
    const pending = Promise.withResolvers();
    await page.route('**/assets/' + file, async route => {
      await pending.promise;
      await route.continue();
    }, { times: 1 });
    const stage = page.locator('#project-dialog .lightbox-stage');
    const area = () => stage.evaluate(async node => {
      await document.fonts.ready;
      const box = node.getBoundingClientRect();
      return [box.x, box.y, box.width, box.height];
    });
    let before;
    try {
      await page.goto('/trabajos.html?trabajo=' + id, { waitUntil: 'domcontentloaded' });
      await expect(stage).toHaveAttribute('aria-busy', 'true');
      await expect.poll(() => requested).toEqual([file]);
      before = await area();
    } finally {
      pending.resolve();
    }
    await expect(page.locator('#project-image')).toBeVisible();
    await expect(stage).not.toHaveAttribute('aria-busy', 'true');
    const after = await area();
    for (const [i, value] of before.entries()) {
      expect(Math.abs(value - after[i]), id + ' image bounds').toBeLessThanOrEqual(1);
    }
    expect(requested).not.toContain('case-silverado-insonorizacion.jpg');
    await page.keyboard.press('Escape');
    await expect(page.locator('.card-silverado img')).toBeVisible();
    await expect.poll(() => requested).toContain('case-silverado-insonorizacion.jpg');
  });
}

test('data saver loads only the photos selected in the viewer', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'connection', { configurable: true,
      value: { saveData: true, addEventListener() {} } });
  });
  const photos = new Set();
  page.on('request', request => {
    if (request.url().endsWith('.jpg')) photos.add(request.url().split('/').at(-1));
  });
  await page.goto('/trabajos.html?trabajo=ford-mustang-insonorizacion');
  const image = page.locator('#project-image');
  await expect(image).toHaveAttribute('src', 'assets/case-mustang-tunel.jpg');
  expect([...photos]).toEqual(['case-mustang-tunel.jpg']);
  await page.getByRole('button', { name: 'Foto o video siguiente', exact: true }).click();
  await expect(image).toHaveAttribute('src', 'assets/case-mustang-trasera.jpg');
  expect([...photos]).toEqual(['case-mustang-tunel.jpg', 'case-mustang-trasera.jpg']);
});

test('filtering while the leading cover is delayed loads the new first result', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const pending = Promise.withResolvers();
  await page.route('**/assets/case-mustang-insonorizacion.jpg', async route => {
    await pending.promise;
    await route.continue();
  });
  try {
    await page.goto('/trabajos.html', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-filter="audio"]').click();
    const cover = page.locator('[data-case="bmw-335i"] img');
    await expect(cover).toBeVisible();
    await expect.poll(() => cover.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
  } finally {
    pending.resolve();
  }
  await page.waitForLoadState('load');
});

test('static navigation and covers survive an unavailable script', async ({ page }) => {
  for (const script of ['app.js', 'work-gallery.js']) {
    await page.route('**/' + script, route => route.abort(), { times: 1 });
    await page.goto('/trabajos.html?trabajo=bmw-335i');
    await expect(page.locator('.card-mustang img')).toBeVisible();
    await expect.poll(() => page.locator('.card-mustang img').evaluate(img => img.naturalWidth)).toBe(1800);
    const menu = page.locator('#menu-toggle');
    if (await menu.isVisible()) await menu.click();
    await expect(page.locator('#navigation')).toBeVisible();
    await expect(page.locator('.card-mustang')).toHaveAttribute('href', 'assets/case-mustang-insonorizacion.jpg');
  }
});

test.describe('gallery without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('direct URLs still expose linked photos and the main navigation', async ({ page }) => {
    await page.goto('/trabajos.html?trabajo=ram-multimedia');
    await expect(page.locator('.project-card:visible')).toHaveCount(33);
    await expect(page.locator('.card-mustang')).toHaveAttribute('href', 'assets/case-mustang-insonorizacion.jpg');
    await expect.poll(() => page.locator('.card-mustang img').evaluate(img => img.naturalWidth)).toBe(1800);
    await expect(page.locator('#navigation')).toBeVisible();
    await expect(page.locator('#gallery')).toBeHidden();
  });
});

test('portfolio contains developed cases and retires standalone-photo links', async ({ page }) => {
  await page.goto('/trabajos.html');
  const catalogIds = await page.evaluate(() => window.LuquisoundCases.map(work => work.id));
  expect(catalogIds).toHaveLength(33);
  expect(catalogIds).not.toContain('volkswagen-amarok');
  expect(catalogIds).not.toContain('mercedes-glc-43');
  expect(catalogIds).toContain('volkswagen-amarok-audio');
  const cards = page.locator('.project-card');
  expect(await cards.evaluateAll(items => items.map(item => item.dataset.case))).toEqual(catalogIds);
  for (const category of ['all', 'audio', 'insonorizacion', 'personalizacion']) {
    const filter = page.locator(`[data-filter="${category}"]`);
    await filter.click();
    const visible = await page.locator('.project-card:visible').count();
    const expected = await page.evaluate(key => window.LuquisoundCases
      .filter(work => key === 'all' || work.categories.includes(key)).length, category);
    expect(visible).toBe(expected);
    await expect(filter.locator('[data-count]')).toHaveText(String(expected).padStart(2, '0'));
  }
  await page.goto('/trabajos.html?categoria=audio&trabajo=foto-0');
  await expect(page).toHaveURL(/\/trabajos\.html\?categoria=audio$/);
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByRole('button', { name: /^Audio/ })).toHaveAttribute('aria-pressed', 'true');
});

test('reviewed vehicle projects open the complete gallery with the approved cover', async ({ page }) => {
  for (const [id, cover, count] of [
    ['ford-ranger', 'assets/case-ranger-frente.jpg', 4],
    ['volkswagen-tiguan', 'assets/case-tiguan-puerta.jpg', 2],
    ['audi-tt-8j', 'assets/case-audi-tt-frente.jpg', 5],
    ['ford-f150-raptor', 'assets/case-f150-exterior.jpg', 2],
    ['audi-tt-rs', 'assets/case-audi-ttrs-exterior.jpg', 4],
    ['mercedes-gle-63-s', 'assets/case-gle-frente.jpg', 3],
  ]) {
    await page.goto('/trabajos.html?trabajo=' + id);
    const dialog = page.locator('#project-dialog');
    await expect(dialog).toBeVisible();
    await expect(page.locator(`[data-case="${id}"] img`)).toHaveAttribute('src', cover);
    await expect(page.locator(`[data-case="${id}"] .card-media-label`)).toHaveText(`${count} fotos`);
    await expect(dialog.locator('#project-image')).toHaveAttribute('src', cover);
    await expect(dialog.locator('.media-carousel-counter')).toHaveText(`1 / ${count}`);
  }
  const catalog = await page.evaluate(() => Object.fromEntries(window.LuquisoundCases
    .filter(work => ['volkswagen-tiguan', 'audi-tt-rs'].includes(work.id)).map(work => [work.id, work])));
  expect(JSON.stringify(catalog['volkswagen-tiguan'])).not.toMatch(/subwoofer|baúl|Recoil|Alpine Status/i);
  expect(JSON.stringify(catalog['audi-tt-rs'])).not.toMatch(/Kenwood|Pioneer|Android Auto|multimedia/i);
  expect(catalog['audi-tt-rs'].serviceRefs).toEqual(['audio']);
});

test('service examples keep specific photos and copy while linking to the complete vehicle project', async ({ page }) => {
  for (const [serviceId, caseId, title, cover] of [
    ['insonorizacion', 'ford-f150-raptor', 'Ford F-150 Raptor', 'assets/soundproofing.jpg'],
    ['personalizacion', 'audi-tt-8j', 'Audi TT 8J negro', 'assets/case-audi-tt-interior.jpg'],
    ['personalizacion', 'mercedes-gle-63-s', 'Mercedes-Benz GLE 63 S', 'assets/stars-warm.jpg'],
  ]) {
    if (caseId === 'audi-tt-8j') {
      await page.goto('/trabajos.html?trabajo=' + caseId);
      await page.locator('#project-service-links').getByRole('link', { name: 'Personalización', exact: true }).click();
      await expect(page).toHaveURL(/servicios\.html\?servicio=personalizacion&trabajo=audi-tt-8j$/);
    } else {
      await page.goto('/servicios.html?servicio=' + serviceId);
    }
    const dialog = page.locator('#service-dialog');
    await expect(dialog).toBeVisible();
    const selection = dialog.locator('#service-dialog-clips').getByRole('button', { name: title, exact: true });
    if (caseId === 'audi-tt-8j') await expect(selection).toHaveAttribute('aria-pressed', 'true');
    else await selection.click();
    const example = await page.evaluate(({ caseId, serviceId }) => window.LuquisoundCases
      .find(work => work.id === caseId).serviceExamples[serviceId], { caseId, serviceId });
    const photo = dialog.locator('#service-dialog-image');
    const caption = dialog.locator('#service-dialog-caption');
    await expect(photo).toHaveAttribute('src', cover);
    await expect(caption.locator('strong')).toHaveText(`${title} · ${example.title}`);
    await expect(caption.locator('span')).toHaveText(example.description);
    await dialog.getByRole('button', { name: 'Foto o video siguiente', exact: true }).click();
    await expect(photo).toHaveAttribute('src', example.media[1]);
    await expect(caption.locator('span')).toHaveText(example.description);
    await dialog.locator('#service-dialog-work-links').getByRole('link', { name: title }).click();
    await expect(page).toHaveURL(new RegExp('trabajos\\.html\\?trabajo=' + caseId + '$'));
    await expect(page.locator('#project-dialog')).toBeVisible();
    const completeWork = await page.evaluate(id => window.LuquisoundCases.find(work => work.id === id), caseId);
    await expect(page.locator('#project-summary')).toHaveText(completeWork.summary);
    await expect(page.locator('#project-image')).toHaveAttribute('src', completeWork.media[0].src);
  }
});

test('work dialogs preserve modified browser arrow shortcuts', async ({ page }) => {
  await page.goto('/trabajos.html?trabajo=ford-mustang-insonorizacion');
  const dialog = page.getByRole('dialog', { name: 'Ford Mustang', exact: true });
  await expect(dialog).toBeVisible();
  const location = page.url();
  for (const modifier of ['altKey', 'ctrlKey', 'metaKey', 'shiftKey']) {
    for (const key of ['ArrowLeft', 'ArrowRight']) {
      const prevented = await dialog.evaluate((element, { modifier, key }) => {
        const event = new KeyboardEvent('keydown', { key, [modifier]: true, bubbles: true, cancelable: true });
        element.dispatchEvent(event);
        return event.defaultPrevented;
      }, { modifier, key });
      expect(prevented, `${modifier}+${key} was intercepted`).toBe(false);
      await expect(page).toHaveURL(location);
      await expect(dialog).toBeVisible();
    }
  }
});

test('work video errors reset image messages and offer retry and media recovery', async ({ page }) => {
  let failImage = true;
  let failVideo = true;
  await page.route('**/assets/case-bmw.jpg', route => failImage ? route.abort() : route.continue());
  await page.route('**/assets/case-bmw.mp4', route => failVideo ? route.abort() : route.continue());
  await page.goto('/trabajos.html?trabajo=bmw-335i');
  const dialog = page.getByRole('dialog', { name: 'BMW 335i', exact: true });
  const error = page.locator('#project-media-error');
  const video = page.locator('#project-video');
  const retry = page.locator('#project-video-retry');
  const next = dialog.getByRole('button', { name: 'Foto o video siguiente', exact: true });
  await expect(error).toBeVisible();
  await expect(error).toContainText(/imagen/i);
  await next.click();
  await video.evaluate(element => element.play().catch(() => {}));
  await expect(error).toBeVisible();
  await expect(error).toContainText(/video/i);
  await expect(error).not.toContainText(/imagen/i);
  await expect(retry).toBeVisible();

  failVideo = false;
  await retry.click();
  await expect(error).toBeHidden();
  await expect(retry).toBeHidden();
  await expect.poll(() => video.evaluate(element => element.readyState)).toBeGreaterThanOrEqual(2);
  await expect(video).toHaveJSProperty('paused', false);
  failImage = false;
  await dialog.getByRole('button', { name: 'Foto o video anterior', exact: true }).click();
  await expect(dialog.locator('#project-image')).toBeVisible();
  await expect(error).toBeHidden();
  await expect(retry).toBeHidden();
  await expect(video).not.toHaveAttribute('src');
  await expect(video).toHaveJSProperty('paused', true);

  failVideo = true;
  await next.click();
  await video.evaluate(element => element.play().catch(() => {}));
  await expect(retry).toBeVisible();
  await dialog.getByRole('button', { name: 'Cerrar trabajo', exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(error).toBeHidden();
  await expect(retry).toBeHidden();
  await expect(video).not.toHaveAttribute('src');
});
