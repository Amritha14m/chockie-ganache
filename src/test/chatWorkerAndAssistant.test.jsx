import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import {
  isAllowedOrigin,
  checkRateLimit,
  validateChatPayload,
  handleChatRequest
} from '../../chat-worker/src/index.js';
import { buildSystemPrompt } from '../../chat-worker/src/systemPrompt.js';
import HelperChatbot from '../components/HelperChatbot';

describe('Cloudflare Chat Worker — CORS, Rate Limit & Validation', () => {
  it('allows only https://amritha14m.github.io and localhost origins', () => {
    expect(isAllowedOrigin('https://amritha14m.github.io')).toBe(true);
    expect(isAllowedOrigin('http://localhost:5173')).toBe(true);
    expect(isAllowedOrigin('http://127.0.0.1:4173')).toBe(true);
    expect(isAllowedOrigin('https://evil.example.com')).toBe(false);
    expect(isAllowedOrigin('')).toBe(false);
  });

  it('rejects disallowed origins with 403 and handles OPTIONS preflight', async () => {
    const blockedReq = new Request('https://worker.example.com', {
      method: 'POST',
      headers: { Origin: 'https://evil.example.com', 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'Hi' })
    });
    const blockedRes = await handleChatRequest(blockedReq, { GEMINI_API_KEY: 'k', GEMINI_MODEL: 'm' });
    expect(blockedRes.status).toBe(403);

    const preflightReq = new Request('https://worker.example.com', {
      method: 'OPTIONS',
      headers: { Origin: 'https://amritha14m.github.io' }
    });
    const preflightRes = await handleChatRequest(preflightReq, { GEMINI_API_KEY: 'k', GEMINI_MODEL: 'm' });
    expect(preflightRes.status).toBe(204);
    expect(preflightRes.headers.get('Access-Control-Allow-Origin')).toBe('https://amritha14m.github.io');
  });

  it('enforces 20 messages per 10 minutes rate limit and resets after window', () => {
    const store = new Map();
    const t0 = 1_700_000_000_000;

    for (let i = 0; i < 20; i++) {
      expect(checkRateLimit('1.2.3.4', t0 + i * 1000, store).allowed).toBe(true);
    }
    expect(checkRateLimit('1.2.3.4', t0 + 25_000, store).allowed).toBe(false);

    // After 10 minutes + 1ms, requests are allowed again
    expect(checkRateLimit('1.2.3.4', t0 + 10 * 60 * 1000 + 30_000, store).allowed).toBe(true);
  });

  it('rejects empty or >500-char messages and caps history to last 10 messages', () => {
    expect(validateChatPayload({ message: '   ' }).ok).toBe(false);
    expect(validateChatPayload({ message: 'a'.repeat(501) }).ok).toBe(false);

    const longHistory = Array.from({ length: 15 }, (_, i) => ({
      role: i % 2 === 0 ? 'user' : 'model',
      text: `msg-${i}`
    }));
    const valid = validateChatPayload({ message: 'Prices?', history: longHistory });
    expect(valid.ok).toBe(true);
    expect(valid.history).toHaveLength(10);
    expect(valid.history[0].text).toBe('msg-5');
  });

  it('streams Gemini SSE chunks and includes generated shop/product knowledge in system prompt', async () => {
    const prompt = buildSystemPrompt();
    expect(prompt).toContain('Chockie Ganache');
    expect(prompt).toContain('Red Velvet Cake: 1 kg ₹1,200');
    expect(prompt).toContain('Plain Dark: 100 g ₹180');
    expect(prompt).toContain('Carrot Cake (1 kg, 1.5 kg, 2 kg): Price on request via WhatsApp');

    const encoder = new TextEncoder();
    const fakeGeminiStream = new ReadableStream({
      start(controller) {
        controller.enqueue(
          encoder.encode('data: {"candidates":[{"content":{"parts":[{"text":"Red Velvet Cake is ₹1,200."}]}}]}\n\n')
        );
        controller.close();
      }
    });

    const fetchImpl = vi.fn(async () => new Response(fakeGeminiStream, { status: 200 }));
    const req = new Request('https://worker.example.com', {
      method: 'POST',
      headers: {
        Origin: 'https://amritha14m.github.io',
        'Content-Type': 'application/json',
        'CF-Connecting-IP': '9.9.9.9'
      },
      body: JSON.stringify({ message: 'How much is Red Velvet Cake?' })
    });

    const res = await handleChatRequest(
      req,
      { GEMINI_API_KEY: 'secret-key', GEMINI_MODEL: 'gemini-2.5-flash' },
      { fetchImpl, rateLimitStore: new Map() }
    );

    expect(res.status).toBe(200);
    const text = await res.text();
    expect(text).toContain('Red Velvet Cake is ₹1,200.');
    expect(text).toContain('[DONE]');
  });
});

describe('Frontend Chockie Assistant Integration', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('shows welcome message, answers via local engine with WhatsApp link, and closes on Escape', async () => {
    render(
      <MemoryRouter>
        <HelperChatbot />
      </MemoryRouter>
    );

    const openBtn = screen.getByRole('button', { name: /Open Chockie Assistant/i });
    fireEvent.click(openBtn);

    expect(screen.getByText('Hello! Welcome to Chockie Ganache. How can I help you today?')).toBeInTheDocument();
    expect(screen.getByText('Online')).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('Type your message...'), { target: { value: 'How do I order?' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    await waitFor(
      () => {
        expect(screen.getByRole('link', { name: /Order on WhatsApp/i })).toBeInTheDocument();
      },
      { timeout: 1500 }
    );

    // Escape closes chat and returns focus to toggle button
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: /Chockie Assistant chat/i })).not.toBeInTheDocument();
  });
});
