import { useEffect, useMemo, useState } from 'react';
import { coachService } from '../services/coachService';
import { unwrapApiPayload } from '../services/api';
import TigerMascot from './TigerMascot';

const AICoach = () => {
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [weeklyBrief, setWeeklyBrief] = useState(null);
  const [proactiveAlert, setProactiveAlert] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [error, setError] = useState(null);

  const loadContext = async () => {
    try {
      setLoading(true);
      setError(null);
      const [suggestionsResponse, briefResponse, alertResponse] = await Promise.all([
        coachService.suggestions(),
        coachService.weeklyBrief(),
        coachService.proactiveAlert(),
      ]);
      const suggestionsPayload = unwrapApiPayload(suggestionsResponse);
      const briefPayload = unwrapApiPayload(briefResponse);
      const alertPayload = unwrapApiPayload(alertResponse);
      setSuggestions(Array.isArray(suggestionsPayload?.suggestions) ? suggestionsPayload.suggestions.slice(0, 3) : []);
      setWeeklyBrief(briefPayload?.brief || null);
      setProactiveAlert(alertPayload?.alert || null);
      if (briefPayload?.brief) {
        setMessages([{
          id: 'weekly-brief',
          role: 'assistant',
          content: briefPayload.brief,
        }]);
      }
    } catch {
      setError('Le coach n est pas disponible pour le moment.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContext();
  }, []);

  const placeholder = useMemo(() => (
    suggestions[0] || 'Ex: Est-ce que mes provisions sont suffisantes ?'
  ), [suggestions]);

  const askCoach = async (question) => {
    if (!question?.trim()) return;
    const userMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: question.trim(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setSending(true);
    setError(null);
    try {
      const response = await coachService.chat(question.trim());
      const payload = unwrapApiPayload(response);
      setMessages((prev) => [...prev, {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: payload?.reply || 'Je n ai pas de reponse pour le moment.',
      }]);
    } catch {
      setError('Impossible d envoyer ton message au coach.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="health-advice" style={{ marginTop: '1rem' }}>
      <h4><i className="fas fa-comments"></i> AI Coach Freelance</h4>
      {loading && <p>Chargement du contexte coach...</p>}
      {error && <p>{error}</p>}

      {weeklyBrief && (
        <p style={{ opacity: 0.85 }}>
          <strong>Bilan automatique de la semaine:</strong> {weeklyBrief}
        </p>
      )}
      {proactiveAlert && (
        <p style={{ color: '#b45309', fontWeight: 600 }}>
          <strong>Alerte proactive:</strong> {proactiveAlert}
        </p>
      )}

      {suggestions.length > 0 && (
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              className="btn-add-goal"
              onClick={() => askCoach(suggestion)}
              disabled={sending}
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      <div style={{ display: 'grid', gap: '0.5rem' }}>
        {messages.map((message) => (
          <div
            key={message.id}
            style={{
              padding: '0.6rem 0.75rem',
              borderRadius: '10px',
              background: message.role === 'assistant' ? 'rgba(15,23,42,0.08)' : 'rgba(37,99,235,0.12)',
              border: '1px solid rgba(148,163,184,0.2)',
            }}
          >
            <p style={{ margin: 0 }}>
              {message.role === 'assistant' ? 'Tiger' : 'Toi'}: {message.content}
            </p>
          </div>
        ))}
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          askCoach(input);
        }}
        style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}
      >
        <TigerMascot size="sm" />
        <input
          type="text"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder={placeholder}
          disabled={sending}
          style={{
            flex: 1,
            borderRadius: '10px',
            border: '1px solid rgba(148,163,184,0.4)',
            padding: '0.55rem 0.7rem',
          }}
        />
        <button type="submit" className="btn-add-goal" disabled={sending || !input.trim()}>
          {sending ? 'Envoi...' : 'Envoyer'}
        </button>
      </form>
    </div>
  );
};

export default AICoach;
