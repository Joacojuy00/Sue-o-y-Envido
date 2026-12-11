(() => {
  'use strict';

  const COVER = `
  <svg class="cover-art" viewBox="0 0 360 300" aria-hidden="true">
    <defs>
      <linearGradient id="cv-card" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fbf3df"/><stop offset="1" stop-color="#e9d9b3"/>
      </linearGradient>
      <radialGradient id="cv-glow" cx=".5" cy=".45" r=".6">
        <stop offset="0" stop-color="#ffffff" stop-opacity=".5"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <ellipse cx="180" cy="150" rx="190" ry="150" fill="none"/>

    <g transform="translate(180 250)">
      <g transform="rotate(-24) translate(-48 -200)">
        <rect width="96" height="146" rx="10" fill="url(#cv-card)" stroke="#b8935a" stroke-width="2"/>
        <rect x="7" y="7" width="82" height="132" rx="6" fill="none" stroke="#2f74b0" stroke-width="1.5" stroke-dasharray="3 4"/>
        <g transform="translate(48 73)">
          <path d="M-20 -26h40c0 20-8 30-20 32-12-2-20-12-20-32z" fill="#e0a93b" stroke="#8e2a2a" stroke-width="2.5"/>
          <path d="M-4 6h8v14h10v7h-28v-7h10z" fill="#e0a93b" stroke="#8e2a2a" stroke-width="2.5"/>
        </g>
      </g>
      <g transform="rotate(24) translate(-48 -200)">
        <rect width="96" height="146" rx="10" fill="url(#cv-card)" stroke="#b8935a" stroke-width="2"/>
        <rect x="7" y="7" width="82" height="132" rx="6" fill="none" stroke="#2f74b0" stroke-width="1.5" stroke-dasharray="3 4"/>
        <g transform="translate(48 73)">
          <circle r="27" fill="#e0a93b" stroke="#8e2a2a" stroke-width="2.5"/>
          <circle r="17" fill="none" stroke="#8e2a2a" stroke-width="2"/>
          <circle r="5" fill="#8e2a2a"/>
        </g>
      </g>
      <g transform="translate(-48 -214)">
        <rect width="96" height="146" rx="10" fill="url(#cv-card)" stroke="#b8935a" stroke-width="2"/>
        <rect x="7" y="7" width="82" height="132" rx="6" fill="none" stroke="#2f74b0" stroke-width="1.5" stroke-dasharray="3 4"/>
        <g transform="translate(48 73) rotate(35)">
          <path d="M0 -48l7 12v52h-14v-52z" fill="#9fb7c4" stroke="#1d4334" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M-18 16h36" stroke="#e0a93b" stroke-width="7" stroke-linecap="round"/>
          <path d="M0 20v20" stroke="#8e2a2a" stroke-width="8" stroke-linecap="round"/>
        </g>
        <text x="12" y="26" font-family="Georgia, serif" font-size="20" font-weight="700" fill="#1d4334">1</text>
      </g>
    </g>

    <g transform="translate(272 222) scale(.62)" stroke-linecap="round">
      <g stroke="#e6c88e" stroke-width="7">
        <line x1="20" y1="12" x2="76" y2="12"/><line x1="88" y1="20" x2="88" y2="76"/>
        <line x1="80" y1="88" x2="24" y2="88"/><line x1="12" y1="80" x2="12" y2="24"/>
        <line x1="26" y1="74" x2="70" y2="30"/>
      </g>
      <g fill="#c7432f"><circle cx="80" cy="12" r="6"/><circle cx="88" cy="80" r="6"/><circle cx="20" cy="88" r="6"/><circle cx="12" cy="20" r="6"/><circle cx="74" cy="26" r="6"/></g>
    </g>
  </svg>`;

  const CHAPTERS = [
    ['basico', 'Lo básico'],
    ['modos', 'Cuántos juegan'],
    ['arranque', 'Cómo arranca'],
    ['envido', 'El envido'],
    ['truco', 'El truco'],
    ['reparto', 'Mezclar y repartir'],
    ['senas', 'Las señas'],
    ['mazo', 'Irse al mazo'],
    ['anotar', 'Cómo se anota'],
    ['picapica', 'Seis jugadores: pica pica'],
    ['glosario', 'Palabras de la mesa'],
    ['fuente', 'De dónde sale esto'],
  ];

  const CARD_NUMS = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];
  const SUITS = [['espada', 'Espada'], ['basto', 'Basto'], ['oro', 'Oro'], ['copa', 'Copa']];

  const HTML = `
  <div class="book-cover">
    ${COVER}
    <p class="cover-kicker">Sueño y Envido presenta</p>
    <h1 class="cover-title">El reglamento<br>del truco</h1>
    <p class="cover-sub">Las reglas de competencia, contadas en criollo y fáciles de consultar en la mesa.</p>
  </div>

  <nav class="book-index" aria-label="Capítulos">
    <h2>Capítulos</h2>
    <ol>${CHAPTERS.map(([id, t], i) => `<li><a href="#rg-${id}" data-jump="${id}"><span>${i + 1 < 12 ? i + 1 : '★'}</span>${t}</a></li>`).join('')}</ol>
  </nav>

  <article class="book-body">

  <section id="rg-basico">
    <h2><span>1</span>Lo básico</h2>
    <p>Se juega con la baraja española de <b>40 cartas</b>: se sacan los 8, los 9 y los comodines.</p>
    <ul>
      <li>Cada <b>chico</b> se gana llegando a <b>30 puntos</b> antes que el rival.</li>
      <li>Los primeros 15 son las <b>malas</b> y los otros 15, las <b>buenas</b>. Se entra en buenas al anotar el punto 16.</li>
      <li>Un <b>partido</b> completo es al mejor de tres chicos: gana quien se lleva dos.</li>
    </ul>
  </section>

  <section id="rg-modos">
    <h2><span>2</span>Cuántos juegan</h2>
    <div class="rg-cards">
      <div><b>Mano a mano</b><small>2 jugadores, uno frente al otro.</small></div>
      <div><b>Gallo</b><small>3 jugadores: dos contra uno, y el que juega solo va rotando.</small></div>
      <div><b>Parejas</b><small>4 jugadores, 2 contra 2, sentados intercalados y con el compañero enfrente. Es la forma más jugada.</small></div>
      <div><b>Pica pica</b><small>6 jugadores, 3 contra 3, intercalados. Tiene reglas propias (capítulo 10).</small></div>
    </div>
  </section>

  <section id="rg-arranque">
    <h2><span>3</span>Cómo arranca</h2>
    <ol class="rg-steps">
      <li>Cada uno saca una carta del mazo boca abajo. Reparte primero el que saca la más alta según el valor del truco.</li>
      <li>El que mezcla ofrece el mazo al rival sentado a su izquierda, que lo corta en dos.</li>
      <li>Se reparten tres cartas a cada uno, de a una por vez, empezando por el de la derecha del que da.</li>
      <li>Cada mano tiene tres rondas (una por carta) y se gana ganando dos.</li>
      <li>La ronda siguiente la abre el equipo que ganó la anterior, a través de quien tiró la carta más alta.</li>
      <li>Terminada la mano, el mazo pasa al jugador de la derecha del que repartió, y así hasta cerrar el chico.</li>
    </ol>
    <p class="rg-note">Entre compañeros solo se habla con las señas reglamentarias (capítulo 7).</p>
  </section>

  <section id="rg-envido">
    <h2><span>4</span>El envido</h2>
    <p>Es la primera parte de cada mano: se compite por quién suma más puntos con cartas del mismo palo. El máximo posible es <b>33</b>.</p>

    <h3>Cuánto vale cada carta</h3>
    <ul>
      <li>Del 1 al 7, cada carta vale su número.</li>
      <li>Las figuras (10, 11 y 12) valen <b>0</b>.</li>
      <li>Dos cartas del mismo palo suman <b>20 + sus valores</b>. Ejemplo: 7 y 5 de copa = 32.</li>
      <li>Sin dos del mismo palo, vale solo la carta más alta (de 0 a 7).</li>
      <li>Si se juega sin flor y tenés tres del mismo palo, cantás las dos que más suman.</li>
    </ul>

    <div class="calc" id="envidoCalc">
      <h3>Calculá tu envido</h3>
      <div class="calc-row">
        ${[0, 1, 2].map((i) => `
          <div class="calc-card">
            <select data-num="${i}" aria-label="Número de la carta ${i + 1}">${CARD_NUMS.map((n) => `<option value="${n}"${n === [7, 5, 12][i] ? ' selected' : ''}>${n}</option>`).join('')}</select>
            <select data-suit="${i}" aria-label="Palo de la carta ${i + 1}">${SUITS.map(([v, t]) => `<option value="${v}"${v === ['copa', 'copa', 'oro'][i] ? ' selected' : ''}>${t}</option>`).join('')}</select>
          </div>`).join('')}
      </div>
      <p class="calc-out"><span id="calcPts">32</span><small id="calcWhy"></small></p>
    </div>

    <h3>Cuándo se puede cantar</h3>
    <ul>
      <li>Solo durante la primera ronda, antes de que cada uno apoye su primera carta. Cuando el que repartió (el último) la apoya, ya no hay envido.</li>
      <li>Si alguien canta truco antes, el rival todavía puede responder <b>“el envido está primero”</b>, siempre que el truco no se haya querido. Al que reparte (pie total) no le corre esta salida.</li>
      <li>Si nadie lo canta, no se anota nada y se pasa directo al truco.</li>
      <li>Se puede arrancar por cualquier canto (por ejemplo, real envido de entrada), pero siempre subiendo.</li>
    </ul>

    <h3>Cómo se responde</h3>
    <p>Hay tres opciones: <b>“Quiero”</b> (la única palabra que vale para aceptar), <b>“No quiero”</b> (también vale “no se quiere” o cantar truco), o <b>subir la apuesta</b> con envido, real envido o falta envido. Si se sube, ahora le toca responder al otro equipo.</p>

    <h3>Puntos en juego</h3>
    <table class="rg-table">
      <thead><tr><th>Canto</th><th>Querido</th><th>No querido</th></tr></thead>
      <tbody>
        <tr><td>Envido</td><td>2</td><td>1</td></tr>
        <tr><td>Real envido</td><td>3</td><td>1</td></tr>
        <tr><td>Falta envido</td><td>falta</td><td>1</td></tr>
        <tr><td>Envido + envido</td><td>4</td><td>2</td></tr>
        <tr><td>Envido + real envido</td><td>5</td><td>2</td></tr>
        <tr><td>Envido + falta envido</td><td>falta</td><td>2</td></tr>
        <tr><td>Real envido + falta envido</td><td>falta</td><td>3</td></tr>
        <tr><td>Envido + envido + real envido</td><td>7</td><td>4</td></tr>
        <tr><td>Envido + envido + falta envido</td><td>falta</td><td>4</td></tr>
        <tr><td>Envido + real envido + falta envido</td><td>falta</td><td>5</td></tr>
        <tr><td>Envido + envido + real + falta</td><td>falta</td><td>7</td></tr>
      </tbody>
    </table>
    <p class="rg-note">La regla de oro: lo que no se quiere paga lo que ya estaba aceptado antes, o 1 si no había nada.</p>

    <h3>La falta envido</h3>
    <ul>
      <li>Si los dos equipos están en <b>malas</b>, quien gana la falta envido gana el chico entero.</li>
      <li>Si alguno está en <b>buenas</b>, se juegan los puntos que le faltan <b>al que va ganando</b> para llegar a 30. Ejemplo: si el que va adelante tiene 25, la falta vale 5 para cualquiera de los dos que la gane.</li>
    </ul>

    <h3>Cómo se cantan los puntos</h3>
    <ul>
      <li>Arranca a declarar el primero a la derecha del que repartió. Si otro se adelanta, también vale.</li>
      <li>Si no superás lo que cantó el rival, alcanza con decir <b>“son buenas”</b> y le pasa el turno a tu compañero, sin dar pistas de tus cartas.</li>
      <li>Solo valen los números del <b>0 al 7</b> y del <b>20 al 33</b>. Si se te escapa uno válido, quedás atado a ese número aunque no sea el tuyo. Los que no existen (8, 9, 10 al 19, o redondos de más de 30) no cuentan y se puede volver a cantar.</li>
      <li>Si te piden repetir porque no se escuchó bien, tenés que volver a cantarlo claro.</li>
    </ul>

    <h3>Mostrar los puntos</h3>
    <ul>
      <li>El que gana el envido tiene que <b>mostrar sus cartas</b> antes de anotar. Tirarlas al mazo sin mostrar cuenta como no haberlas mostrado.</li>
      <li>Si no las muestra o cantó mal, pierde además los puntos del truco de esa mano, que pasan al rival (si el truco llegó a vale cuatro, son 4).</li>
      <li>Si otro jugador deja ver sus cartas y resulta que cantó mal su envido, su equipo pierde todos los puntos de la mano.</li>
    </ul>

    <h3>“Sin ley de juego”</h3>
    <p>Si un equipo quiere cantar falta envido y truco juntos <b>sin haber mirado sus cartas</b>, tiene que anunciarlo con esa frase, y el rival responde las dos cosas a la vez. Si ya vieron las cartas, se responde primero el envido y después el truco.</p>
  </section>

  <section id="rg-truco">
    <h2><span>5</span>El truco</h2>
    <p>Es la segunda parte de la mano: ganar dos de las tres rondas con cartas más altas que las del rival.</p>

    <h3>Qué carta mata a cuál</h3>
    <ol class="rg-rank">
      <li><b>1 de espada</b><small>el macho, la más alta del mazo</small></li>
      <li><b>1 de basto</b><small>la hembra</small></li>
      <li><b>7 de espada</b></li>
      <li><b>7 de oro</b></li>
      <li><b>Los 3</b></li>
      <li><b>Los 2</b></li>
      <li><b>1 de oro y 1 de copa</b><small>anchos falsos</small></li>
      <li><b>Los 12</b></li>
      <li><b>Los 11</b></li>
      <li><b>Los 10</b></li>
      <li><b>7 de copa y 7 de basto</b><small>sietes falsos</small></li>
      <li><b>Los 6</b></li>
      <li><b>Los 5</b></li>
      <li><b>Los 4</b><small>no le ganan a nada</small></li>
    </ol>

    <h3>Empates (pardas)</h3>
    <ul>
      <li>Si se emparda la primera, la segunda la abre el de la derecha del que repartió y gana la mano quien gane esa ronda. Si sigue empatado, define la tercera.</li>
      <li>Si las tres quedan pardas, gana el equipo que es <b>mano</b>.</li>
      <li>Las cartas jugadas quedan boca arriba, sin apilarse sobre las del rival, hasta que termina la mano.</li>
    </ul>

    <h3>Los cantos</h3>
    <p>El truco lo puede cantar cualquiera en cualquier momento. Se responde con <b>“quiero”</b>, <b>“no quiero”</b> (o yéndose al mazo) o queriendo y subiendo. El orden es siempre truco, retruco y vale cuatro, sin saltear pasos. Solo puede volver a subir el equipo que aceptó el último canto: ese equipo “tiene el quiero”.</p>
    <table class="rg-table">
      <thead><tr><th>Canto</th><th>Querido</th><th>No querido</th></tr></thead>
      <tbody>
        <tr><td>Sin cantar nada</td><td>1</td><td>–</td></tr>
        <tr><td>Truco</td><td>2</td><td>1</td></tr>
        <tr><td>Retruco</td><td>3</td><td>2</td></tr>
        <tr><td>Vale cuatro</td><td>4</td><td>3</td></tr>
      </tbody>
    </table>

    <h3>Carta jugada</h3>
    <ul>
      <li>Una carta que se suelta boca arriba sobre la mesa ya está jugada y no se cambia. Si todavía la tenés agarrada, podés arrepentirte o cantar algo pendiente.</li>
      <li>Si tirás dos o tres cartas en el orden equivocado, quedan como cayeron.</li>
      <li>Una carta tirada fuera de turno también cuenta como jugada.</li>
      <li>Si tirás dos juntas, la de abajo tiene que verse como jugada.</li>
    </ul>

    <h3>Pasar</h3>
    <p>Si no querés mostrar tu carta, decís <b>“paso”</b> y la dejás boca abajo. Ya no jugás esa mano y tus palabras no comprometen al equipo. Si pasás antes de tirar ninguna carta, es como irse al mazo. Si un rival responde a algo que dijiste después de pasar, tu compañero puede confirmar o corregir esa respuesta.</p>

    <h3>Cortesía con el 4</h3>
    <p>En la ronda que define, no se le canta truco ni retruco a quien solo puede tirar un 4, porque esa carta no puede ganar. Lo mismo si las rondas anteriores fueron pardas.</p>
  </section>

  <section id="rg-reparto">
    <h2><span>6</span>Mezclar y repartir</h2>
    <ul>
      <li>Hay que mezclar bien, sin doblar, marcar ni maltratar las cartas. Si alguien es demasiado hábil con el mazo, se puede pedir que mezcle un juez o alguien de afuera.</li>
      <li>Corta solo el rival de la izquierda del que da, en dos montones de más de tres cartas cada uno. No se vale cortar en varios montones ni golpear el mazo.</li>
      <li>Se reparte siempre desde arriba, y el mazo queda a la derecha del que dio para que se sepa quién es mano y quién da después.</li>
    </ul>
    <h3>Si algo sale mal</h3>
    <ul>
      <li><b>Carta dada vuelta:</b> si es de alguien del equipo del que reparte, se sigue. Si es del rival, ese rival elige en el momento si se reparte de nuevo (y puede mirar lo repartido hasta ahí).</li>
      <li><b>Cartas de más o de menos:</b> se reparte otra vez. Nadie puede descartar ni sacar del mazo, y avisar es obligación.</li>
      <li>Si se descubre que alguien tenía cartas de más y no avisó antes de empezar, su equipo pierde <b>2 puntos</b> que van al rival. Si la mano ya terminó, además se le descuenta lo que ganó en esa mano.</li>
      <li><b>Repartidor reincidente:</b> a la segunda vez que reparte mal en el partido, pierde el turno de dar y lo hace el de su derecha. Cada error siguiente, lo mismo.</li>
    </ul>
  </section>

  <section id="rg-senas">
    <h2><span>7</span>Las señas</h2>
    <p>Las señas son el idioma secreto de cada pareja. Se puede hacer una seña falsa para engañar, pero en competencia solo valen las oficiales; usar otras es motivo de descalificación. Tampoco se permite taparse la cara al hacerlas.</p>
    <table class="rg-table rg-senas">
      <thead><tr><th>Carta</th><th>Seña</th></tr></thead>
      <tbody>
        <tr><td>1 de espada</td><td>Levantar las cejas</td></tr>
        <tr><td>1 de basto</td><td>Guiñar un ojo</td></tr>
        <tr><td>7 de espada</td><td>Torcer la boca a la derecha</td></tr>
        <tr><td>7 de oro</td><td>Torcer la boca a la izquierda</td></tr>
        <tr><td>Un 3</td><td>Morderse el labio de abajo</td></tr>
        <tr><td>Un 2</td><td>Un besito disimulado</td></tr>
        <tr><td>Ancho falso (1 de oro o de copa)</td><td>Abrir apenas la boca</td></tr>
        <tr><td>Un 12</td><td>Tocarse el hombro</td></tr>
        <tr><td>Un 11</td><td>Tocarse el codo</td></tr>
        <tr><td>Un 10</td><td>Tocarse la muñeca</td></tr>
        <tr><td>Nada que sirva (“muerto”)</td><td>Cerrar los dos ojos</td></tr>
        <tr><td>30 o más de envido</td><td>Fruncir un poco la nariz</td></tr>
        <tr><td>Poco o nada de envido</td><td>Cerrar los dos ojos</td></tr>
      </tbody>
    </table>
    <h3>Lo que se puede decir en voz alta</h3>
    <ul>
      <li><b>“Las viejas”</b>: 27 de envido.</li>
      <li><b>“Las perdedoras”</b>: 29 de envido.</li>
      <li><b>“Las de la cena”</b>: 31 de envido.</li>
      <li><b>“Las del inglés”</b>: 33 de envido.</li>
      <li><b>“Un perrito”</b>: un 2 para el truco.</li>
      <li><b>“Una puntita”</b>: una carta de seña chica (ancho falso o un 2).</li>
    </ul>
  </section>

  <section id="rg-mazo">
    <h2><span>8</span>Irse al mazo</h2>
    <ul>
      <li>Es abandonar la mano dejando las cartas en el mazo sin que nadie las vea. Se puede hacer en cualquier ronda.</li>
      <li>Lo que digas después ya no vale, pero tus compañeros pueden seguir jugando y defender los puntos.</li>
      <li>Todo lo que estaba en juego cuenta como <b>no querido</b>: si todavía se podía cantar envido, el rival se lleva <b>2</b> (1 por envido y 1 por truco). Si ya pasó el envido, se lleva <b>1</b>.</li>
      <li>Es como pasar, pero el que pasa todavía puede mostrar sus cartas para el envido y el que se va al mazo no. Las cartas del mazo no se revisan ni se recuperan.</li>
    </ul>
  </section>

  <section id="rg-anotar">
    <h2><span>9</span>Cómo se anota</h2>
    <div class="rg-split">
      <svg viewBox="0 0 100 100" class="rg-mini" aria-hidden="true">
        <g stroke="#e6c88e" stroke-width="7" stroke-linecap="round"><line x1="20" y1="12" x2="76" y2="12"/><line x1="88" y1="20" x2="88" y2="76"/><line x1="80" y1="88" x2="24" y2="88"/><line x1="12" y1="80" x2="12" y2="24"/><line x1="26" y1="74" x2="70" y2="30"/></g>
        <g fill="#c7432f"><circle cx="80" cy="12" r="6"/><circle cx="88" cy="80" r="6"/><circle cx="20" cy="88" r="6"/><circle cx="12" cy="20" r="6"/><circle cx="74" cy="26" r="6"/></g>
      </svg>
      <ul>
        <li>Cada lado del cuadrado y la diagonal valen 1: un cuadrado completo son 5.</li>
        <li>Se anota al terminar cada mano y siempre la misma persona durante todo el chico.</li>
        <li>Después del tercer cuadrado se traza una raya: arriba las malas, abajo las buenas.</li>
        <li>Otras formas de anotar (como esta app) valen para partidas amistosas.</li>
      </ul>
    </div>
  </section>

  <section id="rg-picapica">
    <h2><span>10</span>Seis jugadores: pica pica</h2>
    <ul>
      <li>Dos equipos de tres, intercalados, cada uno con un rival enfrente. Las manos donde juegan los seis se llaman <b>redondas</b>.</li>
      <li>Cuando algún equipo llega a <b>5 puntos</b>, se alterna: una mano redonda y una de <b>pica pica</b>, donde cada uno juega mano a mano con el de enfrente (tres duelos por ronda, arrancando por el de la derecha del que da).</li>
      <li>El pica pica sigue hasta que un equipo llega a <b>25</b> (10 buenas). De ahí al final, todas redondas.</li>
      <li>En pica pica los cantos valen lo mismo, salvo la falta envido, que vale <b>6</b>.</li>
      <li>Mientras se juega un duelo, los demás no pueden opinar, hacer señas ni ayudar. Si lo hacen, su equipo pierde lo ganado (pasa al rival) y, si había perdido esa mano, paga 2 puntos más.</li>
    </ul>
  </section>

  <section id="rg-glosario">
    <h2><span>11</span>Palabras de la mesa</h2>
    <dl class="rg-dl">
      <dt>Chico</dt><dd>Cada parcial a 30. El partido es al mejor de tres.</dd>
      <dt>Malas y buenas</dt><dd>Los primeros 15 puntos y los últimos 15. Se entra en buenas con el 16.</dd>
      <dt>Mano</dt><dd>El primero a la derecha del que reparte.</dd>
      <dt>Pie</dt><dd>El último de cada equipo en jugar. El que reparte es el pie total.</dd>
      <dt>Figuras o negras</dt><dd>Los 10, 11 y 12.</dd>
      <dt>Macho y hembra</dt><dd>El 1 de espada y el 1 de basto.</dd>
      <dt>Siete bravo</dt><dd>El 7 de espada.</dd>
      <dt>Ir al pie</dt><dd>Tirar una carta baja para el truco.</dd>
      <dt>Matar</dt><dd>Tirar una carta más alta que la que está en la mesa.</dd>
      <dt>Poner</dt><dd>Tirar una carta buena para el truco.</dd>
      <dt>Parda</dt><dd>Empatar con una carta del mismo valor que la del rival.</dd>
      <dt>¿Y pa?</dt><dd>La pregunta al compañero para saber si tiene tanto para el envido.</dd>
      <dt>Pelar u orejear</dt><dd>Ir descubriendo las cartas de a poco al mirarlas.</dd>
    </dl>
  </section>

  <section id="rg-fuente" class="rg-source">
    <h2><span>★</span>De dónde sale esto</h2>
    <p>Esta sección es un resumen escrito con palabras propias por Sueño y Envido, para tenerlo a mano durante el juego.</p>
    <p><b>El reglamento oficial es el de la Asociación Argentina de Truco (ASART)</b>, que lo redactó y lo publica en su <i>Reglamento Oficial</i> (edición 2017). Ante cualquier duda o discusión en un torneo, manda el texto original de la ASART.</p>
    <p class="rg-link">Reglamento completo en <a href="https://www.asart.com.ar" target="_blank" rel="noopener">asart.com.ar</a> (www.asart.com.ar)</p>
    <p class="rg-note">Sueño y Envido no tiene relación con la ASART ni está avalado por ella.</p>
  </section>
  </article>`;

  const val = (n) => (n >= 10 ? 0 : n);
  function envido(cards) {
    let best = 0, why = '';
    for (const c of cards) if (val(c.n) > best) { best = val(c.n); why = `vale tu carta más alta (${c.n})`; }
    if (!why) why = 'solo figuras: no suman nada';
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) {
      if (cards[i].s !== cards[j].s) continue;
      const pts = 20 + val(cards[i].n) + val(cards[j].n);
      if (pts > best || best < 20) { best = pts; why = `${cards[i].n} y ${cards[j].n} de ${cards[i].s}: 20 + ${val(cards[i].n)} + ${val(cards[j].n)}`; }
    }
    return { best, why };
  }

  function mountCalc(root) {
    const calc = root.querySelector('#envidoCalc');
    if (!calc) return;
    const update = () => {
      const cards = [0, 1, 2].map((i) => ({ n: +calc.querySelector(`[data-num="${i}"]`).value, s: calc.querySelector(`[data-suit="${i}"]`).value }));
      const r = envido(cards);
      calc.querySelector('#calcPts').textContent = r.best;
      calc.querySelector('#calcWhy').textContent = r.why;
    };
    calc.addEventListener('change', update);
    update();
  }

  window.SYE_REGLAMENTO = { html: HTML, mount: mountCalc, chapters: CHAPTERS, envido };
})();
