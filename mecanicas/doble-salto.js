/*
 * MECÁNICA · Pluma de doble salto (letra D)
 *
 * Al cogerla, puedes saltar otra vez en el aire hasta el final del nivel.
 * Usa Juego.ajustes.saltosExtra y lo devuelve como estaba al cambiar de nivel.
 *
 * Accesibilidad:
 * - El marcador muestra «Doble salto» mientras lo tienes.
 * - Se anuncia al lector de pantalla y suena (también escrito).
 * - Como ayuda para todos los niveles, ya existe la opción «Salto extra».
 * - Con movimiento reducido, la pluma no flota.
 */
(function () {
  let antes = null; // saltosExtra antes de coger la pluma

  Juego.registrarSonido("pluma", [600, 1400, 0.35, "sine"], "♪ ¡fiu! doble salto");

  Juego.registrarElemento("D", {
    crear: (x, y) => ({ x: x + 6, y: y + 2, w: 20, h: 28 }),
    tocar(pluma, jugadora, J) {
      pluma.viva = false;
      if (antes === null) antes = J.ajustes.saltosExtra;
      J.ajustes.saltosExtra = Math.max(J.ajustes.saltosExtra, 1);
      J.marcador("doble", "🪶 Doble salto");
      J.sonido("pluma");
      J.particulas(pluma.x + 10, pluma.y + 14, "#FFFFFF", 14);
      J.anunciar("Pluma: ahora puedes saltar otra vez en el aire, hasta el final del nivel.");
    },
    dibujar(ctx, p, t, J) {
      const flota = J.movimientoReducido() ? 0 : Math.sin(t * 3) * 3;
      ctx.translate(p.x + 10, p.y + 14 + flota);
      ctx.rotate(-0.5);
      // Pluma blanca con nervio
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.ellipse(0, 0, 6, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = J.opciones.altoContraste ? "#000000" : "#7FB3D5";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(0, 17);
      ctx.stroke();
    },
  });

  Juego.al("nivel", () => {
    if (antes !== null) {
      Juego.ajustes.saltosExtra = antes;
      antes = null;
    }
  });
})();
