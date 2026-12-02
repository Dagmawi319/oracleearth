import { useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { Sparkles, ArrowUpRight, ArrowUp, Loader2, Fingerprint } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { pageHead } from '@/lib/head';
import { useWorkspace } from '@/components/workspace/context';
import { PageHeader, BackendNotice, RegionSelect } from '@/components/workspace/common';
import { copilotService } from '@/lib/api/services';
import type { CopilotMessage } from '@/lib/api/types';
export const Route = createFileRoute('/copilot')({ head: () => pageHead('ORACLE Copilot', 'Evidence-grounded interpretation of Earth observation and environmental change.'), component: Copilot });
const suggestions = ['What evidence is available for Addis Ababa?', 'Compare vegetation observations in Bale Mountains.', 'Summarize water extent evidence for Lake Tana.', 'Explain the uncertainty in my latest analysis.'];
function Copilot() {
  const { selected, connected, apiBase } = useWorkspace(); const [question, setQuestion] = useState(''); const [messages, setMessages] = useState<CopilotMessage[]>([]); const [loading, setLoading] = useState(false); const [error, setError] = useState('');
  async function ask() {
    if (!question.trim() || !connected || loading) return;
    const text = question.trim(); const previous = messages;
    const message: CopilotMessage = { id: crypto.randomUUID(), role: 'user', content: text };
    setMessages([...previous, message]); setQuestion(''); setLoading(true); setError('');
    try { const result = await copilotService.ask(apiBase, text, selected.id, previous.map(item => ({ role: item.role, content: item.content }))); setMessages(current => [...current, { id: crypto.randomUUID(), role: 'assistant', content: result.answer, citations: result.citations }]); }
    catch (err) { setError(err instanceof Error ? err.message : 'The assistant is unavailable.'); setQuestion(text); }
    finally { setLoading(false); }
  }
  return <div className="page"><PageHeader eyebrow="EVIDENCE-GROUNDED ASSISTANT" title="ORACLE COPILOT"><div className="w-48"><RegionSelect /></div></PageHeader><BackendNotice /><div className="chat-workspace">{!messages.length && <div className="copilot-welcome"><div className="copilot-symbol"><Sparkles size={28} strokeWidth={1.4} /></div><h2>A conversation grounded in evidence.</h2><p>{connected ? 'Ask about observations and evidence returned by the geospatial backend.' : 'Awaiting the geospatial backend. No observations or conclusions are generated without evidence.'}</p><div className="suggested-questions">{suggestions.map(text => <Button variant="outline" key={text} onClick={() => setQuestion(text)}>{text}<ArrowUpRight /></Button>)}</div></div>}{messages.map(message => <article key={message.id} className={`chat-message ${message.role}`}><h3>{message.role === 'user' ? 'YOU' : 'ORACLE COPILOT'}</h3><p>{message.content}</p>{message.citations && <div className="chat-citations">{message.citations.map(citation => citation.event_id ? <Link to="/evidence" search={{ event: citation.event_id }} key={citation.id}><Fingerprint size={12} className="inline mr-1" />{citation.label}</Link> : <span key={citation.id}>{citation.label}{citation.source ? ` · ${citation.source}` : ''}</span>)}</div>}</article>)}{loading && <div className="chat-message flex gap-2 items-center text-muted-foreground"><Loader2 size={15} className="animate-spin" />Retrieving evidence…</div>}{error && <p role="alert" className="inline-error">{error}</p>}<form className="chat-composer" onSubmit={e => { e.preventDefault(); void ask(); }}><div className="composer-input"><textarea rows={1} aria-label="Ask ORACLE COPILOT" value={question} onChange={e => setQuestion(e.target.value)} placeholder="Ask about your region or analysis…" /><Button type="submit" size="icon" title="Send question" aria-label="Send question" disabled={!connected || !question.trim() || loading}>{loading ? <Loader2 className="animate-spin" /> : <ArrowUp />}</Button></div><div className="composer-footnote"><span><Fingerprint size={11} className="inline mr-1" />Evidence-first · No invented observations</span><span>{connected ? selected.name : 'Copilot unavailable'}</span></div></form></div></div>;
}
