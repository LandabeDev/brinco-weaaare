/*
 * BRINCO · el motor del juego
 *
 * Este archivo es de todo el equipo: no lo cambiéis sin avisar a Carlos.
 * Para añadir cosas al juego no hace falta tocarlo. Las escuadras usan:
 *
 *   Juego.registrarNivel({ nombre, mapa, tema })   → añade un nivel
 *   Juego.registrarElemento("T", { ... })          → añade una mecánica nueva
 *   Juego.al("evento", fn)                         → reacciona a lo que pasa
 *   Juego.ajustes                                  → gravedad, velocidad, salto…
 *   Juego.jugadora                                 → posición y velocidad
 *   Juego.sonido("salto")                          → efectos de sonido
 *   Juego.particulas(x, y, color, cantidad)        → explosión de partículas
 *   Juego.morir()  Juego.ganar()                   → acaba la vida o el nivel
 *
 * Eventos: "nivel", "salto", "aterrizar", "moneda", "muerte", "meta", "fotograma".
 * La guía completa, con ejemplos, está en GUIA.md.
 */
(function () {
  const T = 32; // tamaño de una casilla del mapa, en píxeles
  const ANCHO = 960;
  const ALTO = 540;

  const lienzo = document.getElementById("lienzo");
  const ctx = lienzo.getContext("2d");

  // Gama fieltro: la misma en todos los niveles
  const TEMA_BASE = {
    cielo: ["#9CC4C0", "#D8EBE5"],
    montes: ["#7CA6A4", "#638F8C"],
    tierra: "#C8762F",
    hierba: "#8FC9C4",
    madera: "#EDE3CC",
    jugadora: "#8FC9C4",
  };

  const Juego = (window.Juego = {
    T,
    ANCHO,
    ALTO,
    niveles: [],
    elementos: {},
    oyentes: {},
    ajustes: {
      gravedad: 2300,
      velocidad: 270,
      aceleracion: 2600,
      friccion: 3000,
      salto: 760,
      saltosExtra: 0, // pon 1 para doble salto
      coyote: 0.1, // segundos para saltar después de dejar el suelo
      memoriaSalto: 0.12, // segundos que se recuerda una pulsación de salto
    },
    // Opciones de accesibilidad. Las guarda y las muestra motor/opciones.js.
    opciones: {
      velocidad: 1, // 1 normal · 0.75 · 0.5: todo el juego va más lento
      saltoExtra: false, // un salto extra en todos los niveles
      invencible: false, // lo que hace daño (Juego.herir) no mata
      volumen: 0.8, // de 0 a 1
      subtitulos: true, // los sonidos también se ven en pantalla
      reducirMovimiento: false, // sin partículas, temblores ni animaciones de adorno
      altoContraste: false,
      textoGrande: false,
      ocultarTiempo: false,
      enemigosLentos: false, // enemigos y jefe van a la mitad y avisan con más tiempo
      agarreHielo: false, // el hielo no resbala
      fuerzaViento: 1, // 1 · 0.5 · 0: cuánto empuja el viento
    },
    sentidoGravedad: 1, // 1 hacia abajo · -1 al revés (Juego.invertirGravedad())
    // Qué teclas hacen cada cosa. Se pueden cambiar desde Opciones.
    controles: {
      izquierda: ["ArrowLeft", "KeyA"],
      derecha: ["ArrowRight", "KeyD"],
      saltar: ["Space", "ArrowUp", "KeyW"],
      reintentar: ["KeyR"],
      pausa: ["Escape", "KeyP"],
    },
    estado: "titulo", // titulo · jugando · pausa · opciones · nivelSuperado · fin
    nivelActual: 0,
    monedas: 0,
    muertes: 0,
    tiempo: 0,
    jugadora: null,
    cosas: [],
    mapa: [],
    tema: TEMA_BASE,
    camara: { x: 0, y: 0 },
    teclas: {},
  });

  // --- API para las escuadras ---------------------------------------------

  Juego.registrarNivel = function (nivel) {
    Juego.niveles.push(nivel);
  };

  Juego.registrarElemento = function (caracter, definicion) {
    Juego.elementos[caracter] = definicion;
  };

  Juego.al = function (evento, fn) {
    (Juego.oyentes[evento] = Juego.oyentes[evento] || []).push(fn);
  };

  Juego.emitir = function (evento, datos) {
    (Juego.oyentes[evento] || []).forEach((fn) => fn(datos));
  };

  // ¿Está pulsada alguna tecla de esta acción? (izquierda, derecha, saltar…)
  Juego.pulsada = function (accion) {
    return (Juego.controles[accion] || []).some((codigo) => Juego.teclas[codigo]);
  };
  function esTecla(accion, codigo) {
    return (Juego.controles[accion] || []).includes(codigo);
  }

  // Avisa al lector de pantalla (y a quien no ve bien el lienzo).
  Juego.anunciar = function (texto) {
    const zona = document.getElementById("anuncios");
    if (!zona) return;
    zona.textContent = "";
    setTimeout(() => (zona.textContent = texto), 60);
  };

  // ¿Hay que evitar movimiento de adorno? (temblores, partículas, giros…)
  Juego.movimientoReducido = function () {
    return Juego.opciones.reducirMovimiento;
  };

  // Un dato extra en el marcador (llaves, jefe, poderes…). Se borra al cambiar de nivel.
  Juego.marcador = function (id, texto) {
    let caja = document.getElementById("hud-extra-" + id);
    if (!caja) {
      caja = document.createElement("span");
      caja.id = "hud-extra-" + id;
      caja.className = "hud-extra";
      document.getElementById("hud").append(caja);
    }
    caja.textContent = texto;
  };
  Juego.quitarMarcador = function (id) {
    const caja = document.getElementById("hud-extra-" + id);
    if (caja) caja.remove();
  };
  function borrarMarcadores() {
    document.querySelectorAll(".hud-extra").forEach((caja) => caja.remove());
  }

  // Gravedad al revés: la jugadora cae hacia arriba y camina por el techo.
  Juego.invertirGravedad = function () {
    Juego.sentidoGravedad *= -1;
    const j = Juego.jugadora;
    j.vy *= 0.3;
    j.enSuelo = false;
    j.coyote = 0;
    Juego.emitir("gravedad", Juego.sentidoGravedad);
  };

  // --- Sonido (sin archivos: se fabrica con el navegador) -----------------

  let audio = null;
  const SONIDOS = {
    salto: [520, 880, 0.12, "square"],
    moneda: [988, 1319, 0.1, "square"],
    muerte: [300, 80, 0.35, "sawtooth"],
    meta: [523, 1047, 0.5, "triangle"],
    rebote: [300, 1200, 0.18, "sine"],
    golpe: [180, 90, 0.12, "square"],
    bandera: [660, 990, 0.2, "triangle"],
  };
  // Lo que se ve en pantalla cuando suena algo (si suena, también se ve).
  Juego.textosSonido = {
    salto: "♪ salto",
    moneda: "♪ ¡tlin! moneda",
    muerte: "♪ ¡ay!",
    meta: "♪ ¡tachán! meta",
    rebote: "♪ ¡boing!",
    golpe: "♪ ¡pum!",
    bandera: "♪ ¡bandera de control!",
  };
  let temporizadorSubtitulo = null;
  function mostrarSonido(nombre) {
    const caja = document.getElementById("subtitulos");
    if (!caja || !Juego.opciones.subtitulos) return;
    caja.textContent = Juego.textosSonido[nombre] || "♪ " + nombre;
    caja.hidden = false;
    clearTimeout(temporizadorSubtitulo);
    temporizadorSubtitulo = setTimeout(() => (caja.hidden = true), 1200);
  }

  // Un sonido nuevo para vuestra mecánica, con su texto en pantalla:
  // Juego.registrarSonido("crac", [400, 90, 0.25, "sawtooth"], "♪ ¡crac!")
  // [frecuencia al empezar, frecuencia al acabar, segundos, tipo de onda]
  Juego.registrarSonido = function (nombre, datos, texto) {
    SONIDOS[nombre] = datos;
    if (texto) Juego.textosSonido[nombre] = texto;
  };

  Juego.sonido = function (nombre) {
    mostrarSonido(nombre);
    const volumen = Juego.opciones.volumen;
    if (!(volumen > 0)) return;
    try {
      audio = audio || new AudioContext();
      const [desde, hasta, dura, tipo] = SONIDOS[nombre] || SONIDOS.salto;
      const osc = audio.createOscillator();
      const vol = audio.createGain();
      osc.type = tipo;
      osc.frequency.setValueAtTime(desde, audio.currentTime);
      osc.frequency.exponentialRampToValueAtTime(hasta, audio.currentTime + dura);
      vol.gain.setValueAtTime(0.1 * volumen, audio.currentTime);
      vol.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dura);
      osc.connect(vol).connect(audio.destination);
      osc.start();
      osc.stop(audio.currentTime + dura);
    } catch (e) {
      /* sin sonido, sin drama */
    }
  };

  // --- Partículas ------------------------------------------------------------

  const particulas = [];
  Juego.particulas = function (x, y, color, cantidad = 12) {
    if (Juego.movimientoReducido()) return;
    for (let i = 0; i < cantidad; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 80 + Math.random() * 220;
      particulas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, vida: 0.6, color });
    }
  };

  // --- Mapa ------------------------------------------------------------------

  const SOLIDOS = "#";
  const PLATAFORMAS = "="; // se atraviesan desde abajo

  function casilla(cx, cy) {
    if (cy < 0) return ".";
    const fila = Juego.mapa[cy];
    if (!fila) return ".";
    return fila[cx] || ".";
  }
  Juego.casilla = casilla;

  function cargarNivel(indice) {
    const nivel = Juego.niveles[indice];
    Juego.nivelActual = indice;
    Juego.tema = Object.assign({}, TEMA_BASE, nivel.tema || {});
    Juego.mapa = nivel.mapa.map((fila) => fila.split(""));
    Juego.cosas = [];
    let inicio = { x: 2, y: 2 };
    Juego.mapa.forEach((fila, cy) => {
      fila.forEach((c, cx) => {
        if (c === "@") {
          inicio = { x: cx, y: cy };
          fila[cx] = ".";
        } else if (Juego.elementos[c]) {
          const def = Juego.elementos[c];
          const cosa = Object.assign(
            { x: cx * T, y: cy * T, w: T, h: T, tipo: c, def, viva: true },
            def.crear ? def.crear(cx * T, cy * T) : {}
          );
          Juego.cosas.push(cosa);
          fila[cx] = ".";
        }
      });
    });
    Juego.inicio = { x: inicio.x * T + 5, y: inicio.y * T + 4 };
    borrarMarcadores();
    reaparecer();
    Juego.tiempoNivel = 0;
    Juego.estado = "jugando";
    actualizarPantallas();
    Juego.anunciar(`Nivel ${indice + 1} de ${Juego.niveles.length}: ${nivel.nombre}.`);
    Juego.emitir("nivel", nivel);
  }
  Juego.cargarNivel = cargarNivel;

  function reaparecer() {
    Juego.sentidoGravedad = 1; // siempre se vuelve con la gravedad normal
    Juego.jugadora = {
      x: Juego.inicio.x,
      y: Juego.inicio.y,
      w: 22,
      h: 28,
      vx: 0,
      vy: 0,
      enSuelo: false,
      mira: 1,
      coyote: 0,
      memoriaSalto: 0,
      saltosHechos: 0,
      estira: 1, // para la animación de estirarse y aplastarse
      sobre: null,
      gracia: 1, // segundos a salvo de Juego.herir() al aparecer
    };
    Juego.camara.x = Math.max(0, Juego.jugadora.x - ANCHO / 2);
  }

  // --- Acciones ---------------------------------------------------------------

  Juego.morir = function () {
    if (Juego.estado !== "jugando") return;
    const j = Juego.jugadora;
    Juego.muertes += 1;
    Juego.sonido("muerte");
    Juego.particulas(j.x + j.w / 2, j.y + j.h / 2, Juego.tema.jugadora, 24);
    Juego.emitir("muerte", j);
    reaparecer();
    actualizarHud();
    Juego.anunciar(`Has caído. Vuelves a empezar. Caídas: ${Juego.muertes}.`);
  };

  // Para lo que hace daño (pinchos, enemigos…): usad esto en vez de Juego.morir(),
  // así la ayuda «Invencible» funciona también con vuestra mecánica.
  Juego.herir = function () {
    if (Juego.estado !== "jugando") return;
    const j = Juego.jugadora;
    if (j.gracia > 0) return; // recién aparecida: un momento a salvo
    if (!Juego.opciones.invencible) return Juego.morir();
    if (j.tocada > 0) return;
    j.tocada = 0.4; // un momento sin repetir el aviso
    // Rebota hacia arriba: así sale de un foso con pinchos en vez de caer
    Juego.saltar(Juego.ajustes.salto);
    j.rebotando = true; // este salto no se acorta al soltar la tecla
    Juego.sonido("golpe");
  };

  Juego.ganar = function () {
    if (Juego.estado !== "jugando") return;
    const nivel = Juego.niveles[Juego.nivelActual];
    Juego.sonido("meta");
    Juego.emitir("meta", nivel);
    Juego.estado = Juego.nivelActual + 1 < Juego.niveles.length ? "nivelSuperado" : "fin";
    actualizarPantallas();
    Juego.anunciar(
      Juego.estado === "fin"
        ? "¡Lo has terminado todo! " + resumenFinal()
        : `¡${nivel.nombre} superado! Siguiente: ${Juego.niveles[Juego.nivelActual + 1].nombre}.`
    );
  };

  // Ayuda: pasar al siguiente nivel sin terminar este.
  Juego.saltarNivel = function () {
    if (Juego.nivelActual + 1 < Juego.niveles.length) {
      cargarNivel(Juego.nivelActual + 1);
    } else {
      Juego.estado = "fin";
      actualizarPantallas();
      Juego.anunciar("¡Lo has terminado todo! " + resumenFinal());
    }
  };

  Juego.sumarMonedas = function (n = 1) {
    Juego.monedas += n;
    actualizarHud();
  };

  Juego.saltar = function (fuerza) {
    const j = Juego.jugadora;
    j.vy = -(fuerza || Juego.ajustes.salto) * Juego.sentidoGravedad;
    j.enSuelo = false;
    j.coyote = 0;
    if (!Juego.movimientoReducido()) j.estira = 1.35;
  };

  // --- Colisiones ----------------------------------------------------------------

  function chocan(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }
  Juego.chocan = chocan;

  function solidosCerca(caja) {
    const lista = [];
    const x0 = Math.floor(caja.x / T) - 1;
    const x1 = Math.floor((caja.x + caja.w) / T) + 1;
    const y0 = Math.floor(caja.y / T) - 1;
    const y1 = Math.floor((caja.y + caja.h) / T) + 1;
    for (let cy = y0; cy <= y1; cy++) {
      for (let cx = x0; cx <= x1; cx++) {
        const c = casilla(cx, cy);
        if (SOLIDOS.includes(c)) lista.push({ x: cx * T, y: cy * T, w: T, h: T, unaDireccion: false });
        if (PLATAFORMAS.includes(c)) lista.push({ x: cx * T, y: cy * T, w: T, h: 10, unaDireccion: true });
      }
    }
    Juego.cosas.forEach((c) => {
      // cosa.solido = false hace que una cosa sólida deje de serlo un rato (suelo roto…)
      if (c.viva && c.def.solido && c.solido !== false) lista.push(Object.assign(c, { unaDireccion: !!c.def.unaDireccion }));
    });
    return lista;
  }

  function moverJugadora(dt) {
    const j = Juego.jugadora;
    const a = Juego.ajustes;
    const izq = Juego.pulsada("izquierda");
    const der = Juego.pulsada("derecha");
    const saltosExtra = a.saltosExtra + (Juego.opciones.saltoExtra ? 1 : 0);
    j.tocada = Math.max(0, (j.tocada || 0) - dt);
    j.gracia = Math.max(0, (j.gracia || 0) - dt);
    const direccion = (der ? 1 : 0) - (izq ? 1 : 0);

    // Correr con aceleración y frenar con fricción
    if (direccion) {
      j.vx += direccion * a.aceleracion * dt;
      j.mira = direccion;
    } else {
      const freno = a.friccion * dt;
      j.vx = Math.abs(j.vx) <= freno ? 0 : j.vx - Math.sign(j.vx) * freno;
    }
    j.vx = Math.max(-a.velocidad, Math.min(a.velocidad, j.vx));

    // Salto con tiempo de coyote y memoria de pulsación
    j.coyote = j.enSuelo ? a.coyote : Math.max(0, j.coyote - dt);
    j.memoriaSalto = Math.max(0, j.memoriaSalto - dt);
    if (j.memoriaSalto > 0) {
      if (j.coyote > 0) {
        j.saltosHechos = 0;
        Juego.saltar();
        j.memoriaSalto = 0;
        Juego.sonido("salto");
        Juego.emitir("salto", j);
      } else if (j.saltosHechos < saltosExtra) {
        j.saltosHechos += 1;
        Juego.saltar(a.salto * 0.9);
        j.memoriaSalto = 0;
        Juego.sonido("salto");
        Juego.particulas(j.x + j.w / 2, j.y + j.h, "#FFFFFF", 8);
        Juego.emitir("salto", j);
      }
    }

    // g = 1 si la gravedad tira hacia abajo, -1 si está al revés.
    // «vy * g» es la velocidad medida hacia el suelo, sea cual sea el suelo.
    const g = Juego.sentidoGravedad;

    // Salto más corto si se suelta la tecla
    const saltando = Juego.pulsada("saltar");
    if (j.vy * g >= 0) j.rebotando = false;
    if (!saltando && j.vy * g < -200 && !j.rebotando) j.vy += a.gravedad * 1.2 * dt * g;

    j.vy = Math.max(-1400, Math.min(j.vy + a.gravedad * dt * g, 1400));

    // Si va encima de algo que se mueve, se mueve con ello
    if (j.sobre && j.sobre.dx) j.x += j.sobre.dx;

    // Mover en horizontal y resolver choques
    j.x += j.vx * dt;
    // No se puede salir del mapa por los lados (ni saltando por encima)
    const anchoMapa = Math.max(...Juego.mapa.map((f) => f.length)) * T;
    if (j.x < 0 || j.x + j.w > anchoMapa) {
      j.x = Math.max(0, Math.min(anchoMapa - j.w, j.x));
      j.vx = 0;
    }
    for (const s of solidosCerca(j)) {
      if (s.unaDireccion || !chocan(j, s)) continue;
      if (j.vx > 0) j.x = s.x - j.w;
      else if (j.vx < 0) j.x = s.x + s.w;
      j.vx = 0;
    }

    // Mover en vertical y resolver choques
    const yAntes = j.y;
    j.y += j.vy * dt;
    const estabaEnSuelo = j.enSuelo;
    j.enSuelo = false;
    j.sobre = null;
    for (const s of solidosCerca(j)) {
      if (!chocan(j, s)) continue;
      if (s.unaDireccion) {
        // Las plataformas que se atraviesan solo sostienen con la gravedad normal
        if (g > 0 && j.vy >= 0 && yAntes + j.h <= s.y + 4) {
          j.y = s.y - j.h;
          j.vy = 0;
          j.enSuelo = true;
          j.sobre = s;
        }
        continue;
      }
      if (j.vy > 0) j.y = s.y - j.h; // choca por arriba de la casilla
      else if (j.vy < 0) j.y = s.y + s.h; // choca por debajo
      if (j.vy * g > 0) {
        // iba hacia «su» suelo: ha aterrizado
        j.enSuelo = true;
        j.sobre = s;
      }
      j.vy = 0;
    }
    if (j.enSuelo && !estabaEnSuelo) {
      if (!Juego.movimientoReducido()) j.estira = 0.7;
      Juego.emitir("aterrizar", j);
    }
    j.estira += (1 - j.estira) * Math.min(1, dt * 12);

    // Caerse del mapa
    if (j.y > Juego.mapa.length * T + 200 || j.y < -400) Juego.morir();
  }

  // --- Bucle --------------------------------------------------------------------

  let ultimo = performance.now();
  function bucle(ahora) {
    // La opción «velocidad del juego» hace que todo vaya más despacio
    const dt = Math.min(0.033, (ahora - ultimo) / 1000) * (Juego.opciones.velocidad || 1);
    ultimo = ahora;
    if (Juego.estado === "jugando") actualizar(dt);
    actualizarParticulas(dt);
    dibujar(ahora / 1000);
    requestAnimationFrame(bucle);
  }

  function actualizar(dt) {
    Juego.tiempo += dt;
    Juego.tiempoNivel += dt;
    Juego.cosas.forEach((c) => {
      const antes = { x: c.x, y: c.y };
      if (c.viva && c.def.actualizar) c.def.actualizar(c, dt, Juego);
      c.dx = c.x - antes.x;
      c.dy = c.y - antes.y;
    });
    moverJugadora(dt);
    const j = Juego.jugadora;
    Juego.cosas.forEach((c) => {
      // Si ya ha muerto en este fotograma, no se cuenta otra vez con el pincho de al lado
      if (!c.viva || !c.def.tocar || Juego.jugadora !== j) return;
      const margen = { x: j.x - 1, y: j.y - 1, w: j.w + 2, h: j.h + 2 };
      if (chocan(margen, c)) c.def.tocar(c, j, Juego);
    });
    Juego.emitir("fotograma", dt);

    // Cámara suave
    const anchoMapa = Math.max(...Juego.mapa.map((f) => f.length)) * T;
    const altoMapa = Juego.mapa.length * T;
    const objetivoX = Math.max(0, Math.min(anchoMapa - ANCHO, j.x - ANCHO * 0.4));
    const objetivoY = Math.max(0, Math.min(altoMapa - ALTO, j.y - ALTO * 0.55));
    Juego.camara.x += (objetivoX - Juego.camara.x) * Math.min(1, dt * 6);
    Juego.camara.y += (objetivoY - Juego.camara.y) * Math.min(1, dt * 6);
    if (Math.floor(Juego.tiempo * 10) % 2 === 0) actualizarHud();
  }

  function actualizarParticulas(dt) {
    for (let i = particulas.length - 1; i >= 0; i--) {
      const p = particulas[i];
      p.vida -= dt;
      p.vy += 900 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.vida <= 0) particulas.splice(i, 1);
    }
  }

  // --- Dibujo ---------------------------------------------------------------------

  function dibujar(t) {
    const tema = Juego.tema;
    const contraste = Juego.opciones.altoContraste;
    const quieto = Juego.movimientoReducido();
    // Con movimiento reducido, las animaciones de adorno se quedan quietas
    if (quieto) t = 0;
    const cielo = ctx.createLinearGradient(0, 0, 0, ALTO);
    cielo.addColorStop(0, contraste ? "#05060F" : tema.cielo[0]);
    cielo.addColorStop(1, contraste ? "#05060F" : tema.cielo[1]);
    ctx.fillStyle = cielo;
    ctx.fillRect(0, 0, ANCHO, ALTO);

    // Montes al fondo, que se mueven más despacio (paralaje).
    // En alto contraste no se dibujan, para que nada distraiga.
    if (!contraste) [quieto ? 0 : 0.2, quieto ? 0 : 0.45].forEach((lento, i) => {
      ctx.fillStyle = tema.montes[i];
      ctx.beginPath();
      ctx.moveTo(0, ALTO);
      for (let x = 0; x <= ANCHO; x += 20) {
        const mundo = x + Juego.camara.x * lento;
        const alto = 120 + i * 60 + Math.sin(mundo / (160 - i * 50)) * (40 + i * 10) + Math.sin(mundo / 57) * 12;
        ctx.lineTo(x, ALTO - alto);
      }
      ctx.lineTo(ANCHO, ALTO);
      ctx.fill();
    });

    if (!Juego.mapa.length) return;
    ctx.save();
    ctx.translate(-Math.round(Juego.camara.x), -Math.round(Juego.camara.y));

    // Casillas
    const x0 = Math.floor(Juego.camara.x / T) - 1;
    const x1 = x0 + Math.ceil(ANCHO / T) + 2;
    const y0 = Math.floor(Juego.camara.y / T) - 1;
    const y1 = y0 + Math.ceil(ALTO / T) + 2;
    for (let cy = y0; cy <= y1; cy++) {
      for (let cx = x0; cx <= x1; cx++) {
        const c = casilla(cx, cy);
        const x = cx * T;
        const y = cy * T;
        if (c === "#") {
          ctx.fillStyle = Juego.fieltro.estilo(tema.tierra);
          ctx.fillRect(x, y, T, T);
          ctx.fillStyle = "rgba(0,0,0,0.08)";
          ctx.fillRect(x + 6, y + 14, 4, 4);
          ctx.fillRect(x + 20, y + 22, 5, 5);
          if (casilla(cx, cy - 1) !== "#") {
            ctx.fillStyle = Juego.fieltro.estilo(tema.hierba);
            ctx.fillRect(x, y, T, 9);
            ctx.fillRect(x + 4, y + 9, 6, 3);
            ctx.fillRect(x + 18, y + 9, 8, 3);
            if (contraste) {
              ctx.fillStyle = "#FFFFFF";
              ctx.fillRect(x, y, T, 3); // borde blanco: aquí se pisa
            }
          }
        } else if (c === "=") {
          ctx.fillStyle = Juego.fieltro.estilo(tema.madera);
          ctx.fillRect(x, y, T, 10);
          ctx.fillStyle = "rgba(0,0,0,0.18)";
          ctx.fillRect(x, y + 7, T, 3);
          if (contraste) {
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(x, y, T, 3);
          }
        }
      }
    }

    // Cosas (monedas, pinchos, mecánicas de las escuadras…)
    Juego.cosas.forEach((c) => {
      if (c.viva && c.def.dibujar) {
        ctx.save();
        c.def.dibujar(ctx, c, t, Juego);
        ctx.restore();
      }
    });

    dibujarJugadora(t);

    particulas.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.vida / 0.6);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - 3, p.y - 3, 6, 6);
    });
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function dibujarJugadora(t) {
    const j = Juego.jugadora;
    if (!j) return;
    // Con la gravedad al revés se dibuja boca abajo (sin girar la cámara)
    if (Juego.sentidoGravedad < 0) {
      ctx.save();
      ctx.translate(0, j.y + j.h / 2);
      ctx.scale(1, -1);
      ctx.translate(0, -(j.y + j.h / 2));
    }
    dibujarCuerpo(j);
    if (Juego.sentidoGravedad < 0) ctx.restore();
  }

  function dibujarCuerpo(j) {
    // Si hay un dibujo propio del personaje (motor/fieltro-dibujo.js), se usa ese
    if (Juego.dibujarJugadora) return Juego.dibujarJugadora(ctx, j, Juego.movimientoReducido());
    const cx = j.x + j.w / 2;
    const base = j.y + j.h;
    const ancho = j.w * (2 - j.estira) * 1.1;
    const alto = j.h * j.estira;
    ctx.fillStyle = "rgba(0,0,0,0.15)";
    ctx.beginPath();
    ctx.ellipse(cx, base + 2, ancho / 2, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = Juego.tema.jugadora;
    ctx.beginPath();
    ctx.roundRect(cx - ancho / 2, base - alto, ancho, alto, 10);
    ctx.fill();
    if (Juego.opciones.altoContraste) {
      // Contorno doble para que la jugadora se vea sobre cualquier fondo
      ctx.lineWidth = 5;
      ctx.strokeStyle = "#000000";
      ctx.stroke();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "#FFFFFF";
      ctx.stroke();
    }
    // Se aclara (sin parpadear) un momento cuando la ayuda «Invencible» la protege
    if (j.tocada > 0) {
      ctx.fillStyle = "rgba(255,255,255,0.5)";
      ctx.fill();
    }
    // Ojos que miran hacia donde corre
    const ojoY = base - alto * 0.68;
    [-5, 5].forEach((dx) => {
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(cx + dx + j.mira * 3, ojoY, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#222222";
      ctx.beginPath();
      ctx.arc(cx + dx + j.mira * 4.5, ojoY + (j.vy > 100 ? 1.5 : 0), 2.2, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // --- Interfaz: marcador y pantallas ---------------------------------------

  function formatoTiempo(s) {
    const m = Math.floor(s / 60);
    return m + ":" + String(Math.floor(s % 60)).padStart(2, "0");
  }
  Juego.formatoTiempo = formatoTiempo;

  function actualizarHud() {
    const nivel = Juego.niveles[Juego.nivelActual];
    document.getElementById("hud-nivel").textContent = nivel ? nivel.nombre : "";
    document.getElementById("hud-monedas").textContent = Juego.monedas;
    document.getElementById("hud-muertes").textContent = Juego.muertes;
    document.getElementById("hud-tiempo").textContent = formatoTiempo(Juego.tiempo);
  }

  function resumenFinal() {
    const n = Juego.niveles.length;
    return `${n} ${n === 1 ? "nivel" : "niveles"} · ${Juego.monedas} monedas · ${Juego.muertes} caídas · ${formatoTiempo(Juego.tiempo)}`;
  }

  function actualizarPantallas() {
    const pantallas = {
      titulo: "pantalla-titulo",
      pausa: "pantalla-pausa",
      opciones: "pantalla-opciones",
      ayuda: "pantalla-ayuda",
      nivelSuperado: "pantalla-nivel",
      fin: "pantalla-fin",
    };
    Object.entries(pantallas).forEach(([estado, id]) => {
      document.getElementById(id).hidden = Juego.estado !== estado;
    });
    document.getElementById("hud").hidden = ["titulo", "opciones", "ayuda"].includes(Juego.estado);
    if (Juego.estado === "nivelSuperado") {
      document.getElementById("nivel-superado-nombre").textContent = Juego.niveles[Juego.nivelActual].nombre;
      document.getElementById("nivel-siguiente-nombre").textContent = Juego.niveles[Juego.nivelActual + 1].nombre;
    }
    if (Juego.estado === "fin") {
      document.getElementById("fin-resumen").textContent = resumenFinal();
    }
    const visible = document.querySelector(".pantalla:not([hidden]) button");
    if (visible) visible.focus();
    else if (Juego.estado === "jugando") lienzo.focus();
    actualizarHud();
  }
  Juego.actualizarPantallas = actualizarPantallas;

  // --- Teclado --------------------------------------------------------------------

  addEventListener("keydown", (e) => {
    const deJuego = Object.values(Juego.controles).some((lista) => lista.includes(e.code));
    if (Juego.estado === "jugando" && (deJuego || e.code.startsWith("Arrow") || e.code === "Space")) e.preventDefault();
    if (e.repeat) return;
    Juego.teclas[e.code] = true;
    if (Juego.estado === "jugando") {
      if (esTecla("saltar", e.code)) Juego.jugadora.memoriaSalto = Juego.ajustes.memoriaSalto;
      if (esTecla("reintentar", e.code)) Juego.morir();
      if (esTecla("pausa", e.code) || e.code === "Escape") {
        Juego.estado = "pausa";
        actualizarPantallas();
        Juego.anunciar("Pausa.");
      }
    } else if (Juego.estado === "pausa" && (esTecla("pausa", e.code) || e.code === "Escape")) {
      Juego.continuar();
    }
  });
  addEventListener("keyup", (e) => (Juego.teclas[e.code] = false));
  // Si la ventana pierde el foco, se sueltan todas las teclas (que no siga corriendo sola)
  addEventListener("blur", () => (Juego.teclas = {}));

  // --- Botones de las pantallas ------------------------------------------------------

  Juego.empezar = function () {
    Juego.monedas = 0;
    Juego.muertes = 0;
    Juego.tiempo = 0;
    cargarNivel(0);
  };
  Juego.siguienteNivel = function () {
    cargarNivel(Juego.nivelActual + 1);
  };
  // Desde el selector de niveles: empieza ese nivel con las estadísticas a cero
  Juego.elegirNivel = function (indice) {
    Juego.monedas = 0;
    Juego.muertes = 0;
    Juego.tiempo = 0;
    cargarNivel(indice);
  };
  Juego.continuar = function () {
    Juego.estado = "jugando";
    actualizarPantallas();
    lienzo.focus();
  };
  Juego.abrirAyuda = function () {
    Juego.estado = "ayuda";
    actualizarPantallas();
    document.getElementById("titulo-ayuda").focus();
  };
  Juego.irAlTitulo = function () {
    Juego.estado = "titulo";
    Juego.mapa = [];
    actualizarPantallas();
  };

  Juego.arrancar = function () {
    document.getElementById("boton-empezar").addEventListener("click", Juego.empezar);
    document.getElementById("boton-siguiente").addEventListener("click", Juego.siguienteNivel);
    document.getElementById("boton-continuar").addEventListener("click", Juego.continuar);
    document.getElementById("boton-saltar-nivel").addEventListener("click", Juego.saltarNivel);
    document.getElementById("boton-titulo").addEventListener("click", Juego.irAlTitulo);
    document.getElementById("boton-inicio-nivel").addEventListener("click", Juego.irAlTitulo);
    document.getElementById("boton-inicio-fin").addEventListener("click", Juego.irAlTitulo);
    document.getElementById("boton-ayuda").addEventListener("click", Juego.abrirAyuda);
    document.getElementById("boton-cerrar-ayuda").addEventListener("click", Juego.irAlTitulo);
    document.getElementById("boton-otra").addEventListener("click", Juego.empezar);
    const lista = document.getElementById("lista-niveles");
    lista.textContent = "";
    Juego.niveles.forEach((nivel, i) => {
      const boton = document.createElement("button");
      boton.type = "button";
      boton.className = "secundario nivel-boton";
      boton.textContent = `${i + 1}. ${nivel.nombre}`;
      boton.addEventListener("click", () => Juego.elegirNivel(i));
      lista.append(boton);
    });
    if (Juego.niveles.length && location.hash.startsWith("#nivel=")) {
      cargarNivel(Math.min(Juego.niveles.length - 1, parseInt(location.hash.slice(7), 10) - 1));
    } else {
      actualizarPantallas();
    }
    requestAnimationFrame(bucle);
  };
})();
