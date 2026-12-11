# Sueño y Envido · Anotador de truco

<p align="center">
  <img src="icons/logo.png" alt="Sueño y Envido" width="160">
</p>

Anotador de truco argentino, libre y de código abierto. Funciona en la **web** y se instala
como **app** en el celular o la compu (PWA). Sin dependencias, sin cuentas y sin internet una vez abierta.

<p align="center">
  <img src="docs/captura-celu.png" alt="Sueño y Envido en el celular" height="420">
  <img src="docs/captura-compu.png" alt="Sueño y Envido en la compu" height="420">
</p>

## Funciones

- Dos equipos con nombres editables (por defecto Nosotros / Ellos).
- Fósforos que se dibujan al tocar: cada cuadrado con diagonal son 5 puntos.
- Partida a 30 (15 malas + 15 buenas) o a 15, elegida en la pantalla de inicio.
- Botones + y −, o tocar el tablero para sumar.
- Historial de jugadas con deshacer y "volver acá" a cualquier momento.
- VAR: la partida se separa sola en rondas (cada una se cierra 1 minuto después de la última anotación) y se puede repasar cada ronda con su duración, sus puntos y sus anotaciones.
- Aviso al entrar a las buenas, pantalla de ganador, revancha y contador de partidas.
- Reglamento completo con palabras propias (basado en el oficial de la ASART) y calculadora de envido.
- **REAL**: asistente que responde dudas del truco buscando en el reglamento de la app y calcula el envido con tus cartas. Gratis y sin internet.
- Guía rápida: jerarquía de cartas, envido, truco y flor.
- Ajustes: vibración, sonido, pantalla siempre encendida y tocar el tablero para sumar.
- Atajos de teclado: `←` / `A` suma a la izquierda, `→` / `L` a la derecha, `Ctrl+Z` deshace.
- Todo se guarda en el dispositivo (localStorage).

## Estructura

```
.
├── index.html             Pantalla principal
├── manifest.webmanifest   Datos para instalar como app
├── sw.js                  Service worker (uso sin internet)
├── css/
│   └── styles.css         Estilos
├── js/
│   ├── app.js             Lógica del anotador
│   ├── reglamento.js      Reglamento y calculadora de envido
│   └── real.js            REAL, el asistente de dudas
├── icons/                 Logo e íconos de la app
└── docs/                  Capturas para este README
```

## Probarla en tu compu

Hay que servirla por http (el modo sin internet no anda abriendo el archivo directo):

```bash
python3 -m http.server 8080
```

Después abrí http://localhost:8080.

## Publicarla en Vercel

1. Entrá a [vercel.com](https://vercel.com), iniciá sesión con GitHub y elegí **Add New → Project**.
2. Importá este repositorio y tocá **Deploy**. No hace falta configurar nada.
3. Cada vez que se actualiza `main`, Vercel publica la versión nueva sola.

## Publicarla con GitHub Pages


1. En el repositorio, entrá a **Settings → Pages**.
2. En **Source** elegí **Deploy from a branch**, rama `main` y carpeta `/ (root)`.
3. En un minuto queda en `https://<usuario>.github.io/<repositorio>/`.

Desde el celular, abrís esa dirección y elegís "Agregar a pantalla de inicio" o "Instalar app".

## Llevarla a Play Store / App Store

- **Android**: [PWABuilder](https://www.pwabuilder.com) o [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap) generan el paquete desde la URL publicada.
- **iOS y Android**: [Capacitor](https://capacitorjs.com) envuelve esta misma carpeta en un proyecto nativo.

## Nueva versión

Subí el número en `VERSION` (`js/app.js`) y en `CACHE` (`sw.js`) para que los dispositivos descarguen la actualización.

## Licencia

[MIT](LICENSE). El reglamento oficial del truco es el de la Asociación Argentina de Truco (ASART); el de esta app es un resumen con palabras propias.
