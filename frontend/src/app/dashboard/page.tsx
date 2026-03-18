'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import api from '@/lib/api';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ candidates: 0, interviews: 0, evaluations: 0, jobs: 0 });
  const [recentCandidates, setRecentCandidates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [candidatesRes, interviewsRes, evaluationsRes] = await Promise.allSettled([
        api.getCandidates({ page: 1 }),
        api.getInterviews({ page: 1 }),
        api.getEvaluations()
      ]);

      const candidates = candidatesRes.status === 'fulfilled' ? candidatesRes.value : { total: 0, candidates: [] };
      const interviews = interviewsRes.status === 'fulfilled' ? interviewsRes.value : { total: 0 };
      const evaluations = evaluationsRes.status === 'fulfilled' ? evaluationsRes.value : { evaluations: [] };

      setStats({
        candidates: candidates.total || 0,
        interviews: interviews.total || 0,
        evaluations: evaluations.evaluations?.length || 0,
        jobs: 3
      });
      setRecentCandidates(candidates.candidates?.slice(0, 5) || []);
    } catch (err) {
      console.error('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  };

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      new: 'badge-blue', screening: 'badge-yellow', interviewing: 'badge-yellow',
      evaluated: 'badge-green', hired: 'badge-green', rejected: 'badge-red'
    };
    return <span className={`badge ${map[status] || 'badge-gray'}`}>{status}</span>;
  };

  const statCards = [
    { label: 'Total Candidates', value: stats.candidates, icon: '👥', gradient: 'linear-gradient(135deg, #818cf8, #6366f1)' },
    { label: 'Active Interviews', value: stats.interviews, icon: '🎤', gradient: 'linear-gradient(135deg, #34d399, #059669)' },
    { label: 'Evaluations', value: stats.evaluations, icon: '📊', gradient: 'linear-gradient(135deg, #fbbf24, #d97706)' },
    { label: 'Open Positions', value: stats.jobs, icon: '💼', gradient: 'linear-gradient(135deg, #f472b6, #ec4899)' },
  ];

  return (
    <div className="space-y-8 animate-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-1">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
        <p className="text-gray-500">Here&apos;s an overview of your recruitment pipeline</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, i) => (
          <div key={i} className="stat-card" style={{ animationDelay: `${i * 0.1}s` }}>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-xl" style={{ background: card.gradient, boxShadow: `0 4px 16px ${card.gradient.includes('#818cf8') ? 'rgba(129,140,248,0.3)' : 'rgba(0,0,0,0.2)'}` }}>
                {card.icon}
              </div>
              <span className="text-xs font-medium text-gray-500">All time</span>
            </div>
            <p className="text-3xl font-bold mb-1">{loading ? '...' : card.value}</p>
            <p className="text-sm text-gray-500">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Hiring Pipeline Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card">
          <h2 className="text-lg font-semibold mb-6">Hiring Pipeline</h2>
          <div className="space-y-4">
            {[
              { stage: 'New Applicants', count: 12, color: '#818cf8', width: '100%' },
              { stage: 'Screening', count: 8, color: '#a78bfa', width: '67%' },
              { stage: 'Interview', count: 5, color: '#34d399', width: '42%' },
              { stage: 'Evaluated', count: 3, color: '#fbbf24', width: '25%' },
              { stage: 'Hired', count: 1, color: '#10b981', width: '8%' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-4">
                <span className="text-sm text-gray-400 w-32">{item.stage}</span>
                <div className="flex-1 h-8 rounded-lg overflow-hidden" style={{ background: 'rgba(30, 41, 59, 0.8)' }}>
                  <div
                    className="h-full rounded-lg flex items-center px-3 transition-all duration-1000"
                    style={{ width: item.width, background: `linear-gradient(90deg, ${item.color}cc, ${item.color}66)` }}
                  >
                    <span className="text-xs font-bold text-white">{item.count}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="glass-card">
          <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
          <div className="space-y-3">
            {[
              { label: 'Post New Job', icon: '➕', href: '/dashboard/jobs' },
              { label: 'Upload Resume', icon: '📄', href: '/dashboard/candidates' },
              { label: 'Start Interview', icon: '🎤', href: '/dashboard/interviews' },
              { label: 'View Rankings', icon: '🏆', href: '/dashboard/evaluations' },
            ].map((action, i) => (
              <a key={i} href={action.href} className="flex items-center gap-3 p-3 rounded-xl transition-all hover:bg-white/5 group">
                <span className="text-xl w-10 h-10 flex items-center justify-center rounded-lg transition-transform group-hover:scale-110" style={{ background: 'rgba(129, 140, 248, 0.1)' }}>{action.icon}</span>
                <span className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors">{action.label}</span>
                <span className="ml-auto text-gray-600 group-hover:text-gray-400 transition-colors">→</span>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Candidates Table */}
      <div className="glass-card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold">Recent Candidates</h2>
          <a href="/dashboard/candidates" className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors">View All →</a>
        </div>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Candidate</th>
                <th>Email</th>
                <th>Skills</th>
                <th>Experience</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array(3).fill(0).map((_, i) => (
                  <tr key={i}>
                    <td><div className="skeleton h-4 w-32" /></td>
                    <td><div className="skeleton h-4 w-40" /></td>
                    <td><div className="skeleton h-4 w-48" /></td>
                    <td><div className="skeleton h-4 w-16" /></td>
                    <td><div className="skeleton h-6 w-20 rounded-full" /></td>
                  </tr>
                ))
              ) : recentCandidates.length > 0 ? (
                recentCandidates.map((c: any) => (
                  <tr key={c.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: 'linear-gradient(135deg, #818cf8, #6366f1)' }}>
                          {c.name?.charAt(0)}
                        </div>
                        <span className="font-medium">{c.name}</span>
                      </div>
                    </td>
                    <td className="text-gray-400">{c.email}</td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        {(c.parsed_data?.skills || []).slice(0, 3).map((s: string, i: number) => (
                          <span key={i} className="text-xs px-2 py-0.5 rounded-md" style={{ background: 'rgba(129, 140, 248, 0.1)', color: '#a5b4fc' }}>{s}</span>
                        ))}
                        {(c.parsed_data?.skills?.length || 0) > 3 && (
                          <span className="text-xs text-gray-500">+{c.parsed_data.skills.length - 3}</span>
                        )}
                      </div>
                    </td>
                    <td className="text-gray-400">{c.parsed_data?.experience_years || '?'} yrs</td>
                    <td>{statusBadge(c.status)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="text-center text-gray-500 py-8">No candidates yet. Upload resumes to get started!</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
