'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import api from '@/lib/api';

export default function AdminPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadUsers(); }, []);

  const loadUsers = async () => {
    try {
      const data = await api.getUsers();
      setUsers(data.users || []);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const toggleRole = async (id: number, currentRole: string) => {
    const newRole = currentRole === 'admin' ? 'recruiter' : 'admin';
    if (!confirm(`Change role to ${newRole}?`)) return;
    try {
      await api.updateUserRole(id, newRole);
      loadUsers();
    } catch (err: any) { alert(err.message); }
  };

  const toggleStatus = async (id: number) => {
    try {
      await api.toggleUserStatus(id);
      loadUsers();
    } catch (err: any) { alert(err.message); }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <p className="text-5xl mb-4">🔒</p>
          <p className="text-xl font-bold text-gray-400">Access Denied</p>
          <p className="text-sm text-gray-600 mt-1">Admin privileges required</p>
        </div>
      </div>
    );
  }

  const services = [
    { name: 'API Gateway', port: 3000, status: 'healthy', icon: '🌐' },
    { name: 'Auth Service', port: 3001, status: 'healthy', icon: '🔐' },
    { name: 'Resume Service', port: 3002, status: 'healthy', icon: '📄' },
    { name: 'Interview Service', port: 3003, status: 'healthy', icon: '🎤' },
    { name: 'Evaluation Service', port: 3004, status: 'healthy', icon: '📊' },
    { name: 'Scheduling Service', port: 3005, status: 'healthy', icon: '📅' },
    { name: 'Notification Service', port: 3006, status: 'healthy', icon: '📧' },
  ];

  return (
    <div className="space-y-6 animate-in">
      <div>
        <h1 className="text-3xl font-bold">Admin Panel</h1>
        <p className="text-gray-500 mt-1">System management and user administration</p>
      </div>

      {/* System Health */}
      <div>
        <h2 className="text-lg font-semibold mb-4">System Health</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {services.map((s, i) => (
            <div key={i} className="glass-card !p-4 flex items-center gap-3">
              <span className="text-2xl">{s.icon}</span>
              <div className="flex-1">
                <p className="text-sm font-medium">{s.name}</p>
                <p className="text-xs text-gray-500">Port {s.port}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs text-emerald-400">{s.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* User Management */}
      <div>
        <h2 className="text-lg font-semibold mb-4">User Management</h2>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array(3).fill(0).map((_, i) => (
                  <tr key={i}>{Array(6).fill(0).map((_, j) => <td key={j}><div className="skeleton h-4 w-24" /></td>)}</tr>
                ))
              ) : users.map((u: any) => (
                <tr key={u.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: u.role === 'admin' ? 'linear-gradient(135deg, #fbbf24, #d97706)' : 'linear-gradient(135deg, #818cf8, #6366f1)' }}>
                        {u.name?.charAt(0)}
                      </div>
                      <span className="font-medium">{u.name}</span>
                    </div>
                  </td>
                  <td className="text-gray-400">{u.email}</td>
                  <td><span className={`badge ${u.role === 'admin' ? 'badge-yellow' : 'badge-blue'}`}>{u.role}</span></td>
                  <td>
                    <div className="flex items-center gap-1.5">
                      <div className={`w-2 h-2 rounded-full ${u.is_active ? 'bg-emerald-400' : 'bg-red-400'}`} />
                      <span className={`text-xs ${u.is_active ? 'text-emerald-400' : 'text-red-400'}`}>{u.is_active ? 'Active' : 'Inactive'}</span>
                    </div>
                  </td>
                  <td className="text-gray-500 text-sm">{new Date(u.created_at).toLocaleDateString()}</td>
                  <td>
                    <div className="flex gap-2">
                      <button onClick={() => toggleRole(u.id, u.role)} className="text-xs px-3 py-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 transition-colors">
                        Toggle Role
                      </button>
                      <button onClick={() => toggleStatus(u.id)} className={`text-xs px-3 py-1.5 rounded-lg transition-colors ${u.is_active ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20' : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'}`}>
                        {u.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
