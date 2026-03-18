'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';

export default function InterviewsPage() {
  const [interviews, setInterviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInterview, setSelectedInterview] = useState<any>(null);
  const [response, setResponse] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { loadInterviews(); }, []);

  const loadInterviews = async () => {
    try {
      const data = await api.getInterviews();
      setInterviews(data.interviews || []);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const openInterview = async (id: number) => {
    try {
      const data = await api.getInterview(id);
      setSelectedInterview(data.interview);
    } catch (err) { console.error(err); }
  };

  const submitResponse = async () => {
    if (!response.trim() || !selectedInterview) return;
    setSubmitting(true);
    try {
      const result = await api.submitResponse(selectedInterview.id, selectedInterview.current_question_index, response);
      setResponse('');
      openInterview(selectedInterview.id);
    } catch (err: any) {
      alert(err.message);
    } finally { setSubmitting(false); }
  };

  const statusBadge = (s: string) => {
    const m: Record<string, string> = { scheduled: 'badge-blue', 'in-progress': 'badge-yellow', completed: 'badge-green', cancelled: 'badge-red' };
    return <span className={`badge ${m[s] || 'badge-gray'}`}>{s}</span>;
  };

  return (
    <div className="space-y-6 animate-in">
      <div>
        <h1 className="text-3xl font-bold">Interviews</h1>
        <p className="text-gray-500 mt-1">Manage AI-powered interview sessions</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Interview List */}
        <div className="lg:col-span-1 space-y-3">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">All Interviews</h3>
          {loading ? (
            Array(3).fill(0).map((_, i) => <div key={i} className="skeleton h-24 w-full" />)
          ) : interviews.length > 0 ? (
            interviews.map((iv: any) => (
              <div key={iv.id} onClick={() => openInterview(iv.id)}
                className={`glass-card cursor-pointer !p-4 ${selectedInterview?.id === iv.id ? '!border-indigo-500/50' : ''}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-sm">{iv.candidate?.name || `Candidate #${iv.candidate_id}`}</span>
                  {statusBadge(iv.status)}
                </div>
                <p className="text-xs text-gray-500">{iv.job?.title || `Job #${iv.job_id}`}</p>
                <div className="flex items-center justify-between mt-2 text-xs text-gray-600">
                  <span className="capitalize">{iv.type}</span>
                  <span>{iv.responses?.length || 0}/{iv.questions?.length || 0} answered</span>
                </div>
              </div>
            ))
          ) : (
            <div className="glass-card !p-6 text-center text-gray-500">
              <p className="text-3xl mb-2">🎤</p>
              <p className="text-sm">No interviews yet</p>
            </div>
          )}
        </div>

        {/* Interview Detail / AI Interview Panel */}
        <div className="lg:col-span-2">
          {selectedInterview ? (
            <div className="glass-card">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold">{selectedInterview.candidate?.name}</h2>
                  <p className="text-sm text-gray-500">{selectedInterview.job?.title} • {selectedInterview.type}</p>
                </div>
                {statusBadge(selectedInterview.status)}
              </div>

              {/* Questions & Responses */}
              <div className="space-y-4 mb-6 max-h-96 overflow-y-auto pr-2">
                {selectedInterview.questions?.map((q: any, i: number) => {
                  const r = selectedInterview.responses?.find((r: any) => r.question_index === i);
                  return (
                    <div key={i} className="space-y-2">
                      <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center text-xs font-bold" style={{ background: 'linear-gradient(135deg, #818cf8, #6366f1)' }}>AI</div>
                        <div className="flex-1 p-3 rounded-xl" style={{ background: 'rgba(129,140,248,0.08)', border: '1px solid rgba(129,140,248,0.15)' }}>
                          <p className="text-sm">{q.text}</p>
                          <span className="text-xs text-gray-600 capitalize mt-1 inline-block">{q.category}</span>
                        </div>
                      </div>
                      {r && (
                        <div className="flex gap-3 justify-end">
                          <div className="flex-1 p-3 rounded-xl max-w-[80%]" style={{ background: 'rgba(52,211,153,0.08)', border: '1px solid rgba(52,211,153,0.15)' }}>
                            <p className="text-sm">{r.response}</p>
                          </div>
                          <div className="w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center text-xs font-bold" style={{ background: 'linear-gradient(135deg, #34d399, #059669)' }}>👤</div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Response Input (if in-progress) */}
              {selectedInterview.status === 'in-progress' && selectedInterview.current_question_index < selectedInterview.questions?.length && (
                <div className="border-t border-gray-800 pt-4">
                  <p className="text-xs text-gray-500 mb-2">Answer question {selectedInterview.current_question_index + 1} of {selectedInterview.questions.length}</p>
                  <div className="flex gap-3">
                    <textarea className="input-field flex-1" rows={3} placeholder="Type candidate's response..." value={response} onChange={e => setResponse(e.target.value)} />
                    <button onClick={submitResponse} disabled={submitting || !response.trim()} className="btn-primary self-end">
                      {submitting ? '⏳' : '📤'} Send
                    </button>
                  </div>
                </div>
              )}

              {selectedInterview.status === 'completed' && (
                <div className="border-t border-gray-800 pt-4 text-center">
                  <p className="text-emerald-400 font-medium">✅ Interview completed</p>
                  <p className="text-xs text-gray-500 mt-1">{selectedInterview.responses?.length} responses recorded</p>
                </div>
              )}
            </div>
          ) : (
            <div className="glass-card h-96 flex items-center justify-center text-center">
              <div>
                <p className="text-5xl mb-4">🎤</p>
                <p className="text-gray-400 font-medium">Select an interview to view details</p>
                <p className="text-sm text-gray-600 mt-1">Or start a new AI interview from the Candidates page</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
