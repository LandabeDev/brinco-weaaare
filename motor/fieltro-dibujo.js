/*
 * BRINCO · dibujo de estilo fieltro
 *
 * Cómo se ven la jugadora, los enemigos, el jefe y las mecánicas, en fieltro
 * y peluche. Solo cambia el dibujo: el comportamiento está en mecanicas/.
 * Para dibujar algo nuevo con este estilo, usad Juego.fieltro (motor/fieltro.js).
 */
(function () {
  const F = Juego.fieltro;
  const P = F.PAL;
  const E = Juego.elementos;
  const PUNTO = "rgba(94, 58, 34, 0.5)";
  const CALMA = 2.5;
  const AVISO = 1.5;
  const RAFAGA = 2;

  function fase(J) {
    const t = (J.tiempoNivel || 0) % (CALMA + AVISO + RAFAGA);
    return t < CALMA ? "calma" : t < CALMA + AVISO ? "aviso" : "rafaga";
  }

  function cartel(ctx, x, y, texto) {
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    const ancho = ctx.measureText(texto).width + 12;
    ctx.fillStyle = "rgba(47, 93, 90, 0.95)";
    ctx.fillRect(x - ancho / 2, y, ancho, 20);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(texto, x, y + 15);
  }

  // --- La jugadora: un monstruo de peluche ---------------------------------

  Juego.dibujarJugadora = function (ctx, j, quieto) {
    const cx = j.x + j.w / 2;
    const base = j.y + j.h;
    const ancho = j.w * (2 - j.estira) * 1.1;
    const alto = j.h * j.estira;

    ctx.fillStyle = "rgba(47, 93, 90, 0.25)";
    ctx.beginPath();
    ctx.ellipse(cx, base + 2, ancho / 2, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cuernos de rayas (detrás del cuerpo)
    [-1, 1].forEach((s) => {
      ctx.beginPath();
      ctx.moveTo(cx + s * ancho * 0.28, base - alto + 5);
      ctx.lineTo(cx + s * ancho * 0.42, base - alto - 6);
      ctx.lineTo(cx + s * ancho * 0.12, base - alto + 2);
      ctx.closePath();
      ctx.fillStyle = F.estilo(P.naranja);
      ctx.fill();
    });

    // Patitas naranjas, redondas
    F.forma(ctx, cx - ancho / 2, base - 6, ancho * 0.42, 6, 3, P.naranja);
    F.forma(ctx, cx + ancho / 2 - ancho * 0.42, base - 6, ancho * 0.42, 6, 3, P.naranja);

    // Cuerpo de pelo turquesa
    F.forma(ctx, cx - ancho / 2, base - alto, ancho, alto - 3, 9, P.turquesa);

    // Dientecitos y ojos de peluche
    ctx.fillStyle = F.estilo(P.blanco);
    ctx.beginPath();
    ctx.roundRect(cx - 5, base - alto * 0.32, 4, 3, 1);
    ctx.roundRect(cx + 1, base - alto * 0.32, 4, 3, 1);
    ctx.fill();
    const ojoY = base - alto * 0.62;
    F.ojo(ctx, cx - 4.5, ojoY, 3.8, j.mira);
    F.ojo(ctx, cx + 4.5, ojoY, 3.8, j.mira);

    if (j.tocada > 0) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
      ctx.beginPath();
      ctx.roundRect(cx - ancho / 2, base - alto, ancho, alto - 3, 9);
      ctx.fill();
    }
    if (Juego.opciones.altoContraste) {
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#000000";
      ctx.beginPath();
      ctx.roundRect(cx - ancho / 2, base - alto, ancho, alto - 3, 9);
      ctx.stroke();
    }
  };

  // --- Enemigo: una bolita malva con patas crema ----------------------------

  E.E.dibujar = function (ctx, e, t, J) {
    if (e.aplastado > 0) {
      F.forma(ctx, e.x - 2, e.y + e.h - 7, e.w + 4, 7, 3, P.malva);
      return;
    }
    const paso = J.movimientoReducido() ? 0 : Math.sin(t * 12 + e.x) * 3;
    F.forma(ctx, e.x + 5 + paso, e.y + e.h - 6, 7, 7, 3, P.crema);
    F.forma(ctx, e.x + e.w - 12 - paso, e.y + e.h - 6, 7, 7, 3, P.crema);
    F.forma(ctx, e.x, e.y, e.w, e.h - 3, 13, P.malva);
    F.ojo(ctx, e.x + e.w / 2 - 6, e.y + 11, 4, e.dir);
    F.ojo(ctx, e.x + e.w / 2 + 6, e.y + 11, 4, e.dir);
  };

  // --- Suelo que se rompe: un ladrillo de fieltro óxido ---------------------

  E.B.dibujar = function (ctx, b, t, J) {
    const contraste = J.opciones.altoContraste;
    if (b.estado === "roto") {
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = contraste ? "#FFFFFF" : PUNTO;
      ctx.lineWidth = 2;
      ctx.strokeRect(b.x + 2, b.y + 2, 28, 28);
      ctx.restore();
      return;
    }
    const progreso = b.estado === "crujiendo" ? b.t / 1.1 : 0;
    const temblor = progreso > 0 && !J.movimientoReducido() ? Math.sin(t * 50) * 1.5 * progreso : 0;
    ctx.save();
    ctx.translate(temblor, 0);
    F.forma(ctx, b.x, b.y, 32, 32, 6, P.oxido);
    if (progreso > 0) {
      ctx.strokeStyle = contraste ? "#FF3B3B" : "#2A1A0E";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(b.x + 16, b.y + 2);
      ctx.lineTo(b.x + 12, b.y + 12 * Math.min(1, progreso * 2));
      if (progreso > 0.3) ctx.lineTo(b.x + 20, b.y + 18);
      if (progreso > 0.55) ctx.lineTo(b.x + 10, b.y + 29);
      ctx.stroke();
    }
    ctx.restore();
  };

  // --- Hielo: bloque azul de fieltro con copos blancos ----------------------

  E.I.dibujar = function (ctx, b) {
    F.forma(ctx, b.x, b.y, 32, 32, 6, P.cielo2);
    ctx.fillStyle = F.estilo(P.blanco);
    [[8, 9], [22, 8], [16, 22], [7, 23], [25, 23]].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(b.x + x, b.y + y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });
  };

  // --- Viento: flechas de fieltro crema (más fuertes en la ráfaga) ----------

  function viento(ctx, v, t, J) {
    const f = fase(J);
    const d = v.dir;
    const cx = v.x + 16;
    const cy = v.y + 16;
    ctx.save();
    ctx.globalAlpha = f === "rafaga" ? 0.95 : f === "aviso" ? 0.65 : 0.3;
    ctx.beginPath();
    ctx.moveTo(cx - 9 * d, cy - 3);
    ctx.lineTo(cx + 3 * d, cy - 3);
    ctx.lineTo(cx + 3 * d, cy - 7);
    ctx.lineTo(cx + 11 * d, cy);
    ctx.lineTo(cx + 3 * d, cy + 7);
    ctx.lineTo(cx + 3 * d, cy + 3);
    ctx.lineTo(cx - 9 * d, cy + 3);
    ctx.closePath();
    ctx.fillStyle = F.estilo(P.blanco);
    ctx.fill();
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = PUNTO;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    if (f === "aviso") {
      ctx.font = "bold 14px sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = P.naranja;
      ctx.fillText("!", cx, v.y + 9);
    }
    ctx.restore();
  }
  E[">"].dibujar = viento;
  E["<"].dibujar = viento;

  // --- Llave: un botón mostaza con su tija ----------------------------------

  E.K.dibujar = function (ctx, k, t, J) {
    const flota = J.movimientoReducido() ? 0 : Math.sin(t * 3 + k.x) * 2;
    ctx.translate(0, flota);
    ctx.beginPath();
    ctx.arc(k.x + 6, k.y + 8, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = F.estilo(P.mostaza);
    ctx.fill();
    ctx.strokeStyle = PUNTO;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(k.x + 6, k.y + 8, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = P.noche;
    ctx.fill();
    F.forma(ctx, k.x + 11, k.y + 6, 13, 4, 2, P.mostaza);
    F.forma(ctx, k.x + 18, k.y + 10, 4, 5, 1, P.mostaza);
    F.forma(ctx, k.x + 22, k.y + 10, 3, 4, 1, P.mostaza);
  };

  // --- Puerta: tablón naranja con candado crema -----------------------------

  E.P.dibujar = function (ctx, p, t, J) {
    F.forma(ctx, p.x, p.y, p.w, p.h, 6, P.naranja);
    F.forma(ctx, p.x + 7, p.y + 7, p.w - 14, p.h - 14, 4, P.oxido);
    const cx = p.x + p.w / 2;
    const cy = p.y + 34;
    ctx.beginPath();
    ctx.arc(cx, cy - 4, 5, Math.PI, 0);
    ctx.strokeStyle = P.crema;
    ctx.lineWidth = 3;
    ctx.stroke();
    F.forma(ctx, cx - 8, cy - 4, 16, 12, 3, P.crema);
    ctx.fillStyle = P.marron;
    ctx.fillRect(cx - 1.5, cy, 3, 5);
    const j = J.jugadora;
    if (j && Math.abs(j.x - p.x) < 120 && Math.abs(j.y - p.y) < 100) {
      cartel(ctx, cx, p.y - 26, "Puerta cerrada: usa una llave");
    }
  };

  // --- Pluma de doble salto: una pluma crema con su nervio ------------------

  E.D.dibujar = function (ctx, p, t, J) {
    const flota = J.movimientoReducido() ? 0 : Math.sin(t * 3) * 3;
    ctx.translate(p.x + 10, p.y + 14 + flota);
    ctx.rotate(-0.5);
    ctx.beginPath();
    ctx.ellipse(0, 0, 6, 13, 0, 0, Math.PI * 2);
    ctx.fillStyle = F.estilo(P.blanco);
    ctx.fill();
    ctx.setLineDash([2, 2]);
    ctx.strokeStyle = PUNTO;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(0, 15);
    ctx.stroke();
  };

  // --- Gravedad: un botón turquesa con una flecha ---------------------------

  E.Y.dibujar = function (ctx, s, t, J) {
    const cx = s.x + 12;
    const cy = s.y + 12;
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.fillStyle = F.estilo(P.turquesaOscuro);
    ctx.fill();
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = PUNTO;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.setLineDash([]);
    const arriba = J.sentidoGravedad > 0;
    const d = arriba ? -1 : 1;
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.moveTo(cx, cy + 8 * d);
    ctx.lineTo(cx - 6, cy);
    ctx.lineTo(cx - 2.5, cy);
    ctx.lineTo(cx - 2.5, cy - 7 * d);
    ctx.lineTo(cx + 2.5, cy - 7 * d);
    ctx.lineTo(cx + 2.5, cy);
    ctx.lineTo(cx + 6, cy);
    ctx.closePath();
    ctx.fill();
    const j = J.jugadora;
    if (j && Math.abs(j.x - s.x) < 110 && Math.abs(j.y - s.y) < 110) {
      cartel(ctx, cx, arriba ? s.y + s.h + 6 : s.y - 26, arriba ? "Gravedad: hacia arriba" : "Gravedad: hacia abajo");
    }
  };

  // --- Moneda: un botón mostaza con puntadas --------------------------------

  E.o.dibujar = function (ctx, m, t, J) {
    const quieta = J.movimientoReducido();
    const giro = quieta ? 1 : Math.abs(Math.cos(t * 4 + m.x));
    ctx.translate(m.x + 8, m.y + 10 + (quieta ? 0 : Math.sin(t * 3 + m.x) * 2));
    ctx.beginPath();
    ctx.ellipse(0, 0, 8 * giro + 1, 10, 0, 0, Math.PI * 2);
    ctx.fillStyle = F.estilo(P.mostaza);
    ctx.fill();
    ctx.setLineDash([2, 2]);
    ctx.strokeStyle = PUNTO;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  };

  // --- Pinchos: picos rojos de fieltro --------------------------------------

  E["^"].dibujar = function (ctx, p) {
    ctx.fillStyle = F.estilo(P.rojo);
    ctx.strokeStyle = PUNTO;
    ctx.lineWidth = 1;
    ctx.lineJoin = "round";
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(p.x - 3 + i * 10.6, p.y + 16);
      ctx.lineTo(p.x + 2.3 + i * 10.6, p.y);
      ctx.lineTo(p.x + 7.6 + i * 10.6, p.y + 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  };

  // --- Bandera de control: banderín de fieltro en un palo de madera ---------

  E.C.dibujar = function (ctx, b, t) {
    F.forma(ctx, b.x, b.y, 4, 64, 2, P.marron);
    ctx.beginPath();
    ctx.moveTo(b.x + 4, b.y + 2);
    ctx.lineTo(b.x + 26, b.y + 10 + Math.sin(t * 5) * 2);
    ctx.lineTo(b.x + 4, b.y + 20);
    ctx.closePath();
    ctx.fillStyle = F.estilo(b.activa ? P.turquesa : P.crema);
    ctx.fill();
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = PUNTO;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    if (b.activa) {
      ctx.setLineDash([]);
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(b.x + 8, b.y + 11);
      ctx.lineTo(b.x + 12, b.y + 15);
      ctx.lineTo(b.x + 19, b.y + 6);
      ctx.stroke();
    }
  };

  // --- Meta: bandera a cuadros de fieltro -----------------------------------

  E.G.dibujar = function (ctx, m, t) {
    F.forma(ctx, m.x + 10, m.y, 5, 96, 2, P.marron);
    for (let fila = 0; fila < 3; fila++) {
      for (let col = 0; col < 4; col++) {
        const ola = Math.sin(t * 6 + col) * 2;
        ctx.fillStyle = F.estilo((fila + col) % 2 ? P.crema : P.rojo);
        ctx.fillRect(m.x + 15 + col * 8, m.y + 4 + fila * 8 + ola, 8, 8);
      }
    }
  };

  // --- Trampolín: almohadón naranja sobre patas --------------------------------

  E.T.dibujar = function (ctx, tr, t, J) {
    const hundido = J.movimientoReducido() ? 0 : tr.aplastado * 6;
    ctx.fillStyle = F.estilo(P.marron);
    ctx.fillRect(tr.x + 3, tr.y + 6, 4, 8);
    ctx.fillRect(tr.x + 21, tr.y + 6, 4, 8);
    F.forma(ctx, tr.x, tr.y + hundido, 28, 8 - hundido / 2, 4, P.turquesaOscuro);
  };

  // --- Jefe final: un monstruo malva grandote -------------------------------

  E.J.dibujar = function (ctx, b, t, J) {
    const quieto = J.movimientoReducido();
    const bote = b.estado === "andar" && !quieto ? Math.abs(Math.sin(t * 6)) * 3 : 0;
    const y = b.y - bote;

    // Cuernos de peluche naranja
    [b.x + 10, b.x + 54].forEach((x, i) => {
      ctx.beginPath();
      ctx.ellipse(x, y + 12, 8, 12, i === 0 ? -0.5 : 0.5, 0, Math.PI * 2);
      ctx.fillStyle = F.estilo(P.naranja);
      ctx.fill();
    });

    F.forma(ctx, b.x, y + 6, b.w, b.h - 6, 24, b.mareo > 0 ? P.crema : P.malva);

    const ojoX = b.x + 32 + b.dir * 5;
    F.ojo(ctx, ojoX - 12, y + 28, 9, b.dir);
    F.ojo(ctx, ojoX + 12, y + 28, 9, b.dir);
    if (b.estado === "mareado") {
      // Ojos en X: está mareado
      ctx.strokeStyle = P.marron;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      [-12, 12].forEach((dx) => {
        ctx.moveTo(ojoX + dx - 4, y + 24);
        ctx.lineTo(ojoX + dx + 4, y + 32);
        ctx.moveTo(ojoX + dx + 4, y + 24);
        ctx.lineTo(ojoX + dx - 4, y + 32);
      });
      ctx.stroke();
    }
    F.forma(ctx, b.x + 18, y + 42, 28, b.estado === "aviso" ? 10 : 6, 4, P.marron);

    if (b.estado === "mareado" || b.mareo > 0) {
      ctx.fillStyle = P.mostaza;
      ctx.font = "bold 16px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("★ ★", b.x + 32, y - 14);
    }
    if (b.estado === "aviso") {
      ctx.font = "bold 40px sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = P.rojo;
      ctx.fillText("!", b.x + 32, b.y - 62);
    }

    // Barra de vida con número
    const barraY = b.y - 56;
    ctx.fillStyle = "rgba(47, 93, 90, 0.9)";
    ctx.fillRect(b.x - 8, barraY, 80, 18);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = F.estilo(i < b.vida ? P.rojo : P.crema);
      ctx.fillRect(b.x - 5 + i * 17, barraY + 4, 14, 10);
    }
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`${b.vida}/3`, b.x + 48, barraY + 14);
  };
})();
