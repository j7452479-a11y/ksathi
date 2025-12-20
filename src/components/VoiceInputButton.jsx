import { Mic } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

export default function VoiceInputButton({ onSpeechResult }) {
  const [isListening, setIsListening] = useState(false);

  const startListening = () => {
    if (!('webkitSpeechRecognition' in window)) {
      toast.error("Voice input not supported in this browser.");
      return;
    }

    const recognition = new window.webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'hi-IN'; // Defaulting to Hindi/Hinglish context
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
      toast("Listening...", { icon: '🎙️' });
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      console.log("Hypothesis:", transcript);
      // Mock parsing logic or call Gemini here later
      // For MVP, we pass the raw text
      onSpeechResult(transcript);
      setIsListening(false);
    };

    recognition.onerror = (event) => {
      console.error(event.error);
      setIsListening(false);
      toast.error("Did not catch that. Try again.");
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  return (
    <button 
      onClick={startListening}
      className={isListening ? "pulse-animation" : ""}
      style={{
        background: isListening ? '#ef4444' : 'var(--primary)',
        color: 'white',
        width: '60px',
        height: '60px',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
        border: 'none',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        transform: isListening ? 'scale(1.1)' : 'scale(1)'
      }}
    >
      <Mic size={28} />
    </button>
  );
}
