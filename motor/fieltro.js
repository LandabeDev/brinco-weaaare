/*
 * BRINCO · estilo fieltro
 *
 * La gama del juego (turquesa, naranja, crema, mostaza, malva…). Todo parece
 * de fieltro y peluche: un relleno con fibras y las puntadas alrededor.
 *
 *   Juego.fieltro.estilo("#C8762F")                     → relleno con textura (para fillStyle)
 *   Juego.fieltro.forma(ctx, x, y, w, h, r, "#C8762F")  → caja redonda con puntadas
 *   Juego.fieltro.ojo(ctx, x, y, radio, mirar)          → ojo de peluche
 *   Juego.fieltro.PAL                                   → la paleta, por nombre
 *
 * Se carga después de motor/motor.js. Los dibujos de cada personaje están en
 * motor/fieltro-dibujo.js.
 */
(function () {
  const PAL = {
    turquesa: "#8FC9C4",
    turquesaOscuro: "#5FA59F",
    naranja: "#C8762F",
    oxido: "#A4502A",
    crema: "#EDE3CC",
    blanco: "#F7F3EA",
    rojo: "#C9534B",
    malva: "#8E7A9E",
    mostaza: "#E0A22A",
    cielo2: "#9CC4DB",
    marron: "#5E3A22",
    noche: "#2F5D5A",
  };
  const PUNTADA = "rgba(94, 58, 34, 0.45)";
  const cache = {};

  // Un parche de fibras de fieltro, siempre el mismo dibujo (no parpadea)
  function estilo(color) {
    if (cache[color]) return cache[color];
    const parche = document.createElement("canvas");
    parche.width = 48;
    parche.height = 48;
    const g = parche.getContext("2d");
    g.fillStyle = color;
    g.fillRect(0, 0, 48, 48);
    let semilla = 7;
    const azar = () => {
      semilla = (semilla * 16807) % 2147483647;
      return semilla / 2147483647;
    };
    g.lineWidth = 1;
    for (let i = 0; i < 240; i++) {
      const x = azar() * 48;
      const y = azar() * 48;
      const a = azar() * Math.PI * 2;
      const l = 1.5 + azar() * 2.5;
      g.strokeStyle = azar() > 0.5 ? "rgba(255,255,255,0.16)" : "rgba(0,0,0,0.1)";
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      g.stroke();
    }
    const principal = document.getElementById("lienzo").getContext("2d");
    return (cache[color] = principal.createPattern(parche, "repeat"));
  }

  // Caja redonda de fieltro con su puntada discontinua por dentro
  function forma(ctx, x, y, w, h, r, color) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = estilo(color);
    ctx.fill();
    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = PUNTADA;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(x + 3.5, y + 3.5, Math.max(0, w - 7), Math.max(0, h - 7), Math.max(0, r - 3));
    ctx.stroke();
    ctx.restore();
  }

  // Ojo de peluche: blanco con pupila que mira hacia «mirar» (-1, 0 o 1)
  function ojo(ctx, x, y, r, mirar = 0) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.strokeStyle = PUNTADA;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + mirar * r * 0.3, y + r * 0.1, r * 0.55, 0, Math.PI * 2);
    ctx.fillStyle = "#2B1D14";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + mirar * r * 0.3 - r * 0.2, y - r * 0.2, r * 0.18, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
  }

  Juego.fieltro = { PAL, estilo, forma, ojo };
})();
