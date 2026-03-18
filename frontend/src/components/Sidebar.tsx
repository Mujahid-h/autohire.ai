'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth';

const recruiterLinks = [
  { href: '/dashboard', label: 'Dashboard', icon: '📊' },
  { href: '/dashboard/jobs', label: 'Jobs', icon: '💼' },
  { href: '/dashboard/candidates', label: 'Candidates', icon: '👥' },
  { href: '/dashboard/interviews', label: 'Interviews', icon: '🎤' },
  { href: '/dashboard/evaluations', label: 'Evaluations', icon: '📈' },
  { href: '/dashboard/schedule', label: 'Schedule', icon: '📅' },
];

const adminLinks = [
  { href: '/dashboard/admin', label: 'Admin Panel', icon: '⚙️' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <aside className="w-64 h-screen fixed left-0 top-0 flex flex-col" style={{ background: 'rgba(15, 23, 42, 0.95)', borderRight: '1px solid rgba(55, 65, 81, 0.5)', backdropFilter: 'blur(20px)' }}>
      {/* Logo */}
      <div className="p-6 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{ background: 'linear-gradient(135deg, #818cf8, #6366f1)' }}>
            🤖
          </div>
          <div>
            <h1 className="font-bold text-lg" style={{ background: 'linear-gradient(135deg, #818cf8, #a5b4fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>AutoHire AI</h1>
            <p className="text-xs text-gray-500">Recruitment Assistant</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider px-3 mb-3">Main Menu</p>
        {recruiterLinks.map(link => (
          <Link
            key={link.href}
            href={link.href}
            className={`sidebar-link ${pathname === link.href ? 'active' : ''}`}
          >
            <span className="text-lg">{link.icon}</span>
            {link.label}
          </Link>
        ))}

        {user?.role === 'admin' && (
          <>
            <div className="my-4 border-t border-gray-800" />
            <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider px-3 mb-3">Administration</p>
            {adminLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className={`sidebar-link ${pathname === link.href ? 'active' : ''}`}
              >
                <span className="text-lg">{link.icon}</span>
                {link.label}
              </Link>
            ))}
          </>
        )}
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-gray-800">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold" style={{ background: 'linear-gradient(135deg, #34d399, #059669)' }}>
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.name || 'User'}</p>
            <p className="text-xs text-gray-500 capitalize">{user?.role || 'recruiter'}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full text-left px-3 py-2 text-sm text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
        >
          🚪 Sign Out
        </button>
      </div>
    </aside>
  );
}
