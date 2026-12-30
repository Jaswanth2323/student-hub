import { useState } from 'react';
import {
  Sparkles,
  Send,
  AlertTriangle,
  FileText,
  Layers,
  Loader2,
  Trash2,
  Plus,
  RotateCw,
} from 'lucide-react';
import { AI_ENDPOINT, supabase } from '../lib/supabase';
import { useApp } from '../context/AppContext';
import { PageHeader } from '../components/ui/Common';

type AiMode = 'explain' | 'summarize' | 'quiz' | 'study_plan' | 'interview';

const MODES: Array<{ id: AiMode; label: string; placeholder: string }> = [
  { id: 'explain', label: 'Explain Topic', placeholder: 'e.g. Explain normalization (1NF, 2NF, 3NF) with an example...' },
  { id: 'summarize', label: 'Summarize Notes', placeholder: 'Paste study notes or textbook paragraphs to summarize...' },
  { id: 'quiz', label: 'Generate Quiz', placeholder: 'e.g. Generate 5 MCQs on Indian Polity Fundamental Rights...' },
  { id: 'study_plan', label: 'Study Plan', placeholder: 'e.g. 14-day revision plan for DBMS & OS semester exams...' },
  { id: 'interview', label: 'Interview Prep', placeholder: 'e.g. Mock HR & technical questions for a junior React role...' },
];

// Real deterministic extractive summarizer (explicitly labeled as local text utility, NOT AI)
function localExtractiveSummary(text: string): string[] {
  const cleaned = text.trim();
  if (!cleaned) return [];
  const sentences = cleaned
    .replace(/\n+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20);
  if (sentences.length === 0) return [cleaned];
  if (sentences.length <= 3) return sentences;

  const stop = new Set(['the', 'is', 'at', 'which', 'on', 'and', 'a', 'an', 'of', 'to', 'in', 'for', 'with', 'as', 'by', 'that', 'this', 'are', 'be', 'from', 'it', 'or']);
  const freq: Record<string, number> = {};
  for (const s of sentences) {
    for (const w of s.toLowerCase().match(/[a-z0-9]+/g) ?? []) {
      if (w.length > 2 && !stop.has(w)) {
        freq[w] = (freq[w] || 0) + 1;
      }
    }
  }
  const scored = sentences.map((s, idx) => {
    const words = s.toLowerCase().match(/[a-z0-9]+/g) ?? [];
    const score = words.reduce((acc, w) => acc + (freq[w] || 0), 0) / Math.max(1, words.length);
    return { s, idx, score };
  });
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .sort((a, b) => a.idx - b.idx)
    .map((item) => item.s);
}

