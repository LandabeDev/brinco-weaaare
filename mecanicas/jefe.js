/*
 * MECÁNICA · Jefe final (letra J)
 *
 * Un bicho grande (dos casillas de alto) que pasea y, de vez en cuando,
 * embiste. Si choca contra la pared se queda mareado. Hay que saltarle
 * encima tres veces. Al vencerlo, se supera el nivel.
 * Pon la J en la casilla de abajo a la izquierda del jefe.
 *
 * Accesibilidad:
 * - Avisa antes de cada embestida: se para, aparece un «!» grande, suena
 *   «¡GRRR!» (también escrito) y se anuncia al lector de pantalla.
 * - Barra de vida con número, encima del jefe y en el marcador.
 * - Nada de machacar botones: basta con saltarle encima.
 * - Hace daño con Juego.herir(): respeta «Invencible».
 * - Opción «Enemigos más lentos»: va a la mitad y avisa con el doble de tiempo.
 * - Se puede saltar el nivel desde la pausa.
 * - No parpadea: cuando no se le puede dar, se ve más claro y con estrellas.
 */
(function () {
  const VIDA = 3;

  Juego.registrarSonido("aviso-jefe", [140, 90, 0.6, "sawtooth"], "♪ ¡GRRR! el jefe va a embestir");
  Juego.registrarSonido("jefe-tocado", [700, 200, 0.3, "square"], "♪ ¡PAF! le has dado al jefe");
  Juego.registrarSonido("jefe-vencido", [300, 1200, 0.8, "triangle"], "♪ ¡tachán! jefe vencido");

  function pintarMarcador(jefe) {
    Juego.marcador("jefe", `👑 Jefe ${jefe.vida}/${VIDA}`);
  }

  let ganarEn = 0; // segundos que faltan para superar el nivel tras vencerlo
  Juego.al("nivel", () => {
    ganarEn = 0;
    const jefe = Juego.cosas.find((c) => c.tipo === "J");
    if (jefe) pintarMarcador(jefe);
  });
  // Se cuenta con dt (y no con setTimeout) para que la pausa también lo pare
  Juego.al("fotograma", (dt) => {
    if (ganarEn <= 0) return;
    ganarEn -= dt;
    if (ganarEn <= 0) Juego.ganar();
  });

  function hayPared(jefe, J) {
    const frente = jefe.dir > 0 ? jefe.x + jefe.w + 1 : jefe.x - 1;
    const columna = Math.floor(frente / J.T);
    return [jefe.y + 8, jefe.y + jefe.h - 8].some((y) => J.casilla(columna, Math.floor(y / J.T)) === "#");
  }

  Juego.registrarElemento("J", {
    crear: (x, y) => ({ x, y: y - 32, w: 64, h: 64, vida: VIDA, estado: "andar", t: 0, dir: -1, mareo: 0 }),

    actualizar(b, dt, J) {
      const lento = J.opciones.enemigosLentos ? 0.5 : 1;
      const j = J.jugadora;
      b.t += dt;
      b.mareo = Math.max(0, b.mareo - dt);

      if (b.estado === "andar") {
        if (hayPared(b, J)) b.dir *= -1;
        else b.x += b.dir * 60 * lento * dt;
        if (b.t > 2.5) {
          // Aviso antes de embestir
          b.estado = "aviso";
          b.t = 0;
          b.dir = j.x + j.w / 2 < b.x + b.w / 2 ? -1 : 1;
          J.sonido("aviso-jefe");
          J.anunciar(`¡Cuidado! El jefe va a embestir hacia la ${b.dir < 0 ? "izquierda" : "derecha"}.`);
        }
      } else if (b.estado === "aviso") {
        if (b.t > 1.2 / lento) {
          b.estado = "carga";
          b.t = 0;
        }
      } else if (b.estado === "carga") {
        if (hayPared(b, J)) {
          b.estado = "mareado";
          b.t = 0;
          J.sonido("golpe");
          J.particulas(b.x + b.w / 2, b.y + 10, "#FFFFFF", 10);
        } else {
          b.x += b.dir * 280 * lento * dt;
        }
      } else if (b.estado === "mareado") {
        if (b.t > 2) {
          b.estado = "andar";
          b.t = 0;
        }
      }
    },

    tocar(b, jugadora, J) {
      const encima = jugadora.vy > 0 && jugadora.y + jugadora.h - b.y < 30 && J.sentidoGravedad > 0;
      if (encima) {
        J.saltar(J.ajustes.salto * 0.85); // rebota siempre al pisarlo
        jugadora.rebotando = true;
        if (b.mareo > 0) return; // justo le acabas de dar
        b.vida -= 1;
        b.mareo = 1;
        pintarMarcador(b);
        if (b.vida <= 0) {
          b.viva = false;
          J.sonido("jefe-vencido");
          J.particulas(b.x + 32, b.y + 32, "#FFD23F", 50);
          J.anunciar("¡Has vencido al jefe!");
          ganarEn = 0.6; // un momento para ver la explosión y se supera el nivel
        } else {
          J.sonido("jefe-tocado");
          J.anunciar(`¡Le has dado! Al jefe le quedan ${b.vida} de ${VIDA}.`);
        }
      } else if (b.mareo <= 0) {
        J.herir();
      }
    },

    dibujar(ctx, b, t, J) {
      const contraste = J.opciones.altoContraste;
      const quieto = J.movimientoReducido();
      const bote = b.estado === "andar" && !quieto ? Math.abs(Math.sin(t * 6)) * 3 : 0;
      const y = b.y - bote;

      // Cuerpo grande
      ctx.fillStyle = b.mareo > 0 ? "#B784D9" : "#5B2A86";
      ctx.beginPath();
      ctx.roundRect(b.x, y + 6, b.w, b.h - 6, [28, 28, 8, 8]);
      ctx.fill();
      if (contraste || b.estado === "aviso") {
        ctx.strokeStyle = b.estado === "aviso" ? "#FF3B3B" : "#FFFFFF";
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      // Corona: forma propia de jefe
      ctx.fillStyle = "#FFD23F";
      ctx.beginPath();
      ctx.moveTo(b.x + 16, y + 10);
      ctx.lineTo(b.x + 18, y - 6);
      ctx.lineTo(b.x + 26, y + 3);
      ctx.lineTo(b.x + 32, y - 9);
      ctx.lineTo(b.x + 38, y + 3);
      ctx.lineTo(b.x + 46, y - 6);
      ctx.lineTo(b.x + 48, y + 10);
      ctx.closePath();
      ctx.fill();
      // Ojos
      const ojoX = b.x + 32 + b.dir * 6;
      [-10, 10].forEach((dx) => {
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(ojoX + dx, y + 28, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#111111";
        if (b.estado === "mareado") {
          // Ojos en espiral (dibujados como «x»): está mareado
          ctx.strokeStyle = "#111111";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(ojoX + dx - 4, y + 24);
          ctx.lineTo(ojoX + dx + 4, y + 32);
          ctx.moveTo(ojoX + dx + 4, y + 24);
          ctx.lineTo(ojoX + dx - 4, y + 32);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(ojoX + dx + b.dir * 2, y + 29, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      // Boca
      ctx.fillStyle = "#1A0A26";
      ctx.fillRect(b.x + 20, y + 44, 24, b.estado === "aviso" ? 10 : 5);

      // Estrellas de mareo (quietas, sin parpadeo)
      if (b.estado === "mareado" || b.mareo > 0) {
        ctx.fillStyle = "#FFD23F";
        ctx.font = "bold 16px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("★ ★", b.x + 32, y - 14);
      }
      // Aviso: «!» grande
      if (b.estado === "aviso") {
        ctx.font = "bold 40px sans-serif";
        ctx.textAlign = "center";
        ctx.lineWidth = 5;
        ctx.strokeStyle = "#000000";
        ctx.strokeText("!", b.x + 32, b.y - 62);
        ctx.fillStyle = "#FF3B3B";
        ctx.fillText("!", b.x + 32, b.y - 62);
      }

      // Barra de vida con número
      const barraY = b.y - 56;
      ctx.fillStyle = "rgba(0,0,0,0.8)";
      ctx.fillRect(b.x - 8, barraY, 80, 18);
      for (let i = 0; i < VIDA; i++) {
        ctx.fillStyle = i < b.vida ? "#FF5A5F" : "#444444";
        ctx.fillRect(b.x - 5 + i * 17, barraY + 4, 14, 10);
      }
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 13px sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(`${b.vida}/${VIDA}`, b.x + 48, barraY + 14);
    },
  });
})();
