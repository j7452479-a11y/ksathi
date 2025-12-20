import { useState } from 'react';
import { MessageSquare, X, Send } from 'lucide-react';

export default function AIChatOverlay() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, sender: 'ai', text: "Namaste! I noticed a coffee shop charge. Want to try a 'No-Spend' challenge for the rest of the week?" }
  ]);
  const [input, setInput] = useState("");

  const toggleChat = () => setIsOpen(!isOpen);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    // Add user message
    const newMsg = { id: Date.now(), sender: 'user', text: input };
    setMessages(prev => [...prev, newMsg]);
    setInput("");
    
    // Simulate AI response
    setTimeout(() => {
        setMessages(prev => [...prev, {
            id: Date.now() + 1,
            sender: 'ai',
            text: "I can help you set that up. You'll save approx ₹800."
        }]);
    }, 1000);
  };

  if (!isOpen) {
    return (
      <button 
        onClick={toggleChat}
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          background: 'var(--primary)',
          color: 'white',
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 12px rgba(65, 105, 225, 0.3)',
          cursor: 'pointer',
          zIndex: 100
        }}
      >
        <MessageSquare size={24} />
      </button>
    );
  }

  return (
    <div className="card" style={{
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      width: '350px',
      height: '500px',
      display: 'flex',
      flexDirection: 'column',
      padding: 0,
      zIndex: 100,
      overflow: 'hidden',
      border: '1px solid #e0e0e0'
    }}>
      {/* Header */}
      <div style={{ padding: '16px', background: 'var(--primary)', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '8px', height: '8px', background: '#2ecc71', borderRadius: '50%' }}></div>
            <span style={{ fontWeight: '600' }}>Saathi Agent</span>
        </div>
        <button onClick={toggleChat} style={{ background: 'transparent', color: 'white', padding: 0 }}><X size={20} /></button>
      </div>
      
      {/* Messages */}
      <div style={{ flex: 1, padding: '16px', overflowY: 'auto', background: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '12px' }}>
         {messages.map(msg => (
             <div key={msg.id} style={{ 
                 alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                 maxWidth: '80%',
                 background: msg.sender === 'user' ? 'var(--primary)' : 'white',
                 color: msg.sender === 'user' ? 'white' : 'var(--text-primary)',
                 padding: '10px 14px',
                 borderRadius: '12px',
                 borderBottomRightRadius: msg.sender === 'user' ? '2px' : '12px',
                 borderBottomLeftRadius: msg.sender === 'ai' ? '2px' : '12px',
                 boxShadow: 'var(--shadow-sm)',
                 fontSize: '13px'
             }}>
                 {msg.text}
             </div>
         ))}
      </div>
      
      {/* Input */}
      <form onSubmit={sendMessage} style={{ padding: '12px', background: 'white', borderTop: '1px solid #e0e0e0', display: 'flex', gap: '8px' }}>
         <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message..." 
            style={{ flex: 1, padding: '10px', borderRadius: '20px', border: '1px solid #ddd', outline: 'none', fontSize: '13px' }}
         />
         <button type="submit" style={{ background: 'var(--primary)', color: 'white', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Send size={16} />
         </button>
      </form>
    </div>
  );
}
