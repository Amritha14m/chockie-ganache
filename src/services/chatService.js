const CHAT_API_URL = (import.meta.env.VITE_CHAT_API_URL || '').trim().replace(/\/+$/, '');

export class ChatApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'ChatApiError';
    this.status = status;
  }
}

/**
 * Sends a chat turn to the Cloudflare Worker proxy and streams text chunks via onChunk.
 * Never exposes raw server/network errors to the UI.
 */
export async function streamChatReply({ message, history = [], onChunk, signal }) {
  if (!CHAT_API_URL) {
    throw new ChatApiError('The AI assistant is currently offline. Please chat with us on WhatsApp.', 503);
  }

  let res;
  try {
    res = await fetch(CHAT_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        history: history.slice(-10)
      }),
      signal
    });
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    throw new ChatApiError(
      'Unable to reach Chockie Assistant right now. Please chat with us on WhatsApp.',
      0
    );
  }

  const contentType = res.headers.get('Content-Type') || '';

  if (!res.ok) {
    const errData = await res.json().catch(() => null);
    if (res.status === 429) {
      throw new ChatApiError(
        errData?.error ||
          'You have sent several messages in a short time. Please wait a bit or chat with us on WhatsApp.',
        429
      );
    }
    if (res.status === 400 && errData?.error) {
      throw new ChatApiError(errData.error, 400);
    }
    throw new ChatApiError(
      'Chockie Assistant is taking a short break. Please reach us on WhatsApp for quick help.',
      res.status
    );
  }

  if (contentType.includes('application/json')) {
    const data = await res.json().catch(() => ({}));
    const fullText = data.reply || data.text || '';
    if (fullText && onChunk) onChunk(fullText);
    return fullText;
  }

  if (!res.body || typeof res.body.getReader !== 'function') {
    const plain = await res.text().catch(() => '');
    if (plain && onChunk) onChunk(plain);
    return plain;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let accumulated = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line.startsWith('data:')) continue;
      const payload = line.slice(5).trim();
      if (!payload || payload === '[DONE]') continue;

      try {
        const parsed = JSON.parse(payload);
        if (parsed.text) {
          accumulated += parsed.text;
          if (onChunk) onChunk(accumulated);
        }
      } catch {
        // Ignore malformed SSE chunk
      }
    }
  }

  return accumulated;
}
