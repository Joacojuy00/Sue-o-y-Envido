(() => {
  'use strict';

  const STOP = new Set(('a al algo alguien ante aun asi bien cada como con cual cuales de del donde e el ella ellos en entonces era es esa ese eso esta este esto estoy fue ha hay hace hacer la las le les lo los mas me mi mio muy nada ni no nos o otra otro para pero poco por porque puede pueden puedo que quien se segun ser si sin sobre son su sus tambien tan te tenes tengo ti tiene tienen todo tu tus un una uno unos unas va vos y ya yo che regla reglas reglamento juego dice dicen pasa significa significado decime explicame sabes saber').split(' '));

  const SYN = {
    quiero: 'querer', quiere: 'querer', queres: 'querer', querido: 'querer', querida: 'querer', quisieron: 'querer', acepto: 'querer', aceptar: 'querer', acepta: 'querer',
    canto: 'cantar', canta: 'cantar', cante: 'cantar', cantan: 'cantar', cantado: 'cantar', cantas: 'cantar', cantarlo: 'cantar', cantamos: 'cantar', grito: 'cantar',
    vale: 'valer', valen: 'valer', cuanto: 'valer', cuantos: 'valer', paga: 'valer', pagan: 'valer', suma: 'valer', suman: 'valer', sumo: 'valer',
    punto: 'punto', puntos: 'punto', tanto: 'punto', tantos: 'punto',
    gana: 'ganar', gano: 'ganar', ganan: 'ganar', ganador: 'ganar', mata: 'matar', matan: 'matar', le_gana: 'ganar', supera: 'ganar',
    carta: 'carta', cartas: 'carta', naipe: 'carta', naipes: 'carta',
    empate: 'parda', empatan: 'parda', empata: 'parda', empatamos: 'parda', pardas: 'parda', emparda: 'parda', empardar: 'parda',
    mazo: 'mazo', voy: 'ir', irse: 'ir', me_voy: 'ir', abandonar: 'ir',
    mezclar: 'mezclar', mezcla: 'mezclar', repartir: 'repartir', reparte: 'repartir', reparten: 'repartir', repartio: 'repartir', repartieron: 'repartir', reparti: 'repartir', reparto: 'repartir', da: 'repartir', dar: 'repartir',
    sena: 'sena', senas: 'sena', seno: 'sena', guino: 'sena',
    ancho: 'ancho', anchos: 'ancho', macho: 'ancho', hembra: 'ancho',
    figura: 'figura', figuras: 'figura', negras: 'figura',
    buena: 'buena', buenas: 'buena', mala: 'mala', malas: 'mala',
    retruco: 'retruco', retruque: 'retruco', valecuatro: 'vale4', cuatro: 'cuatro',
    real: 'real', falta: 'falta', envido: 'envido', envite: 'envido', flor: 'flor', contraflor: 'flor',
    jugadores: 'jugador', jugador: 'jugador', jugar: 'jugador', juegan: 'jugador', jugamos: 'jugador', parejas: 'pareja', pareja: 'pareja',
    anotar: 'anotar', anota: 'anotar', anoto: 'anotar', anotador: 'anotar', anotan: 'anotar', fosforos: 'anotar', palitos: 'anotar',
    mostrar: 'mostrar', muestra: 'mostrar', muestro: 'mostrar', mostrarlas: 'mostrar', ensenar: 'mostrar',
    paso: 'pasar', pasar: 'pasar', paso_: 'pasar',
    tira: 'tirar', tiro: 'tirar', tirar: 'tirar', tire: 'tirar', jugada: 'tirar', juega: 'tirar', apoya: 'tirar', suelta: 'tirar',
    primero: 'primero', primera: 'primero', antes: 'primero',
    chico: 'chico', partido: 'chico', partida: 'chico',
    mano: 'mano', manos: 'mano', ronda: 'ronda', rondas: 'ronda', vuelta: 'ronda', vueltas: 'ronda',
  };

  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ñ/g, 'n');
  const words = (s) => norm(s).replace(/vale\s+cuatro|vale\s+4/g, 'valecuatro').replace(/me\s+voy/g, 'me_voy').replace(/le\s+gana/g, 'le_gana').split(/[^a-z0-9_]+/).filter(Boolean);
  function stem(w) {
    if (SYN[w]) return SYN[w];
    if (/^\d+$/.test(w)) return w;
    let t = w;
    if (t.length > 4 && t.endsWith('es')) t = t.slice(0, -2);
    else if (t.length > 3 && t.endsWith('s')) t = t.slice(0, -1);
    return SYN[t] || t;
  }
  const terms = (s) => words(s).filter((w) => !STOP.has(w)).map(stem);

  const FAQ = [
    {
      k: 'cuando se puede cantar envido hasta cuando envido momento primera ronda tarde',
      ch: 'envido',
      a: 'El envido se canta <b>solo en la primera ronda</b>, antes de que cada uno apoye su primera carta. Cuando el que repartió tira la suya, ya no hay envido.',
    },
    {
      k: 'envido esta primero truco cantar envido despues del truco querer truco envido igual',
      ch: 'envido',
      a: 'Si te cantan truco en la primera ronda, podés contestar <b>“el envido está primero”</b> y jugar el envido antes, siempre que el truco todavía no se haya querido. Al que reparte (el pie) no le corre esa salida.',
    },
    {
      k: 'cuanto vale envido real envido valer punto querer no querer tabla',
      ch: 'envido',
      a: 'Querido: <b>envido 2</b>, <b>real envido 3</b>, envido + envido 4, envido + real envido 5, envido + envido + real envido 7. Si no se quiere, se paga lo que ya estaba aceptado antes, o <b>1</b> si no había nada.',
    },
    {
      k: 'falta envido cuanto vale falta valer',
      ch: 'envido',
      a: 'Si los dos equipos están en <b>malas</b>, el que gana la falta envido gana el chico. Si alguno está en <b>buenas</b>, vale lo que le falta <b>al que va ganando</b> para llegar a 30. Por ejemplo, si el que va adelante tiene 25, la falta vale 5.',
    },
    {
      k: 'como se calcula envido cuanto tengo de envido valer carta figura mismo palo 20',
      ch: 'envido',
      a: 'Con dos cartas del mismo palo sumás <b>20 + sus valores</b>. Del 1 al 7 valen su número y las figuras (10, 11 y 12) valen 0. Si no tenés dos del mismo palo, vale tu carta más alta. El máximo es 33. Si me decís tus cartas (por ejemplo “7 y 5 de copa y 1 de oro”), te lo calculo.',
    },
    {
      k: 'quien canta primero los punto envido quien dice primero declarar son buenas',
      ch: 'envido',
      a: 'Arranca a cantar los puntos el que es <b>mano</b> (el primero a la derecha del que repartió). Si no superás lo que cantó el rival, alcanza con decir <b>“son buenas”</b>.',
    },
    {
      k: 'mostrar carta envido ganar envido mostrar punto no mostrar',
      ch: 'envido',
      a: 'El que gana el envido tiene que <b>mostrar sus cartas</b> antes de anotar. Si no las muestra o cantó mal, pierde además los puntos del truco de esa mano, que van para el rival.',
    },
    {
      k: 'cuanto vale truco retruco vale4 valer no querer querer punto',
      ch: 'truco',
      a: 'Querido: <b>truco 2</b>, <b>retruco 3</b>, <b>vale cuatro 4</b>. No querido: truco 1, retruco 2, vale cuatro 3. Una mano sin cantos vale 1.',
    },
    {
      k: 'quien puede cantar retruco subir quiero tener el quiero vale4 orden saltear',
      ch: 'truco',
      a: 'Solo puede subir (retruco o vale cuatro) el equipo que <b>aceptó el último canto</b>: ese equipo “tiene el quiero”. El orden es siempre truco, retruco y vale cuatro, sin saltear pasos.',
    },
    {
      k: 'que carta gana mata matar cual es la mas alta orden carta jerarquia valor truco ancho siete',
      ch: 'truco',
      a: 'De mayor a menor: <b>1 de espada</b>, <b>1 de basto</b>, <b>7 de espada</b>, <b>7 de oro</b>, los 3, los 2, 1 de oro y 1 de copa, los 12, los 11, los 10, 7 de copa y 7 de basto, los 6, los 5 y los 4.',
    },
    {
      k: 'parda empate primera ronda empatar que pasa si empata gana mano',
      ch: 'truco',
      a: 'Si se emparda la primera, gana la mano quien gane la segunda. Si se emparda otra, define la siguiente. Si las tres quedan pardas, gana el equipo que es <b>mano</b>.',
    },
    {
      k: 'ir mazo cuanto me voy al mazo valer punto rival',
      ch: 'mazo',
      a: 'Irse al mazo cuenta como <b>no querer</b> todo lo que estaba en juego. Si todavía se podía cantar envido, el rival se lleva <b>2</b> (1 por envido y 1 por truco). Si ya pasó el envido, se lleva <b>1</b>.',
    },
    {
      k: 'buena mala cuando entro en buenas punto 15 16 chico 30',
      ch: 'basico',
      a: 'El chico se juega a 30: los primeros 15 son las <b>malas</b> y los otros 15, las <b>buenas</b>. Se entra en buenas al anotar el <b>punto 16</b>.',
    },
    {
      k: 'flor tres carta mismo palo flor contraflor valer',
      ch: 'envido',
      a: 'La flor (tres cartas del mismo palo) se juega solo si se arregla en la mesa antes de empezar. Lo más común es que valga <b>3 puntos</b>, y la contraflor se acuerda en la mesa. Si se juega sin flor, con tres del mismo palo cantás de envido las dos que más suman.',
    },
    {
      k: 'carta tirada arrepentir cambiar carta jugada mesa fuera turno',
      ch: 'truco',
      a: 'Una carta que se suelta boca arriba sobre la mesa <b>ya está jugada</b> y no se cambia. Si todavía la tenés agarrada, podés arrepentirte. Una carta tirada fuera de turno también cuenta.',
    },
    {
      k: 'quien reparte primero como arranca quien da quien es mano mezclar repartir',
      ch: 'arranque',
      a: 'Cada uno saca una carta y reparte primero el que saca la más alta para el truco. Se dan tres cartas a cada uno, de a una, empezando por la derecha del que da. Es <b>mano</b> el primero a la derecha del que repartió, y el mazo va pasando hacia la derecha.',
    },
    {
      k: 'carta dada vuelta mal repartir repartida carta de mas de menos error repartir',
      ch: 'reparto',
      a: 'Si sale una carta dada vuelta del equipo que reparte, se sigue. Si es del rival, ese rival elige si se reparte de nuevo. Con cartas de más o de menos, se vuelve a repartir.',
    },
    {
      k: 'sena cuales son las sena ancho espada basto siete',
      ch: 'senas',
      a: 'Las señas oficiales: 1 de espada, <b>levantar las cejas</b>; 1 de basto, <b>guiñar un ojo</b>; 7 de espada, boca torcida a la derecha; 7 de oro, boca a la izquierda; un 3, morderse el labio; un 2, un besito; ancho falso, abrir apenas la boca; nada, cerrar los dos ojos.',
    },
    {
      k: 'cuantos jugadores pueden jugar mano a mano gallo pareja seis pica pica',
      ch: 'modos',
      a: 'Se juega de a 2 (mano a mano), de a 3 (gallo), de a 4 en parejas (lo más común) o de a 6, tres contra tres, con reglas de <b>pica pica</b>.',
    },
    {
      k: 'pasar paso que significa pasar carta boca abajo',
      ch: 'truco',
      a: 'Decir <b>“paso”</b> es dejar tu carta boca abajo y no jugar más esa mano. Tus palabras ya no comprometen al equipo. Si pasás antes de tirar ninguna carta, es como irse al mazo.',
    },
    {
      k: 'como se anota fosforos cuadrado anotar quien anota',
      ch: 'anotar',
      a: 'Cada lado del cuadrado y la diagonal valen 1, así que un cuadrado completo son <b>5</b>. Anota siempre la misma persona durante todo el chico, al terminar cada mano.',
    },
  ];

  let index = null;

  function build() {
    const R = window.SYE_REGLAMENTO;
    const tpl = document.createElement('template');
    tpl.innerHTML = R.html;
    const titles = Object.fromEntries(R.chapters);
    const docs = [];
    tpl.content.querySelectorAll('section[id^="rg-"]').forEach((sec) => {
      const ch = sec.id.slice(3);
      if (ch === 'fuente') return;
      let head = '';
      const push = (html, text) => docs.push({ ch, head, html, t: terms(`${text} ${head} ${titles[ch]}`) });
      sec.querySelectorAll('h3, p, li, tr, dt, .rg-split, div > b').forEach((el) => {
        if (el.closest('.calc')) return;
        if (el.tagName === 'H3') { head = el.textContent; return; }
        if (el.tagName === 'P' && el.closest('li')) return;
        if (el.tagName === 'LI' && el.closest('.rg-rank')) return;
        if (el.tagName === 'TR') {
          const cells = [...el.children].map((c) => c.textContent.trim());
          if (el.closest('thead')) return;
          const table = el.closest('table');
          const hdr = [...table.querySelectorAll('thead th')].map((c) => c.textContent.trim());
          const text = hdr.length > 2 ? `${cells[0]}: ${hdr[1].toLowerCase()} ${cells[1]}, ${hdr[2].toLowerCase()} ${cells[2]}` : `${cells[0]}: ${cells[1]}`;
          return push(text.replace(/[<>&]/g, ''), text);
        }
        if (el.tagName === 'DT') {
          const dd = el.nextElementSibling;
          const text = `${el.textContent}: ${dd ? dd.textContent : ''}`;
          return push(`<b>${el.textContent}</b>: ${dd ? dd.innerHTML : ''}`, text);
        }
        if (el.tagName === 'B') {
          const box = el.parentElement;
          if (box.tagName !== 'DIV' || box.closest('.calc')) return;
          const small = box.querySelector('small');
          return push(`<b>${el.textContent}</b>: ${small ? small.textContent : ''}`, box.textContent);
        }
        if (el.classList.contains('rg-split')) return;
        push(el.innerHTML, el.textContent);
      });
      const rank = sec.querySelector('.rg-rank');
      if (rank) {
        const items = [...rank.children].map((li) => li.querySelector('b').textContent);
        docs.push({ ch, head: 'Qué carta mata a cuál', html: `De mayor a menor: ${items.join(', ')}.`, t: terms(`orden jerarquia carta matar gana alta valor ${items.join(' ')}`) });
      }
    });
    FAQ.forEach((f) => docs.push({ ch: f.ch, head: '', html: f.a, faq: true, t: terms(f.k) }));
    const df = {};
    docs.forEach((d) => { d.set = new Set(d.t); d.set.forEach((w) => { df[w] = (df[w] || 0) + 1; }); });
    const n = docs.length;
    const idf = (w) => Math.log(1 + n / (df[w] || 0.5));
    index = { docs, idf, titles };
  }

  function score(d, q) {
    let s = 0, hit = 0;
    for (const w of q) if (d.set.has(w)) { s += index.idf(w); hit++; }
    if (!hit) return 0;
    s *= hit / q.length;
    s /= Math.sqrt(1 + d.set.size / 25);
    return d.faq ? s * 1.4 : s;
  }

  const SUITS = { espada: 'espada', espadas: 'espada', basto: 'basto', bastos: 'basto', oro: 'oro', oros: 'oro', copa: 'copa', copas: 'copa' };
  const VALID = new Set([1, 2, 3, 4, 5, 6, 7, 10, 11, 12]);

  function cardsIn(q) {
    const t = norm(q).replace(/\bancho\b/g, '1').replace(/\b(sota)\b/g, '10').replace(/\b(caballo)\b/g, '11').replace(/\b(rey)\b/g, '12');
    const cards = [];
    const re = /((?:\d{1,2}\s*(?:,|y|e)?\s*)+)de\s+(espadas?|bastos?|oros?|copas?)/g;
    let m;
    while ((m = re.exec(t))) {
      const s = SUITS[m[2]];
      (m[1].match(/\d{1,2}/g) || []).forEach((x) => cards.push({ n: +x, s }));
    }
    return cards.filter((c) => VALID.has(c.n));
  }

  function envidoAnswer(cards) {
    const R = window.SYE_REGLAMENTO;
    const list = cards.map((c) => `${c.n} de ${c.s}`).join(', ');
    if (cards.length === 3) {
      const r = R.envido(cards);
      const flor = cards.every((c) => c.s === cards[0].s);
      return `Con ${list} tenés <b>${r.best} de envido</b> (${r.why}).${flor ? ' Además son tres del mismo palo: si se juega con flor, tenés <b>flor</b>.' : ''}`;
    }
    if (cards.length === 2) {
      const [a, b] = cards;
      const v = (n) => (n >= 10 ? 0 : n);
      const pts = a.s === b.s ? 20 + v(a.n) + v(b.n) : Math.max(v(a.n), v(b.n));
      return `Con ${list} tenés <b>${pts} de envido</b>${a.s === b.s ? ` (20 + ${v(a.n)} + ${v(b.n)})` : ' (no son del mismo palo, vale la más alta)'}. Si me pasás la tercera carta te digo el total.`;
    }
    return null;
  }

  function ask(question) {
    if (!index) build();
    const plain = norm(question).replace(/[^a-z ]/g, '').trim();
    if (/^(hola|buenas|buen dia|buenas tardes|buenas noches|que tal|holi)\b/.test(plain) && plain.split(' ').length <= 3) {
      return { html: '<p>¡Buenas! Contame tu duda del truco: un canto, cuánto vale algo, qué carta mata a cuál o tus cartas para calcular el envido.</p>' };
    }
    if (/^(gracias|genio|joya|listo|dale|ok)\b/.test(plain) && plain.split(' ').length <= 3) {
      return { html: '<p>¡De nada! Cuando tengas otra duda, acá estoy.</p>' };
    }
    const cards = cardsIn(question);
    const wantsEnvido = /envido|tengo|tanto|punto|cuanto/.test(norm(question));
    if (cards.length >= 2 && cards.length <= 3 && wantsEnvido) {
      return { html: `<p>${envidoAnswer(cards)}</p>`, ch: 'envido' };
    }
    const q = [...new Set(terms(question))];
    if (!q.length) return null;
    const ranked = index.docs.map((d) => ({ d, s: score(d, q) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s);
    if (!ranked.length || ranked[0].s < 1.2) return null;
    const top = ranked[0];
    const out = [top];
    if (!top.d.faq) {
      for (const x of ranked.slice(1)) {
        if (out.length >= 3 || x.s < top.s * 0.75) break;
        if (!x.d.faq && x.d.ch === top.d.ch) out.push(x);
      }
    }
    const head = !top.d.faq && top.d.head ? `<p class="real-from">${top.d.head}</p>` : '';
    const body = out.length > 1 ? `<ul>${out.map((x) => `<li>${x.d.html}</li>`).join('')}</ul>` : `<p>${top.d.html}</p>`;
    return { html: head + body, ch: top.d.ch, title: index.titles[top.d.ch] };
  }

  window.SYE_REAL = { ask };
})();
