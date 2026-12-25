import React, { useMemo, useState } from 'react';
import { CalendarPlus, Plus, Search, X } from 'lucide-react';
import type { Appointment, Patient } from '../types';
import { formatDisplayDate } from '../utils/slots';
import { StatusBadge } from '../components/StatusBadge';

interface PatientsViewProps {
  patients: Patient[];
  appointments: Appointment[];
  onAddPatient: (input: Omit<Patient, 'id' | 'hospitalId' | 'lastVisitDate'>) => void;
  onBookForPatient: (patientId: string) => void;
}

export const PatientsView: React.FC<PatientsViewProps> = ({
  patients,
  appointments,
  onAddPatient,
  onBookForPatient,
}) => {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+91 ');
  const [age, setAge] = useState('32');
  const [gender, setGender] = useState<Patient['gender']>('Female');
  const [whatsappOptIn, setWhatsappOptIn] = useState(true);
  const [notes, setNotes] = useState('');

  const visitCounts = useMemo(() => {
    const map = new Map<string, number>();
    appointments.forEach((a) => {
      if (a.status !== 'Cancelled') {
        map.set(a.patientId, (map.get(a.patientId) || 0) + 1);
      }
    });
    return map;
  }, [appointments]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter(
      (p) => p.name.toLowerCase().includes(q) || p.phone.toLowerCase().includes(q)
    );
  }, [patients, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddPatient({
      name: name.trim(),
      phone: phone.trim() || '+91 98200 00000',
      age: Number(age) || 30,
      gender,
      whatsappOptIn,
      notes: notes.trim() || undefined,
    });
    setName('');
    setPhone('+91 ');
    setAge('32');
    setNotes('');
    setModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-on-surface">
            Patient Management
          </h1>
          <p className="text-[14px] leading-[20px] text-on-surface-variant">
            {patients.length} registered patients with WhatsApp consent and visit history.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-on-primary text-[14px] font-semibold shrink-0 hover:bg-primary-container whitespace-nowrap"
        >
          <Plus className="h-[18px] w-[18px]" aria-hidden="true" />
          <span>Add patient</span>
        </button>
      </header>

      <article className="rounded-xl border border-outline-variant bg-surface-lowest p-6 flex flex-col gap-4">
        <div className="relative max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-on-surface-variant"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by patient name or phone..."
            className="w-full rounded-lg border border-outline-variant bg-surface-lowest pl-9 pr-3 py-2 text-[13px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant text-on-surface-variant">
                <th className="py-2.5 pr-4 text-[12px] font-semibold">Patient</th>
                <th className="py-2.5 pr-4 text-[12px] font-semibold">Phone</th>
                <th className="py-2.5 pr-4 text-[12px] font-semibold">Age / Gender</th>
                <th className="py-2.5 pr-4 text-[12px] font-semibold">Last Visit</th>
                <th className="py-2.5 pr-4 text-[12px] font-semibold text-right">Visits</th>
                <th className="py-2.5 pr-4 text-[12px] font-semibold">WhatsApp</th>
                <th className="py-2.5 text-[12px] font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filtered.slice(0, 20).map((p) => (
                <tr key={p.id} className="hover:bg-surface-low/60 transition-colors">
                  <td className="py-3 pr-4">
                    <div className="text-[14px] font-medium text-on-surface">{p.name}</div>
                    {p.notes && (
                      <div className="text-[12px] text-on-surface-variant truncate max-w-[240px]">
                        {p.notes}
                      </div>
                    )}
                  </td>
                  <td className="py-3 pr-4 font-mono text-[12px] text-on-surface-variant tabular-nums whitespace-nowrap">
                    {p.phone}
                  </td>
                  <td className="py-3 pr-4 text-[13px] text-on-surface-variant whitespace-nowrap tabular-nums">
                    {p.age} · {p.gender}
                  </td>
                  <td className="py-3 pr-4 text-[13px] text-on-surface-variant whitespace-nowrap tabular-nums">
                    {formatDisplayDate(p.lastVisitDate)}
                  </td>
                  <td className="py-3 pr-4 font-mono text-[13px] text-on-surface text-right tabular-nums">
                    {visitCounts.get(p.id) || 0}
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap">
                    <StatusBadge
                      label={p.whatsappOptIn ? 'Opted in' : 'Opted out'}
                      tone={p.whatsappOptIn ? 'success' : 'neutral'}
                    />
                  </td>
                  <td className="py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onBookForPatient(p.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-lowest px-2.5 py-1.5 text-[12px] font-semibold text-primary hover:border-primary"
                    >
                      <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                      Book
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45">
          <div className="w-full max-w-md rounded-xl border border-outline-variant bg-surface-lowest shadow-xl">
            <header className="flex items-center justify-between border-b border-outline-variant px-6 py-4">
              <h2 className="font-title text-[18px] font-semibold text-on-surface">
                Register new patient
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-on-surface-variant hover:bg-surface-low"
              >
                <X className="h-5 w-5" />
              </button>
            </header>
            <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-on-surface">Full name</span>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Kavita Deshmukh"
                  className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-on-surface">WhatsApp phone</span>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold text-on-surface">Age</span>
                  <input
                    type="number"
                    min={0}
                    max={120}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold text-on-surface">Gender</span>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as Patient['gender'])}
                    className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </label>
              </div>
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-on-surface">Notes (optional)</span>
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Allergies, preferred language..."
                  className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex items-center gap-2 text-[13px] text-on-surface">
                <input
                  type="checkbox"
                  checked={whatsappOptIn}
                  onChange={(e) => setWhatsappOptIn(e.target.checked)}
                  className="rounded border-outline-variant text-primary"
                />
                Opted in for WhatsApp appointment reminders
              </label>
              <div className="flex justify-end gap-2 pt-2 border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-outline-variant px-4 py-2 text-[13px] font-semibold text-on-surface hover:bg-surface-low"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-primary px-4 py-2 text-[13px] font-semibold text-on-primary hover:bg-primary-container"
                >
                  Save patient
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
