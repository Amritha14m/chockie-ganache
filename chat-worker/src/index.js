import { buildSystemPrompt } from './systemPrompt.js';

const RATE_LIMIT_MAX = 20;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_MESSAGE_LENGTH = 500;
const MAX_HISTORY_ITEMS = 10;
const MAX_OUTPUT_TOKENS = 320;

const rateLimitStore = new Map();

export function isAllowedOrigin(origin) {
  if (!origin || typeof origin !== 'string') return false;
  if (origin === 'https://amritha14m.github.io') return true;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return true;
  return false;
}

export function buildCorsHeaders(origin) {
  const headers = {
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin'
  };
  if (isAllowedOrigin(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
  }
  return headers;
}

export function checkRateLimit(clientKey, now = Date.now(), store = rateLimitStore) {
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const existing = (store.get(clientKey) || []).filter((ts) => ts > cutoff);

  if (existing.length >= RATE_LIMIT_MAX) {
    store.set(clientKey, existing);
    return { allowed: false, remaining: 0 };
  }

  existing.push(now);
  store.set(clientKey, existing);

  // Opportunistic cleanup so stale keys don't accumulate
  if (store.size > 1000) {
    for (const [key, list] of store.entries()) {
      const fresh = list.filter((ts) => ts > cutoff);
      if (fresh.length === 0) store.delete(key);
      else store.set(key, fresh);
    }
  }

  return { allowed: true, remaining: RATE_LIMIT_MAX - existing.length };
}

export function validateChatPayload(body) {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Please send a valid chat request.' };
  }

  const rawMessage = body.message;
  if (typeof rawMessage !== 'string' || !rawMessage.trim()) {
    return { ok: false, error: 'Please enter a message before sending.' };
  }

  const message = rawMessage.trim();
  if (message.length > MAX_MESSAGE_LENGTH) {
    return {
      ok: false,
      error: `Your message is too long. Please keep it under ${MAX_MESSAGE_LENGTH} characters.`
    };
  }

  let history = [];
  if (body.history !== undefined) {
    if (!Array.isArray(body.history)) {
      return { ok: false, error: 'Conversation history must be an array.' };
    }
    history = body.history
      .slice(-MAX_HISTORY_ITEMS)
      .filter(
        (item) =>
          item &&
          (item.role === 'user' || item.role === 'model') &&
          typeof item.text === 'string' &&
          item.text.trim().length > 0
      )
      .map((item) => ({
        role: item.role,
        text: item.text.trim().slice(0, MAX_MESSAGE_LENGTH)
      }));
  }

  return { ok: true, message, history };
}

function jsonResponse(payload, status, corsHeaders) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders
    }
  });
}

export async function handleChatRequest(request, env, options = {}) {
  const origin = request.headers.get('Origin') || '';
  const corsHeaders = buildCorsHeaders(origin);

  if (!isAllowedOrigin(origin)) {
    return jsonResponse({ error: 'Origin not allowed.' }, 403, corsHeaders);
  }

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405, corsHeaders);
  }

  const clientIp =
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    'unknown';

  const rateStore = options.rateLimitStore || rateLimitStore;
  const now = options.now ?? Date.now();
  const limit = checkRateLimit(clientIp, now, rateStore);
  if (!limit.allowed) {
    return jsonResponse(
      { error: 'You have sent too many messages. Please wait a few minutes or chat with us on WhatsApp.' },
      429,
      corsHeaders
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400, corsHeaders);
  }

  const validated = validateChatPayload(body);
  if (!validated.ok) {
    return jsonResponse({ error: validated.error }, 400, corsHeaders);
  }

  const apiKey = env?.GEMINI_API_KEY;
  const model = env?.GEMINI_MODEL;
  if (!apiKey || !model) {
    return jsonResponse(
      { error: 'The assistant is temporarily unavailable. Please reach us on WhatsApp.' },
      503,
      corsHeaders
    );
  }

  const contents = [
    ...validated.history.map((msg) => ({
      role: msg.role,
      parts: [{ text: msg.text }]
    })),
    {
      role: 'user',
      parts: [{ text: validated.message }]
    }
  ];

  const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:streamGenerateContent?alt=sse`;

  const fetchImpl = options.fetchImpl || fetch;
  let geminiRes;
  try {
    geminiRes = await fetchImpl(geminiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: buildSystemPrompt() }]
        },
        contents,
        generationConfig: {
          maxOutputTokens: MAX_OUTPUT_TOKENS,
          temperature: 0.4
        }
      })
    });
  } catch {
    return jsonResponse(
      { error: 'Unable to reach the assistant right now. Please chat with us on WhatsApp.' },
      502,
      corsHeaders
    );
  }

  if (!geminiRes.ok || !geminiRes.body) {
    return jsonResponse(
      { error: 'The assistant could not respond right now. Please chat with us on WhatsApp.' },
      502,
      corsHeaders
    );
  }

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  const stream = new ReadableStream({
    async start(controller) {
      const reader = geminiRes.body.getReader();
      let buffer = '';

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line.startsWith('data:')) continue;
            const jsonStr = line.slice(5).trim();
            if (!jsonStr || jsonStr === '[DONE]') continue;

            try {
              const parsed = JSON.parse(jsonStr);
              const text = parsed?.candidates?.[0]?.content?.parts
                ?.map((p) => p.text || '')
                .join('');
              if (text) {
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text })}\n\n`));
              }
            } catch {
              // Ignore partial/malformed SSE chunk
            }
          }
        }
        controller.enqueue(encoder.encode('data: [DONE]\n\n'));
        controller.close();
      } catch {
        controller.enqueue(encoder.encode('data: [DONE]\n\n'));
        controller.close();
      }
    }
  });

  return new Response(stream, {
    status: 200,
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache',
      ...corsHeaders
    }
  });
}

export default {
  fetch(request, env) {
    return handleChatRequest(request, env);
  }
};
