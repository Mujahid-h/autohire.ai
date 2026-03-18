'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';

export default function EvaluationsPage() {
  const [evaluations, setEvaluations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any>(null);

  useEffect(() => { loadEvaluations(); }, []);

  const loadEvaluations = async () => {
    try {
      const data = await api.getEvaluations();
      setEvaluations(data.evaluations || []);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const recBadge = (r: string) => {
    const m: Record<string, string> = { 'strong-hire': 'badge-green', hire: 'badge-green', maybe: 'badge-yellow', 'no-hire': 'badge-red' };
    return <span className={`badge ${m[r] || 'badge-gray'}`}>{r}</span>;
  };

  const scoreColor = (s: number) => {
    if (s >= 8) return '#34d399';
    if (s >= 6) return '#fbbf24';
    return '#f87171';
  };

  return (
    <div className="space-y-6 animate-in">
      <div>
        <h1 className="text-3xl font-bold">Evaluations</h1>
        <p className="text-gray-500 mt-1">AI-powered candidate scoring and rankings</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Evaluation List */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">All Evaluations</h3>
          {loading ? (
            Array(3).fill(0).map((_, i) => <div key={i} className="skeleton h-28 w-full" />)
          ) : evaluations.length > 0 ? (
            evaluations.map((ev: any) => (
              <div key={ev.id} onClick={() => setSelected(ev)} className={`glass-card cursor-pointer !p-5 ${selected?.id === ev.id ? '!border-indigo-500/50' : ''}`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold" style={{ background: 'linear-gradient(135deg, #818cf8, #6366f1)' }}>
                      {ev.candidate?.name?.charAt(0) || '?'}
                    </div>
                    <div>
                      <p className="font-medium">{ev.candidate?.name || 'Unknown'}</p>
                      <p className="text-xs text-gray-500">{ev.interview?.job?.title || 'Position'}</p>
                    </div>
                  </div>
                  {recBadge(ev.recommendation)}
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold" style={{ color: scoreColor(ev.overall_score) }}>{ev.overall_score}</span>
                    <span className="text-xs text-gray-500">/10</span>
                  </div>
                  <div className="flex-1">
                    <div className="score-bar">
                      <div className="score-bar-fill" style={{ width: `${ev.overall_score * 10}%`, background: `linear-gradient(90deg, ${scoreColor(ev.overall_score)}cc, ${scoreColor(ev.overall_score)}66)` }} />
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="glass-card !p-8 text-center text-gray-500">
              <p className="text-4xl mb-2">📊</p>
              <p>No evaluations yet</p>
              <p className="text-xs mt-1">Complete interviews to generate evaluations</p>
            </div>
          )}
        </div>

        {/* Evaluation Detail */}
        <div>
          {selected ? (
            <div className="glass-card sticky top-8">
              <h2 className="text-xl font-bold mb-1">{selected.candidate?.name}</h2>
              <p className="text-sm text-gray-500 mb-6">{selected.interview?.job?.title}</p>

              {/* Overall Score */}
              <div className="text-center mb-6 p-6 rounded-xl" style={{ background: 'rgba(129,140,248,0.05)', border: '1px solid rgba(129,140,248,0.1)' }}>
                <p className="text-5xl font-bold mb-1" style={{ color: scoreColor(selected.overall_score) }}>{selected.overall_score}</p>
                <p className="text-sm text-gray-500">Overall Score</p>
                <div className="mt-2">{recBadge(selected.recommendation)}</div>
              </div>

              {/* Category Scores */}
              <div className="space-y-3 mb-6">
                <h3 className="text-sm font-semibold text-gray-400">Category Scores</h3>
                {Object.entries(selected.scores || {}).map(([key, val]: [string, any]) => (
                  <div key={key} className="flex items-center gap-3">
                    <span className="text-xs text-gray-400 w-36 capitalize">{key.replace(/_/g, ' ')}</span>
                    <div className="flex-1 score-bar">
                      <div className="score-bar-fill" style={{ width: `${val * 10}%`, background: `linear-gradient(90deg, ${scoreColor(val)}cc, ${scoreColor(val)}66)` }} />
                    </div>
                    <span className="text-sm font-medium w-8 text-right" style={{ color: scoreColor(val) }}>{val}</span>
                  </div>
                ))}
              </div>

              {/* Summary */}
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-gray-400 mb-2">AI Summary</h3>
                <p className="text-sm text-gray-300 leading-relaxed">{selected.summary}</p>
              </div>

              {/* Strengths & Weaknesses */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-xs font-semibold text-emerald-400 mb-2">💪 Strengths</h4>
                  <ul className="space-y-1">
                    {(selected.strengths || []).map((s: string, i: number) => (
                      <li key={i} className="text-xs text-gray-400 flex items-start gap-1">
                        <span className="text-emerald-500 mt-0.5">•</span>{s}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-amber-400 mb-2">⚠️ Areas to Improve</h4>
                  <ul className="space-y-1">
                    {(selected.weaknesses || []).map((w: string, i: number) => (
                      <li key={i} className="text-xs text-gray-400 flex items-start gap-1">
                        <span className="text-amber-500 mt-0.5">•</span>{w}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-card h-96 flex items-center justify-center text-center">
              <div>
                <p className="text-5xl mb-4">📊</p>
                <p className="text-gray-400 font-medium">Select an evaluation to view details</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
