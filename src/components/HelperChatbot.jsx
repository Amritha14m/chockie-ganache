import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Send, Sparkles } from 'lucide-react';
import { quickQuestions } from '../data/faq';
import { getChatbotResponse } from '../services/chatbotService';

const WELCOME_MESSAGE = {
  sender: 'bot',
  text:
    'Hi there! 👋 Welcome to Chockie Ganache. I can help you with cakes, chocolates, brownies, fudges and WhatsApp orders. What would you like to know?',
  links: []
};

function RobotAssistantIcon({ className = 'w-7 h-7' }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Antenna */}
      <line x1="18" y1="4" x2="18" y2="8.5" stroke="#1F120D" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="18" cy="3.5" r="2" fill="#1F120D" />
      {/* Side Ears */}
      <rect x="4" y="15" width="3" height="7" rx="1.5" fill="#1F120D" />
      <rect x="29" y="15" width="3" height="7" rx="1.5" fill="#1F120D" />
      {/* Robot Head */}
      <rect x="7" y="9" width="22" height="19" rx="5.5" fill="#1F120D" />
      {/* Visor */}
      <rect x="10" y="13" width="16" height="7" rx="3" fill="#F7F1E8" />
      {/* Eyes */}
      <circle cx="14.5" cy="16.5" r="1.6" fill="#1F120D" />
      <circle cx="21.5" cy="16.5" r="1.6" fill="#1F120D" />
      {/* Friendly Smile */}
      <path d="M14 23C15.2 24.4 20.8 24.4 22 23" stroke="#F7F1E8" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export default function HelperChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [isTypingGreeting, setIsTypingGreeting] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    if (!open || messages.length > 0) return undefined;
    setIsTypingGreeting(true);
    const timer = setTimeout(() => {
      setMessages((prev) => (prev.length === 0 ? [WELCOME_MESSAGE] : prev));
      setIsTypingGreeting(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, [open, messages.length]);

  useEffect(() => {
    if (open && endRef.current && typeof endRef.current.scrollIntoView === 'function') {
      endRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTypingGreeting, open]);

  const sendQuery = (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg = { sender: 'user', text: trimmed, links: [] };
    const reply = getChatbotResponse(trimmed);
    const botMsg = { sender: 'bot', text: reply.text, links: reply.links || [] };

    setIsTypingGreeting(false);
    setMessages((prev) => {
      const base = prev.length === 0 ? [WELCOME_MESSAGE] : prev;
      return [...base, userMsg, botMsg];
    });
    setInput('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendQuery(input);
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end">
      {open && (
        <div
          className="mb-3 w-[calc(100vw-2rem)] max-w-[calc(100vw-2rem)] sm:w-96 sm:max-w-md max-h-[75vh] bg-choc-cream border border-choc-gold/50 rounded-card shadow-2xl flex flex-col overflow-hidden overflow-x-hidden"
          role="dialog"
          aria-label="Chockie Ganache Virtual Shopping Assistant"
        >
          {/* Chat Header */}
          <div className="bg-choc-dark text-choc-cream px-4 py-3.5 flex items-center justify-between border-b border-choc-gold/30">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-choc-gold text-choc-dark flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <div className="font-display text-sm font-semibold text-choc-cream">
                  Chockie Ganache Assistant
                </div>
                <div className="text-xs text-choc-gold-light">
                  AI Catalogue &amp; Ordering Helper
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close helper chatbot"
              className="text-choc-cream/75 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages & Quick Options (vertically scrollable, no horizontal overflow) */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 space-y-3 bg-choc-cream/70">
            {isTypingGreeting && messages.length === 0 && (
              <div className="flex flex-col items-start">
                <div
                  role="status"
                  aria-label="Assistant is typing"
                  className="max-w-[85%] rounded-md px-3.5 py-2.5 text-sm leading-relaxed bg-white border border-choc-rich/15 text-choc-muted shadow-sm flex items-center gap-2"
                >
                  <span className="inline-flex gap-1" aria-hidden="true">
                    <span className="w-2 h-2 rounded-full bg-choc-gold-dark animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-2 h-2 rounded-full bg-choc-gold-dark animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-2 h-2 rounded-full bg-choc-gold-dark animate-bounce" />
                  </span>
                  <span>typing...</span>
                </div>
              </div>
            )}

            {messages.length > 0 && (
              <>
                <div className="flex flex-col items-start">
                  <div className="max-w-[85%] rounded-md px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line break-words bg-white border border-choc-rich/15 text-choc-dark shadow-sm">
                    {messages[0].text}
                  </div>
                </div>

                {/* Suggested Quick Questions directly below greeting */}
                <div className="flex flex-wrap gap-2 pt-1" aria-label="Quick questions">
                  {quickQuestions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendQuery(q)}
                      className="min-h-[44px] text-[15px] leading-snug text-left whitespace-normal break-words px-3.5 py-2 rounded-control bg-white border border-choc-rich/30 text-choc-dark hover:border-choc-gold hover:bg-choc-gold/15 transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </>
            )}

            {messages.slice(1).map((msg, idx) => (
              <div
                key={idx + 1}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-md px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line break-words ${
                    msg.sender === 'user'
                      ? 'bg-choc-dark text-choc-cream'
                      : 'bg-white border border-choc-rich/15 text-choc-dark shadow-sm'
                  }`}
                >
                  {msg.text}

                  {msg.links && msg.links.length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-choc-rich/10 flex flex-wrap gap-1.5">
                      {msg.links.map((lnk, i) =>
                        lnk.href ? (
                          <a
                            key={i}
                            href={lnk.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block px-2.5 py-1 rounded-sm bg-[#25D366] text-white text-xs font-medium hover:opacity-90"
                          >
                            {lnk.label}
                          </a>
                        ) : (
                          <Link
                            key={i}
                            to={lnk.to}
                            onClick={() => setOpen(false)}
                            className="inline-block px-2.5 py-1 rounded-sm bg-choc-ivory text-choc-dark border border-choc-gold/50 text-xs font-medium hover:bg-choc-gold/25"
                          >
                            {lnk.label} &rarr;
                          </Link>
                        )
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>

          {/* Input Bar (fixed at bottom) */}
          <form onSubmit={handleSubmit} className="shrink-0 p-3 bg-white border-t border-choc-rich/15 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about cakes, chocolates, ordering..."
              aria-label="Ask a question"
              className="flex-1 min-w-0 text-sm px-3 py-2 rounded-control border border-choc-rich/20 bg-choc-cream/40 focus:outline-none focus:border-choc-gold-dark"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="shrink-0 px-3 py-2 rounded-control bg-choc-dark text-choc-gold-light hover:bg-choc-cocoa transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating AI Robot Button */}
      <div className="group flex items-center gap-2.5">
        {!open && (
          <span className="pointer-events-none hidden sm:inline-block bg-choc-dark text-choc-gold-light text-xs font-medium px-3 py-1.5 rounded-sm shadow-md border border-choc-gold/40 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200">
            Need help? Ask us!
          </span>
        )}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Close virtual assistant' : 'Open AI virtual assistant'}
          className="chatbot-float w-14 h-14 rounded-full bg-[#F7F1E8] text-[#1F120D] border-2 border-[#C9A45C] flex items-center justify-center shadow-[0_6px_20px_rgba(31,18,13,0.28)] hover:scale-105 hover:bg-[#EDE1CF] hover:border-[#A6823F] hover:shadow-[0_10px_26px_rgba(31,18,13,0.38)] transition-all duration-200"
        >
          {open ? <X className="w-6 h-6 text-[#1F120D]" /> : <RobotAssistantIcon className="w-8 h-8" />}
        </button>
      </div>
    </div>
  );
}
