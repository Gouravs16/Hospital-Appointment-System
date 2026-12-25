import React, { useMemo, useState } from 'react';
import { CalendarCheck } from 'lucide-react';
import type { Appointment, Department, Doctor } from '../types';
import { TOMORROW_ISO, formatDisplayDate, generateDoctorSlots } from '../utils/slots';
import { StatusBadge, appointmentTone } from '../components/StatusBadge';

interface AppointmentsViewProps {
  departments: Department[];
  doctors: Doctor[];
  appointments: Appointment[];
  onCreateBooking: (prefill: { doctorId: string; date: string; slot?: string }) => void;
  onSelectAppointment: (appointment: Appointment) => void;
}

export const AppointmentsView: React.FC<AppointmentsViewProps> = ({
  departments,
  doctors,
  appointments,
  onCreateBooking,
  onSelectAppointment,
}) => {
  const activeDoctors = useMemo(() => doctors.filter((d) => d.active), [doctors]);
  const [selectedDeptId, setSelectedDeptId] = useState<string>('all');
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>(activeDoctors[0]?.id || '');
  const [selectedDate, setSelectedDate] = useState<string>(TOMORROW_ISO);
  const [selectedSlot, setSelectedSlot] = useState<string>('09:30 AM');

  const filteredDoctors = useMemo(
    () =>
      selectedDeptId === 'all'
        ? activeDoctors
        : activeDoctors.filter((d) => d.departmentId === selectedDeptId),
    [activeDoctors, selectedDeptId]
  );

  const activeDoctor = useMemo(
    () =>
      filteredDoctors.find((d) => d.id === selectedDoctorId) || filteredDoctors[0],
    [filteredDoctors, selectedDoctorId]
  );

  const slots = useMemo(
    () => generateDoctorSlots(activeDoctor, selectedDate, appointments),
    [activeDoctor, selectedDate, appointments]
  );

  const effectiveSelectedSlot = useMemo(() => {
    const match = slots.find((s) => s.time === selectedSlot && s.available);
    if (match) return match.time;
    return slots.find((s) => s.available)?.time || '';
  }, [slots, selectedSlot]);

  const dateAppointments = useMemo(() => {
    return appointments
      .filter((a) => {
        if (a.date !== selectedDate) return false;
        if (selectedDeptId !== 'all' && a.departmentId !== selectedDeptId) return false;
        return true;
      })
      .sort((a, b) => a.slot.localeCompare(b.slot));
  }, [appointments, selectedDate, selectedDeptId]);

  const isDoctorBlocked = activeDoctor?.schedule.blockedDates.includes(selectedDate);

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-on-surface">
            Appointments &amp; Live Slots
          </h1>
          <p className="text-[14px] leading-[20px] text-on-surface-variant">
            Double-booking prevented via advisory slot locking and unique appointment index.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            activeDoctor &&
            onCreateBooking({
              doctorId: activeDoctor.id,
              date: selectedDate,
              slot: effectiveSelectedSlot || undefined,
            })
          }
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-on-primary text-[14px] font-semibold shrink-0 transition-colors hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 whitespace-nowrap"
        >
          <CalendarCheck className="h-[18px] w-[18px]" aria-hidden="true" />
          <span>Create booking</span>
        </button>
      </header>

      {/* Filters */}
      <section className="rounded-xl border border-outline-variant bg-surface-lowest p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-[12px] font-semibold leading-[16px] text-on-surface">Department</span>
          <select
            value={selectedDeptId}
            onChange={(e) => {
              const nextDept = e.target.value;
              setSelectedDeptId(nextDept);
              const firstDoc =
                nextDept === 'all'
                  ? activeDoctors[0]
                  : activeDoctors.find((d) => d.departmentId === nextDept);
              if (firstDoc) setSelectedDoctorId(firstDoc.id);
            }}
            className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
          >
            <option value="all">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-[12px] font-semibold leading-[16px] text-on-surface">Doctor</span>
          <select
            value={activeDoctor?.id || ''}
            onChange={(e) => setSelectedDoctorId(e.target.value)}
            className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
          >
            {filteredDoctors.map((doc) => (
              <option key={doc.id} value={doc.id}>
                {doc.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-[12px] font-semibold leading-[16px] text-on-surface">Date</span>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
          />
        </label>
      </section>

      {/* Live Slot Picker */}
      <article className="rounded-xl border border-outline-variant bg-surface-lowest p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-title text-[18px] font-semibold leading-[24px] text-on-surface">
            Available {activeDoctor?.schedule.slotDurationMinutes || 15}-minute slots ·{' '}
            {activeDoctor?.name || 'No doctor selected'}
          </h2>
          <StatusBadge label="Live slot lock" tone="success" />
        </div>

        {slots.length === 0 ? (
          <div className="rounded-lg border border-dashed border-outline-variant bg-surface-low px-4 py-8 text-center text-[14px] text-on-surface-variant">
            {isDoctorBlocked
              ? `${activeDoctor?.name} has marked ${formatDisplayDate(selectedDate)} as unavailable / leave.`
              : `No working hours configured for ${formatDisplayDate(selectedDate)}. Choose another date or adjust Doctor Availability.`}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
            {slots.map((slot) => {
              const isSelected = slot.available && slot.time === effectiveSelectedSlot;
              if (!slot.available) {
                return (
                  <button
                    key={slot.time}
                    type="button"
                    disabled
                    title={`Booked by ${slot.patientName || 'patient'} (${slot.appointmentToken || ''})`}
                    className="rounded-lg border border-outline-variant bg-surface-container px-3 py-2 font-mono text-[13px] font-medium text-on-surface-variant opacity-50 line-through tabular-nums cursor-not-allowed"
                  >
                    {slot.time}
                  </button>
                );
              }
              return (
                <button
                  key={slot.time}
                  type="button"
                  onClick={() => setSelectedSlot(slot.time)}
                  className={`rounded-lg border px-3 py-2 font-mono text-[13px] font-medium tabular-nums transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isSelected
                      ? 'border-primary bg-primary text-on-primary'
                      : 'border-outline-variant bg-surface-lowest text-on-surface hover:border-primary'
                  }`}
                >
                  {slot.time}
                </button>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-outline-variant text-[12px] text-on-surface-variant">
          <div className="flex items-center gap-4">
            <span>Selected: <strong className="font-mono text-on-surface">{effectiveSelectedSlot || 'None'}</strong></span>
            <span className="tabular-nums">
              {slots.filter((s) => s.available).length} open · {slots.filter((s) => !s.available).length} booked
            </span>
          </div>
          {activeDoctor && effectiveSelectedSlot && (
            <button
              type="button"
              onClick={() =>
                onCreateBooking({
                  doctorId: activeDoctor.id,
                  date: selectedDate,
                  slot: effectiveSelectedSlot,
                })
              }
              className="text-[13px] font-semibold text-primary hover:underline"
            >
              Book {effectiveSelectedSlot} now
            </button>
          )}
        </div>
      </article>

      {/* Booked Appointments for Selected Date */}
      <article className="rounded-xl border border-outline-variant bg-surface-lowest p-6 flex flex-col gap-4">
        <header className="flex items-center justify-between gap-2">
          <h2 className="font-title text-[16px] font-semibold text-on-surface">
            Scheduled on {formatDisplayDate(selectedDate)}
          </h2>
          <span className="text-[12px] text-on-surface-variant tabular-nums">
            {dateAppointments.length} {dateAppointments.length === 1 ? 'appointment' : 'appointments'}
          </span>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant text-on-surface-variant">
                <th className="py-2.5 pr-4 text-[12px] font-semibold">Token</th>
                <th className="py-2.5 pr-4 text-[12px] font-semibold">Slot</th>
                <th className="py-2.5 pr-4 text-[12px] font-semibold">Patient</th>
                <th className="py-2.5 pr-4 text-[12px] font-semibold">Doctor</th>
                <th className="py-2.5 pr-4 text-[12px] font-semibold">Source</th>
                <th className="py-2.5 text-[12px] font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {dateAppointments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[13px] text-on-surface-variant">
                    No appointments scheduled for {formatDisplayDate(selectedDate)} yet. Select an open slot above to create one.
                  </td>
                </tr>
              ) : (
                dateAppointments.slice(0, 15).map((apt) => (
                  <tr
                    key={apt.id}
                    onClick={() => onSelectAppointment(apt)}
                    className="cursor-pointer transition-colors hover:bg-surface-low"
                  >
                    <td className="py-3 pr-4 font-mono text-[13px] font-medium text-primary tabular-nums whitespace-nowrap">
                      {apt.token}
                    </td>
                    <td className="py-3 pr-4 font-mono text-[13px] text-on-surface tabular-nums whitespace-nowrap">
                      {apt.slot}
                    </td>
                    <td className="py-3 pr-4 text-[14px] text-on-surface whitespace-nowrap">
                      {apt.patientName}
                    </td>
                    <td className="py-3 pr-4 text-[14px] text-on-surface-variant whitespace-nowrap">
                      {apt.doctorName}
                    </td>
                    <td className="py-3 pr-4 text-[13px] text-on-surface-variant whitespace-nowrap">
                      {apt.source}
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
      </article>
    </div>
  );
};
