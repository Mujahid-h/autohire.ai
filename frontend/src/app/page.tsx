'use client';

import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function Home() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      router.push(user ? '/dashboard' : '/login');
    }
  }, [user, isLoading, router]);

  return (
    <div className="h-screen flex items-center justify-center">
      <div className="text-center animate-in">
        <div className="w-16 h-16 mx-auto mb-6 rounded-2xl flex items-center justify-center text-3xl pulse-glow" style={{ background: 'linear-gradient(135deg, #818cf8, #6366f1)' }}>
          🤖
        </div>
        <h1 className="text-2xl font-bold mb-2" style={{ background: 'linear-gradient(135deg, #818cf8, #a5b4fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>AutoHire AI</h1>
        <p className="text-gray-500">Loading...</p>
      </div>
    </div>
  );
}
