/*
 * MECÁNICA · Viento que empuja (letras > y <)
 *
 * Cada casilla > es aire que empuja hacia la derecha, y < hacia la izquierda.
 * El viento va a ráfagas: calma, aviso y ráfaga, siempre al mismo ritmo.
 *
 * Accesibilidad:
 * - Flechas que marcan la dirección siempre, no solo partículas.
 * - Aviso antes de cada ráfaga: las flechas se marcan, aparece «!» y suena
 *   «fiuu» (también escrito). Durante la ráfaga, las flechas se ven fuertes.
 * - Opción «Fuerza del viento»: normal, suave o sin empuje.
 * - Con movimiento reducido, las líneas de viento no se mueven.
 * - La velocidad del juego también lo frena (se usa dt).
 */
(function () {
  const CALMA = 2.5; // segundos de calma
  const AVISO = 1.5; // segundos de aviso antes de la ráfaga
  const RAFAGA = 2; // segundos que sopla
  const EMPUJE = 220; // píxeles por segundo (la jugadora corre a 270)

  Juego.registrarSonido("aviso-viento", [200, 420, 0.5, "sine"], "♪ fiuu… ¡viene una ráfaga!");
  Juego.registrarSonido("viento", [600, 250, 0.6, "triangle"], "♪ ¡FIUUU! ráfaga de viento");

  function fase() {
    const t = (Juego.tiempoNivel || 0) % (CALMA + AVISO + RAFAGA);
    if (t < CALMA) return "calma";
    if (t < CALMA + AVISO) return "aviso";
    return "rafaga";
  }

  function crearViento(dir) {
    return {
      crear: (x, y) => ({ x, y, w: 32, h: 32, dir }),

      actualizar(v, dt, J) {
        const j = J.jugadora;
        if (fase() !== "rafaga" || !J.chocan(j, v)) return;
        // Solo un empujón por fotograma, aunque toque varias casillas de viento
        if (j.empujadaEn === J.tiempo) return;
        j.empujadaEn = J.tiempo;
        const nuevaX = j.x + v.dir * EMPUJE * J.opciones.fuerzaViento * dt;
        // No la mete dentro de una pared
        const borde = v.dir > 0 ? nuevaX + j.w : nuevaX;
        const columna = Math.floor(borde / J.T);
        for (let fila = Math.floor(j.y / J.T); fila <= Math.floor((j.y + j.h - 1) / J.T); fila++) {
          if (J.casilla(columna, fila) === "#") return;
        }
        j.x = nuevaX;
      },

      dibujar(ctx, v, t, J) {
        const f = fase();
        const contraste = J.opciones.altoContraste;
        const opacidad = f === "rafaga" ? 0.9 : f === "aviso" ? 0.6 : 0.22;
        const color = contraste ? "255,255,255" : "235,248,255";
        ctx.strokeStyle = `rgba(${color},${opacidad})`;
        ctx.fillStyle = `rgba(${color},${opacidad})`;
        ctx.lineWidth = f === "rafaga" ? 3 : 2;
        if (f === "aviso") ctx.setLineDash([4, 3]);
        // Flecha: dice hacia dónde empuja
        const cx = v.x + 16;
        const cy = v.y + 16;
        ctx.beginPath();
        ctx.moveTo(cx - 9 * v.dir, cy);
        ctx.lineTo(cx + 7 * v.dir, cy);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(cx + 11 * v.dir, cy);
        ctx.lineTo(cx + 3 * v.dir, cy - 6);
        ctx.lineTo(cx + 3 * v.dir, cy + 6);
        ctx.fill();
        // Aviso: un «!» encima de la flecha
        if (f === "aviso") {
          ctx.font = "bold 12px sans-serif";
          ctx.textAlign = "center";
          ctx.fillStyle = contraste ? "#FFFFFF" : "#FFD23F";
          ctx.fillText("!", cx, v.y + 8);
        }
        // Ráfaga: líneas que corren (quietas si hay movimiento reducido)
        if (f === "rafaga") {
          const corre = J.movimientoReducido() ? 0 : ((t * 120 * v.dir) % 32 + 32) % 32;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          [6, 26].forEach((dy) => {
            const x0 = v.x + corre;
            ctx.moveTo(x0 - 6, v.y + dy);
            ctx.lineTo(x0 + 6, v.y + dy);
          });
          ctx.stroke();
        }
      },
    };
  }

  Juego.registrarElemento(">", crearViento(1));
  Juego.registrarElemento("<", crearViento(-1));

  // Sonido de aviso y de ráfaga, solo si hay viento cerca de la jugadora
  let faseAntes = "calma";
  let avisado = false;
  Juego.al("fotograma", () => {
    const f = fase();
    if (f === faseAntes) return;
    faseAntes = f;
    const j = Juego.jugadora;
    const cerca = Juego.cosas.some(
      (c) => (c.tipo === ">" || c.tipo === "<") && Math.abs(c.x - j.x) < Juego.ANCHO * 0.6 && Math.abs(c.y - j.y) < Juego.ALTO * 0.6
    );
    if (!cerca) return;
    if (!avisado) {
      avisado = true;
      Juego.anunciar("Zona de viento: las ráfagas empujan en la dirección de las flechas. Antes de cada una suena un aviso.");
    }
    if (f === "aviso") Juego.sonido("aviso-viento");
    if (f === "rafaga") Juego.sonido("viento");
  });
  Juego.al("nivel", () => {
    faseAntes = "calma";
    avisado = false;
  });
})();
