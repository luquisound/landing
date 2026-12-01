"use strict";

window.LuquisoundCases = [
  {
    id: "ford-mustang-insonorizacion",
    title: "Ford Mustang",
    categories: ["insonorizacion"],
    summary: "Insonorización del piso, el túnel central y la zona trasera del habitáculo con material BRÜDER. Las fotos recorren las superficies tratadas y el vehículo en el taller.",
    steps: ["Material de insonorización sobre el piso y el túnel central, con los asientos retirados.", "Detalles del tratamiento en la zona trasera del habitáculo.", "Vista exterior del Mustang en el taller."],
    serviceRefs: ["insonorizacion"],
    media: [
      { type: "image", src: "assets/case-mustang-tunel.jpg", alt: "Detalle del material de insonorización sobre el piso y el túnel del Mustang", title: "Piso y túnel central" },
      { type: "image", src: "assets/case-mustang-trasera.jpg", alt: "Material de insonorización en la zona trasera del habitáculo del Mustang", title: "Zona trasera del habitáculo" },
      { type: "image", src: "assets/case-mustang-insonorizacion.jpg", alt: "Vista exterior del Ford Mustang verde en el taller Luquisound", title: "Mustang en el taller" }
    ]
  },
  {
    id: "chevrolet-silverado-insonorizacion",
    title: "Chevrolet Silverado",
    categories: ["insonorizacion"],
    summary: "Insonorización de la cabina: piso, túnel central y panel frontal. El proceso muestra la preparación de las superficies y la colocación del material, con el tablero retirado.",
    steps: ["Material de insonorización en el piso, el túnel central y la zona trasera.", "Frente de la cabina con el tablero retirado y el panel a la vista.", "Material colocado en el panel frontal de la cabina."],
    serviceRefs: ["insonorizacion"],
    media: [
      { type: "image", src: "assets/case-silverado-piso.jpg", alt: "Piso, túnel central y zona trasera de la cabina de la Silverado con material de insonorización BRÜDER", title: "Piso y zona trasera" },
      { type: "image", src: "assets/case-silverado-frente.jpg", alt: "Frente de la cabina de la Silverado con el tablero retirado y el panel todavía sin material de insonorización", title: "Frente con el tablero retirado" },
      { type: "image", src: "assets/case-silverado-panel.jpg", alt: "Material de insonorización colocado en el panel frontal de la cabina de la Silverado", title: "Tratamiento del panel frontal" },
      { type: "image", src: "assets/case-silverado-insonorizacion.jpg", alt: "Vista exterior de la Chevrolet Silverado turquesa en el taller Luquisound", title: "Silverado en el taller" }
    ],
    workOnlyMedia: [
      { type: "image", src: "assets/case-silverado-motor.jpg", alt: "Vano motor de la Chevrolet Silverado turquesa, con conducto de admisión cromado y filtro cónico visibles", title: "Vano motor de la Silverado" }
    ]
  },
  {
    id: "bmw-335i",
    title: "BMW 335i",
    categories: ["audio", "insonorizacion", "personalizacion"],
    summary: "Los videos del BMW 335i recorren el montaje de audio en puertas y baúl, la insonorización y las terminaciones del habitáculo. En el recorrido interior también se ven la pantalla multimedia y el cielo estrellado.",
    steps: ["Tratamiento de las puertas y montaje de parlantes.", "Integración de componentes bajo el asiento y de los equipos en el baúl.", "Iluminación ambiental de la consola y puntos de luz en el techo."],
    serviceRefs: ["audio", "insonorizacion", "personalizacion"],
    media: [
      { type: "image", src: "assets/case-bmw.jpg", alt: "Detalle de la instalación en el BMW 335i", title: "Instalación BMW 335i" },
      { type: "video", src: "assets/case-bmw.mp4", poster: "assets/case-bmw.jpg", alt: "Recorrido por el tratamiento de puertas, los equipos de audio y la iluminación del BMW 335i", title: "Instalación y terminaciones" },
      { type: "video", src: "assets/case-bmw-exterior.mp4", poster: "assets/case-bmw-exterior.jpg", alt: "Otro recorrido de la colección BMW 335i: apertura y cierre del baúl, exterior y detalles de terminación", title: "Exterior y detalles" },
      { type: "video", src: "assets/case-bmw-interior.mp4", poster: "assets/case-bmw-interior.jpg", alt: "Otro recorrido de la colección BMW 335i: consola, celular, iluminación ambiental, cielo estrellado y pantalla multimedia", title: "Interior y multimedia" }
    ]
  },
  {
    id: "golf-r32",
    title: "Volkswagen Golf R32",
    categories: ["audio"],
    summary: "Audio integrado en el baúl, con subwoofer y un compartimento que permite acceder a los equipos. El controlador queda integrado en el habitáculo.",
    steps: ["Subwoofer y terminación del baúl.", "Compartimento de equipos accesible mediante una tapa.", "Control de audio integrado en el interior."],
    serviceRefs: ["audio"],
    media: [
      { type: "image", src: "assets/case-r32.jpg", alt: "Detalle del montaje de audio del Volkswagen Golf R32", title: "Integración en el Golf R32" },
      { type: "video", src: "assets/case-r32.mp4", poster: "assets/case-r32.jpg", alt: "Recorrido por el subwoofer, el compartimento de equipos y el controlador del Golf R32", title: "Audio integrado en el baúl" },
      { type: "image", src: "assets/detail.jpg", alt: "Control giratorio de audio del Golf R32 integrado en la consola junto al freno de mano", title: "Control de audio en la consola" }
    ]
  },
  {
    id: "peugeot-206",
    title: "Peugeot 206",
    categories: ["audio", "personalizacion"],
    summary: "Instalación de parlantes, subwoofer y multimedia, con una etapa de ajuste mediante computadora y micrófono de medición. El recorrido muestra el montaje y las terminaciones del sistema.",
    steps: ["Parlantes en soportes junto al parabrisas.", "Subwoofer y terminaciones del baúl; pantalla y controlador en el habitáculo.", "Ajuste del sistema con computadora y micrófono de medición."],
    serviceRefs: ["audio", "personalizacion"],
    media: [
      { type: "image", src: "assets/case-peugeot.jpg", alt: "Detalle de la instalación de audio del Peugeot 206", title: "Instalación Peugeot 206" },
      { type: "video", src: "assets/case-peugeot.mp4", poster: "assets/case-peugeot.jpg", alt: "Recorrido por los parlantes, el subwoofer, la multimedia y el ajuste del Peugeot 206", title: "Montaje y calibración" }
    ]
  },
  {
    id: "chevrolet-corsa",
    title: "Chevrolet Corsa",
    categories: ["audio", "insonorizacion"],
    summary: "Tratamiento de puertas y montaje de componentes de audio. El proceso recorre la colocación del material de insonorización, la integración del estéreo y el interior terminado.",
    steps: ["Preparación de la puerta con material de insonorización.", "Montaje de parlantes y equipos de audio.", "Integración del estéreo y recorrido por el resultado terminado."],
    serviceRefs: ["audio", "insonorizacion"],
    media: [
      { type: "image", src: "assets/case-corsa.jpg", alt: "Detalle del trabajo de audio e insonorización en el Chevrolet Corsa", title: "Instalación Chevrolet Corsa" },
      { type: "video", src: "assets/case-corsa.mp4", poster: "assets/case-corsa.jpg", alt: "Recorrido por el tratamiento de puertas y el montaje de componentes del Chevrolet Corsa", title: "Proceso y componentes" }
    ]
  },
  {
    id: "mercedes-c63s",
    title: "Mercedes-Benz C63s",
    categories: ["personalizacion"],
    summary: "Multimedia e iluminación ambiental integradas al habitáculo: pantalla con navegación y CarPlay, control de funciones y selección de colores de iluminación.",
    steps: ["Pantalla con navegación e interfaz CarPlay.", "Control de funciones desde la pantalla.", "Selección de colores de iluminación ambiental."],
    serviceRefs: ["personalizacion"],
    media: [
      { type: "image", src: "assets/case-mercedes.jpg", alt: "Detalle del interior y la multimedia del Mercedes-Benz C63s", title: "Interior Mercedes-Benz C63s" },
      { type: "video", src: "assets/case-mercedes.mp4", poster: "assets/case-mercedes.jpg", alt: "Demostración de la pantalla multimedia y la iluminación ambiental del Mercedes-Benz C63s", title: "Multimedia e iluminación" }
    ]
  },
  {
    id: "abarth-dsp",
    title: "Abarth · Calibración DSP",
    categories: ["audio"],
    summary: "Calibración del sistema de audio con instrumental, computadora y micrófono de medición. El recorrido muestra la disposición de los equipos y el software de ajuste.",
    steps: ["Controlador de audio en el habitáculo.", "Interfaz de medición y software de ajuste.", "Micrófono dispuesto para la medición dentro del vehículo."],
    serviceRefs: ["audio"],
    media: [
      { type: "image", src: "assets/case-abarth-dsp.jpg", alt: "Detalle del instrumental utilizado en la calibración DSP del Abarth", title: "Medición y ajuste DSP" },
      { type: "video", src: "assets/case-abarth-dsp.mp4", poster: "assets/case-abarth-dsp.jpg", alt: "Recorrido por la interfaz, la computadora y el micrófono de calibración DSP del Abarth", title: "Calibración con instrumental" }
    ]
  },
  {
    id: "abarth-admision",
    title: "Abarth · Admisión",
    categories: ["personalizacion"],
    summary: "Trabajo especial de admisión en el vano motor. El proceso muestra la intervención sobre las conexiones, los componentes y las terminaciones del montaje.",
    steps: ["Intervención manual sobre las conexiones en el vano motor.", "Detalles de los componentes de admisión.", "Vista del montaje terminado."],
    serviceRefs: [],
    media: [
      { type: "image", src: "assets/case-abarth-intake.jpg", alt: "Detalle del trabajo especial de admisión en el Abarth", title: "Admisión Abarth" },
      { type: "video", src: "assets/case-abarth-intake.mp4", poster: "assets/case-abarth-intake.jpg", alt: "Proceso manual y terminaciones de un trabajo de admisión en el Abarth", title: "Trabajo especial de admisión" }
    ]
  },
  {
    id: "suv-gris",
    title: "Fiat Fastback · Audio e iluminación",
    categories: ["audio", "personalizacion"],
    summary: "En este Fastback gris integramos un amplificador Recoil y un subwoofer DD Audio. La iluminación ambiental recorre el tablero y continúa por las puertas.",
    steps: ["Integración del sistema de graves.", "Líneas de iluminación en las molduras del habitáculo."],
    serviceRefs: ["audio", "personalizacion"],
    media: [
      { type: "image", src: "assets/case-suv.jpg", alt: "Iluminación del interior del Fiat Fastback gris", title: "Iluminación del habitáculo" },
      { type: "video", src: "assets/case-suv.mp4", poster: "assets/case-suv.jpg", alt: "Recorrido por el tablero, las puertas y el equipo de audio del Fiat Fastback", title: "Interior e instalación de audio" }
    ]
  },
  {
    id: "chevrolet-camaro-ss",
    title: "Chevrolet Camaro SS",
    categories: ["personalizacion"],
    summary: "Integramos una pantalla Stinger y una cámara al sistema multimedia del Camaro SS.",
    serviceRefs: ["personalizacion"],
    media: [
      { type: "image", src: "assets/case-camaro-frente.jpg", alt: "Detalle de la parrilla, el faro y el emblema SS del Camaro negro en el taller", title: "Frente del Camaro SS" },
      { type: "image", src: "assets/case-camaro-interior.jpg", alt: "Interior del Camaro con la consola central desarmada y el volante SS a la vista", title: "Consola durante el montaje" }
    ]
  },
  {
    id: "chevrolet-viking",
    title: "Chevrolet Viking",
    categories: ["audio"],
    summary: "Incorporamos conectividad Bluetooth al equipo de audio de este Chevrolet Viking.",
    serviceRefs: ["audio"],
    media: [
      { type: "image", src: "assets/case-viking-exterior.jpg", alt: "Detalle exterior de la cabina crema del Chevrolet Viking", title: "Cabina del Viking" },
      { type: "image", src: "assets/case-viking-interior.jpg", alt: "Tablero crema, puerta roja y palanca de cambios del Viking", title: "Interior de la cabina" }
    ]
  },
  {
    id: "ford-ranger",
    title: "Ford Ranger",
    categories: ["insonorizacion", "audio"],
    summary: "Trabajamos la cabina de esta Ranger en dos visitas. Primero tratamos las puertas y la parte trasera de la cabina. Después desmontamos el interior para insonorizar el piso y el techo e integramos un subwoofer compacto Alpine.",
    steps: ["Puertas, portón y chapón trasero de cabina con tratamiento de nivel 2.", "Piso y techo con tratamiento de nivel 2 y una capa de material en el capó.", "Instalación del subwoofer Alpine PWE-S800."],
    serviceRefs: ["insonorizacion", "audio"],
    media: [
      { type: "image", src: "assets/case-ranger-piso.jpg", alt: "Interior de la Ford Ranger sin asientos, con material de insonorización sobre el piso", title: "Tratamiento del piso" },
      { type: "image", src: "assets/case-ranger-techo.jpg", alt: "Material adherido al techo de la cabina de la Ranger, con el tapizado retirado", title: "Tratamiento del techo" }
    ]
  },
  {
    id: "volkswagen-amarok",
    title: "Volkswagen Amarok blanca",
    categories: ["audio", "insonorizacion"],
    summary: "Integramos parlantes y amplificación en esta Amarok y conservamos el subwoofer que trajo su dueño. También trabajamos las puertas, el portón y el chapón.",
    steps: ["Amplificador M SIX, componentes i5 y coaxiales Basic.", "Tratamiento de nivel 2 en puertas, portón y chapón."],
    serviceRefs: ["audio", "insonorizacion"],
    media: [
      { type: "image", src: "assets/case-amarok-frente.jpg", alt: "Vista frontal de la Volkswagen Amarok blanca que recibió el trabajo de audio e insonorización", title: "La Amarok en el taller" }
    ]
  },
  {
    id: "audi-tt-8j",
    title: "Audi TT 8J",
    categories: ["audio", "insonorizacion", "personalizacion"],
    summary: "El trabajo del TT se hizo en dos visitas. Integramos el audio, tratamos las puertas delanteras y agregamos iluminación Pixel LED. Más adelante ajustamos la ecualización y los comandos al volante.",
    steps: ["Estéreo Alpine, parlantes Helix y amplificación con DSP.", "Insonorización de nivel 2 en las puertas delanteras."],
    serviceRefs: ["audio", "insonorizacion", "personalizacion"],
    media: [
      { type: "image", src: "assets/case-audi-tt-led.jpg", alt: "Detalle del revestimiento de puerta del Audi TT 8J con la línea Pixel LED encendida", title: "Iluminación Pixel LED" },
      { type: "image", src: "assets/case-audi-tt-proceso.jpg", alt: "Habitáculo y puertas del TT 8J desarmados durante la instalación de audio", title: "Interior durante el montaje" }
    ]
  },
  {
    id: "sea-doo-gti-se",
    title: "Sea-Doo GTI SE",
    categories: ["audio"],
    summary: "En esta moto de agua integramos parlantes tipo bala. Las fotos permiten ver su ubicación y la terminación del montaje en la carrocería de la GTI SE.",
    serviceRefs: ["audio"],
    media: [
      { type: "image", src: "assets/case-seadoo-frente.jpg", alt: "Frente y manillar de la moto de agua Sea-Doo naranja en el taller", title: "Vista de la GTI SE" },
      { type: "image", src: "assets/case-seadoo-parlante.jpg", alt: "Parlante tipo bala instalado en el lateral de la Sea-Doo", title: "Montaje del parlante" }
    ]
  },
  {
    id: "abarth-500-gris-mate",
    title: "Abarth 500 gris mate",
    categories: ["audio", "insonorizacion"],
    summary: "En este Abarth combinamos un sistema de audio con DSP y el tratamiento de las puertas delanteras y el portón.",
    steps: ["Instalación de componentes y coaxiales Helix Compose, subwoofer Helix de 10 pulgadas y amplificador MATCH con DSP.", "Integración del controlador Helix Conductor en el habitáculo.", "Insonorización de nivel 2 en las puertas delanteras y el portón."],
    serviceRefs: ["audio", "insonorizacion"],
    media: [
      { type: "image", src: "assets/case-abarth-mate-exterior.jpg", alt: "Guardabarros delantero, llanta y franja lateral roja del Abarth 500 gris mate", title: "Abarth gris mate" },
      { type: "image", src: "assets/case-abarth-mate-subwoofer.jpg", alt: "Caja tapizada con el subwoofer Helix instalada en el baúl del Abarth", title: "Subwoofer Helix en el baúl" },
      { type: "image", src: "assets/case-abarth-mate-interior.jpg", alt: "Consola central, estéreo y tablero gris del Abarth 500", title: "Tablero del 500" }
    ]
  },
  {
    id: "audi-rs5-pulido",
    title: "Audi RS5",
    categories: ["personalizacion"],
    summary: "Trabajamos la pintura del Audi RS5 gris con pulidora. En el guardabarros se ve el contacto del disco con la superficie.",
    serviceRefs: [],
    media: [
      { type: "image", src: "assets/case-rs5-pulido.jpg", alt: "Pulidora trabajando sobre la pintura gris del guardabarros del Audi RS5", title: "Pulido del guardabarros" }
    ]
  },
  {
    id: "mercedes-gle-63-s",
    title: "Mercedes-Benz GLE 63 S",
    categories: ["personalizacion"],
    summary: "El cielo estrellado combina puntos de luz con la iluminación cálida del habitáculo. Las tomas de la cabina y la carrocería muestran el resultado en este GLE 63 S.",
    serviceRefs: ["personalizacion"],
    media: [
      { type: "image", src: "assets/case-gle-frente.jpg", alt: "Frente del Mercedes-Benz GLE 63 S negro en el taller", title: "El GLE 63 S en el taller" },
      { type: "image", src: "assets/stars-warm.jpg", alt: "Puntos de luz en el techo del habitáculo del GLE con iluminación cálida", title: "Cielo estrellado" }
    ]
  },
  {
    id: "volkswagen-tiguan",
    title: "Volkswagen Tiguan",
    categories: ["audio", "insonorizacion"],
    summary: "Con la puerta desarmada se ve el montaje del parlante Helix y el material de insonorización. El revestimiento vuelve a cubrir ambos al terminar la instalación.",
    serviceRefs: ["audio", "insonorizacion"],
    media: [
      { type: "image", src: "assets/case-tiguan-puerta.jpg", alt: "Puerta blanca de la Tiguan desarmada, con material insonorizante y parlante Helix instalado", title: "Tratamiento de puerta" }
    ]
  },
  {
    id: "audi-tt-rs",
    title: "Audi TT RS",
    categories: ["audio"],
    summary: "El subwoofer queda integrado en una caja detrás del asiento. La galería muestra su ubicación en el habitáculo de este TT RS gris.",
    serviceRefs: ["audio"],
    media: [
      { type: "image", src: "assets/case-audi-ttrs-exterior.jpg", alt: "Detalle lateral de la carrocería gris y la rueda trasera del Audi TT RS", title: "Exterior del TT RS" },
      { type: "image", src: "assets/case-audi-ttrs-subwoofer.jpg", alt: "Caja con subwoofer montada detrás del asiento del TT RS", title: "Integración del subwoofer" }
    ]
  },
  {
    id: "volkswagen-beetle",
    title: "Volkswagen Beetle",
    categories: ["personalizacion"],
    summary: "Una línea de luz violeta perfila el tablero y la puerta del Beetle. En la foto se aprecia cómo acompaña el contorno de las molduras.",
    serviceRefs: ["personalizacion"],
    media: [
      { type: "image", src: "assets/case-beetle-interior.jpg", alt: "Luz ambiental violeta en la puerta y el tablero del Volkswagen Beetle", title: "Iluminación de tablero y puerta" }
    ]
  },
  {
    id: "volkswagen-bora",
    title: "Volkswagen Bora",
    categories: ["audio"],
    summary: "El tweeter queda orientado hacia el habitáculo desde el parante delantero. La toma de cerca muestra el soporte y su terminación texturada.",
    serviceRefs: ["audio"],
    media: [
      { type: "image", src: "assets/case-bora-parante.jpg", alt: "Detalle del tweeter integrado en el soporte texturado del parante delantero del Volkswagen Bora", title: "Tweeter en el parante" }
    ]
  },
  {
    id: "chevrolet-iluminacion-ambiental",
    title: "Chevrolet · Iluminación ambiental",
    categories: ["personalizacion"],
    summary: "La iluminación roja perfila el tablero y continúa por las puertas. Las fotos muestran el recorrido de la luz y su integración con las molduras del habitáculo.",
    serviceRefs: ["personalizacion"],
    media: [
      { type: "image", src: "assets/case-chevrolet-led-interior.jpg", alt: "Interior de un Chevrolet con luz roja en las molduras de la puerta y el tablero", title: "Iluminación del habitáculo" },
      { type: "image", src: "assets/case-chevrolet-led-puerta.jpg", alt: "Línea de luz roja en el borde superior del revestimiento de puerta del Chevrolet", title: "Detalle de la puerta" }
    ]
  },
  {
    id: "ford-insonorizacion-habitaculo",
    title: "Ford · Insonorización del habitáculo",
    categories: ["insonorizacion"],
    summary: "El desarme del interior dejó el piso de este Ford a la vista. Las fotos muestran la colocación de material BRÜDER en el habitáculo.",
    serviceRefs: ["insonorizacion"],
    media: [
      { type: "image", src: "assets/case-ford-plateado-proceso.jpg", alt: "Interior del Ford sin tablero ni revestimientos durante la insonorización", title: "Habitáculo desarmado" },
      { type: "image", src: "assets/case-ford-plateado-piso.jpg", alt: "Detalle ampliado del material BRÜDER colocado en el piso y el frente del habitáculo", title: "Detalle del tratamiento" }
    ]
  },
  {
    id: "ford-mondeo",
    title: "Ford Mondeo",
    categories: ["audio"],
    summary: "En el parante delantero del Mondeo montamos un medio y un tweeter. La vista desde la cabina muestra la orientación de ambos parlantes junto al parabrisas y cómo se integran con el revestimiento.",
    serviceRefs: ["audio"],
    media: [
      { type: "image", src: "assets/case-mondeo-parantes.jpg", alt: "Conjunto de medio y tweeter integrado en el parante del Ford Mondeo", title: "Parlantes en los parantes delanteros" }
    ]
  },
  {
    id: "toyota-hilux",
    title: "Toyota Hilux",
    categories: ["audio"],
    summary: "Integramos un medio y un tweeter Alpine en el parante delantero de esta Hilux. El soporte sigue la forma del pilar junto al parabrisas.",
    serviceRefs: ["audio"],
    media: [
      { type: "image", src: "assets/case-hilux-parantes.jpg", alt: "Primer plano del conjunto Alpine instalado en el parante de la Toyota Hilux", title: "Montaje de medios y tweeters" }
    ]
  },
  {
    id: "ford-f150-raptor",
    title: "Ford F-150 Raptor",
    categories: ["insonorizacion"],
    summary: "En esta F-150 Raptor aplicamos material BRÜDER en la puerta. El detalle muestra la superficie tratada al retirar el revestimiento.",
    serviceRefs: ["insonorizacion"],
    media: [
      { type: "image", src: "assets/soundproofing.jpg", alt: "Detalle de la lámina BRÜDER aplicada sobre la puerta de la Ford F-150 Raptor", title: "Aplicación de material en la puerta" },
      { type: "image", src: "assets/case-f150-exterior.jpg", alt: "Vista exterior de la Ford F-150 Raptor blanca", title: "La Raptor en el taller" }
    ]
  },
  {
    id: "volkswagen-amarok-audio",
    title: "Volkswagen Amarok · Audio detrás del asiento",
    categories: ["audio"],
    summary: "Instalamos un subwoofer amplificado compacto detrás del asiento de esta Amarok oscura, aprovechando el espacio entre el respaldo y la pared de la cabina.",
    serviceRefs: ["audio"],
    media: [
      { type: "image", src: "assets/case-amarok-amplificacion.jpg", alt: "Subwoofer compacto amplificado instalado detrás del asiento de una Volkswagen Amarok", title: "Equipo detrás del asiento" }
    ]
  },
  {
    id: "volkswagen-vento-gli",
    title: "Volkswagen Vento GLI",
    categories: ["audio"],
    summary: "El amplificador MATCH UP 6DSP queda bajo el asiento y el subwoofer Recoil aprovecha el hueco de la rueda de auxilio. Así se conservó la superficie de carga del baúl.",
    serviceRefs: ["audio"],
    media: [
      { type: "image", src: "assets/case-vento-frente.jpg", alt: "Vista frontal del Vento GLI gris en el taller", title: "Frente del Vento GLI" },
      { type: "image", src: "assets/case-vento-amplificador.jpg", alt: "Amplificador MATCH UP 6DSP bajo el asiento del Volkswagen Vento GLI", title: "Amplificador bajo el asiento" },
      { type: "image", src: "assets/case-vento-subwoofer.jpg", alt: "Subwoofer Recoil instalado en el centro de la rueda de auxilio del Vento GLI", title: "Subwoofer en la rueda de auxilio" }
    ]
  },
  {
    id: "audi-a3-sedan",
    title: "Audi A3 Sedán",
    categories: ["audio"],
    summary: "El amplificador Alpine queda instalado bajo el asiento de este A3 azul. El primer plano muestra la fijación del equipo y la salida de los cables junto a la alfombra.",
    serviceRefs: ["audio"],
    media: [
      { type: "image", src: "assets/case-audi-a3-exterior.jpg", alt: "Frente del Audi A3 Sedán azul oscuro en el taller", title: "Audi A3 Sedán en el taller" },
      { type: "image", src: "assets/case-audi-a3-amplificador.jpg", alt: "Amplificador Alpine instalado bajo el asiento del A3", title: "Amplificación Alpine" }
    ]
  },
  {
    id: "audi-a4",
    title: "Audi A4",
    categories: ["audio", "insonorizacion"],
    summary: "El parlante coaxial va montado en su soporte, con material insonorizante alrededor. La toma con el panel desmontado permite ver cómo se fijó el conjunto.",
    serviceRefs: ["audio", "insonorizacion"],
    media: [
      { type: "image", src: "assets/case-audi-a4-puerta.jpg", alt: "Primer plano del parlante coaxial y el material insonorizante del Audi A4", title: "Parlante y tratamiento de la puerta" }
    ]
  },
  {
    id: "peugeot-308-gti",
    title: "Peugeot 308 GTI",
    categories: ["audio", "insonorizacion"],
    summary: "Con los revestimientos retirados se ve el tratamiento de la puerta con material BRÜDER y el montaje de los parlantes, tanto en la puerta como en el parante del 308 GTI.",
    serviceRefs: ["audio", "insonorizacion"],
    media: [
      { type: "image", src: "assets/case-peugeot-308-exterior.jpg", alt: "Vista exterior del Peugeot 308 GTI blanco en el taller", title: "El 308 GTI en el taller" },
      { type: "image", src: "assets/case-peugeot-308-parante.jpg", alt: "Parte posterior del parante con parlante Helix y material BRÜDER antes del montaje", title: "Montaje en el parante" }
    ]
  },
  {
    id: "ram-multimedia",
    title: "RAM · Multimedia",
    categories: ["personalizacion"],
    summary: "La pantalla central de esta RAM muestra la interfaz de CarPlay. El marco la integra en el tablero y deja a mano los mandos físicos de la consola.",
    serviceRefs: ["personalizacion"],
    media: [
      { type: "image", src: "assets/case-ram-carplay.jpg", alt: "Tablero de la RAM con la pantalla multimedia encendida en CarPlay", title: "CarPlay en la pantalla central" }
    ]
  },
  {
    id: "mercedes-glc-43",
    title: "Mercedes-Benz GLC 43",
    categories: ["personalizacion"],
    summary: "Con la rueda retirada se ve el acabado rojo del cáliper. La vista exterior del GLC muestra cómo queda el contraste con las llantas negras y la carrocería blanca.",
    serviceRefs: ["personalizacion"],
    media: [
      { type: "image", src: "assets/case-glc-exterior.jpg", alt: "Mercedes-Benz GLC 43 blanco con llantas negras y cálipers rojos", title: "El GLC con las ruedas montadas" },
      { type: "image", src: "assets/case-glc-caliper.jpg", alt: "Cáliper rojo a la vista sobre el disco de freno del GLC con la rueda retirada", title: "Detalle del cáliper" }
    ]
  }
];
