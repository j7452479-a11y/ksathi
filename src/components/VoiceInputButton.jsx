import { Mic } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

export default function VoiceInputButton({ onSpeechResult }) {
  const [isListening, setIsListening] = useState(false);

  const startListening = () => {
    if (!('webkitSpeechRecognition' in window)) {
      toast.error('Voice input not supported in this browser.');
      return;
    }

    const recognition = new window.webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'hi-IN';
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
      toast('Listening...', { icon: '🎙️' });
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      onSpeechResult(transcript);
      setIsListening(false);
    };

    recognition.onerror = () => {
      setIsListening(false);
      toast.error('Did not catch that. Try again.');
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  return (
    <button
      onClick={startListening}
      aria-label="Voice spend logging"
      title="Voice spend logging (Hinglish)"
      className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg border transition-all ${
        isListening
          ? 'bg-rose-500 text-white border-rose-500 pulse-animation scale-110'
          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
      }`}
    >
      <Mic size={19} />
    </button>
  );
}
