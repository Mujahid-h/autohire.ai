'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';

export default function SchedulePage() {
  const [schedules, setSchedules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadSchedules(); }, []);

  const loadSchedules = async () => {
    try {
      const data = await api.getSchedules();
      setSchedules(data.schedules || []);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const cancelSchedule = async (id: number) => {
    if (!confirm('Cancel this interview?')) return;
    try {
      await api.cancelSchedule(id);
      loadSchedules();
    } catch (err: any) { alert(err.message); }
  };

  // Group by date
  const grouped = schedules.reduce((acc: Record<string, any[]>, s) => {
    const date = s.scheduled_at ? new Date(s.scheduled_at).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'Unscheduled';
    if (!acc[date]) acc[date] = [];
    acc[date].push(s);
    return acc;
  }, {});

  return (
    <div className="space-y-6 animate-in">
      <div>
        <h1 className="text-3xl font-bold">Schedule</h1>
        <p className="text-gray-500 mt-1">View and manage interview schedules</p>
      </div>

      {/* Calendar-style view */}
      {loading ? (
        <div className="space-y-4">
          {Array(3).fill(0).map((_, i) => <div key={i} className="skeleton h-24 w-full" />)}
        </div>
      ) : Object.keys(grouped).length > 0 ? (
        Object.entries(grouped).map(([date, items]) => (
          <div key={date}>
            <h3 className="text-sm font-semibold text-indigo-400 mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-400" />
              {date}
            </h3>
            <div className="space-y-3 ml-4 border-l-2 border-gray-800 pl-6">
              {items.map((s: any) => (
                <div key={s.id} className="glass-card !p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="text-center min-w-[60px]">
                      <p className="text-lg font-bold text-indigo-400">
                        {s.scheduled_at ? new Date(s.scheduled_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                      </p>
                    </div>
                    <div>
                      <p className="font-medium">{s.candidate?.name || `Candidate #${s.candidate_id}`}</p>
                      <p className="text-xs text-gray-500">{s.job?.title || 'Position'} • <span className="capitalize">{s.type}</span></p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`badge ${s.status === 'scheduled' ? 'badge-blue' : s.status === 'in-progress' ? 'badge-yellow' : 'badge-gray'}`}>{s.status}</span>
                    <button onClick={() => cancelSchedule(s.id)} className="text-xs text-red-400 hover:text-red-300 transition-colors">Cancel</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      ) : (
        <div className="glass-card !p-12 text-center">
          <p className="text-5xl mb-4">📅</p>
          <p className="text-gray-400 font-medium mb-2">No scheduled interviews</p>
          <p className="text-sm text-gray-600">Use the Scheduling Service API to schedule interviews</p>
        </div>
      )}
    </div>
  );
}
