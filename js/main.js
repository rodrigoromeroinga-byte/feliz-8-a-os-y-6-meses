/* =========================================================
   Lógica de la página. No necesitas editar este archivo:
   todo lo personalizable está en js/config.js
   ========================================================= */
(() => {
  'use strict';

  const C = window.CONFIG;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const body = document.body;
  const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MARCA_PENDIENTE = '✏️';

  /* ---------- utilidades ---------- */
  const crear = (tag, clase, texto) => {
    const e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto != null) e.textContent = texto;
    return e;
  };
  const leer = (ruta) => ruta.split('.').reduce((o, k) => (o == null ? o : o[k]), C);
  const esPendiente = (v) => typeof v === 'string' && v.trim().startsWith(MARCA_PENDIENTE);

  /* ---------- espacios pendientes (solo visible en pruebas locales) ---------- */
  const modoPrueba = location.protocol === 'file:' ||
    /^(localhost|127\.|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.|\[::1\])/.test(location.hostname) ||
    /[?&]revisar\b/.test(location.search);
  const pendientes = new Set();
  function pendiente(texto) {
    pendientes.add(texto);
    if (!modoPrueba) return;
    const caja = $('#pendientes');
    caja.hidden = false;
    $('#pendientesBtn').textContent = `✏️ ${pendientes.size} espacio${pendientes.size === 1 ? '' : 's'} por completar`;
    const lista = $('#pendientesLista');
    lista.replaceChildren(...Array.from(pendientes, (t) => crear('li', null, t)));
  }
  $('#pendientesBtn').addEventListener('click', () => {
    const l = $('#pendientesLista');
    l.hidden = !l.hidden;
  });

  function ponerTexto(el, valor, donde) {
    el.textContent = valor || '';
    if (esPendiente(valor)) {
      el.classList.add('pendiente');
      pendiente(`${donde}: ${valor.replace(MARCA_PENDIENTE, '').trim()}`);
    }
  }

  /* ---------- fotos ---------- */
  const SVG_CORAZON = '<svg viewBox="0 0 32 29" aria-hidden="true"><path d="M16 28.5S1 19.6 1 9.2C1 4.6 4.6 1 9 1c2.9 0 5.4 1.6 7 3.9C17.6 2.6 20.1 1 23 1c4.4 0 8 3.6 8 8.2 0 10.4-15 19.3-15 19.3z"/></svg>';

  function marcarVacia(caja, src) {
    caja.classList.add('foto--vacia');
    caja.classList.remove('ampliable');
    caja.innerHTML = SVG_CORAZON;
    caja.append(crear('strong', null, 'Aquí va una foto'), crear('code', null, src));
  }

  function crearFoto(src, alt, donde) {
    const caja = crear('div', 'foto');
    const img = new Image();
    img.alt = alt || '';
    img.decoding = 'async';
    img.loading = 'lazy';
    img.addEventListener('load', () => caja.classList.add('cargada'));
    img.addEventListener('error', () => {
      marcarVacia(caja, src);
      pendiente(`${donde}: falta la foto ${src}`);
    });
    img.src = src;
    caja.appendChild(img);
    return caja;
  }

  function fondoConFoto(el, src, donde) {
    if (!src) return;
    const img = new Image();
    img.onload = () => {
      el.style.backgroundImage = `url("${src.replace(/"/g, '\\"')}")`;
      el.classList.add('con-foto');
    };
    img.onerror = () => pendiente(`${donde}: falta la foto ${src}`);
    img.src = src;
  }

  /* ---------- textos simples (data-c) ---------- */
  $$('[data-c]').forEach((el) => ponerTexto(el, leer(el.dataset.c), el.dataset.c));

  /* ---------- fecha de inicio ---------- */
  function fechaDesdeTexto(t) {
    const m = String(t).match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ](\d{1,2}):(\d{2}))?/);
    if (!m) return new Date(t);
    return new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0));
  }
  const inicio = fechaDesdeTexto(C.fechaInicio);
  const inicioBonito = inicio.toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });
  $('#portadaDesde').textContent = `Desde el ${inicioBonito}`;
  $('#contadorDesde').textContent = inicioBonito;

  /* =========================================================
     Partículas luminosas y corazones (canvas)
     ========================================================= */
  class Particulas {
    constructor(canvas, opciones = {}) {
      this.c = canvas;
      this.ctx = canvas.getContext('2d');
      this.o = Object.assign({ densidad: 13000, max: 85, corazones: 0.2 }, opciones);
      this.items = [];
      this.activo = false;
      this.crearSprites();
      this.loop = this.loop.bind(this);
      addEventListener('resize', () => this.activo && this.medir());
    }
    crearSprites() {
      const brillo = document.createElement('canvas');
      brillo.width = brillo.height = 64;
      const g = brillo.getContext('2d');
      const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, 'rgba(255,244,214,1)');
      grad.addColorStop(0.25, 'rgba(234,212,143,.75)');
      grad.addColorStop(1, 'rgba(234,212,143,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, 64, 64);
      this.brillo = brillo;

      const cor = document.createElement('canvas');
      cor.width = cor.height = 64;
      const h = cor.getContext('2d');
      h.shadowColor = 'rgba(255,190,205,.9)';
      h.shadowBlur = 10;
      h.fillStyle = '#f6b8c6';
      h.translate(32, 34);
      h.scale(1.25, 1.25);
      h.beginPath();
      h.moveTo(0, 14);
      h.bezierCurveTo(-24, -2, -14, -22, 0, -10);
      h.bezierCurveTo(14, -22, 24, -2, 0, 14);
      h.fill();
      this.corazon = cor;
    }
    medir() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const r = this.c.getBoundingClientRect();
      this.w = r.width; this.h = r.height;
      this.c.width = Math.round(r.width * dpr);
      this.c.height = Math.round(r.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(this.o.max, Math.round((this.w * this.h) / this.o.densidad));
      while (this.items.length < n) this.items.push(this.nueva(true));
      this.items.length = n;
    }
    nueva(enCualquierLugar) {
      const corazon = Math.random() < this.o.corazones;
      return {
        x: Math.random() * this.w,
        y: enCualquierLugar ? Math.random() * this.h : this.h + 20,
        s: corazon ? 9 + Math.random() * 11 : 2 + Math.random() * 4.5,
        vy: -(0.15 + Math.random() * 0.45),
        vx: (Math.random() - 0.5) * 0.2,
        a: 0.35 + Math.random() * 0.55,
        f: Math.random() * Math.PI * 2,
        rot: (Math.random() - 0.5) * 0.6,
        corazon
      };
    }
    dibujar(t) {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);
      for (let i = 0; i < this.items.length; i++) {
        const p = this.items[i];
        if (!sinMovimiento) {
          p.y += p.vy;
          p.x += p.vx + Math.sin(t / 2200 + p.f) * 0.18;
          if (p.y < -30) { this.items[i] = this.nueva(false); continue; }
        }
        ctx.globalAlpha = p.a * (0.55 + 0.45 * Math.sin(t / 650 + p.f));
        if (p.corazon) {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot + Math.sin(t / 1800 + p.f) * 0.15);
          ctx.drawImage(this.corazon, -p.s / 2, -p.s / 2, p.s, p.s);
          ctx.restore();
        } else {
          ctx.drawImage(this.brillo, p.x - p.s * 2, p.y - p.s * 2, p.s * 4, p.s * 4);
        }
      }
      ctx.globalAlpha = 1;
    }
    loop(t) {
      if (!this.activo) return;
      this.dibujar(t);
      if (!sinMovimiento) requestAnimationFrame(this.loop);
    }
    iniciar() {
      if (this.activo) return;
      this.activo = true;
      this.medir();
      requestAnimationFrame(this.loop);
    }
    detener() { this.activo = false; }
  }

  const particulasIntro = new Particulas($('#introParticulas'));
  const particulasFinal = new Particulas($('#finalParticulas'), { densidad: 16000, max: 60, corazones: 0.25 });
  particulasIntro.iniciar();

  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !document.hidden) particulasFinal.iniciar();
    else particulasFinal.detener();
  }).observe($('#final'));

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { particulasFinal.detener(); particulasIntro.detener(); }
    else if (!$('#intro').classList.contains('oculto')) particulasIntro.iniciar();
  });

  /* =========================================================
     Pantalla inicial → transición cinematográfica
     ========================================================= */
  const intro = $('#intro');
  function descubrir() {
    if (intro.classList.contains('abriendo')) return;
    intro.classList.add('abriendo');
    setTimeout(() => {
      intro.classList.add('abierto');
      body.classList.remove('bloqueado');
      body.classList.add('revelado');
    }, sinMovimiento ? 50 : 800);
    setTimeout(() => {
      intro.classList.add('oculto');
      particulasIntro.detener();
      actualizarLinea();
    }, sinMovimiento ? 300 : 2700);
  }
  $('#btnDescubrir').addEventListener('click', descubrir);

  /* ---------- portada ---------- */
  fondoConFoto($('#portadaFondo'), C.portada.foto, 'Portada');

  /* =========================================================
     Menú
     ========================================================= */
  const menu = $('#menu');
  const menuBtn = $('#menuBtn');
  function abrirMenu(abrir) {
    menu.hidden = !abrir;
    menuBtn.setAttribute('aria-expanded', String(abrir));
    menuBtn.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
  }
  menuBtn.addEventListener('click', () => abrirMenu(menu.hidden));
  menu.addEventListener('click', (e) => { if (e.target.closest('a') || e.target === menu) abrirMenu(false); });

  /* =========================================================
     Música
     ========================================================= */
  const Musica = (() => {
    const cfg = C.cancion || {};
    const btn = $('#btnMusica');
    const btnTexto = $('#btnMusicaTexto');
    const aviso = $('#musicaAviso');
    const nota = $('#reproductorNota');
    const oficial = $('#reproductorOficial');
    const flotante = $('#musicaFlotante');
    let modo = 'ninguno', sonando = false, iniciada = false, listo = false, quierePlay = false;
    let yt = null, spotify = null, audio = null, temporizadorAviso = null;

    if (cfg.archivoAudio) modo = 'audio';
    else if (cfg.youtubeId) modo = 'youtube';
    else if (cfg.spotifyUrl) modo = 'spotify';

    function estado(v) {
      sonando = v;
      if (v) {
        iniciada = true;
        flotante.hidden = false;
        aviso.textContent = '';
        clearTimeout(temporizadorAviso);
      }
      body.classList.toggle('sonando', v);
      btnTexto.textContent = v ? 'Pausar nuestra canción' : (iniciada ? 'Reanudar nuestra canción' : 'Reproducir nuestra canción');
    }

    function avisarSiNoSuena() {
      clearTimeout(temporizadorAviso);
      temporizadorAviso = setTimeout(() => {
        if (!sonando && quierePlay) {
          aviso.textContent = modo === 'spotify'
            ? 'Si no empieza a sonar, toca ▶ en el reproductor de Spotify de abajo.'
            : 'Si no empieza a sonar, toca ▶ directamente en el reproductor de abajo.';
        }
      }, 3500);
    }

    /* --- YouTube (reproductor oficial) --- */
    function prepararYouTube() {
      nota.textContent = 'Audio oficial · YouTube';
      if (location.protocol === 'file:') {
        nota.textContent = 'Para escuchar la canción abre la página con un servidor o publicada en internet (mira LEEME.md).';
      }
      window.onYouTubeIframeAPIReady = () => {
        yt = new YT.Player('ytPlayer', {
          videoId: cfg.youtubeId,
          width: '100%',
          height: '100%',
          playerVars: { playsinline: 1, rel: 0, modestbranding: 1 },
          events: {
            onReady: () => { listo = true; if (quierePlay) yt.playVideo(); },
            onStateChange: (e) => {
              if (e.data === YT.PlayerState.PLAYING) estado(true);
              else if (e.data === YT.PlayerState.PAUSED) { quierePlay = false; estado(false); }
              else if (e.data === YT.PlayerState.ENDED) { yt.seekTo(0); yt.playVideo(); }
            },
            onError: () => {
              aviso.textContent = 'No se pudo cargar la canción. Revisa tu conexión o el youtubeId en config.js.';
              estado(false);
            }
          }
        });
      };
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.onerror = () => { aviso.textContent = 'No se pudo conectar con YouTube. Revisa tu conexión a internet.'; };
      document.head.appendChild(s);
    }

    /* --- Spotify (reproductor oficial) --- */
    function prepararSpotify() {
      const m = cfg.spotifyUrl.match(/(track|album|playlist)[/:]([A-Za-z0-9]+)/);
      if (!m) { aviso.textContent = 'El enlace de Spotify en config.js no es válido.'; modo = 'ninguno'; return; }
      oficial.classList.add('reproductor-oficial--spotify');
      nota.textContent = 'Reproductor oficial · Spotify (sin sesión iniciada, Spotify puede reproducir solo un fragmento)';
      window.onSpotifyIframeApiReady = (API) => {
        API.createController($('#ytPlayer'), { uri: `spotify:${m[1]}:${m[2]}`, width: '100%', height: 152 }, (ctrl) => {
          spotify = ctrl;
          ctrl.addListener('ready', () => { listo = true; if (quierePlay) ctrl.play(); });
          ctrl.addListener('playback_update', (e) => {
            if (!e.data) return;
            estado(!e.data.isPaused);
          });
        });
      };
      const s = document.createElement('script');
      s.src = 'https://open.spotify.com/embed/iframe-api/v1';
      s.async = true;
      s.onerror = () => { aviso.textContent = 'No se pudo conectar con Spotify. Revisa tu conexión a internet.'; };
      document.head.appendChild(s);
    }

    /* --- Archivo propio --- */
    function prepararAudio() {
      oficial.hidden = true;
      audio = $('#audioLocal');
      audio.src = cfg.archivoAudio;
      audio.addEventListener('play', () => estado(true));
      audio.addEventListener('pause', () => estado(false));
      audio.addEventListener('error', () => { aviso.textContent = `No se encontró el archivo ${cfg.archivoAudio}.`; estado(false); });
      listo = true;
    }

    function reproducir() {
      quierePlay = true;
      if (modo === 'audio') {
        audio.play().catch(() => { aviso.textContent = 'Toca de nuevo el botón para escuchar la canción.'; });
        return;
      }
      if (modo === 'ninguno') {
        aviso.textContent = 'Agrega la canción en js/config.js (sección cancion).';
        return;
      }
      if (!listo) { aviso.textContent = 'Preparando nuestra canción…'; avisarSiNoSuena(); return; }
      if (modo === 'youtube') yt.playVideo();
      if (modo === 'spotify') (iniciada ? spotify.resume() : spotify.play());
      avisarSiNoSuena();
    }

    function pausar() {
      quierePlay = false;
      if (modo === 'audio') audio.pause();
      if (modo === 'youtube' && yt) yt.pauseVideo();
      if (modo === 'spotify' && spotify) spotify.pause();
    }

    function alternar() { sonando ? pausar() : reproducir(); }

    if (modo === 'youtube') prepararYouTube();
    else if (modo === 'spotify') prepararSpotify();
    else if (modo === 'audio') prepararAudio();
    else { oficial.hidden = true; pendiente('Canción: no hay ninguna canción configurada'); }

    btn.addEventListener('click', alternar);
    flotante.addEventListener('click', alternar);
    return { alternar };
  })();

  /* =========================================================
     Visor de fotos (ampliar al tocar)
     ========================================================= */
  const Visor = (() => {
    const v = $('#visor'), img = $('#visorImg'), txt = $('#visorTexto');
    let lista = [], i = 0, ultimoFoco = null;
    function mostrar() {
      const it = lista[i];
      img.style.animation = 'none'; void img.offsetWidth; img.style.animation = '';
      img.src = it.src;
      img.alt = it.texto || 'Foto de nuestros recuerdos';
      txt.textContent = it.texto || '';
      const varias = lista.length > 1;
      $('#visorPrev').hidden = !varias;
      $('#visorNext').hidden = !varias;
    }
    function abrir(items, indice) {
      if (!items.length) return;
      lista = items; i = indice; ultimoFoco = document.activeElement;
      mostrar();
      v.hidden = false;
      document.documentElement.style.overflow = 'hidden';
      $('#visorCerrar').focus();
    }
    function cerrar() {
      v.hidden = true;
      document.documentElement.style.overflow = '';
      if (ultimoFoco) ultimoFoco.focus({ preventScroll: true });
    }
    const mover = (d) => { i = (i + d + lista.length) % lista.length; mostrar(); };
    $('#visorCerrar').addEventListener('click', cerrar);
    $('#visorPrev').addEventListener('click', () => mover(-1));
    $('#visorNext').addEventListener('click', () => mover(1));
    v.addEventListener('click', (e) => { if (e.target === v || e.target.classList.contains('visor__figura')) cerrar(); });
    let x0 = null;
    v.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    v.addEventListener('touchend', (e) => {
      if (x0 == null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50 && lista.length > 1) mover(dx < 0 ? 1 : -1);
      x0 = null;
    });
    document.addEventListener('keydown', (e) => {
      if (!v.hidden) {
        if (e.key === 'Escape') cerrar();
        if (e.key === 'ArrowLeft' && lista.length > 1) mover(-1);
        if (e.key === 'ArrowRight' && lista.length > 1) mover(1);
      } else if (e.key === 'Escape' && !menu.hidden) abrirMenu(false);
    });
    return { abrir };
  })();

  function fotosCargadas(contenedor, selector, textoDe) {
    return $$(selector, contenedor)
      .filter((el) => $('.foto', el) && $('.foto', el).classList.contains('cargada'))
      .map((el) => ({ el, src: $('.foto img', el).currentSrc || $('.foto img', el).src, texto: textoDe(el) }));
  }

  /* =========================================================
     Línea de tiempo
     ========================================================= */
  const lista = $('#listaRecuerdos');
  (C.historia.recuerdos || []).forEach((r, n) => {
    const li = crear('li', 'recuerdo');
    li.appendChild(crear('span', 'recuerdo__punto'));
    const tarjeta = crear('div', 'recuerdo__tarjeta revelar');
    if (r.foto) {
      const f = crearFoto(r.foto, r.titulo, `Historia · recuerdo ${n + 1}`);
      f.classList.add('ampliable');
      f.setAttribute('role', 'button');
      f.tabIndex = 0;
      f.setAttribute('aria-label', 'Ampliar foto');
      tarjeta.appendChild(f);
    }
    const cuerpo = crear('div', 'recuerdo__cuerpo');
    const fecha = crear('span', 'recuerdo__fecha');
    const titulo = crear('h3', 'recuerdo__titulo');
    const texto = crear('p', 'recuerdo__texto');
    ponerTexto(fecha, r.fecha, `Historia · recuerdo ${n + 1} (fecha)`);
    ponerTexto(titulo, r.titulo, `Historia · recuerdo ${n + 1} (título)`);
    ponerTexto(texto, r.texto, `Historia · recuerdo ${n + 1} (texto)`);
    if (r.fecha) cuerpo.appendChild(fecha);
    cuerpo.append(titulo, texto);
    tarjeta.appendChild(cuerpo);
    li.appendChild(tarjeta);
    lista.appendChild(li);
  });

  function abrirFotoHistoria(e) {
    const f = e.target.closest('.foto.ampliable.cargada');
    if (!f) return;
    const items = fotosCargadas(lista, '.recuerdo', (el) => $('.recuerdo__titulo', el).textContent);
    const idx = items.findIndex((it) => it.el.contains(f));
    Visor.abrir(items, Math.max(0, idx));
  }
  lista.addEventListener('click', abrirFotoHistoria);
  lista.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrirFotoHistoria(e); } });

  const lineaTiempo = $('#lineaTiempo');
  const recuerdos = $$('.recuerdo', lineaTiempo);
  let pendienteFrame = false;
  function actualizarLinea() {
    pendienteFrame = false;
    const r = lineaTiempo.getBoundingClientRect();
    const marca = innerHeight * 0.62;
    const p = Math.min(1, Math.max(0, (marca - r.top) / r.height));
    lineaTiempo.style.setProperty('--progreso', p.toFixed(4));
    recuerdos.forEach((li) => {
      const punto = li.firstChild.getBoundingClientRect();
      li.classList.toggle('activo', punto.top < marca);
    });
  }
  addEventListener('scroll', () => {
    if (!pendienteFrame) { pendienteFrame = true; requestAnimationFrame(actualizarLinea); }
  }, { passive: true });
  addEventListener('resize', actualizarLinea);

  /* =========================================================
     Galería
     ========================================================= */
  const album = $('#album');
  const giros = [-2.2, 1.6, -1.1, 2.4, -1.8, 1.2, -2.6, 0.8];
  (C.galeria.fotos || []).forEach((g, n) => {
    const b = crear('button', 'polaroid');
    b.type = 'button';
    b.style.setProperty('--giro', `${giros[n % giros.length]}deg`);
    b.style.transitionDelay = `${(n % 3) * 0.12}s`;
    b.setAttribute('aria-label', `Ampliar foto: ${g.frase || 'recuerdo'}`);
    b.appendChild(crearFoto(g.foto, g.frase, `Galería · foto ${n + 1}`));
    const frase = crear('span', 'polaroid__frase');
    ponerTexto(frase, g.frase, `Galería · frase ${n + 1}`);
    b.appendChild(frase);
    album.appendChild(b);
  });
  album.addEventListener('click', (e) => {
    const b = e.target.closest('.polaroid');
    if (!b || !$('.foto', b).classList.contains('cargada')) return;
    const items = fotosCargadas(album, '.polaroid', (el) => $('.polaroid__frase', el).textContent);
    Visor.abrir(items, Math.max(0, items.findIndex((it) => it.el === b)));
  });

  /* =========================================================
     Contador de amor
     ========================================================= */
  function sumarMeses(fecha, n) {
    const r = new Date(fecha);
    const dia = r.getDate();
    r.setDate(1);
    r.setMonth(r.getMonth() + n);
    const diasMes = new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate();
    r.setDate(Math.min(dia, diasMes));
    return r;
  }
  const plural = (n, uno, varios) => `${n.toLocaleString('es')} ${n === 1 ? uno : varios}`;
  const dos = (n) => String(n).padStart(2, '0');
  const elGrande = $('#contadorGrande'), elExtra = $('#contadorExtra');
  const elD = $('#cDias'), elH = $('#cHoras'), elM = $('#cMin'), elS = $('#cSeg');

  function contar() {
    const ahora = new Date();
    let meses = (ahora.getFullYear() - inicio.getFullYear()) * 12 + ahora.getMonth() - inicio.getMonth();
    let ancla = sumarMeses(inicio, meses);
    if (ancla > ahora) { meses--; ancla = sumarMeses(inicio, meses); }
    meses = Math.max(0, meses);
    const anios = Math.floor(meses / 12), resto = meses % 12;
    const diasExtra = Math.max(0, Math.floor((ahora - ancla) / 864e5));
    const ms = Math.max(0, ahora - inicio);

    let grande = plural(anios, 'año', 'años');
    if (resto) grande += ` y ${plural(resto, 'mes', 'meses')}`;
    elGrande.textContent = grande;
    elExtra.textContent = diasExtra === 0
      ? '¡Hoy es nuestro día! ❤'
      : `y ${plural(diasExtra, 'día', 'días')} más de nosotros`;

    elD.textContent = Math.floor(ms / 864e5).toLocaleString('es');
    elH.textContent = dos(Math.floor(ms / 36e5) % 24);
    elM.textContent = dos(Math.floor(ms / 6e4) % 60);
    elS.textContent = dos(Math.floor(ms / 1e3) % 60);
  }
  contar();
  setInterval(contar, 1000);

  /* =========================================================
     Carta que se escribe sola
     ========================================================= */
  const Carta = (() => {
    const papel = $('#papelCarta');
    const cont = $('#cartaTexto');
    const parrafos = String(C.carta.texto || '').trim().split(/\n\s*\n/).map((p) => p.trim());
    const firma = $('#cartaFirma');
    let empezada = false, gen = 0;
    if (C.carta.firma) ponerTexto(firma, C.carta.firma, 'Carta (firma)'); else firma.hidden = true;
    if (parrafos.some(esPendiente)) pendiente('Carta: hay párrafos por completar');

    function completa() {
      gen++;
      cont.replaceChildren(...parrafos.map((t) => crear('p', esPendiente(t) ? 'pendiente' : null, t)));
      papel.classList.add('terminada');
    }

    function escribir() {
      if (empezada) return;
      empezada = true;
      const mio = ++gen;
      if (sinMovimiento) return completa();
      const ps = parrafos.map((t) => {
        const p = crear('p', esPendiente(t) ? 'pendiente' : null);
        p.appendChild(document.createTextNode(''));
        return p;
      });
      cont.replaceChildren(...ps);
      const cursor = crear('span', 'cursor');
      const vel = Math.max(5, +C.carta.velocidad || 28);
      let pi = 0, ci = 0, ultimo = null;
      ps[0].appendChild(cursor);
      function paso(t) {
        if (mio !== gen) return;
        if (ultimo == null) ultimo = t;
        let n = Math.floor((t - ultimo) / vel);
        if (n > 0) {
          ultimo += n * vel;
          while (n-- > 0 && pi < ps.length) {
            ci++;
            ps[pi].firstChild.data = parrafos[pi].slice(0, ci);
            if (ci >= parrafos[pi].length) {
              pi++; ci = 0;
              if (pi < ps.length) { ps[pi].appendChild(cursor); ultimo += 450; break; }
            }
          }
        }
        if (pi >= ps.length) { cursor.remove(); papel.classList.add('terminada'); return; }
        requestAnimationFrame(paso);
      }
      requestAnimationFrame(paso);
    }

    function reiniciar() {
      gen++; empezada = false;
      cont.replaceChildren();
      papel.classList.remove('terminada');
    }

    $('#cartaSaltar').addEventListener('click', completa);
    new IntersectionObserver(([e]) => { if (e.isIntersecting) escribir(); }, { threshold: 0.25 }).observe(papel);
    return { reiniciar };
  })();

  /* =========================================================
     Lluvia de corazones
     ========================================================= */
  const colores = ['#8a2240', '#c9a24a', '#f2bfcb', '#b23a58', '#ead48f'];
  function lluvia(cantidad = 28) {
    if (sinMovimiento) return;
    const zona = $('#lluviaCorazones');
    for (let i = 0; i < cantidad; i++) {
      const h = crear('span', 'corazon-flota', '❤');
      h.style.setProperty('--x', `${Math.random() * 100}%`);
      h.style.setProperty('--s', `${14 + Math.random() * 22}px`);
      h.style.setProperty('--c', colores[i % colores.length]);
      h.style.setProperty('--d', `${4 + Math.random() * 3}s`);
      h.style.setProperty('--delay', `${Math.random() * 1.6}s`);
      h.style.setProperty('--dx', `${(Math.random() - 0.5) * 120}px`);
      h.style.setProperty('--r', `${(Math.random() - 0.5) * 80}deg`);
      h.addEventListener('animationend', () => h.remove());
      zona.appendChild(h);
    }
  }

  /* =========================================================
     Sobre sorpresa
     ========================================================= */
  const Sorpresa = (() => {
    const sobre = $('#sobre'), zona = $('#sobreZona'), carta = $('#cartaSorpresa');
    const cont = $('#sorpresaTexto'), fotoCaja = $('#sorpresaFoto');
    const parrafos = String(C.sorpresa.texto || '').trim().split(/\n\s*\n/).map((p) => p.trim());
    let timers = [];
    if (C.sorpresa.foto) fotoCaja.appendChild(crearFoto(C.sorpresa.foto, 'Nuestra foto especial', 'Sorpresa'));
    else fotoCaja.hidden = true;

    function abrir() {
      if (sobre.classList.contains('abierto')) return;
      sobre.classList.add('abierto');
      sobre.setAttribute('aria-label', 'Sobre abierto');
      zona.classList.add('abierta');
      const espera = sinMovimiento ? 0 : 2000;
      timers.push(setTimeout(() => {
        zona.classList.add('desvanecida');
        cont.replaceChildren(...parrafos.map((t, i) => {
          const p = crear('p', esPendiente(t) ? 'pendiente' : null, t);
          p.style.animationDelay = `${0.4 + i * 0.9}s`;
          return p;
        }));
        carta.hidden = false;
        lluvia(24);
        timers.push(setTimeout(() => {
          const y = carta.getBoundingClientRect().top + scrollY - 90;
          scrollTo({ top: y, behavior: sinMovimiento ? 'auto' : 'smooth' });
        }, 900));
        const fin = (0.4 + parrafos.length * 0.9 + 0.6) * 1000;
        timers.push(setTimeout(() => { fotoCaja.classList.add('visible'); lluvia(36); }, sinMovimiento ? 0 : fin));
      }, espera));
    }

    function reiniciar() {
      timers.forEach(clearTimeout); timers = [];
      sobre.classList.remove('abierto');
      sobre.setAttribute('aria-label', 'Abrir el sobre');
      zona.classList.remove('abierta', 'desvanecida');
      carta.hidden = true;
      fotoCaja.classList.remove('visible');
      $('#lluviaCorazones').replaceChildren();
    }

    sobre.addEventListener('click', abrir);
    return { reiniciar };
  })();

  /* =========================================================
     Pantalla final
     ========================================================= */
  fondoConFoto($('#finalFondo'), C.final.foto, 'Pantalla final');
  const finalLineas = $('#finalLineas');
  (C.final.lineas || []).forEach((t, i) => {
    const p = crear('p', 'final__linea revelar');
    ponerTexto(p, t, `Pantalla final · línea ${i + 1}`);
    p.style.transitionDelay = `${0.3 + i * 0.5}s`;
    finalLineas.appendChild(p);
  });
  $('#btnVolver').style.transitionDelay = `${0.3 + (C.final.lineas || []).length * 0.5}s`;

  function revivir() {
    abrirMenu(false);
    Carta.reiniciar();
    Sorpresa.reiniciar();
    $$('.revelar, .polaroid').forEach((el) => el.classList.remove('visible'));
    // Reiniciar las animaciones de la pantalla inicial
    $$('.intro__contenido, .intro__contenido *, .intro__brillo').forEach((el) => {
      el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    });
    intro.classList.remove('abriendo', 'abierto', 'oculto');
    body.classList.add('bloqueado');
    body.classList.remove('revelado');
    const html = document.documentElement;
    html.style.scrollBehavior = 'auto';
    scrollTo(0, 0);
    html.style.scrollBehavior = '';
    particulasFinal.detener();
    particulasIntro.iniciar();
    $('#btnDescubrir').focus({ preventScroll: true });
  }
  $('#btnVolver').addEventListener('click', revivir);

  /* =========================================================
     Apariciones suaves al hacer scroll
     ========================================================= */
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  $$('.revelar, .polaroid').forEach((el) => observador.observe(el));

  /* Aviso en consola con lo que falta completar */
  setTimeout(() => {
    if (pendientes.size) console.info('❤ Espacios por completar:\n- ' + Array.from(pendientes).join('\n- '));
  }, 3000);
})();
