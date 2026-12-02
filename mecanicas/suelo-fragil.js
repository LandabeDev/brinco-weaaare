/*
 * MECÁNICA · Suelo que se rompe (letra B)
 *
 * Un bloque que se puede pisar. Cuando lo pisas, se agrieta, y al rato se
 * rompe. Unos segundos después vuelve a aparecer.
 *
 * Accesibilidad:
 * - Aviso antes de romperse: las grietas crecen poco a poco y suena «¡crac!»
 *   (también sale escrito).
 * - El temblor solo se ve si no está activado «Reducir el movimiento».
 * - El tiempo se cuenta con dt, así que la opción «Velocidad del juego» le da
 *   más tiempo para cruzar.
 * - Cuando está roto se dibuja su contorno, para saber que volverá.
 */
Juego.registrarSonido("crac", [420, 90, 0.25, "sawtooth"], "♪ ¡crac! el suelo se rompe");
Juego.registrarSonido("romper", [200, 50, 0.3, "sawtooth"], "♪ ¡cataplof!");

// (function () { … })() guarda las constantes dentro de este archivo,
// para que no choquen con las de otras mecánicas.
(function () {
const AGUANTA = 1.1; // segundos desde que lo pisas hasta que se rompe
const VUELVE = 3; // segundos hasta que reaparece

Juego.registrarElemento("B", {
  solido: true,
  crear: (x, y) => ({ x, y, w: 32, h: 32, estado: "entero", t: 0 }),

  actualizar(b, dt, J) {
    const j = J.jugadora;
    if (b.estado === "entero" && j.sobre === b) {
      b.estado = "crujiendo";
      b.t = 0;
      J.sonido("crac");
    } else if (b.estado === "crujiendo") {
      b.t += dt;
      if (b.t >= AGUANTA) {
        b.estado = "roto";
        b.t = 0;
        b.solido = false;
        J.sonido("romper");
        J.particulas(b.x + 16, b.y + 16, "#A0785A", 14);
      }
    } else if (b.estado === "roto") {
      b.t += dt;
      // Vuelve solo si la jugadora no está justo en su sitio
      if (b.t >= VUELVE && !J.chocan(j, b)) {
        b.estado = "entero";
        b.solido = true;
      }
    }
  },

  dibujar(ctx, b, t, J) {
    const contraste = J.opciones.altoContraste;
    if (b.estado === "roto") {
      // Solo el contorno discontinuo: aquí volverá a haber suelo
      ctx.strokeStyle = contraste ? "#FFFFFF" : "rgba(255,255,255,0.45)";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.strokeRect(b.x + 2, b.y + 2, 28, 28);
      return;
    }
    const progreso = b.estado === "crujiendo" ? b.t / AGUANTA : 0;
    const temblor = progreso > 0 && !J.movimientoReducido() ? Math.sin(t * 50) * 1.5 * progreso : 0;
    ctx.translate(temblor, 0);

    // Ladrillo claro con juntas: se distingue del suelo normal por su forma
    ctx.fillStyle = "#C9A27E";
    ctx.fillRect(b.x, b.y, 32, 32);
    ctx.fillStyle = "#8A6343";
    ctx.fillRect(b.x, b.y + 15, 32, 2);
    ctx.fillRect(b.x + 15, b.y, 2, 15);
    ctx.fillRect(b.x + 7, b.y + 17, 2, 15);
    ctx.fillRect(b.x + 23, b.y + 17, 2, 15);
    ctx.strokeStyle = contraste ? "#FFFFFF" : "#6E4B30";
    ctx.lineWidth = 2;
    ctx.strokeRect(b.x + 1, b.y + 1, 30, 30);

    // Grietas que crecen: el aviso visual
    if (progreso > 0) {
      ctx.strokeStyle = contraste ? "#FF3B3B" : "#2A1A0E";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(b.x + 16, b.y);
      ctx.lineTo(b.x + 12, b.y + 10 * Math.min(1, progreso * 2));
      if (progreso > 0.3) ctx.lineTo(b.x + 20, b.y + 18);
      if (progreso > 0.55) ctx.lineTo(b.x + 10, b.y + 28);
      if (progreso > 0.3) {
        ctx.moveTo(b.x + 12, b.y + 10);
        ctx.lineTo(b.x + 3, b.y + 14);
      }
      if (progreso > 0.75) {
        ctx.moveTo(b.x + 20, b.y + 18);
        ctx.lineTo(b.x + 30, b.y + 22);
      }
      ctx.stroke();
    }
  },
});
})();
