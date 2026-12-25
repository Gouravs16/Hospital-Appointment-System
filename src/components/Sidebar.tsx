import React from 'react';
import {
  Building2,
  Calendar,
  Clock,
  CreditCard,
  Hospital as HospitalIcon,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Settings,
  Stethoscope,
  Users,
  Workflow,
  X,
} from 'lucide-react';
import type { Hospital, NavRoute, StaffAccount } from '../types';
import { StatusBadge } from './StatusBadge';

interface SidebarProps {
  activeRoute: NavRoute;
  onNavigate: (route: NavRoute) => void;
  activeHospital: Hospital;
  hospitals: Hospital[];
  currentUser: StaffAccount;
  onSwitchHospital: (hospitalId: string) => void;
  onSignOut: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  queuedRetriesCount: number;
}

const navItems: Array<{ route: NavRoute; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { route: 'dashboard', label: 'Hospital Dashboard', icon: LayoutDashboard },
  { route: 'appointments', label: 'Appointments', icon: Calendar },
  { route: 'patients', label: 'Patient Management', icon: Users },
  { route: 'doctors', label: 'Doctor Management', icon: Stethoscope },
  { route: 'departments', label: 'Departments', icon: Building2 },
  { route: 'availability', label: 'Doctor Availability', icon: Clock },
  { route: 'payments', label: 'Payments', icon: CreditCard },
  { route: 'whatsapp', label: 'WhatsApp Logs', icon: MessageSquare },
  { route: 'automation', label: 'Automation (n8n)', icon: Workflow },
  { route: 'settings', label: 'Hospital Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeRoute,
  onNavigate,
  activeHospital,
  hospitals,
  currentUser,
  onSwitchHospital,
  onSignOut,
  mobileOpen,
  onCloseMobile,
  queuedRetriesCount,
}) => {
  const sidebarContent = (
    <aside className="w-64 shrink-0 border-r border-outline-variant bg-surface-lowest flex flex-col justify-between min-h-full">
      <div className="flex flex-col">
        {/* Brand Header */}
        <div className="border-b border-outline-variant px-6 py-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onNavigate('dashboard');
              onCloseMobile();
            }}
            className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          >
            <HospitalIcon className="h-6 w-6 text-primary shrink-0" aria-hidden="true" />
            <div className="flex flex-col min-w-0">
              <span className="font-title text-[16px] font-semibold leading-[22px] text-primary whitespace-nowrap">
                CareFlow OS
              </span>
              <span className="text-[12px] leading-[16px] text-on-surface-variant truncate max-w-[160px]">
                {activeHospital.name}
              </span>
            </div>
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden rounded p-1.5 text-on-surface-variant hover:bg-surface-low"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Optional Super Admin Hospital Switcher */}
        {currentUser.role === 'Super Admin' && (
          <div className="border-b border-outline-variant px-4 py-3 bg-surface-low/60">
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-semibold text-on-surface-variant">
                Isolated Hospital Tenant
              </span>
              <select
                value={activeHospital.id}
                onChange={(e) => onSwitchHospital(e.target.value)}
                className="w-full rounded border border-outline-variant bg-surface-lowest px-2.5 py-1.5 text-[12px] font-medium text-on-surface focus:border-primary focus:outline-none"
              >
                {hospitals.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        {/* Navigation Links */}
        <nav aria-label="Hospital navigation" className="p-2 flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => {
                  onNavigate(item.route);
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  active
                    ? 'bg-primary text-on-primary font-semibold'
                    : 'text-on-surface-variant hover:bg-surface-low hover:text-on-surface font-normal'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                  <span className="text-[14px] leading-[20px] truncate">{item.label}</span>
                </span>
                {item.route === 'automation' && queuedRetriesCount > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                      active
                        ? 'bg-on-primary/20 text-on-primary'
                        : 'bg-warning-bg text-warning-fg'
                    }`}
                  >
                    {queuedRetriesCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Staff Footer */}
      <div className="border-t border-outline-variant p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-col min-w-0">
            <span className="text-[14px] font-semibold leading-[20px] text-on-surface truncate">
              {currentUser.name}
            </span>
            <span className="text-[12px] leading-[16px] text-on-surface-variant truncate">
              {currentUser.role}
            </span>
          </div>
          <StatusBadge label="RLS Active" tone="success" />
        </div>
        <button
          type="button"
          onClick={onSignOut}
          className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-outline-variant bg-surface-lowest px-3 py-1.5 text-[12px] font-semibold text-on-surface-variant hover:bg-surface-low hover:text-on-surface transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Switch staff / Sign out</span>
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <div className="hidden lg:flex lg:min-h-screen lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto shrink-0">
        {sidebarContent}
      </div>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full max-w-[85vw] overflow-y-auto">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
