import { useEffect, useRef, useState } from 'react';
import { MessageSquare, X, Send, Brain, Wrench } from 'lucide-react';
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
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl flex items-center justify-center border-0 transition-transform active:scale-95"
      >
        <MessageSquare size={22} />
      </button>
    );
  }

  return (
    <div
      className="bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        width: '380px',
        maxWidth: 'calc(100vw - 32px)',
        height: '530px',
        zIndex: 100,
      }}
    >
      <div className="px-4 py-3.5 bg-[#0b1220] text-white flex justify-between items-center">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <Brain size={17} />
          </div>
          <div>
            <div className="font-semibold text-sm leading-tight">Saathi Coach</div>
            <div className="text-[10px] text-emerald-300">Groq + Hindsight Cloud Memory</div>
          </div>
        </div>
        <button onClick={() => setChatOpen(false)} className="bg-transparent border-0 text-slate-300 hover:text-white p-1">
          <X size={19} />
        </button>
      </div>

      <div className="flex-1 p-4 overflow-y-auto bg-slate-50 flex flex-col gap-3">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
            <div
              className={`max-w-[88%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed shadow-sm whitespace-pre-wrap ${
                msg.sender === 'user'
                  ? 'bg-[#0b1220] text-white rounded-br-sm'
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
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <Brain size={10} /> {msg.recalledMemories.length} recalled
                  </span>
                )}
                {msg.toolTrace?.map((t, i) => (
                  <span
                    key={`${msg.id}-t-${i}`}
                    className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                      t.status === 'ok'
                        ? 'bg-slate-900 text-emerald-300 border-slate-800'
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

      {messages.length <= 2 && (
        <div className="px-3 py-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto">
          {STARTER_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendMessage(prompt)}
              className="shrink-0 text-[10px] font-medium px-2.5 py-1 rounded-full bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 border-0 transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="p-3 bg-white border-t border-slate-200 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask or teach your coach something..."
          className="flex-1 px-3.5 py-2 rounded-full border border-slate-200 outline-none focus:border-emerald-500 text-xs bg-slate-50"
        />
        <button
          type="submit"
          disabled={sending}
          className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white w-9 h-9 rounded-full flex items-center justify-center shrink-0 border-0"
        >
          <Send size={15} />
        </button>
      </form>
    </div>
  );
}
