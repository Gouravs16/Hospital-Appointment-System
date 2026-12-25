import React, { useState } from 'react';
import { Hospital as HospitalIcon, Info, KeyRound, Lock, Mail, ShieldCheck } from 'lucide-react';
import type { StaffAccount } from '../types';
import { StatusBadge } from '../components/StatusBadge';

interface StaffLoginViewProps {
  staffAccounts: StaffAccount[];
  onSignIn: (email: string, password: string, preset?: StaffAccount) => void;
}

export const StaffLoginView: React.FC<StaffLoginViewProps> = ({ staffAccounts, onSignIn }) => {
  const [email, setEmail] = useState('admin@citygeneral.org');
  const [password, setPassword] = useState('demo-access-2026');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Enter a valid hospital-issued staff email address.');
      return;
    }
    if (!password.trim()) {
      setError('Enter your password to access your workspace.');
      return;
    }
    setError('');
    onSignIn(email, password);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-surface">
      {/* Left Clinical Brand & Security Context Panel */}
      <aside className="lg:col-span-5 bg-primary text-on-primary p-8 lg:p-10 flex flex-col justify-between gap-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-on-primary/15 text-on-primary shrink-0">
            <HospitalIcon className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="flex flex-col">
            <span className="font-title text-[16px] font-semibold leading-[22px] text-on-primary">
              CareFlow Hospital OS
            </span>
            <span className="text-[12px] leading-[16px] text-on-primary-container">
              Multi-Hospital Automation
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-4 max-w-md">
          <h1 className="font-display text-[28px] lg:text-[36px] font-bold leading-[36px] lg:leading-[44px] tracking-[-0.5px] text-on-primary text-balance">
            Clinical scheduling, isolated by hospital.
          </h1>
          <p className="text-[16px] leading-[24px] text-on-primary-container text-pretty">
            Role-scoped access for Super Admins, Hospital Admins, Doctors, Receptionists, and Accounts Staff.
          </p>
        </div>

        <div className="flex flex-col gap-3 border-t border-on-primary/20 pt-6">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-[18px] w-[18px] text-on-primary-container shrink-0" aria-hidden="true" />
            <span className="text-[14px] leading-[20px] text-on-primary">
              Row-Level Security enforced on all 12 tables
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <Lock className="h-[18px] w-[18px] text-on-primary-container shrink-0" aria-hidden="true" />
            <span className="text-[14px] leading-[20px] text-on-primary-container">
              Public sign-ups disabled; staff provisioned by admin
            </span>
          </div>
        </div>
      </aside>

      {/* Right Sign-In Workspace */}
      <main className="lg:col-span-7 flex items-center justify-center p-6 lg:p-10 bg-surface">
        <div className="w-full max-w-md flex flex-col gap-6">
          <article className="rounded-xl border border-outline-variant bg-surface-lowest p-6 lg:p-8 shadow-sm flex flex-col gap-6">
            <header className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-[22px] font-semibold leading-[28px] text-on-surface">
                  Sign in to your hospital
                </h2>
                <StatusBadge label="Phase 1" tone="secondary" />
              </div>
              <p className="text-[14px] leading-[20px] text-on-surface-variant">
                Enter your hospital-issued staff credentials to access your role workspace.
              </p>
            </header>

            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-outline-variant bg-surface-low px-4 py-3 text-on-surface"
            >
              <Info className="h-[18px] w-[18px] text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <span className="text-[12px] leading-[17px] text-on-surface flex-1">
                Local Demo Mode is active — sign in with the pre-filled account or choose any staff role below. Data persists locally in your browser.
              </span>
            </div>

            <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold leading-[16px] tracking-[0.2px] text-on-surface">
                  Work email
                </span>
                <div className="relative flex items-center">
                  <Mail
                    className="pointer-events-none absolute left-3 h-4 w-4 text-on-surface-variant"
                    aria-hidden="true"
                  />
                  <input
                    type="email"
                    name="email"
                    required
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@citygeneral.org"
                    className="w-full rounded-lg border border-outline-variant bg-surface-lowest pl-10 pr-3 py-2.5 text-[14px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </label>

              <label className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-semibold leading-[16px] tracking-[0.2px] text-on-surface">
                    Password
                  </span>
                  <span className="text-[12px] text-on-surface-variant">
                    Managed by Hospital Admin
                  </span>
                </div>
                <div className="relative flex items-center">
                  <KeyRound
                    className="pointer-events-none absolute left-3 h-4 w-4 text-on-surface-variant"
                    aria-hidden="true"
                  />
                  <input
                    type="password"
                    name="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-lg border border-outline-variant bg-surface-lowest pl-10 pr-3 py-2.5 text-[14px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </label>

              {error && (
                <p className="text-[12px] font-medium text-error" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="mt-1 w-full inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-on-primary text-[14px] font-semibold transition-colors duration-150 hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                Sign in to workspace
              </button>
            </form>

            {/* Quick demo role switcher */}
            <div className="flex flex-col gap-2 pt-1">
              <span className="text-[12px] font-semibold text-on-surface-variant">
                Quick-sign in by role
              </span>
              <div className="flex flex-wrap gap-1.5">
                {staffAccounts.map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => onSignIn(acc.email, 'demo', acc)}
                    className="rounded-lg border border-outline-variant bg-surface-low px-2.5 py-1 text-[12px] font-medium text-on-surface hover:border-primary hover:text-primary transition-colors whitespace-nowrap"
                  >
                    {acc.role}
                  </button>
                ))}
              </div>
            </div>

            <footer className="border-t border-outline-variant pt-4 flex items-center justify-between gap-2">
              <span className="text-[12px] text-on-surface-variant">
                Need access? Contact your Hospital Admin.
              </span>
              <span className="font-mono text-[13px] font-medium text-on-surface-variant tabular-nums">
                v1.0-p1
              </span>
            </footer>
          </article>
        </div>
      </main>
    </div>
  );
};
