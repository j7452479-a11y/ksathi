import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { AgentContext } from './AgentContextDefinition';
import { API_BASE_URL, apiService } from '../services/apiService';

export const AgentProvider = ({ children }) => {
  const [activeAgent, setActiveAgent] = useState(null);
  const [growthSuggestion, setGrowthSuggestion] = useState(null);
  const [latestNudge, setLatestNudge] = useState(null);
  const [hindsightStatus, setHindsightStatus] = useState(null);
  const [memoryVersion, setMemoryVersion] = useState(0);
  const [chatOpen, setChatOpen] = useState(false);

  const refreshHealth = useCallback(async () => {
    const health = await apiService.checkHealth('user-123');
    if (health?.hindsight) {
      setHindsightStatus({ ...health.hindsight, llm: health.llm });
    } else {
      setHindsightStatus({ connected: false, configured: false, error: 'Backend offline' });
    }
  }, []);

  useEffect(() => {
    refreshHealth();

    const eventSource = new EventSource(`${API_BASE_URL}/api/agent/events`);

    eventSource.addEventListener('TRANSACTION_PROCESSED', () => {
      setActiveAgent('RiskArchitect');
      setTimeout(() => setActiveAgent(null), 2500);
    });

    eventSource.addEventListener('RISK_ALERT', (e) => {
      try {
        const data = JSON.parse(e.data);
        setActiveAgent('CoachGuardian');
        toast.error(`Risk Alert: DDSB dropped ${Number(data.dropPercentage || 0).toFixed(1)}%`);
      } catch {
        setActiveAgent('CoachGuardian');
      }
    });

    eventSource.addEventListener('AGENT_NUDGE', (e) => {
      try {
        const data = JSON.parse(e.data);
        setLatestNudge(data);

        if ('speechSynthesis' in window && data.message) {
          try {
            const utterance = new SpeechSynthesisUtterance(data.message);
            utterance.lang = 'hi-IN';
            window.speechSynthesis.speak(utterance);
          } catch {
            // Speech synthesis optional
          }
        }

        toast(data.message, {
          icon: data.usedMemory ? '🧠' : '🛡️',
          duration: 8000,
          style: {
            border: '1px solid #bfdbfe',
            padding: '14px',
            color: '#1e3a8a',
            background: '#eff6ff',
          },
        });
      } finally {
        setActiveAgent(null);
      }
    });

    eventSource.addEventListener('GROWTH_OPPORTUNITY', (e) => {
      try {
        const data = JSON.parse(e.data);
        setGrowthSuggestion(data);
        setActiveAgent('WealthGrowth');
        toast.success('New micro-saving opportunity!', { icon: '💰' });
        setTimeout(() => setActiveAgent(null), 3000);
      } catch {
        setActiveAgent(null);
      }
    });

    eventSource.addEventListener('MEMORY_UPDATED', () => {
      setMemoryVersion((v) => v + 1);
      refreshHealth();
    });

    eventSource.onerror = () => {
      // Browser auto-reconnects SSE
    };

    return () => {
      eventSource.close();
    };
  }, [refreshHealth]);

  const processText = async (text) => {
    setActiveAgent('DataScribe');
    const toastId = toast.loading('DataScribe + Hindsight analyzing...');
    try {
      const result = await apiService.processText(text, 'user-123');
      toast.dismiss(toastId);
      setActiveAgent(null);
      if (result.success && result.data) {
        toast.success(
          result.data.memoryRetained
            ? `Logged ₹${result.data.amount} & saved to Hindsight!`
            : `Extracted ₹${result.data.amount}`
        );
        return result.data;
      }
      throw new Error(result.error || 'Extraction failed');
    } catch (err) {
      toast.dismiss(toastId);
      toast.error(err instanceof Error ? err.message : 'Agent Error');
      setActiveAgent(null);
      return null;
    }
  };

  const submitNudgeFeedback = async (nudge, reaction, note = '') => {
    try {
      const res = await apiService.sendFeedback({
        userId: 'user-123',
        nudgeId: nudge?.id || nudge?.nudgeId,
        reaction,
        note,
        nudgeMessage: nudge?.message || nudge?.text,
        merchant: nudge?.merchant,
        category: nudge?.category,
        amount: nudge?.amount,
      });
      toast.success(`Feedback "${reaction}" saved to Hindsight memory!`);
      setLatestNudge((prev) => (prev && prev.id === nudge?.id ? { ...prev, reaction } : prev));
      setMemoryVersion((v) => v + 1);
      return res;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save feedback');
      return null;
    }
  };

  return (
    <AgentContext.Provider
      value={{
        activeAgent,
        growthSuggestion,
        latestNudge,
        setLatestNudge,
        hindsightStatus,
        refreshHealth,
        memoryVersion,
        chatOpen,
        setChatOpen,
        processText,
        submitNudgeFeedback,
      }}
    >
      {children}
    </AgentContext.Provider>
  );
};
