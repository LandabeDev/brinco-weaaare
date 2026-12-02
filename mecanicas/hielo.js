/*
 * MECÁNICA · Hielo que resbala (letra I)
 *
 * Un bloque que se pisa como el suelo, pero encima cuesta arrancar y frenar.
 * Se hace cambiando la fricción solo mientras la jugadora está sobre el hielo.
 *
 * Accesibilidad:
 * - Se distingue por la forma, no solo por el color: brillos en diagonal y
 *   un copo de nieve.
 * - Opción «Agarre en el hielo»: el hielo no resbala.
 * - La primera vez que lo pisas en un nivel se anuncia al lector de pantalla.
 * - En alto contraste, borde blanco.
 */
(function () {
  const base = { friccion: Juego.ajustes.friccion, aceleracion: Juego.ajustes.aceleracion };
  let resbalando = false;
  let avisado = false;

  Juego.registrarElemento("I", {
    solido: true,
    crear: (x, y) => ({ x, y, w: 32, h: 32 }),
    dibujar(ctx, b, t, J) {
      ctx.fillStyle = "#BFE9FF";
      ctx.fillRect(b.x, b.y, 32, 32);
      ctx.fillStyle = "#E9F8FF";
      ctx.fillRect(b.x, b.y, 32, 6);
      // Brillos en diagonal
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(b.x + 4, b.y + 26);
      ctx.lineTo(b.x + 14, b.y + 12);
      ctx.moveTo(b.x + 12, b.y + 28);
      ctx.lineTo(b.x + 18, b.y + 20);
      ctx.stroke();
      // Copo de nieve
      ctx.strokeStyle = "#4A90C2";
      ctx.lineWidth = 1.5;
      const cx = b.x + 23;
      const cy = b.y + 18;
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI) / 3;
        ctx.moveTo(cx - Math.cos(a) * 5, cy - Math.sin(a) * 5);
        ctx.lineTo(cx + Math.cos(a) * 5, cy + Math.sin(a) * 5);
      }
      ctx.stroke();
      ctx.strokeStyle = J.opciones.altoContraste ? "#FFFFFF" : "#7CC4EA";
      ctx.lineWidth = 2;
      ctx.strokeRect(b.x + 1, b.y + 1, 30, 30);
    },
  });

  // En cada fotograma: ¿está la jugadora sobre hielo?
  Juego.al("fotograma", () => {
    const j = Juego.jugadora;
    const sobreHielo = !!(j && j.sobre && j.sobre.tipo === "I");
    if (sobreHielo && !avisado) {
      avisado = true;
      Juego.anunciar("Hielo: resbala. En Opciones puedes activar el agarre en el hielo.");
    }
    const resbala = sobreHielo && !Juego.opciones.agarreHielo;
    if (resbala && !resbalando) {
      Juego.ajustes.friccion = 220;
      Juego.ajustes.aceleracion = 900;
    } else if (!resbala && resbalando) {
      Juego.ajustes.friccion = base.friccion;
      Juego.ajustes.aceleracion = base.aceleracion;
    }
    resbalando = resbala;
  });

  // Al empezar un nivel, todo vuelve a la normalidad
  Juego.al("nivel", () => {
    Juego.ajustes.friccion = base.friccion;
    Juego.ajustes.aceleracion = base.aceleracion;
    resbalando = false;
    avisado = false;
  });
})();
