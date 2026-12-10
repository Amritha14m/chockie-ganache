import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Send, Sparkles } from 'lucide-react';
import { quickQuestions } from '../data/faq';
import { getChatbotResponse } from '../services/chatbotService';

const WELCOME_MESSAGE = {
  sender: 'bot',
  text:
    "Hello! Welcome to Chockie Ganache. 🍫\n\nI'm your virtual shopping assistant. I can help you explore our cakes, chocolates, brownies, gifting collections and ordering process.\n\nWhat would you like to discover today?",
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
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const endRef = useRef(null);

  useEffect(() => {
    if (open && endRef.current) {
      endRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  const sendQuery = (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg = { sender: 'user', text: trimmed, links: [] };
    const reply = getChatbotResponse(trimmed);
    const botMsg = { sender: 'bot', text: reply.text, links: reply.links || [] };

    setMessages((prev) => [...prev, userMsg, botMsg]);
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
          className="mb-3 w-[calc(100vw-2rem)] sm:w-96 max-h-[75vh] bg-choc-cream border border-choc-gold/50 rounded-md shadow-2xl flex flex-col overflow-hidden"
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

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-choc-cream/70">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-md px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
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

          {/* Suggested Quick Questions */}
          <div className="px-3 py-2 bg-choc-ivory border-t border-choc-rich/10 flex gap-1.5 overflow-x-auto">
            {quickQuestions.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendQuery(q)}
                className="shrink-0 text-xs px-2.5 py-1 rounded-sm bg-white border border-choc-rich/20 text-choc-dark hover:border-choc-gold hover:bg-choc-gold/15 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form onSubmit={handleSubmit} className="p-3 bg-white border-t border-choc-rich/15 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about cakes, chocolates, ordering..."
              aria-label="Ask a question"
              className="flex-1 text-xs px-3 py-2 rounded-sm border border-choc-rich/20 bg-choc-cream/40 focus:outline-none focus:border-choc-gold-dark"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="px-3 py-2 rounded-sm bg-choc-dark text-choc-gold-light hover:bg-choc-cocoa transition-colors"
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
