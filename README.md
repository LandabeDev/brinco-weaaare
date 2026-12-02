# Brinco 🐾

Un juego de plataformas para la tutoría del módulo 7 del intensivo de Diseño
accesible de weAAAre. Empieza con un nivel tutorial y una mecánica de ejemplo,
el trampolín. Hasta dónde llegue, depende de vuestro equipo.

- **El original:** https://brinco-khaki.vercel.app

## El reto

En una hora, convertid Brinco en el mejor juego que podáis: más niveles, más
mecánicas, más locura, y **accesible**. Lo que se valora es iterar mucho y que
nadie del equipo esté parado. Vosotras decidís cómo os organizáis.

Todo se hace con **la app de escritorio de Claude Code**: no hace falta
escribir comandos en la terminal. Se lo pedís a Claude con palabras.

---

## 1 · La team lead prepara el juego del equipo (5 min)

Solo una persona por equipo.

1. **Crea el repositorio del equipo.** Abre este enlace (con tu sesión de
   GitHub iniciada):

   👉 **https://github.com/new?template_name=brinco&template_owner=cgm164**

   Ponle el nombre de vuestro juego (por ejemplo `brinco-las-saltarinas`),
   déjalo en **Public** y pulsa **Create repository**.

   ⚠️ No uséis «Fork»: con un fork, las pull requests se van al repositorio de
   Carlos en lugar de al vuestro.
2. **Invita a tu equipo.** En vuestro repositorio: **Settings** →
   **Collaborators** → **Add people** → el usuario de GitHub de cada persona.
   Les llegará un correo que tienen que aceptar.
3. **Publícalo.** En https://vercel.com/new importa el repositorio y pulsa
   **Deploy**. Pega el enlace del juego y el del repositorio en el chat.

## 2 · Todo el equipo: traer el juego a tu ordenador (una sola vez)

1. Acepta la invitación del correo de GitHub.
2. Abre **Claude** en el ordenador → pestaña **Code** → sesión nueva.
3. Elige como carpeta tu carpeta de proyectos (por ejemplo, Documentos).
4. Escríbele:

   ```text
   Clona aquí el repositorio https://github.com/USUARIO/NOMBRE-DEL-JUEGO
   y ábreme el juego en el navegador.
   ```

   (Cambia la dirección por la de vuestro repositorio).
5. Si te pide permiso para ejecutar algo, léelo y acepta.

## 3 · Cada tarea, una sesión nueva

1. En Claude → **Code** → sesión nueva, eligiendo **la carpeta del juego**.
2. **Antes de escribir nada**, mira la fila que hay debajo del cuadro de texto:
   - activa **Worktree**: así Claude trabaja en **su propia copia** del
     proyecto y podéis tener varias sesiones a la vez sin pisaros (viene
     desactivado, hay que encenderlo en cada sesión nueva);
   - en el selector de modelo, a la derecha, elige **Sonnet**.
3. Pídele la tarea. Por ejemplo:

   ```text
   Lee CLAUDE.md y GUIA.md.

   Queremos un enemigo que patrulla por el suelo y que te mata si lo tocas,
   pero si le saltas encima, desaparece. Ponle una letra libre y añade tres
   a un nivel nuevo, «El bosque».

   Dinos cómo probarlo.
   ```
4. Pruébalo como te diga. Si algo no va, díselo con lo que has visto: «al
   saltar encima del enemigo me muero igual».
5. Cuando funcione, escríbele:

   ```text
   Súbelo a GitHub y abre una pull request con un título claro.
   ```

   Si no puede abrirla él solo, te dará un enlace de GitHub: ábrelo y pulsa
   **Create pull request**. Pega el enlace de la pull request en vuestro chat
   de equipo.

¿Dudas con la app? La guía oficial, en español:
https://code.claude.com/docs/es/desktop

## 4 · La team lead revisa e integra

1. Abre la pull request en GitHub y mira qué archivos cambia (**Files
   changed**). Debería ser su mecánica, su nivel y una línea en `index.html`.
2. Si quieres probarla antes, pídeselo a Claude: «Pruébame la rama de esta
   pull request: ENLACE».
3. **Merge pull request**. En un minuto está publicada en vuestro enlace de
   Vercel.
4. Si GitHub dice que hay un conflicto, pídeselo a Claude: «Resuelve el
   conflicto de esta pull request: ENLACE».

Después de cada fusión, quien siga trabajando empieza su siguiente tarea en
**una sesión nueva**, que ya parte de lo último.

---

## Pautas básicas

- Tareas pequeñas: mejor tres pull requests pequeñas que una enorme.
- Una mecánica por archivo en `mecanicas/` y un nivel por archivo en `niveles/`.
  Así casi nunca chocáis.
- Lo que entra en `main`, funciona. Se prueba antes de fusionar.
- El juego tiene que ser accesible: mirad la sección de `CLAUDE.md`.

## Para que os dure la cuota

- Usad el modelo **Sonnet**: va sobrado para este juego.
- Una sesión por tarea, y cerrad las que ya habéis terminado.
- Si a alguien se le acaba, otra persona del equipo coge el relevo.

## Para curiosas

- [GUIA.md](GUIA.md): todo lo que se puede hacer con el motor (lo lee Claude).
- [CLAUDE.md](CLAUDE.md): las reglas del proyecto para Claude.
