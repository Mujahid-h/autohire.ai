'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';

export default function CandidatesPage() {
  const [candidates, setCandidates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadForm, setUploadForm] = useState({ name: '', email: '', phone: '' });
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [filter, setFilter] = useState('');

  useEffect(() => { loadCandidates(); }, [filter]);

  const loadCandidates = async () => {
    try {
      const params: any = { page: 1, limit: 50 };
      if (filter) params.status = filter;
      const data = await api.getCandidates(params);
      setCandidates(data.candidates || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !uploadForm.name || !uploadForm.email) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('resume', file);
      formData.append('name', uploadForm.name);
      formData.append('email', uploadForm.email);
      if (uploadForm.phone) formData.append('phone', uploadForm.phone);
      await api.uploadResume(formData);
      setShowUpload(false);
      setUploadForm({ name: '', email: '', phone: '' });
      setFile(null);
      loadCandidates();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUploading(false);
    }
  };

  const statusBadge = (status: string) => {
    const m: Record<string, string> = { new: 'badge-blue', screening: 'badge-yellow', interviewing: 'badge-yellow', evaluated: 'badge-green', hired: 'badge-green', rejected: 'badge-red' };
    return <span className={`badge ${m[status] || 'badge-gray'}`}>{status}</span>;
  };

  return (
    <div className="space-y-6 animate-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Candidates</h1>
          <p className="text-gray-500 mt-1">Manage candidates and upload resumes</p>
        </div>
        <button onClick={() => setShowUpload(!showUpload)} className="btn-primary">
          {showUpload ? '✕ Close' : '📄 Upload Resume'}
        </button>
      </div>

      {/* Upload Form */}
      {showUpload && (
        <form onSubmit={handleUpload} className="glass-card animate-in">
          <h3 className="text-lg font-semibold mb-4">Upload Resume</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Full Name *</label>
              <input className="input-field" placeholder="Jane Smith" value={uploadForm.name} onChange={e => setUploadForm({ ...uploadForm, name: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Email *</label>
              <input className="input-field" type="email" placeholder="jane@email.com" value={uploadForm.email} onChange={e => setUploadForm({ ...uploadForm, email: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Phone</label>
              <input className="input-field" placeholder="+1-555-0100" value={uploadForm.phone} onChange={e => setUploadForm({ ...uploadForm, phone: e.target.value })} />
            </div>
          </div>
          <div className="mt-4">
            <label className="block text-sm text-gray-400 mb-1">Resume File (PDF/DOC/DOCX) *</label>
            <div className="border-2 border-dashed border-gray-700 rounded-xl p-6 text-center hover:border-indigo-500/50 transition-colors cursor-pointer" onClick={() => document.getElementById('resume-file')?.click()}>
              <input id="resume-file" type="file" className="hidden" accept=".pdf,.doc,.docx" onChange={e => setFile(e.target.files?.[0] || null)} />
              {file ? (
                <p className="text-indigo-400">📎 {file.name} ({(file.size / 1024).toFixed(1)} KB)</p>
              ) : (
                <p className="text-gray-500">Click or drag to upload resume</p>
              )}
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-4">
            <button type="button" className="btn-secondary" onClick={() => setShowUpload(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={uploading}>{uploading ? '⏳ Uploading...' : '🚀 Upload & Parse'}</button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {['', 'new', 'screening', 'interviewing', 'evaluated', 'hired', 'rejected'].map(s => (
          <button key={s} onClick={() => setFilter(s)} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filter === s ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' : 'bg-surface-light/30 text-gray-400 border border-transparent hover:bg-white/5'}`}>
            {s || 'All'}
          </button>
        ))}
      </div>

      {/* Candidates Table */}
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Candidate</th>
              <th>Contact</th>
              <th>Skills</th>
              <th>Experience</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array(5).fill(0).map((_, i) => (
                <tr key={i}>
                  {Array(6).fill(0).map((_, j) => (<td key={j}><div className="skeleton h-4 w-24" /></td>))}
                </tr>
              ))
            ) : candidates.length > 0 ? (
              candidates.map((c: any) => (
                <tr key={c.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold" style={{ background: 'linear-gradient(135deg, #818cf8, #6366f1)' }}>
                        {c.name?.charAt(0)}
                      </div>
                      <span className="font-medium">{c.name}</span>
                    </div>
                  </td>
                  <td>
                    <div className="text-sm">
                      <p className="text-gray-300">{c.email}</p>
                      <p className="text-gray-500 text-xs">{c.phone || 'No phone'}</p>
                    </div>
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {(c.parsed_data?.skills || []).slice(0, 3).map((s: string, i: number) => (
                        <span key={i} className="text-xs px-2 py-0.5 rounded-md" style={{ background: 'rgba(129,140,248,0.1)', color: '#a5b4fc' }}>{s}</span>
                      ))}
                    </div>
                  </td>
                  <td className="text-gray-400">{c.parsed_data?.experience_years || '?'} yrs</td>
                  <td>{statusBadge(c.status)}</td>
                  <td>
                    <div className="flex gap-2">
                      <button className="text-xs px-3 py-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 transition-colors">View</button>
                      <button className="text-xs px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-colors">Interview</button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan={6} className="text-center text-gray-500 py-12">No candidates found. Upload resumes to get started!</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
