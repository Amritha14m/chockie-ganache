import React, { useState, useRef, useEffect } from 'react';
import { Minus, X, Send } from 'lucide-react';
import { getLocalAssistantReply } from '../services/localAssistant';
import { buildGeneralWhatsAppUrl } from '../services/whatsappService';

const WELCOME_MESSAGE = {
  id: 'welcome',
  sender: 'bot',
  isWelcome: true,
  text: 'Hello! Welcome to Chockie Ganache. How can I help you today?',
  showWhatsApp: false
};

const TYPING_DELAY_MS = 500;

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
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [isWaiting, setIsWaiting] = useState(false);
  const [context, setContext] = useState({});

  const endRef = useRef(null);
  const inputRef = useRef(null);
  const toggleBtnRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (open && endRef.current && typeof endRef.current.scrollIntoView === 'function') {
      endRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isWaiting, open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggleBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  // Minimise collapses the window and keeps the conversation
  const minimisePanel = () => {
    setOpen(false);
    toggleBtnRef.current?.focus();
  };

  // Close ends the session and clears the conversation
  const closePanel = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsWaiting(false);
    setMessages([WELCOME_MESSAGE]);
    setContext({});
    setInput('');
    setOpen(false);
    toggleBtnRef.current?.focus();
  };

  const sendQuery = (rawText) => {
    const trimmed = rawText.trim();
    if (!trimmed || isWaiting) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsWaiting(true);

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      const reply = getLocalAssistantReply(trimmed, context);
      setContext(reply.context || {});
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: 'bot',
          text: reply.text,
          showWhatsApp: Boolean(reply.showWhatsApp)
        }
      ]);
      setIsWaiting(false);
    }, TYPING_DELAY_MS);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendQuery(input);
  };

  const hasInputText = input.trim().length > 0;

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end">
      {open && (
        <div
          className="mb-3 w-[calc(100vw-2rem)] max-w-[calc(100vw-2rem)] sm:w-[380px] max-h-[78vh] bg-gradient-to-b from-[#FBF6EE] to-[#F6EDE0] border border-[#DEC9AC] rounded-card shadow-[0_18px_45px_rgba(31,18,13,0.22)] flex flex-col overflow-hidden overflow-x-hidden"
          role="dialog"
          aria-label="Chockie Assistant chat"
        >
          {/* Light Cream-Beige Header */}
          <div className="bg-gradient-to-r from-[#F9F2E7] to-[#F3E8D8] px-4 py-3 flex items-center justify-between border-b border-[#E3D3BD]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white border border-[#C9A45C] flex items-center justify-center shadow-sm shrink-0">
                <RobotAssistantIcon className="w-6 h-6" />
              </div>
              <div>
                <div className="font-display text-base font-bold text-[#2B1710] leading-tight">
                  Chockie Assistant
                </div>
                <div className="text-xs text-[#7D6B5E] leading-tight mt-0.5">
                  Online
                </div>
              </div>
            </div>

            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={minimisePanel}
                aria-label="Minimise Chockie Assistant"
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-[#3D271E] hover:bg-[#EBDCC7]/60 rounded-control transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C]"
              >
                <Minus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={closePanel}
                aria-label="Close Chockie Assistant"
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-[#3D271E] hover:bg-[#EBDCC7]/60 rounded-control transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            className="chatbot-scrollbar flex-1 min-h-[40vh] sm:min-h-[280px] overflow-y-auto overflow-x-hidden px-4 pt-4 pb-6 space-y-3.5"
            aria-live="polite"
            aria-relevant="additions text"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[84%] text-[15px] leading-relaxed whitespace-pre-line break-words ${
                    msg.sender === 'user'
                      ? 'bg-[#2B120C] text-[#FBF5EC] rounded-2xl rounded-br-sm px-4 py-2.5 shadow-sm'
                      : 'bg-[#FFFBF4] border border-[#E4D5BE] text-[#2B1710] rounded-2xl rounded-bl-sm px-4 py-3 shadow-[0_1px_2px_rgba(43,23,16,0.04)]'
                  }`}
                >
                  {msg.text}

                  {msg.showWhatsApp && (
                    <div className="mt-2.5 pt-2 border-t border-[#E4D5BE]">
                      <a
                        href={buildGeneralWhatsAppUrl()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center px-3.5 py-2 rounded-control bg-[#25D366] text-white text-xs font-semibold hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C]"
                      >
                        Order on WhatsApp
                      </a>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isWaiting && (
              <div className="flex flex-col items-start">
                <div
                  role="status"
                  aria-label="Chockie Assistant is typing"
                  className="bg-[#FFFBF4] border border-[#E4D5BE] text-[#7D6B5E] rounded-2xl rounded-bl-sm px-4 py-3 shadow-[0_1px_2px_rgba(43,23,16,0.04)] flex items-center gap-1.5"
                >
                  <span className="w-2 h-2 rounded-full bg-[#8A6320] animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-2 h-2 rounded-full bg-[#8A6320] animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-2 h-2 rounded-full bg-[#8A6320] animate-bounce" />
                </div>
              </div>
            )}

            <div ref={endRef} />
          </div>

          {/* Input Row */}
          <form
            onSubmit={handleSubmit}
            className="shrink-0 px-3.5 py-3 bg-[#FBF6EE] border-t border-[#E3D3BD] flex items-center gap-2.5"
          >
            <input
              ref={inputRef}
              type="text"
              maxLength={500}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
              aria-label="Type your message"
              className="flex-1 min-w-0 bg-white border border-[#C9A45C] rounded-[12px] px-3.5 py-2.5 text-[15px] text-[#2B1710] placeholder:text-[#8E7D71] focus:outline-none focus:ring-2 focus:ring-[#C9A45C]/50"
            />
            <button
              type="submit"
              disabled={isWaiting}
              aria-label="Send message"
              className={`shrink-0 w-11 h-11 rounded-[12px] inline-flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C] disabled:opacity-60 ${
                hasInputText
                  ? 'bg-[#2B120C] text-[#FBF5EC] hover:bg-[#3F1C14]'
                  : 'bg-[#9D8D82] text-white hover:bg-[#8A7A6F]'
              }`}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Assistant Button */}
      <button
        ref={toggleBtnRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Minimise Chockie Assistant' : 'Open Chockie Assistant chat'}
        aria-expanded={open}
        className="chatbot-float w-14 h-14 rounded-full bg-[#F7F1E8] text-[#1F120D] border-2 border-[#C9A45C] flex items-center justify-center shadow-[0_6px_20px_rgba(31,18,13,0.28)] hover:scale-105 hover:bg-[#EDE1CF] hover:border-[#A6823F] hover:shadow-[0_10px_26px_rgba(31,18,13,0.38)] transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold focus-visible:ring-offset-2"
      >
        {open ? <X className="w-6 h-6 text-[#1F120D]" /> : <RobotAssistantIcon className="w-8 h-8" />}
      </button>
    </div>
  );
}
