import React, { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import type { Appointment, Department, Doctor, Hospital } from '../types';
import { TODAY_ISO, formatDisplayDate, formatINR } from '../utils/slots';
import { StatusBadge, appointmentTone } from '../components/StatusBadge';

interface DashboardViewProps {
  hospital: Hospital;
  appointments: Appointment[];
  doctors: Doctor[];
  departments: Department[];
  onOpenBooking: () => void;
  onSelectAppointment: (appointment: Appointment) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  hospital,
  appointments,
  doctors,
  departments,
  onOpenBooking,
  onSelectAppointment,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [deptFilter, setDeptFilter] = useState<string>('all');
  const [showAllRows, setShowAllRows] = useState(false);

  const todayAppointments = useMemo(
    () => appointments.filter((a) => a.date === TODAY_ISO && a.status !== 'Cancelled'),
    [appointments]
  );

  const whatsappBookedCount = useMemo(
    () => todayAppointments.filter((a) => a.source === 'WhatsApp').length,
    [todayAppointments]
  );

  const activeDoctorsCount = useMemo(
    () => doctors.filter((d) => d.active).length,
    [doctors]
  );

  const remindersSentCount = useMemo(
    () => todayAppointments.filter((a) => a.reminder24hSent).length,
    [todayAppointments]
  );

  const paidTotal = useMemo(
    () =>
      todayAppointments
        .filter((a) => a.paymentStatus === 'Paid')
        .reduce((acc, a) => acc + a.fee, 0),
    [todayAppointments]
  );

  const pendingLinksCount = useMemo(
    () => todayAppointments.filter((a) => a.paymentStatus === 'Pending link').length,
    [todayAppointments]
  );

  const filteredQueue = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return todayAppointments.filter((a) => {
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (deptFilter !== 'all' && a.departmentId !== deptFilter) return false;
      if (!q) return true;
      return (
        a.token.toLowerCase().includes(q) ||
        a.patientName.toLowerCase().includes(q) ||
        a.doctorName.toLowerCase().includes(q) ||
        a.departmentName.toLowerCase().includes(q)
      );
    });
  }, [todayAppointments, searchQuery, statusFilter, deptFilter]);

  const displayedQueue = showAllRows ? filteredQueue : filteredQueue.slice(0, 8);

  const deptBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    departments.forEach((d) => counts.set(d.name, 0));
    todayAppointments.forEach((a) => {
      counts.set(a.departmentName, (counts.get(a.departmentName) || 0) + 1);
    });
    const list = Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
    const max = Math.max(1, ...list.map((l) => l.count));
    return { list, max };
  }, [departments, todayAppointments]);

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-on-surface">
            Hospital Dashboard
          </h1>
          <p className="text-[14px] leading-[20px] text-on-surface-variant">
            Live outpatient queue, doctor utilization, and WhatsApp booking automation for {hospital.name}.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenBooking}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-on-primary text-[14px] font-semibold shrink-0 transition-colors hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 whitespace-nowrap"
        >
          <Plus className="h-[18px] w-[18px]" aria-hidden="true" />
          <span>Book appointment</span>
        </button>
      </header>

      {/* KPI Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <article className="h-full rounded-xl border border-outline-variant bg-surface-lowest p-6 flex flex-col justify-between gap-2">
          <span className="text-[12px] font-semibold leading-[16px] tracking-[0.2px] text-on-surface-variant">
            Today&apos;s appointments
          </span>
          <span className="font-display text-[32px] lg:text-[36px] font-bold leading-[44px] tracking-[-0.5px] text-on-surface tabular-nums">
            {todayAppointments.length}
          </span>
          <span className="text-[12px] leading-[16px] text-success font-medium">
            {whatsappBookedCount} booked via WhatsApp
          </span>
        </article>

        <article className="h-full rounded-xl border border-outline-variant bg-surface-lowest p-6 flex flex-col justify-between gap-2">
          <span className="text-[12px] font-semibold leading-[16px] tracking-[0.2px] text-on-surface-variant">
            Active doctors
          </span>
          <span className="font-display text-[32px] lg:text-[36px] font-bold leading-[44px] tracking-[-0.5px] text-on-surface tabular-nums">
            {activeDoctorsCount}
          </span>
          <span className="text-[12px] leading-[16px] text-on-surface-variant">
            Across {departments.length} departments
          </span>
        </article>

        <article className="h-full rounded-xl border border-outline-variant bg-surface-lowest p-6 flex flex-col justify-between gap-2">
          <span className="text-[12px] font-semibold leading-[16px] tracking-[0.2px] text-on-surface-variant">
            24h reminders sent
          </span>
          <span className="font-display text-[32px] lg:text-[36px] font-bold leading-[44px] tracking-[-0.5px] text-on-surface tabular-nums">
            {remindersSentCount}
          </span>
          <span className="text-[12px] leading-[16px] text-on-surface-variant">
            WF06 delivery rate 97.5%
          </span>
        </article>

        <article className="h-full rounded-xl border border-outline-variant bg-surface-lowest p-6 flex flex-col justify-between gap-2">
          <span className="text-[12px] font-semibold leading-[16px] tracking-[0.2px] text-on-surface-variant">
            Paid consultations
          </span>
          <span className="font-display text-[32px] lg:text-[36px] font-bold leading-[44px] tracking-[-0.5px] text-on-surface tabular-nums">
            {formatINR(paidTotal, hospital.currencySymbol)}
          </span>
          <span className="text-[12px] leading-[16px] text-on-surface-variant">
            {pendingLinksCount} pending payment {pendingLinksCount === 1 ? 'link' : 'links'}
          </span>
        </article>
      </section>

      {/* Today's Outpatient Queue Table */}
      <article className="rounded-xl border border-outline-variant bg-surface-lowest p-6 flex flex-col gap-4">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-title text-[18px] font-semibold leading-[24px] text-on-surface">
              Today&apos;s outpatient queue
            </h2>
            <p className="text-[12px] leading-[16px] text-on-surface-variant">
              Isolated to {hospital.name}
            </p>
          </div>
          <span className="font-mono text-[13px] font-medium text-primary tabular-nums">
            {formatDisplayDate(TODAY_ISO)}
          </span>
        </header>

        {/* Queue Filters */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-on-surface-variant"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search token, patient, or doctor..."
              className="w-full rounded-lg border border-outline-variant bg-surface-lowest pl-9 pr-3 py-2 text-[13px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
            />
          </div>
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            aria-label="Filter queue by department"
            className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[13px] text-on-surface focus:border-primary focus:outline-none"
          >
            <option value="all">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter queue by status"
            className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[13px] text-on-surface focus:border-primary focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="Checked in">Checked in</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Pending payment">Pending payment</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant text-on-surface-variant">
                <th className="py-2.5 pr-4 text-[12px] font-semibold leading-[16px]">Token</th>
                <th className="py-2.5 pr-4 text-[12px] font-semibold leading-[16px]">Patient</th>
                <th className="py-2.5 pr-4 text-[12px] font-semibold leading-[16px]">Doctor</th>
                <th className="py-2.5 pr-4 text-[12px] font-semibold leading-[16px]">Department</th>
                <th className="py-2.5 pr-4 text-[12px] font-semibold leading-[16px]">Slot</th>
                <th className="py-2.5 text-[12px] font-semibold leading-[16px]">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {displayedQueue.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[13px] text-on-surface-variant">
                    No outpatient appointments match your current filter.
                  </td>
                </tr>
              ) : (
                displayedQueue.map((apt) => (
                  <tr
                    key={apt.id}
                    onClick={() => onSelectAppointment(apt)}
                    className="cursor-pointer transition-colors hover:bg-surface-low"
                  >
                    <td className="py-3 pr-4 font-mono text-[13px] font-medium text-primary tabular-nums whitespace-nowrap">
                      {apt.token}
                    </td>
                    <td className="py-3 pr-4 text-[14px] text-on-surface whitespace-nowrap">
                      {apt.patientName}
                    </td>
                    <td className="py-3 pr-4 text-[14px] text-on-surface whitespace-nowrap">
                      {apt.doctorName}
                    </td>
                    <td className="py-3 pr-4 text-[14px] text-on-surface-variant whitespace-nowrap">
                      {apt.departmentName}
                    </td>
                    <td className="py-3 pr-4 text-[14px] text-on-surface tabular-nums whitespace-nowrap">
                      {apt.slot}
                    </td>
                    <td className="py-3 whitespace-nowrap">
                      <StatusBadge label={apt.status} tone={appointmentTone(apt.status)} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {filteredQueue.length > 8 && (
          <div className="flex items-center justify-between border-t border-outline-variant pt-3">
            <span className="text-[12px] text-on-surface-variant tabular-nums">
              Showing {displayedQueue.length} of {filteredQueue.length} appointments today
            </span>
            <button
              type="button"
              onClick={() => setShowAllRows((prev) => !prev)}
              className="text-[13px] font-semibold text-primary hover:underline"
            >
              {showAllRows ? 'Show compact queue' : `View all ${filteredQueue.length} appointments`}
            </button>
          </div>
        )}
      </article>

      {/* Department Load Strip */}
      <article className="rounded-xl border border-outline-variant bg-surface-lowest p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-title text-[16px] font-semibold text-on-surface">
            Department load today
          </h2>
          <span className="text-[12px] text-on-surface-variant tabular-nums">
            {todayAppointments.length} total visits
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4">
          {deptBreakdown.list.map((item) => {
            const pct = Math.round((item.count / deptBreakdown.max) * 100);
            return (
              <div key={item.name} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="font-medium text-on-surface">{item.name}</span>
                  <span className="font-mono text-[12px] text-on-surface-variant tabular-nums">
                    {item.count} visits
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-surface-container overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-200"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </article>
    </div>
  );
};
