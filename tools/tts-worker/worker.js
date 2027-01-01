/**
 * Hanry Academy — text-to-speech server (Cloudflare Worker + ElevenLabs, or Azure Speech).
 *
 *   GET /?v=<voice>&t=<text>   →  audio/mpeg
 *
 * Secrets / variables to set in Cloudflare (Settings → Variables and Secrets):
 *   ELEVEN_KEY     (secret)  ElevenLabs API key  — used when set
 *   AZURE_KEY      (secret)  key 1 of an Azure "Speech service" resource — used when ELEVEN_KEY is not set
 *   AZURE_REGION   (text)    region of that resource, e.g. eastasia
 *   ALLOWED        (text, optional) comma-separated site origins allowed to use it
 * Optional R2 bucket binding named AUDIO keeps every generated file forever (otherwise the edge cache is used).
 */
const VOICES = new Set([
  'zh-TW-HsiaoChenNeural', 'zh-TW-HsiaoYuNeural', 'zh-TW-YunJheNeural',
  'zh-CN-XiaoxiaoNeural', 'zh-CN-XiaoyiNeural', 'zh-CN-YunxiNeural', 'zh-CN-YunjianNeural',
  'vi-VN-HoaiMyNeural', 'vi-VN-NamMinhNeural', 'en-US-JennyNeural', 'en-US-GuyNeural',
  'ja-JP-NanamiNeural', 'ja-JP-KeitaNeural', 'ko-KR-SunHiNeural', 'ko-KR-InJoonNeural',
  'fr-FR-DeniseNeural', 'fr-FR-HenriNeural', 'de-DE-KatjaNeural', 'de-DE-ConradNeural',
]);
// the site asks for voices by their Azure names; with ElevenLabs they map to these voices
const ELEVEN = {
  'zh-TW-HsiaoChenNeural': 'r6qgCCGI7RWKXCagm158',  // Anna Su — main female
  'zh-TW-HsiaoYuNeural': 'r4thHOi5MAZw256OxDPJ',    // Lucy — second female
  'zh-TW-YunJheNeural': 'BrbEfHMQu0fyclQR7lfh',     // Kevin Tu — male
  'zh-CN-XiaoxiaoNeural': 'r6qgCCGI7RWKXCagm158', 'zh-CN-XiaoyiNeural': 'r4thHOi5MAZw256OxDPJ',
  'zh-CN-YunxiNeural': 'BrbEfHMQu0fyclQR7lfh', 'zh-CN-YunjianNeural': 'BrbEfHMQu0fyclQR7lfh',
  'vi-VN-HoaiMyNeural': 'dav7nvaxqXX8sgyuguxt', 'vi-VN-NamMinhNeural': 'dav7nvaxqXX8sgyuguxt',
  'en-US-JennyNeural': 'EXAVITQu4vr4xnSDxMaL', 'en-US-GuyNeural': 'nPczCjzI2devNBz1zQrb',
};
const ELEVEN_MODEL = 'eleven_multilingual_v2';
const DEFAULT_ALLOWED = 'https://tohieu111999-glitch.github.io,http://localhost,http://127.0.0.1';  // add more with the ALLOWED variable
const MAX = 400;
const xml = (s) => s.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));

async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}

export default {
  async fetch(req, env, ctx) {
    const origin = req.headers.get('Origin') || '';
    const allowed = (env.ALLOWED || DEFAULT_ALLOWED).split(',').map((x) => x.trim()).filter(Boolean);
    const okOrigin = !origin || allowed.some((a) => origin === a || origin.startsWith(a + ':'));
    const cors = { 'Access-Control-Allow-Origin': okOrigin && origin ? origin : allowed[0], 'Vary': 'Origin' };
    if (req.method === 'OPTIONS') return new Response(null, { headers: Object.assign({ 'Access-Control-Allow-Methods': 'GET', 'Access-Control-Max-Age': '86400' }, cors) });
    if (req.method !== 'GET') return new Response('GET only', { status: 405, headers: cors });
    if (!okOrigin) return new Response('origin not allowed', { status: 403, headers: cors });
    // <audio> requests carry no Origin; the Referer tells where they come from
    const ref = req.headers.get('Referer') || '';
    if (!origin && ref && !allowed.some((a) => ref.startsWith(a))) return new Response('referer not allowed', { status: 403, headers: cors });

    const url = new URL(req.url);
    const voice = url.searchParams.get('v') || 'zh-TW-HsiaoChenNeural';
    const text = (url.searchParams.get('t') || '').trim();
    if (!VOICES.has(voice)) return new Response('unknown voice', { status: 400, headers: cors });
    if (!text || text.length > MAX) return new Response('text length 1..' + MAX, { status: 400, headers: cors });
    if (url.searchParams.has('ping')) return new Response('ok', { headers: cors });

    const eleven = !!env.ELEVEN_KEY && !!ELEVEN[voice];
    if (!eleven && !(env.AZURE_KEY && env.AZURE_REGION)) return new Response('not configured: set ELEVEN_KEY (or AZURE_KEY + AZURE_REGION)', { status: 503, headers: cors });

    const key = (eleven ? 'el/' : '') + voice + '/' + (await sha(text)) + '.mp3';
    const head = Object.assign({ 'Content-Type': 'audio/mpeg', 'Cache-Control': 'public, max-age=31536000, immutable' }, cors);

    // 1) stored copy
    if (env.AUDIO) {
      const o = await env.AUDIO.get(key);
      if (o) return new Response(o.body, { headers: head });
    }
    const cache = caches.default;
    const ck = new Request('https://tts.cache/' + key);
    const hit = await cache.match(ck);
    if (hit) return new Response(hit.body, { headers: head });

    // 2) generate
    let r;
    if (eleven) {
      r = await fetch('https://api.elevenlabs.io/v1/text-to-speech/' + ELEVEN[voice] + '?output_format=mp3_44100_64', {
        method: 'POST',
        headers: { 'xi-api-key': env.ELEVEN_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, model_id: ELEVEN_MODEL, language_code: voice.slice(0, 2), voice_settings: { stability: 0.55, similarity_boost: 0.75 } }),
      });
    } else {
      const lang = voice.slice(0, 5);
      const ssml = "<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='" + lang + "'><voice name='" + voice + "'>" + xml(text) + '</voice></speak>';
      r = await fetch('https://' + env.AZURE_REGION + '.tts.speech.microsoft.com/cognitiveservices/v1', {
        method: 'POST',
        headers: { 'Ocp-Apim-Subscription-Key': env.AZURE_KEY, 'Content-Type': 'application/ssml+xml', 'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3', 'User-Agent': 'hanry-academy-tts' },
        body: ssml,
      });
    }
    if (!r.ok) return new Response((eleven ? 'eleven ' : 'azure ') + r.status + ' ' + (await r.text()).slice(0, 200), { status: 502, headers: cors });
    const buf = await r.arrayBuffer();
    if (env.AUDIO) ctx.waitUntil(env.AUDIO.put(key, buf, { httpMetadata: { contentType: 'audio/mpeg' } }));
    ctx.waitUntil(cache.put(ck, new Response(buf, { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'public, max-age=31536000' } })));
    return new Response(buf, { headers: head });
  },
};
