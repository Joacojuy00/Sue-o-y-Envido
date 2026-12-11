import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import Anthropic from '@anthropic-ai/sdk';

const MODEL = process.env.REAL_MODEL || 'claude-opus-5-5';
const MAX_TURNS = 12;
const MAX_CHARS = 1200;

function reglamentoTexto() {
  const code = fs.readFileSync(path.join(process.cwd(), 'js', 'reglamento.js'), 'utf8');
  const sandbox = { window: {} };
  vm.runInNewContext(code, sandbox);
  const { html, chapters } = sandbox.window.SYE_REGLAMENTO;
  const titulos = new Map(chapters.map(([id, t]) => [id, t]));
  return html
    .replace(/<svg[\s\S]*?<\/svg>/g, '')
    .replace(/<nav[\s\S]*?<\/nav>/g, '')
    .replace(/<div class="calc"[\s\S]*?<\/div>\s*<\/div>/g, '')
    .replace(/<select[\s\S]*?<\/select>/g, '')
    .replace(/<p class="calc-out">[\s\S]*?<\/p>/g, '')
    .replace(/<h2[\s\S]*?<\/h2>/g, '')
    .replace(/<section[^>]*id="rg-([\w-]+)"[^>]*>/g, (_, id) => `\n\n## ${titulos.get(id) || id}\n`)
    .replace(/<\/b><small>/g, ': ')
    .replace(/<h3[^>]*>/g, '\n\n### ')
    .replace(/<li[^>]*>/g, '\n- ')
    .replace(/<(?:dt)[^>]*>/g, '\n- ')
    .replace(/<\/dt>/g, ': ')
    .replace(/<tr[^>]*>/g, '\n| ')
    .replace(/<\/t[dh]>/g, ' | ')
    .replace(/<(?:p|br|h2|h1|div)[^>]*>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const SYSTEM = `Sos REAL, el asistente de reglas de "Sueño y Envido", un anotador de truco argentino.
Respondés dudas de jugadores en plena partida, así que vas al grano: dos a cinco oraciones, o una lista corta si hace falta. Hablás en castellano rioplatense, con voseo y palabras de mesa.
Te basás en el reglamento de la app, que está abajo. Si la duda no está cubierta ahí, lo decís y das la costumbre más común aclarando que conviene arreglarlo en la mesa antes de empezar.
Si te piden calcular un envido, mostrás la cuenta. Si te preguntan algo que no tiene que ver con el truco, contestás con amabilidad que solo sabés de truco.
No uses títulos ni tablas; como mucho, negritas con **.

<reglamento>
${reglamentoTexto()}
</reglamento>`;

let client;

function limpiar(mensajes) {
  if (!Array.isArray(mensajes)) return null;
  const lista = mensajes
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-MAX_TURNS)
    .map((m) => ({ role: m.role, content: m.content.trim().slice(0, m.role === 'user' ? MAX_CHARS : 4000) }));
  while (lista.length && lista[0].role !== 'user') lista.shift();
  if (!lista.length || lista[lista.length - 1].role !== 'user') return null;
  return lista;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Usá POST.' });
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(503).json({ error: 'REAL todavía no está configurado: falta la clave ANTHROPIC_API_KEY en Vercel.' });
  }
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const messages = limpiar(body.messages);
  if (!messages) return res.status(400).json({ error: 'Escribí una pregunta.' });

  try {
    client ||= new Anthropic();
    const r = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 4000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'low' },
      cache_control: { type: 'ephemeral' },
      system: SYSTEM,
      messages,
    });
    if (r.stop_reason === 'refusal') {
      return res.status(200).json({ answer: 'Esa no te la puedo contestar. Preguntame algo del truco.' });
    }
    const answer = r.content.filter((b) => b.type === 'text').map((b) => b.text).join('').trim();
    return res.status(200).json({ answer: answer || 'No me salió la respuesta. Probá preguntar de otra forma.' });
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) {
      return res.status(503).json({ error: 'La clave de REAL no es válida. Revisala en Vercel.' });
    }
    if (e instanceof Anthropic.RateLimitError) {
      return res.status(429).json({ error: 'REAL está con muchas consultas. Probá en un ratito.' });
    }
    if (e instanceof Anthropic.APIError) {
      return res.status(502).json({ error: 'REAL no pudo responder. Probá de nuevo.' });
    }
    console.error(e);
    return res.status(500).json({ error: 'Algo falló. Probá de nuevo.' });
  }
}
