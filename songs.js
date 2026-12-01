/*
  EDITA ESTE ARCHIVO PARA PERSONALIZAR EL REPRODUCTOR.

  Cada canción acepta:
  - title:        Nombre de la canción.
  - description:  Descripción corta de la canción. (también acepta "artist" por compatibilidad)
  - src:          Ruta al archivo de audio (mp3, wav, ogg...). Puede ser local o URL.
  - cover:        Ruta/URL de la portada. Si lo dejas vacío, se usa cover por defecto.
  - duration:     Duración visible en la lista. Ej: "3:45" o 225 (segundos).
  - leftIcon:     Icono a la izquierda. Puede ser emoji/texto ("🎵", "01") o una ruta/URL
                  de imagen/svg ("./assets/icono.svg").
  - arrow:        Dirección de la flecha derecha: "up", "down", "left" o "right".
  - theme:        Fondo visual de la canción: "cosmic" (negro con estrellas), "sepia" (gris/café), "dusk" (melocotón → azul) o "default" (color actual).
  - hasLyrics:    true/false. Si es false o no hay letras, el botón de letras se desactiva.
  - lyrics:       Texto de letras. Puede ser un string o un arreglo de columnas:
                  lyrics: ["columna 1...", "columna 2..."]
*/

window.PLAYER_CONFIG = {
  defaultCover: "./assets/default-cover.svg",
  songs: [
    {
      title: "el mar profundo",
      description: "Descripción corta de la canción",
      src: "./assets/emp.wav",
      cover: "./assets/eoldm/emp.png",
      leftIcon: "./assets/icons/emp.svg",
      arrow: "right",
      theme: "cosmic",
      hasLyrics: true,
      lyrics: [
        `mar
el mar
vacío
ves
que no
tiene final
dime si es lo que ves lo entiendes
si es que aun me quieres
aun ves las estrellas
en la más profunda oscuridad
de nuestro
ser..
es`,
        `mar
el mar
estabas
tan
enamorada
y es que
da igual si es que lo intento
lo que siento
o pretendo
si es que hay algo nuevo
en las estrellas más lejanas
o dentro de las almas que nos acompañan
en la oscuridad...`,
        `mar
el mar
tan profundo está.`,
      ],
    },
    {
      title: "intro",
      description: "Descripción corta de la canción",
      src: "./assets/intro.wav",
      cover: "./assets/eoldm/intro.png",
      leftIcon: "./assets/icons/intro.svg",
      arrow: "up",
      theme: "cosmic",
    },
    {
      title: "ill be here, for you, for me, for ever",
      description: "Descripción corta de la canción",
      src: "./assets/ibh.wav",
      cover: "./assets/eoldm/ibh.png",
      leftIcon: "./assets/icons/ibh.svg",
      arrow: "up",
      theme: "dusk",
    },
    {
      title: "amarte",
      description: "Descripción corta de la canción",
      src: "./assets/amarte.wav",
      cover: "./assets/eoldm/amarte.png",
      leftIcon: "./assets/icons/amarte.svg",
      arrow: "up",
      theme: "dusk",
    },
    {
      title: "falsa philia",
      description: "Descripción corta de la canción",
      src: "./assets/falsa_philia.wav",
      cover: "./assets/eoldm/falsa_philia.png",
      leftIcon: "./assets/icons/falsa_philia.svg",
      arrow: "up",
      theme: "sepia",
    },
    {
      title: "el arte de no poder cambiar el mundo",
      description: "Descripción corta de la canción",
      src: "./assets/eadnpcem.wav",
      cover: "./assets/eoldm/eadnpcem.png",
      leftIcon: "./assets/icons/eadnpcem.svg",
      arrow: "up",
      theme: "dusk",
    },
    {
      title: "ruleta",
      description: "Descripción corta de la canción",
      src: "./assets/ruleta.wav",
      cover: "./assets/eoldm/ruleta.png",
      leftIcon: "./assets/icons/ruleta.svg",
      arrow: "up",
      theme: "dusk",
    },
    {
      title: "expectativas",
      description: "Descripción corta de la canción",
      src: "./assets/expectativas.wav",
      cover: "./assets/eoldm/expectativas.png",
      leftIcon: "./assets/icons/expectativas.svg",
      arrow: "right",
      theme: "dusk",
      hasLyrics: true,
      lyrics: [
        `como quieres
que viva
aún cuando
me dejas

pides más y más y más
cuestionas hasta mi forma de hablar
y no importo en verdad
lo que más me aterra es tus mentiras
haya algo de verdad
que no sea maldad

dime algo para que te odie
para que yo llore
solo necesito algo más
y ya te podre olvidar

solo algo más
de lo que parece
nunca te dignaras a dar`,
        `y es que si tanto te importo
porque cuando estoy mal tu tardas
cuando estoy mal tu no estás

y cuando quiero pensar en algo más
tu vuelves a amarme una vez más

dime algo para que te odie
para que yo llore
solo una cosa más
y al fin podre avanzar

solo algo más
que en el fondo
nada cambiara
y sabes que es verdad
no lo puedes alterar
no lo puedes cambiar`,
        `dime si es que lo que ves
lo entiendes
si es que aún me quieres

es que es tan complejo
vivir de recuerdos
y estando tan lejos
y en este tiempo
y aún con mis complejos

y es que si tanto te importo
porque cuando estoy mal tu tardas
cuando estoy sin paz tu no estás

y estando tan lejos
y en este tiempo
y aún con mis complejos

y es que si tanto te importo
porque cuando estoy mal tu tardas
cuando estoy sin paz tu no estás
y solo algo más...

espero que encuentres un tiempo
y veas que siento
algo tan perpetuo
y solo estando un momento
podría dejar
de esperar
de amar`,
      ],
    },
    {
      title: "quisiera que me quisieras",
      description: "Descripción corta de la canción",
      src: "./assets/qqmq.wav",
      cover: "./assets/eoldm/qqmq.png",
      leftIcon: "./assets/icons/qqmq.svg",
      arrow: "up",
      theme: "dusk",
    },
    {
      title: "seguir",
      description: "Descripción corta de la canción",
      src: "./assets/seguir.wav",
      cover: "./assets/eoldm/seguir.png",
      leftIcon: "./assets/icons/seguir.svg",
      arrow: "up",
      theme: "sepia",
    },
    {
      title: "cosmos",
      description: "Descripción corta de la canción",
      src: "./assets/cosmos.wav",
      cover: "./assets/eoldm/cosmos.png",
      leftIcon: "./assets/icons/cosmos.svg",
      arrow: "up",
      theme: "cosmic",
    },
    {
      title: "despues de la tormenta",
      description: "Descripción corta de la canción",
      src: "./assets/ddlt.wav",
      cover: "./assets/eoldm/ddlt.png",
      leftIcon: "./assets/icons/ddlt.svg",
      arrow: "up",
      theme: "dusk",
    },
    {
      title: "la realidad",
      description: "qué te ata a la realidad?",
      src: "./assets/larealidad.wav",
      cover: "./assets/eoldm/larealidad.png",
      duration: "3:10",
      leftIcon: "./assets/icons/larealidad.svg",
      arrow: "right",
      hasLyrics: true,
      lyrics: [
        `Se que no es lo correcto
y si eres asi no lo entiendo
porque no puedo comprenderlo
es algo sigo viviendo
lo siento si esto
es algo que aun siento
mi ser sigue el tema es algo amargo
aunque por lo menos es algo

es la realidad
(...)
no importa que hagas
(...)
y si es asi
(...)

algo debe haber
que te haga asi
que te importe a ti
que nos incluya
aun en excusa
y si es asi
porque lo siento tanto`,
        `acabado estoy
me pierdo todo
no entiendo porque
siento esto

(no es nada especial)

me hace mal
lo que sea

acabado estoy
me pierdo todo
no entiendo porque
siento esto
me hace mal pensarlo

(...)
no puede cambiar
(...)
no importa tu actuar
y si es asi
porque aqui seguís`,
        `algo debe haber
que te haga asi y
que te importe a ti y
que nos incluya
aunque sea una excusa
y si solo es asi
porque lo siento tanto

acabado estoy
me pierdo todo
no entiendo porque
siento esto

aun en mi pesar
me duele pensar
que asi sea la realidad

y habra algo más
no siempre será
que dolerá
tu ausencia
pasará
ya lo verás
y lo lograrás
al igual que tiempo atrás
aunque en mi mente
ya vivas
tranquilidad`,
      ],
    },
  ],
};