export function AssistantPage() {
  const { workspace, addFlashcard, deleteFlashcard, setQuickNotes } = useApp();
  const [mode, setMode] = useState<AiMode>('explain');
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string; provider?: string }>>([]);

  // Offline local study utilities
  const [summaryInput, setSummaryInput] = useState('');
  const [summaryOutput, setSummaryOutput] = useState<string[]>([]);
  const [deck, setDeck] = useState('General');
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const isConfigured = Boolean(AI_ENDPOINT);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    if (!isConfigured) {
      setError('Live AI API endpoint (VITE_AI_ENDPOINT) is not configured yet. No simulated AI output is shown.');
      return;
    }

    const userPrompt = prompt.trim();
    setMessages((prev) => [...prev, { role: 'user', text: userPrompt }]);
    setPrompt('');
    setError(null);
    setLoading(true);

    try {
      const token = (await supabase?.auth.getSession())?.data.session?.access_token;
      const res = await fetch(AI_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ prompt: userPrompt, mode }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `Server returned HTTP ${res.status}`);
      }
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: data.answer || 'No content returned.', provider: data.provider },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI endpoint.');
    } finally {
      setLoading(false);
    }
  };

  const activeCard = workspace.flashcards[cardIdx % Math.max(1, workspace.flashcards.length)];

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Learn"
        title="AI Student Assistant"
        subtitle="Connects securely to a server-side Supabase Edge Function (Gemini or OpenAI) so API keys never reach the browser."
      />

      {/* Configuration Notice (honest, never fakes AI) */}
      {!isConfigured && (
        <div
          className="rounded-2xl border p-4 sm:p-5"
          style={{
            borderColor: 'rgba(245, 158, 11, 0.35)',
            backgroundColor: 'var(--warning-soft)',
          }}
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
            <div className="space-y-1.5 text-xs text-[var(--text)]">
              <div className="text-sm font-semibold">Live AI Endpoint Not Configured</div>
              <p className="text-[var(--text-secondary)]">
                Student Hub never simulates fake AI replies. The backend Edge Function is ready at{' '}
                <code className="rounded bg-black/10 px-1.5 py-0.5 dark:bg-white/10">
                  supabase/functions/ai-assistant/index.ts
                </code>
                . To activate live AI tutoring:
              </p>
              <ol className="list-decimal space-y-0.5 pl-4 text-[var(--text-secondary)]">
                <li>Deploy: <code>supabase functions deploy ai-assistant</code></li>
                <li>Set secret: <code>supabase secrets set GEMINI_API_KEY=your_key</code> (or <code>OPENAI_API_KEY</code>)</li>
                <li>Add the deployed function URL as <code>VITE_AI_ENDPOINT</code> in your environment.</li>
              </ol>
              <p className="pt-1 text-[var(--text-muted)]">
                Meanwhile, you can use the honest local Notes Extractive Condenser, Flashcard Deck, and Quick Scratchpad below.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main AI Interface */}
      <div className="glass-card p-5 sm:p-6">
        <div className="h-scroll-strip mb-4">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className="shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition"
              style={{
                borderColor: mode === m.id ? 'var(--accent)' : 'var(--border)',
                backgroundColor: mode === m.id ? 'var(--accent-soft)' : 'var(--surface-solid)',
                color: mode === m.id ? 'var(--accent-text)' : 'var(--text-secondary)',
              }}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="mb-4 min-h-[160px] max-h-[380px] space-y-3 overflow-y-auto rounded-2xl border p-4" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}>
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Sparkles className="mb-2 h-6 w-6 text-[var(--text-muted)]" />
              <p className="text-sm font-medium text-[var(--text)]">
                {isConfigured ? 'Ask anything to begin your study session' : 'Ready once VITE_AI_ENDPOINT is connected'}
              </p>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Supports explanations, note summarization, quiz generation, study plans, and interview coaching.
              </p>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div
                key={idx}
                className={`rounded-2xl p-3.5 text-sm leading-relaxed ${
                  msg.role === 'user' ? 'ml-auto max-w-[85%] text-white' : 'mr-auto max-w-[92%] border text-[var(--text)]'
                }`}
                style={
                  msg.role === 'user'
                    ? { backgroundColor: 'var(--accent)' }
                    : { borderColor: 'var(--border)', backgroundColor: 'var(--surface-subtle)' }
                }
              >
                <div className="whitespace-pre-wrap">{msg.text}</div>
                {msg.provider && (
                  <div className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Powered by {msg.provider}
                  </div>
                )}
              </div>
            ))
          )}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <Loader2 className="h-4 w-4 animate-spin" /> Waiting for server-side AI response…
            </div>
          )}
        </div>

        {error && (
          <div className="mb-3 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-600 dark:text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={MODES.find((m) => m.id === mode)?.placeholder}
            className="sh-input flex-1"
          />
          <button
            type="submit"
            disabled={loading || !isConfigured}
            className="sh-btn-primary shrink-0"
          >
            <Send className="h-4 w-4" />
            {isConfigured ? 'Send Prompt' : 'Endpoint Required'}
          </button>
        </form>
      </div>

      {/* Built-in Offline Local Study Utilities (Honest Non-AI Fallback) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Local Extractive Sentence Condenser */}
        <div className="glass-card p-5">
          <div className="mb-1 flex items-center gap-2">
            <FileText className="h-4.5 w-4.5" style={{ color: 'var(--accent)' }} />
            <h2 className="text-base font-semibold text-[var(--text)]">
              Quick Notes Condenser (Local Algorithm)
            </h2>
          </div>
          <p className="mb-3 text-xs text-[var(--text-muted)]">
            Deterministic keyword-frequency sentence extraction running offline in your browser (not generative AI).
          </p>
          <textarea
            rows={4}
            value={summaryInput}
            onChange={(e) => setSummaryInput(e.target.value)}
            placeholder="Paste a paragraph of lecture notes here..."
            className="sh-textarea"
          />
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => setSummaryOutput(localExtractiveSummary(summaryInput))}
              className="sh-btn-secondary text-xs"
            >
              Extract Key Sentences
            </button>
            <button
              type="button"
              onClick={() => {
                setSummaryInput('');
                setSummaryOutput([]);
              }}
              className="sh-btn-ghost text-xs"
            >
              Clear
            </button>
          </div>
          {summaryOutput.length > 0 && (
            <ul className="mt-4 space-y-2 rounded-2xl border p-3.5 text-xs text-[var(--text)]" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}>
              {summaryOutput.map((line, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Active Recall Flashcards */}
        <div className="glass-card p-5">
          <div className="mb-3 flex items-center gap-2">
            <Layers className="h-4.5 w-4.5" style={{ color: 'var(--success)' }} />
            <h2 className="text-base font-semibold text-[var(--text)]">Active Recall Flashcards</h2>
          </div>

          {activeCard ? (
            <div className="mb-4">
              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="flex min-h-[112px] w-full flex-col items-center justify-center rounded-2xl border p-4 text-center transition hover:border-[var(--accent)]"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}
              >
                <span className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  {activeCard.deck} · {flipped ? 'Answer' : 'Question'} (click to flip)
                </span>
                <span className="text-sm font-medium text-[var(--text)]">
                  {flipped ? activeCard.back : activeCard.front}
                </span>
              </button>
              <div className="mt-2 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setFlipped(false);
                    setCardIdx((i) => (i + 1) % workspace.flashcards.length);
                  }}
                  className="inline-flex items-center gap-1 font-semibold hover:underline"
                  style={{ color: 'var(--accent-text)' }}
                >
                  <RotateCw className="h-3.5 w-3.5" /> Next Card ({(cardIdx % workspace.flashcards.length) + 1}/{workspace.flashcards.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteFlashcard(activeCard.id);
                    setFlipped(false);
                  }}
                  className="text-red-500 hover:underline"
                >
                  <Trash2 className="inline h-3.5 w-3.5" /> Remove
                </button>
              </div>
            </div>
          ) : (
            <p className="mb-4 rounded-xl border border-dashed p-4 text-center text-xs text-[var(--text-muted)]" style={{ borderColor: 'var(--border)' }}>
              No flashcards yet. Add key concepts below for spaced-repetition revision.
            </p>
          )}

          <div className="space-y-2">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <input value={deck} onChange={(e) => setDeck(e.target.value)} placeholder="Deck" className="sh-input" />
              <input value={front} onChange={(e) => setFront(e.target.value)} placeholder="Question / Term" className="sh-input sm:col-span-2" />
            </div>
            <div className="flex gap-2">
              <input value={back} onChange={(e) => setBack(e.target.value)} placeholder="Answer / Definition" className="sh-input flex-1" />
              <button
                type="button"
                onClick={() => {
                  if (!front.trim() || !back.trim()) return;
                  addFlashcard({ deck: deck.trim() || 'General', front: front.trim(), back: back.trim() });
                  setFront('');
                  setBack('');
                }}
                className="sh-btn-primary shrink-0"
              >
                <Plus className="h-4 w-4" /> Add
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Persistent Study Scratchpad */}
      <div className="glass-card p-5">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[var(--text)]">Persistent Quick Study Notes</h2>
          <span className="text-[11px] text-[var(--text-muted)]">Auto-saved as you type</span>
        </div>
        <textarea
          rows={4}
          value={workspace.quickNotes}
          onChange={(e) => setQuickNotes(e.target.value)}
          placeholder="Jot down formulas, reminders, links, or questions to ask your mentor..."
          className="sh-textarea"
        />
      </div>
    </div>
  );
}
