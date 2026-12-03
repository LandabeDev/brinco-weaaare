/*
 * MECÁNICA · Cartel (letra ?)
 *
 * Un cartel de madera con una ?. Al acercarte, sale un bocadillo con el texto
 * del nivel. Los textos se escriben en el propio nivel, en «carteles»: la clave
 * es la columna del mapa donde está el cartel.
 *
 *   Juego.registrarNivel({ ..., carteles: { 4: "Hola…", 20: "Cuidado…" } })
 *
 * Accesibilidad: el texto también se anuncia al lector de pantalla la primera
 * vez que te acercas.
 */
(function () {
  const F = Juego.fieltro;
  const P = F.PAL;

  function textoDe(c) {
    const nivel = Juego.niveles[Juego.nivelActual];
    const carteles = (nivel && nivel.carteles) || {};
    return carteles[Math.round(c.x / Juego.T)] || "";
  }

  // Parte un texto en líneas que quepan en «ancho» píxeles
  function envolver(ctx, texto, ancho) {
    const lineas = [];
    texto.split("\n").forEach((parrafo) => {
      let actual = "";
      parrafo.split(" ").forEach((palabra) => {
        const prueba = actual ? actual + " " + palabra : palabra;
        if (actual && ctx.measureText(prueba).width > ancho) {
          lineas.push(actual);
          actual = palabra;
        } else {
          actual = prueba;
        }
      });
      lineas.push(actual);
    });
    return lineas;
  }

  Juego.registrarElemento("?", {
    crear: (x, y) => ({ x, y, w: 32, h: 32, dicho: false }),

    actualizar(c, dt, J) {
      const j = J.jugadora;
      const cerca = Math.abs(j.x - c.x) < 130 && Math.abs(j.y - c.y) < 110;
      if (cerca && !c.dicho) {
        c.dicho = true;
        const texto = textoDe(c);
        if (texto) J.anunciar(texto.replace(/\n/g, " "));
      }
    },

    dibujar(ctx, c, t, J) {
      // Poste y tablilla de fieltro crema con la interrogación
      F.forma(ctx, c.x + 14, c.y + 12, 4, 20, 2, P.marron);
      F.forma(ctx, c.x + 2, c.y + 2, 28, 20, 5, P.crema);
      ctx.fillStyle = P.marron;
      ctx.font = "bold 15px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("?", c.x + 16, c.y + 18);

      const j = J.jugadora;
      const texto = textoDe(c);
      if (!texto || Math.abs(j.x - c.x) >= 130 || Math.abs(j.y - c.y) >= 110) return;

      // Bocadillo con el texto, encima del cartel
      ctx.font = "14px sans-serif";
      ctx.textAlign = "center";
      const lineas = envolver(ctx, texto, 250);
      const ancho = Math.min(280, Math.max(...lineas.map((l) => ctx.measureText(l).width)) + 24);
      const alto = lineas.length * 18 + 14;
      const x = c.x + 16 - ancho / 2;
      const y = c.y - alto - 10;
      ctx.beginPath();
      ctx.roundRect(x, y, ancho, alto, 10);
      ctx.fillStyle = "rgba(47, 93, 90, 0.95)";
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      lineas.forEach((linea, i) => ctx.fillText(linea, c.x + 16, y + 18 + i * 18));
    },
  });
})();
