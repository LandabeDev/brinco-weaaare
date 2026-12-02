/*
 * Los elementos básicos del juego. Cada uno es una letra del mapa.
 * Sirven de ejemplo para crear los vuestros con Juego.registrarElemento.
 *
 *   o  moneda
 *   ^  pinchos
 *   C  bandera de control (si te caes, vuelves aquí)
 *   G  meta
 *
 * Además, el mapa entiende:  #  suelo   =  plataforma   @  inicio   .  aire
 */

// o · Moneda
Juego.registrarElemento("o", {
  crear: (x, y) => ({ x: x + 8, y: y + 6, w: 16, h: 20 }),
  tocar(moneda, jugadora, J) {
    moneda.viva = false;
    J.sumarMonedas(1);
    J.sonido("moneda");
    J.particulas(moneda.x + 8, moneda.y + 10, "#FFD23F", 10);
    J.emitir("moneda", moneda);
  },
  dibujar(ctx, moneda, t, J) {
    // Con movimiento reducido, la moneda no gira ni flota
    const quieta = J.movimientoReducido();
    const giro = quieta ? 1 : Math.abs(Math.cos(t * 4 + moneda.x));
    ctx.translate(moneda.x + 8, moneda.y + 10 + (quieta ? 0 : Math.sin(t * 3 + moneda.x) * 2));
    ctx.fillStyle = "#FFD23F";
    ctx.beginPath();
    ctx.ellipse(0, 0, 8 * giro + 1, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#E0A800";
    ctx.beginPath();
    ctx.ellipse(0, 0, 4 * giro + 0.5, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  },
});

// ^ · Pinchos
Juego.registrarElemento("^", {
  crear: (x, y) => ({ x: x + 3, y: y + 16, w: 26, h: 16 }),
  tocar(pinchos, jugadora, J) {
    J.herir(); // herir y no morir: así respeta la ayuda «Invencible»
  },
  dibujar(ctx, p, t, J) {
    ctx.fillStyle = "#C9D1D9";
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(p.x - 3 + i * 10.6, p.y + 16);
      ctx.lineTo(p.x + 2.3 + i * 10.6, p.y);
      ctx.lineTo(p.x + 7.6 + i * 10.6, p.y + 16);
      ctx.fill();
      if (J.opciones.altoContraste) ctx.stroke();
    }
  },
});

// C · Bandera de control
Juego.registrarElemento("C", {
  crear: (x, y) => ({ x: x + 10, y: y - 32, w: 14, h: 64, activa: false }),
  tocar(bandera, jugadora, J) {
    if (bandera.activa) return;
    bandera.activa = true;
    J.inicio = { x: bandera.x, y: bandera.y + 32 };
    J.sonido("bandera");
    J.particulas(bandera.x + 7, bandera.y + 10, "#5BC04A", 14);
    J.anunciar("Bandera de control. Si te caes, vuelves aquí.");
  },
  dibujar(ctx, b, t, J) {
    ctx.fillStyle = J.opciones.altoContraste ? "#FFFFFF" : "#555";
    ctx.fillRect(b.x, b.y, 4, 64);
    ctx.fillStyle = b.activa ? "#5BC04A" : "#BBBBBB";
    ctx.beginPath();
    ctx.moveTo(b.x + 4, b.y + 2);
    ctx.lineTo(b.x + 26, b.y + 10 + Math.sin(t * 5) * 2);
    ctx.lineTo(b.x + 4, b.y + 20);
    ctx.fill();
    // No solo color: la bandera activa lleva una marca ✓
    if (b.activa) {
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(b.x + 8, b.y + 11);
      ctx.lineTo(b.x + 12, b.y + 15);
      ctx.lineTo(b.x + 19, b.y + 6);
      ctx.stroke();
    }
  },
});

// G · Meta
Juego.registrarElemento("G", {
  crear: (x, y) => ({ x: x + 4, y: y - 64, w: 24, h: 96 }),
  tocar(meta, jugadora, J) {
    J.particulas(meta.x + 12, meta.y + 20, "#FFD23F", 40);
    J.ganar();
  },
  dibujar(ctx, m, t) {
    ctx.fillStyle = "#333";
    ctx.fillRect(m.x + 10, m.y, 5, 96);
    for (let fila = 0; fila < 3; fila++) {
      for (let col = 0; col < 4; col++) {
        ctx.fillStyle = (fila + col) % 2 ? "#FFFFFF" : "#222222";
        const ola = Math.sin(t * 6 + col) * 2;
        ctx.fillRect(m.x + 15 + col * 8, m.y + 4 + fila * 8 + ola, 8, 8);
      }
    }
  },
});
