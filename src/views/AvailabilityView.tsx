import React, { useEffect, useState } from 'react';
import { CalendarOff, Plus, Save, X } from 'lucide-react';
import type { Doctor, DoctorSchedule } from '../types';
import { formatDisplayDate } from '../utils/slots';

interface AvailabilityViewProps {
  doctors: Doctor[];
  initialDoctorId?: string;
  onUpdateSchedule: (doctorId: string, schedule: DoctorSchedule) => void;
}

const dayLabels = [
  { day: 1, label: 'Mon' },
  { day: 2, label: 'Tue' },
  { day: 3, label: 'Wed' },
  { day: 4, label: 'Thu' },
  { day: 5, label: 'Fri' },
  { day: 6, label: 'Sat' },
  { day: 0, label: 'Sun' },
];

export const AvailabilityView: React.FC<AvailabilityViewProps> = ({
  doctors,
  initialDoctorId,
  onUpdateSchedule,
}) => {
  const [selectedDoctorId, setSelectedDoctorId] = useState(
    initialDoctorId || doctors[0]?.id || ''
  );
  const selectedDoctor =
    doctors.find((d) => d.id === selectedDoctorId) || doctors[0];

  const [draft, setDraft] = useState<DoctorSchedule>(
    selectedDoctor?.schedule || {
      workingDays: [1, 2, 3, 4, 5, 6],
      startTime: '09:00',
      endTime: '13:30',
      breakStart: '11:30',
      breakEnd: '11:45',
      slotDurationMinutes: 15,
      blockedDates: [],
    }
  );
  const [newBlockedDate, setNewBlockedDate] = useState('2026-12-28');

  useEffect(() => {
    if (initialDoctorId) {
      setSelectedDoctorId(initialDoctorId);
    }
  }, [initialDoctorId]);

  useEffect(() => {
    if (selectedDoctor) {
      setDraft({ ...selectedDoctor.schedule });
    }
  }, [selectedDoctor]);

  const toggleDay = (day: number) => {
    setDraft((prev) => ({
      ...prev,
      workingDays: prev.workingDays.includes(day)
        ? prev.workingDays.filter((d) => d !== day)
        : [...prev.workingDays, day],
    }));
  };

  const addBlockedDate = () => {
    if (!newBlockedDate || draft.blockedDates.includes(newBlockedDate)) return;
    setDraft((prev) => ({
      ...prev,
      blockedDates: [...prev.blockedDates, newBlockedDate].sort(),
    }));
  };

  const removeBlockedDate = (date: string) => {
    setDraft((prev) => ({
      ...prev,
      blockedDates: prev.blockedDates.filter((d) => d !== date),
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoctor) return;
    onUpdateSchedule(selectedDoctor.id, draft);
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-headline text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-on-surface">
          Doctor Availability
        </h1>
        <p className="text-[14px] leading-[20px] text-on-surface-variant">
          Configure weekly working hours, break windows, slot duration, and leave dates. Changes update the live slot picker immediately.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 rounded-xl border border-outline-variant bg-surface-lowest p-3 flex flex-col gap-1 max-h-[540px] overflow-y-auto">
          {doctors.map((doc) => {
            const active = doc.id === selectedDoctor?.id;
            return (
              <button
                key={doc.id}
                type="button"
                onClick={() => setSelectedDoctorId(doc.id)}
                className={`w-full text-left rounded-lg px-3.5 py-2.5 transition-colors ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'hover:bg-surface-low text-on-surface'
                }`}
              >
                <div className="text-[14px] font-semibold leading-tight">{doc.name}</div>
                <div
                  className={`text-[12px] mt-0.5 tabular-nums ${
                    active ? 'text-on-primary-container' : 'text-on-surface-variant'
                  }`}
                >
                  {doc.schedule.startTime}–{doc.schedule.endTime} · {doc.schedule.slotDurationMinutes} min slots
                </div>
              </button>
            );
          })}
        </aside>

        {selectedDoctor && (
          <form
            onSubmit={handleSave}
            className="lg:col-span-8 rounded-xl border border-outline-variant bg-surface-lowest p-6 flex flex-col gap-6"
          >
            <div className="border-b border-outline-variant pb-4">
              <h2 className="font-headline text-[20px] font-semibold text-on-surface">
                {selectedDoctor.name}
              </h2>
              <p className="text-[13px] text-on-surface-variant">
                {selectedDoctor.qualification} · {selectedDoctor.room}
              </p>
            </div>

            {/* Working Days */}
            <div className="flex flex-col gap-2">
              <span className="text-[12px] font-semibold text-on-surface">Working days</span>
              <div className="flex flex-wrap gap-2">
                {dayLabels.map(({ day, label }) => {
                  const active = draft.workingDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleDay(day)}
                      className={`rounded-lg border px-3.5 py-2 text-[13px] font-semibold transition-colors ${
                        active
                          ? 'border-primary bg-primary text-on-primary'
                          : 'border-outline-variant bg-surface-lowest text-on-surface-variant hover:border-primary'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Hours & Slot Duration */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-on-surface">Shift start</span>
                <input
                  type="time"
                  value={draft.startTime}
                  onChange={(e) => setDraft((p) => ({ ...p, startTime: e.target.value }))}
                  className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 font-mono text-[13px] text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-on-surface">Shift end</span>
                <input
                  type="time"
                  value={draft.endTime}
                  onChange={(e) => setDraft((p) => ({ ...p, endTime: e.target.value }))}
                  className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 font-mono text-[13px] text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-on-surface">Slot duration</span>
                <select
                  value={draft.slotDurationMinutes}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      slotDurationMinutes: Number(e.target.value) as 15 | 20 | 30,
                    }))
                  }
                  className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
                >
                  <option value={15}>15 minutes</option>
                  <option value={20}>20 minutes</option>
                  <option value={30}>30 minutes</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-on-surface">Break start</span>
                <input
                  type="time"
                  value={draft.breakStart}
                  onChange={(e) => setDraft((p) => ({ ...p, breakStart: e.target.value }))}
                  className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 font-mono text-[13px] text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-on-surface">Break end</span>
                <input
                  type="time"
                  value={draft.breakEnd}
                  onChange={(e) => setDraft((p) => ({ ...p, breakEnd: e.target.value }))}
                  className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 font-mono text-[13px] text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
            </div>

            {/* Leave / Blocked Dates */}
            <div className="flex flex-col gap-3 border-t border-outline-variant pt-4">
              <div className="flex items-center gap-2">
                <CalendarOff className="h-4 w-4 text-on-surface-variant" aria-hidden="true" />
                <span className="text-[12px] font-semibold text-on-surface">Blocked / leave dates</span>
              </div>
              <div className="flex flex-wrap gap-2 items-center">
                <input
                  type="date"
                  value={newBlockedDate}
                  onChange={(e) => setNewBlockedDate(e.target.value)}
                  className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[13px] text-on-surface focus:border-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addBlockedDate}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[13px] font-semibold text-on-surface hover:bg-surface-low"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Block date
                </button>
              </div>
              {draft.blockedDates.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {draft.blockedDates.map((d) => (
                    <span
                      key={d}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-warning-bg px-3 py-1 text-[12px] font-semibold text-warning-fg"
                    >
                      {formatDisplayDate(d)}
                      <button
                        type="button"
                        onClick={() => removeBlockedDate(d)}
                        className="hover:opacity-70"
                        aria-label={`Remove blocked date ${d}`}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end border-t border-outline-variant pt-4">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-[14px] font-semibold text-on-primary hover:bg-primary-container transition-colors"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                Save schedule
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
