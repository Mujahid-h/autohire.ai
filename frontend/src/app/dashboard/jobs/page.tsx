'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';

export default function JobsPage() {
  const [jobs] = useState([
    { id: 1, title: 'Senior Full Stack Developer', department: 'Engineering', location: 'San Francisco, CA (Hybrid)', salary_range: '$150,000 - $200,000', employment_type: 'full-time', status: 'active', requirements: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Docker'], created_at: '2024-12-01' },
    { id: 2, title: 'Machine Learning Engineer', department: 'AI/ML', location: 'New York, NY (Remote)', salary_range: '$160,000 - $220,000', employment_type: 'full-time', status: 'active', requirements: ['Python', 'TensorFlow/PyTorch', 'MLOps', 'AWS/GCP'], created_at: '2024-12-05' },
    { id: 3, title: 'Product Design Intern', department: 'Design', location: 'Austin, TX (On-site)', salary_range: '$30/hr', employment_type: 'internship', status: 'active', requirements: ['Figma', 'UI/UX Design', 'Prototyping'], created_at: '2024-12-08' },
  ]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', department: '', location: '', salary_range: '', employment_type: 'full-time', requirements: '' });

  const statusColor: Record<string, string> = { active: 'badge-green', draft: 'badge-gray', closed: 'badge-red' };
  const typeColor: Record<string, string> = { 'full-time': 'badge-blue', 'part-time': 'badge-yellow', contract: 'badge-yellow', internship: 'badge-green' };

  return (
    <div className="space-y-6 animate-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Jobs</h1>
          <p className="text-gray-500 mt-1">Manage job postings and requirements</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? '✕ Close' : '➕ Post New Job'}
        </button>
      </div>

      {showForm && (
        <div className="glass-card animate-in">
          <h3 className="text-lg font-semibold mb-4">Create Job Posting</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Job Title *</label>
              <input className="input-field" placeholder="e.g. Senior Developer" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Department</label>
              <input className="input-field" placeholder="e.g. Engineering" value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Location</label>
              <input className="input-field" placeholder="e.g. Remote" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Salary Range</label>
              <input className="input-field" placeholder="e.g. $120k - $160k" value={form.salary_range} onChange={e => setForm({ ...form, salary_range: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Type</label>
              <select className="input-field" value={form.employment_type} onChange={e => setForm({ ...form, employment_type: e.target.value })}>
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Requirements (comma-separated)</label>
              <input className="input-field" placeholder="React, Node.js, Docker" value={form.requirements} onChange={e => setForm({ ...form, requirements: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm text-gray-400 mb-1">Description *</label>
              <textarea className="input-field" rows={3} placeholder="Job description..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-4">
            <button className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            <button className="btn-primary">💼 Post Job</button>
          </div>
        </div>
      )}

      {/* Jobs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {jobs.map((job) => (
          <div key={job.id} className="glass-card group cursor-pointer">
            <div className="flex items-start justify-between mb-3">
              <span className={`badge ${statusColor[job.status]}`}>{job.status}</span>
              <span className={`badge ${typeColor[job.employment_type]}`}>{job.employment_type}</span>
            </div>
            <h3 className="text-lg font-semibold mb-1 group-hover:text-indigo-400 transition-colors">{job.title}</h3>
            <p className="text-sm text-gray-500 mb-3">{job.department} • {job.location}</p>
            <p className="text-sm font-medium text-emerald-400 mb-4">{job.salary_range}</p>
            <div className="flex flex-wrap gap-1 mb-4">
              {job.requirements.slice(0, 4).map((r, i) => (
                <span key={i} className="text-xs px-2 py-1 rounded-md" style={{ background: 'rgba(129,140,248,0.1)', color: '#a5b4fc' }}>{r}</span>
              ))}
              {job.requirements.length > 4 && <span className="text-xs text-gray-500 self-center">+{job.requirements.length - 4}</span>}
            </div>
            <div className="flex items-center justify-between text-xs text-gray-500 pt-3 border-t border-gray-800">
              <span>Posted {new Date(job.created_at).toLocaleDateString()}</span>
              <span className="text-indigo-400 group-hover:text-indigo-300">View Details →</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
