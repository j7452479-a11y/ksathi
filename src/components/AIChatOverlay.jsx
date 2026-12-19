import { useEffect, useRef, useState } from 'react';
import { MessageSquare, X, Send, BrainCircuit, Wrench } from 'lucide-react';
import { apiService } from '../services/apiService';
import { useAgent } from '../hooks/useAgent';

const STARTER_PROMPTS = [
  'What triggers my late-night spending?',
  'Remember: keep snacks under ₹150 on weekdays',
  'How should you nudge me next time?',
];

export default function AIChatOverlay() {
  const { chatOpen, setChatOpen } = useAgent();
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: 'Namaste Aditi! Main Hindsight Cloud memory ke saath connected hoon. Ask about your past spending patterns, or tell me a new preference to remember!',
      recalledMemories: [],
      toolTrace: [],
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending, chatOpen]);

  const cleanTextDisplay = (text = '') =>
    text.replace(/\*\*/g, '').replace(/`([^`]+)`/g, '$1').trim();

  const sendMessage = async (textToSend) => {
    const cleanText = (textToSend ?? input).trim();
    if (!cleanText || sending) return;

    const userMsg = { id: Date.now(), sender: 'user', text: cleanText };
    const nextHistory = [...messages, userMsg]
      .slice(-6)
      .map((m) => ({ role: m.sender === 'user' ? 'user' : 'assistant', content: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await apiService.chat({
        message: cleanText,
        userId: 'user-123',
        history: nextHistory,
      });

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'ai',
          text: res.reply,
          recalledMemories: res.recalledMemories || [],
          toolTrace: res.toolTrace || [],
          model: res.model,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'ai',
          text: `Could not reach coach: ${err instanceof Error ? err.message : 'Unknown error'}`,
          isError: true,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  if (!chatOpen) {
    return (
      <button
        onClick={() => setChatOpen(true)}
        aria-label="Open Saathi Coach Chat"
        title="Ask Saathi Coach (Hindsight Memory)"
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          background: '#2563eb',
          color: 'white',
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 20px rgba(37, 99, 235, 0.35)',
          cursor: 'pointer',
          zIndex: 90,
        }}
      >
        <MessageSquare size={24} />
      </button>
    );
  }

  return (
    <div
      className="bg-white rounded-2xl shadow-2xl border border-slate-200"
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        width: '380px',
        maxWidth: 'calc(100vw - 32px)',
        height: '540px',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 100,
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div className="px-4 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex justify-between items-center">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center">
            <BrainCircuit size={17} />
          </div>
          <div>
            <div className="font-semibold text-sm leading-tight">Saathi Coach</div>
            <div className="text-[10px] text-blue-100">Groq + Hindsight Cloud Memory</div>
          </div>
        </div>
        <button onClick={() => setChatOpen(false)} className="bg-transparent text-white/90 hover:text-white p-1">
          <X size={20} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 p-4 overflow-y-auto bg-slate-50 flex flex-col gap-3">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[88%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed shadow-sm whitespace-pre-wrap ${
                msg.sender === 'user'
                  ? 'bg-blue-600 text-white rounded-br-sm'
                  : msg.isError
                  ? 'bg-rose-50 text-rose-700 border border-rose-200 rounded-bl-sm'
                  : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm'
              }`}
            >
              {msg.sender === 'ai' ? cleanTextDisplay(msg.text) : msg.text}
            </div>

            {msg.sender === 'ai' && (msg.recalledMemories?.length > 0 || msg.toolTrace?.length > 0) && (
              <div className="mt-1.5 flex flex-wrap gap-1 max-w-[90%]">
                {msg.recalledMemories?.length > 0 && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                    <BrainCircuit size={10} /> {msg.recalledMemories.length} recalled
                  </span>
                )}
                {msg.toolTrace?.map((t, i) => (
                  <span
                    key={`${msg.id}-t-${i}`}
                    className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                      t.status === 'ok'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}
                    title={t.summary}
                  >
                    <Wrench size={10} /> {t.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}

        {sending && (
          <div className="self-start bg-white border border-slate-200 text-slate-500 px-3.5 py-2 rounded-2xl text-xs animate-pulse">
            Recalling memories & thinking...
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Quick Prompts */}
      {messages.length <= 2 && (
        <div className="px-3 py-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto">
          {STARTER_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendMessage(prompt)}
              className="shrink-0 text-[10px] font-medium px-2.5 py-1 rounded-full bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-3 bg-white border-t border-slate-200 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask or teach your coach something..."
          className="flex-1 px-3.5 py-2 rounded-full border border-slate-300 outline-none focus:border-blue-500 text-xs"
        />
        <button
          type="submit"
          disabled={sending}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white w-9 h-9 rounded-full flex items-center justify-center shrink-0"
        >
          <Send size={15} />
        </button>
      </form>
    </div>
  );
}
