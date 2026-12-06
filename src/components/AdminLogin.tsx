import { useState } from 'react';
import { Lock } from 'lucide-react';

interface AdminLoginProps {
  onLogin: (username: string, password: string) => boolean;
}

export function AdminLogin({ onLogin }: AdminLoginProps) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password) {
      setError('Please enter both username and password.');
      return;
    }
    const ok = onLogin(username, password);
    if (!ok) {
      setError('Invalid administrator credentials. Please try again.');
    }
  };

  return (
    <section className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-2xl border border-[#33231D]/15 bg-white p-6 sm:p-8 space-y-6">
        <div className="space-y-2 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF8ED] border border-[#33231D]/12 text-[#641E16]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-[#33231D]">
            Manager Portal Sign In
          </h1>
          <p className="text-sm text-[#6B554B]">
            Authorized Telugu Aromas staff access for menu, pricing, orders, and UPI QR settings.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="admin-username" className="block text-xs font-semibold text-[#33231D]">
              Administrator Username
            </label>
            <input
              id="admin-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              className="w-full rounded-lg border border-[#33231D]/20 bg-[#FFF8ED]/50 px-3.5 py-2.5 text-sm text-[#33231D] focus:border-[#641E16] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="admin-password" className="block text-xs font-semibold text-[#33231D]">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              placeholder="Enter manager password"
              className="w-full rounded-lg border border-[#33231D]/20 bg-[#FFF8ED]/50 px-3.5 py-2.5 text-sm text-[#33231D] focus:border-[#641E16] focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-[#991B1B]">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-lg bg-[#641E16] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#4A140E]"
          >
            Sign In to Dashboard
          </button>
        </form>

        <div className="rounded-xl border border-[#33231D]/10 bg-[#FFF8ED] p-3.5 text-xs text-[#6B554B] space-y-1">
          <p className="font-semibold text-[#33231D]">Interactive Prototype Credentials</p>
          <p>
            Username: <span className="font-mono text-[#33231D]">admin</span> · Password:{' '}
            <span className="font-mono text-[#33231D]">TeluguAromas@2026</span>
          </p>
          <p className="text-[11px]">
            Production Java Spring Boot backend enforces BCrypt password hashing &amp; Spring Security RBAC in <span className="font-mono">/spring-boot-backend</span>.
          </p>
        </div>
      </div>
    </section>
  );
}
