/* =====================================================================
   ❤  ARCHIVO DE PERSONALIZACIÓN  ❤
   ---------------------------------------------------------------------
   Aquí cambias TODO: textos, fechas, fotos y música.
   No necesitas tocar ningún otro archivo.

   Reglas sencillas:
   • Escribe siempre entre comillas:  "así"
   • No borres las comas que hay al final de cada línea.
   • Las fotos van dentro de la carpeta  fotos/  y aquí solo escribes
     su nombre, por ejemplo:  "fotos/viaje-playa.jpg"
   • Todo lo que empieza con  ✏️  es un espacio pendiente de completar.
     Bórralo y escribe tu recuerdo (sin el ✏️).
   • Si no quieres foto en un recuerdo, deja:  foto: ""
   ===================================================================== */

window.CONFIG = {

  /* Fecha en la que empezó todo (año-mes-día). El contador usa esta fecha. */
  fechaInicio: "2018-05-29",


  /* ---------- 1. PANTALLA INICIAL ---------- */
  intro: {
    linea1: "Para el amor de mi vida...",
    linea2: "Hoy celebramos 8 años y 6 meses de una historia que comenzó con dos personas y se convirtió en una de las partes más bonitas de mi vida.",
    boton: "Descubre tu regalo, mi amor ❤️"
  },


  /* ---------- 2. PORTADA ---------- */
  portada: {
    titulo: "8 años y 6 meses",
    subtitulo: "de una historia que todavía quiero seguir escribiendo contigo",
    foto: "fotos/portada.jpg"          // foto de fondo de la portada
  },


  /* ---------- 3. NUESTRA CANCIÓN ----------
     La página usa el AUDIO OFICIAL publicado en YouTube por el canal
     oficial de Michael Jackson (michaeljacksonVEVO). Es legal y no
     se descarga ni se copia nada.

     Opciones (se usa la primera que tenga algo escrito):
       archivoAudio → solo si tienes un archivo propio y legal
                      (ej. "musica/cancion.mp3"). Normalmente déjalo vacío.
       youtubeId    → el código del video de YouTube (lo que va después de  v=  )
       spotifyUrl   → enlace de Spotify, ej. "https://open.spotify.com/track/XXXX"
                      (para usarlo, deja youtubeId vacío: "")
  */
  cancion: {
    titulo: "I Just Can't Stop Loving You",
    artista: "Michael Jackson",
    archivoAudio: "",
    youtubeId: "GAmVuYEeSSg",
    spotifyUrl: "",
    frase: "Hay canciones que no necesitan explicación, porque cada nota nos recuerda algo que llevamos en el corazón."
  },


  /* ---------- 4. NUESTRA HISTORIA (línea de tiempo) ----------
     Puedes agregar o quitar recuerdos copiando un bloque { ... },
     Cada bloque tiene: fecha, titulo, texto y foto.
  */
  historia: {
    titulo: "8 años y 6 meses contigo",
    subtitulo: "Cada fecha, un pedacito de nosotros",
    recuerdos: [
      {
        fecha: "29 de mayo de 2018",
        titulo: "El comienzo de nuestra historia",
        texto: "Sin saber todo lo que nos esperaba, aquel día comenzó una de las historias más bonitas de mi vida: la nuestra.",
        foto: "fotos/historia-1.jpg"
      },
      {
        fecha: "29 de mayo de 2018",
        titulo: "Nuestros primeros recuerdos juntos",
        texto: "Tu sonrisa sigue siendo uno de mis lugares favoritos en el mundo.",
        foto: "fotos/historia-2.jpg"
      },
      {
        fecha: "21 de mayo de 2023",
        titulo: "Uno de nuestros momentos más felices",
        texto: "Un instante contigo, un recuerdo para toda la vida.",
        foto: "fotos/historia-3.jpg"
      },
      {
        fecha: "28 de julio de 2024",
        titulo: "Un viaje que nunca olvidaré",
        texto: "No importa tanto el lugar al que vamos, sino la felicidad de tenerte a mi lado mientras descubrimos el mundo.",
        foto: "fotos/historia-4.jpg"
      },
      {
        fecha: "5 de setiembre de 2024",
        titulo: "Una celebración que llevo en el corazón",
        texto: "Mi recuerdo favorito siempre tendrá tu nombre.",
        foto: "fotos/historia-5.jpg"
      },
      {
        fecha: "20 de junio de 2025",
        titulo: "Todo lo que nos hace especiales",
        texto: "Mi lugar favorito siempre será a tu lado.",
        foto: "fotos/historia-6.jpg"
      },
      {
        fecha: "29 de noviembre de 2026",
        titulo: "8 años y 6 meses",
        texto: "Y aquí seguimos, escribiendo juntos la historia que todavía quiero seguir viviendo contigo.",
        foto: ""
      }
    ]
  },


  /* ---------- 5. GALERÍA DE RECUERDOS ----------
     Agrega tantas fotos como quieras. Cada una con su frase.
  */
  galeria: {
    titulo: "Nuestro álbum de recuerdos",
    subtitulo: "Toca una foto para verla en grande",
    fotos: [
      { foto: "fotos/galeria-1.jpg",  frase: "Contigo, cualquier noche se vuelve inolvidable." },
      { foto: "fotos/galeria-2.jpg",  frase: "Tu sonrisa sigue siendo mi parte favorita del día." },
      { foto: "fotos/galeria-3.jpg",  frase: "Mi lugar favorito siempre ha sido a tu lado." },
      { foto: "fotos/galeria-4.jpg",  frase: "Tu alegría es contagiosa, y yo me contagio feliz." },
      { foto: "fotos/galeria-5.jpg",  frase: "Los detalles pequeños también cuentan nuestra historia." },
      { foto: "fotos/galeria-6.jpg",  frase: "Eres mi casualidad más bonita." },
      { foto: "fotos/galeria-7.jpg",  frase: "Cada foto guarda un pedacito de nosotros." },
      { foto: "fotos/galeria-8.jpg",  frase: "Hay ternuras que se quedan para siempre en el corazón." },
      { foto: "fotos/galeria-9.jpg",  frase: "Conocer lo que te hace feliz es uno de mis gustos favoritos." },
      { foto: "fotos/galeria-10.jpg", frase: "Eres hermosa, por dentro y por fuera." },
      { foto: "fotos/galeria-11.jpg", frase: "Contigo hasta las salidas más simples son una aventura." },
      { foto: "fotos/galeria-12.jpg", frase: "Hay momentos que duran segundos y recuerdos que duran para siempre." },
      { foto: "fotos/galeria-13.jpg", frase: "Tu ternura ilumina todo lo que toca." },
      { foto: "fotos/galeria-14.jpg", frase: "Compartir la mesa contigo es compartir la vida." },
      { foto: "fotos/galeria-15.jpg", frase: "Verte feliz es mi recompensa favorita." },
      { foto: "fotos/galeria-16.jpg", frase: "A ti te encanta CR7… y a mí me encantas tú." },
      { foto: "fotos/galeria-17.jpg", frase: "Hasta tus caras graciosas me enamoran." }
    ]
  },


  /* ---------- 6. CONTADOR DE AMOR ---------- */
  contador: {
    titulo: "Nuestro contador de amor",
    frase: "8 años y 6 meses de recuerdos, aprendizajes, sonrisas y momentos que siempre llevaré en mi corazón."
  },


  /* ---------- 7. CARTA DE AMOR ----------
     Escribe entre las comillas invertidas  `  `
     Deja una línea en blanco para separar párrafos.
     (No uses el símbolo  `  dentro del texto.)
  */
  carta: {
    titulo: "Si pudiera volver a empezar, volvería a elegirte",
    firma: "",                // opcional: tu nombre, ej. "Tu amor, ___"
    velocidad: 28,            // milisegundos por letra (más bajo = más rápido)
    texto: `Mi amor:

Hoy cumplimos 8 años y 6 meses juntos. Y aunque el tiempo ha pasado, hay algo que sigue siendo muy especial para mí: todo lo que hemos vivido y el lugar que ocupas en mi corazón.

No sé si alguna vez podré encontrar las palabras exactas para expresar lo que siento por ti, pero quiero que sepas que nuestra historia significa muchísimo para mí.

Gracias por cada sonrisa, cada abrazo, cada recuerdo y cada momento que hemos compartido.

Si pudiera volver al día en que comenzó nuestra historia, volvería a elegir conocerte, volvería a elegir enamorarme de ti y volvería a elegir cada uno de esos momentos que nos trajeron hasta aquí.

Hoy no quiero regalarte solamente una página web. Quiero regalarte un pedacito de mi corazón, de nuestros recuerdos y de todo lo bonito que significa nuestra historia para mí.

Feliz 8 años y 6 meses, mi amor.

Te amo`
  },


  /* ---------- 8. SORPRESA (el sobre) ---------- */
  sorpresa: {
    titulo: "Hay algo más que quiero decirte...",
    indicacion: "Toca el sobre, mi amor",
    texto: `Mi amor, después de 8 años y 6 meses, todavía hay tantas cosas que quiero decirte y tantos recuerdos que quiero seguir construyendo contigo.

Gracias por ser parte de mi historia y por todos los momentos que hemos compartido.

No importa cuántas páginas tenga esta web, nunca serán suficientes para contar todo lo que significas para mí.

Feliz aniversario, amor de mi vida.

Te amo`,
    foto: "fotos/sorpresa.jpg"       // la foto especial que aparece al final de la carta
  },


  /* ---------- 9. PANTALLA FINAL ---------- */
  final: {
    foto: "fotos/final.jpg",         // su mejor foto juntos
    titulo: "8 años y 6 meses...",
    lineas: [
      "Y todavía me haces sentir que el amor es una de las cosas más bonitas de la vida.",
      "Feliz aniversario, mi amor.",
      "Te amo hoy, mañana y siempre."
    ],
    boton: "Volver a vivir nuestra historia"
  }
};
