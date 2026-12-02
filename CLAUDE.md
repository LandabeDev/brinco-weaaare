# Brinco

Un juego de plataformas que está construyendo un equipo de diseñadoras que
empiezan a programar con agentes. Trabajan varias a la vez, cada una en su
rama, y una persona del equipo (el team lead) revisa e integra.

## Cómo trabajar aquí

- Lee `GUIA.md` antes de nada: ahí está todo lo que se puede hacer.
- Una mecánica por archivo en `mecanicas/` y un nivel por archivo en
  `niveles/`, con su `<script>` en la zona que toca de `index.html`. Así varias
  personas trabajan a la vez y casi nunca chocan.
- Antes de usar una letra nueva para el mapa, mira las que ya existen
  (`Juego.registrarElemento` en `motor/` y `mecanicas/`) y elige una libre.
- Cambiar el motor (`motor/`) afecta a todo el equipo: hazlo solo si te lo
  piden expresamente, y avisa de qué has cambiado.
- JavaScript sencillo, sin librerías ni nada que instalar. El juego se abre con
  doble clic en `index.html`.
- Explica lo que haces en frases cortas y sin jerga. Al terminar, di cómo
  probarlo: qué nivel abrir (`index.html#nivel=N`) y qué hacer.
- Antes de dar algo por terminado, comprueba que el nivel se puede completar:
  la jugadora salta unas 4 casillas de alto y 5 de largo.

## El juego tiene que ser accesible

Un juego accesible no es un juego fácil: es uno al que puede jugar más gente.
Ya hay un menú de Opciones (`motor/opciones.js`) con las ayudas básicas: cada
mecánica nueva tiene que respetarlo. Mira la sección «Accesibilidad» de
`GUIA.md`, con la tabla de qué necesita cada mecánica. Cuando añadas algo,
piensa en esto:

- Todo se juega con teclado, y mejor si los controles se pueden cambiar.
- Nada se comunica solo con color o solo con sonido: si suena, también se ve.
- Hay opción de reducir el movimiento (respeta `prefers-reduced-motion`) y
  nada parpadea más de tres veces por segundo.
- Hay maneras de ajustar la dificultad: más vidas, ir más lento, saltarse un
  nivel.
- El texto de la interfaz se lee bien: tamaño y contraste.
- Lo importante (vidas, nivel superado, game over) se anuncia también al
  lector de pantalla.
