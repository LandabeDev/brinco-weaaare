/*
 * BRINCO · opciones de accesibilidad
 *
 * El menú de Opciones: teclas, velocidad, volumen, menos movimiento, alto
 * contraste, texto grande, ocultar el tiempo y las ayudas (salto extra,
 * invencible). Se guarda en el navegador (localStorage) y se abre desde el
 * título y desde la pausa.
 *
 * Las mecánicas pueden leer las opciones en Juego.opciones
 * (por ejemplo, Juego.opciones.altoContraste) y Juego.movimientoReducido().
 */
(function () {
  const CLAVE = "brinco-opciones";
  const CONTROLES_BASE = JSON.parse(JSON.stringify(Juego.controles));
  const NOMBRES_ACCION = {
    izquierda: "Ir a la izquierda",
    derecha: "Ir a la derecha",
    saltar: "Saltar",
    reintentar: "Reintentar",
    pausa: "Pausa",
  };
  // Teclas que no se pueden asignar: Esc cancela y Tab sirve para moverse por los menús
  const RESERVADAS = ["Escape", "Tab"];

  const $ = (id) => document.getElementById(id);
  let accionEsperando = null; // acción a la que se está cambiando la tecla
  let teclasPropias = {}; // { saltar: "KeyJ", … }

  // --- Guardar y cargar -------------------------------------------------------

  function cargar() {
    let guardado = null;
    try {
      guardado = JSON.parse(localStorage.getItem(CLAVE));
    } catch (e) {
      /* sin localStorage: valen las opciones por defecto */
    }
    // Si la persona pide menos movimiento en su sistema, se respeta desde el principio
    const prefiere = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    Juego.opciones.reducirMovimiento = !!prefiere;
    if (guardado && typeof guardado === "object") {
      Object.keys(Juego.opciones).forEach((k) => {
        if (k in guardado) Juego.opciones[k] = guardado[k];
      });
      teclasPropias = guardado.teclas || {};
    }
    aplicarTeclas();
  }

  function guardar() {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(Object.assign({}, Juego.opciones, { teclas: teclasPropias })));
    } catch (e) {
      /* no pasa nada si no se puede guardar */
    }
  }

  // --- Teclas -----------------------------------------------------------------

  // Cada acción tiene sus teclas de siempre; la que elijas se añade la primera
  // y deja de hacer cualquier otra cosa.
  function aplicarTeclas() {
    const controles = JSON.parse(JSON.stringify(CONTROLES_BASE));
    Object.entries(teclasPropias).forEach(([accion, codigo]) => {
      if (!controles[accion]) return;
      Object.keys(controles).forEach((otra) => {
        controles[otra] = controles[otra].filter((c) => c !== codigo);
      });
      controles[accion] = [codigo].concat(controles[accion]);
    });
    Juego.controles = controles;
  }

  function nombreTecla(codigo) {
    const especiales = {
      Space: "Espacio",
      ArrowLeft: "←",
      ArrowRight: "→",
      ArrowUp: "↑",
      ArrowDown: "↓",
      Escape: "Esc",
      Enter: "Intro",
      ShiftLeft: "Mayús izquierda",
      ShiftRight: "Mayús derecha",
      ControlLeft: "Ctrl izquierda",
      ControlRight: "Ctrl derecha",
      AltLeft: "Alt",
      Backspace: "Borrar",
    };
    if (especiales[codigo]) return especiales[codigo];
    if (codigo.startsWith("Key")) return codigo.slice(3);
    if (codigo.startsWith("Digit")) return codigo.slice(5);
    if (codigo.startsWith("Numpad")) return "Teclado numérico " + codigo.slice(6);
    return codigo;
  }
  Juego.nombreTecla = nombreTecla;

  function teclasDe(accion) {
    return Juego.controles[accion].map(nombreTecla).join(" o ");
  }

  function pintarControles() {
    const lista = $("lista-controles");
    lista.innerHTML = "";
    Object.keys(NOMBRES_ACCION).forEach((accion) => {
      const li = document.createElement("li");
      const texto = document.createElement("span");
      texto.id = "control-" + accion;
      const esperando = accionEsperando === accion;
      texto.textContent = `${NOMBRES_ACCION[accion]}: ${esperando ? "pulsa una tecla… (Esc para cancelar)" : teclasDe(accion)}`;
      const boton = document.createElement("button");
      boton.type = "button";
      boton.className = "secundario";
      boton.textContent = "Cambiar";
      boton.setAttribute("aria-describedby", texto.id);
      boton.addEventListener("click", () => {
        accionEsperando = accion;
        pintarControles();
        enfocarBotonDe(accion);
        Juego.anunciar(`Pulsa la tecla nueva para ${NOMBRES_ACCION[accion].toLowerCase()}. Esc para cancelar.`);
      });
      li.append(texto, boton);
      lista.append(li);
    });
    actualizarAyuda();
  }

  function enfocarBotonDe(accion) {
    const indice = Object.keys(NOMBRES_ACCION).indexOf(accion);
    const boton = $("lista-controles").querySelectorAll("button")[indice];
    if (boton) boton.focus();
  }

  // Captura la tecla nueva antes de que el juego la use
  addEventListener(
    "keydown",
    (e) => {
      if (Juego.estado !== "opciones") return;
      if (accionEsperando) {
        e.preventDefault();
        e.stopImmediatePropagation();
        const accion = accionEsperando;
        accionEsperando = null;
        if (e.code === "Escape") {
          Juego.anunciar("Cambio cancelado.");
        } else if (RESERVADAS.includes(e.code)) {
          Juego.anunciar(`${nombreTecla(e.code)} no se puede usar. Elige otra tecla.`);
        } else {
          Object.keys(teclasPropias).forEach((a) => {
            if (teclasPropias[a] === e.code) delete teclasPropias[a];
          });
          teclasPropias[accion] = e.code;
          aplicarTeclas();
          guardar();
          Juego.anunciar(`${NOMBRES_ACCION[accion]}: ${teclasDe(accion)}.`);
        }
        pintarControles();
        enfocarBotonDe(accion);
        return;
      }
      if (e.code === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        cerrar();
      }
    },
    true
  );

  // --- Abrir y cerrar ----------------------------------------------------------

  let estadoAnterior = "titulo";
  function abrir() {
    estadoAnterior = Juego.estado;
    Juego.estado = "opciones";
    Juego.teclas = {};
    sincronizarFormulario();
    pintarControles();
    Juego.actualizarPantallas();
    $("titulo-opciones").focus();
  }
  function cerrar() {
    accionEsperando = null;
    Juego.estado = estadoAnterior;
    Juego.actualizarPantallas();
    $(estadoAnterior === "pausa" ? "boton-abrir-opciones-pausa" : "boton-abrir-opciones").focus();
  }
  Juego.abrirOpciones = abrir;

  // --- Formulario -----------------------------------------------------------------

  const CASILLAS = [
    "saltoExtra",
    "invencible",
    "enemigosLentos",
    "agarreHielo",
    "subtitulos",
    "reducirMovimiento",
    "altoContraste",
    "textoGrande",
    "ocultarTiempo",
  ];
  const DESPLEGABLES = ["velocidad", "fuerzaViento"]; // valores numéricos

  function sincronizarFormulario() {
    DESPLEGABLES.forEach((k) => ($("op-" + k).value = String(Juego.opciones[k])));
    $("op-volumen").value = Math.round(Juego.opciones.volumen * 100);
    $("op-volumen-valor").textContent = Math.round(Juego.opciones.volumen * 100) + " %";
    CASILLAS.forEach((k) => ($("op-" + k).checked = !!Juego.opciones[k]));
  }

  function aplicarAspecto() {
    const cuerpo = document.body.classList;
    cuerpo.toggle("alto-contraste", !!Juego.opciones.altoContraste);
    cuerpo.toggle("texto-grande", !!Juego.opciones.textoGrande);
    cuerpo.toggle("movimiento-reducido", !!Juego.opciones.reducirMovimiento);
    $("hud-caja-tiempo").hidden = !!Juego.opciones.ocultarTiempo;
    if (!Juego.opciones.subtitulos) $("subtitulos").hidden = true;
  }

  function actualizarAyuda() {
    const texto =
      `${teclasDe("izquierda")} / ${teclasDe("derecha")} para moverte · ` +
      `${teclasDe("saltar")} para saltar · ${teclasDe("reintentar")} para reintentar · ` +
      `${teclasDe("pausa")} para pausar`;
    $("ayuda-teclas").textContent = texto;
    $("lienzo").setAttribute("aria-label", "Pantalla del juego. " + texto + ".");
  }

  function conectar() {
    $("boton-abrir-opciones").addEventListener("click", abrir);
    $("boton-abrir-opciones-pausa").addEventListener("click", abrir);
    $("boton-cerrar-opciones").addEventListener("click", cerrar);

    // Pantalla completa: con el botón o con la tecla F
    const botonCompleta = $("boton-pantalla-completa");
    function alternarPantallaCompleta() {
      if (document.fullscreenElement) {
        document.exitFullscreen();
        return;
      }
      const intento = document.documentElement.requestFullscreen();
      if (intento && intento.catch) intento.catch(() => Juego.anunciar("Este navegador no permite pantalla completa."));
    }
    botonCompleta.addEventListener("click", alternarPantallaCompleta);
    document.addEventListener("fullscreenchange", () => {
      botonCompleta.textContent = document.fullscreenElement ? "Salir de pantalla completa" : "Pantalla completa";
    });
    addEventListener("keydown", (e) => {
      if (e.code === "KeyF" && !e.repeat && ["titulo", "jugando", "pausa"].includes(Juego.estado)) alternarPantallaCompleta();
    });
    $("boton-restaurar-teclas").addEventListener("click", () => {
      teclasPropias = {};
      aplicarTeclas();
      guardar();
      pintarControles();
      Juego.anunciar("Teclas restauradas.");
    });
    DESPLEGABLES.forEach((k) => {
      $("op-" + k).addEventListener("change", (e) => {
        const valor = parseFloat(e.target.value);
        Juego.opciones[k] = isNaN(valor) ? 1 : valor;
        guardar();
      });
    });
    $("op-volumen").addEventListener("input", (e) => {
      Juego.opciones.volumen = parseInt(e.target.value, 10) / 100;
      $("op-volumen-valor").textContent = e.target.value + " %";
      guardar();
    });
    $("op-volumen").addEventListener("change", () => Juego.sonido("moneda")); // para oír cómo queda
    CASILLAS.forEach((k) => {
      $("op-" + k).addEventListener("change", (e) => {
        Juego.opciones[k] = e.target.checked;
        aplicarAspecto();
        guardar();
      });
    });
  }

  // Este archivo se carga al final del <body>, así que el HTML ya está listo
  cargar();
  conectar();
  sincronizarFormulario();
  aplicarAspecto();
  actualizarAyuda();
})();
