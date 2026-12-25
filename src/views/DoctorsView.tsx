import React, { useMemo, useState } from 'react';
import { Clock, Plus, X } from 'lucide-react';
import type { Department, Doctor, Hospital } from '../types';
import { formatINR } from '../utils/slots';
import { StatusBadge } from '../components/StatusBadge';

interface DoctorsViewProps {
  hospital: Hospital;
  departments: Department[];
  doctors: Doctor[];
  onAddDoctor: (input: Omit<Doctor, 'id' | 'hospitalId' | 'schedule'>) => void;
  onToggleActive: (doctorId: string, active: boolean) => void;
  onManageSchedule: (doctorId: string) => void;
}

export const DoctorsView: React.FC<DoctorsViewProps> = ({
  hospital,
  departments,
  doctors,
  onAddDoctor,
  onToggleActive,
  onManageSchedule,
}) => {
  const [deptFilter, setDeptFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [departmentId, setDepartmentId] = useState(departments[0]?.id || '');
  const [qualification, setQualification] = useState('MD');
  const [room, setRoom] = useState('OPD-110');
  const [fee, setFee] = useState('700');

  const deptNameMap = useMemo(
    () => new Map(departments.map((d) => [d.id, d.name])),
    [departments]
  );

  const filtered = useMemo(
    () =>
      deptFilter === 'all' ? doctors : doctors.filter((d) => d.departmentId === deptFilter),
    [doctors, deptFilter]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddDoctor({
      name: name.trim(),
      departmentId: departmentId || departments[0]?.id || '',
      qualification: qualification.trim() || 'MBBS, MD',
      room: room.trim() || 'OPD-101',
      consultationFee: Number(fee) || 600,
      active: true,
    });
    setName('');
    setModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-on-surface">
            Doctor Management
          </h1>
          <p className="text-[14px] leading-[20px] text-on-surface-variant">
            {doctors.filter((d) => d.active).length} active clinicians across {departments.length} departments.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-on-primary text-[14px] font-semibold shrink-0 hover:bg-primary-container whitespace-nowrap"
        >
          <Plus className="h-[18px] w-[18px]" aria-hidden="true" />
          <span>Add doctor</span>
        </button>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[13px] text-on-surface focus:border-primary focus:outline-none"
        >
          <option value="all">All Departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      <article className="rounded-xl border border-outline-variant bg-surface-lowest p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant text-on-surface-variant">
                <th className="py-2.5 pr-4 text-[12px] font-semibold">Doctor</th>
                <th className="py-2.5 pr-4 text-[12px] font-semibold">Department</th>
                <th className="py-2.5 pr-4 text-[12px] font-semibold">Room</th>
                <th className="py-2.5 pr-4 text-[12px] font-semibold text-right">Fee</th>
                <th className="py-2.5 pr-4 text-[12px] font-semibold">Slot</th>
                <th className="py-2.5 pr-4 text-[12px] font-semibold">Status</th>
                <th className="py-2.5 text-[12px] font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filtered.map((doc) => (
                <tr key={doc.id} className="hover:bg-surface-low/60 transition-colors">
                  <td className="py-3 pr-4">
                    <div className="text-[14px] font-medium text-on-surface">{doc.name}</div>
                    <div className="text-[12px] text-on-surface-variant">{doc.qualification}</div>
                  </td>
                  <td className="py-3 pr-4 text-[14px] text-on-surface-variant whitespace-nowrap">
                    {deptNameMap.get(doc.departmentId) || 'General'}
                  </td>
                  <td className="py-3 pr-4 font-mono text-[12px] text-on-surface-variant whitespace-nowrap">
                    {doc.room}
                  </td>
                  <td className="py-3 pr-4 font-mono text-[13px] font-medium text-on-surface text-right tabular-nums whitespace-nowrap">
                    {formatINR(doc.consultationFee, hospital.currencySymbol)}
                  </td>
                  <td className="py-3 pr-4 text-[13px] text-on-surface-variant whitespace-nowrap tabular-nums">
                    {doc.schedule.slotDurationMinutes} min
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap">
                    <StatusBadge
                      label={doc.active ? 'Active' : 'Inactive'}
                      tone={doc.active ? 'success' : 'neutral'}
                    />
                  </td>
                  <td className="py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onManageSchedule(doc.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-outline-variant bg-surface-lowest px-2.5 py-1.5 text-[12px] font-semibold text-primary hover:border-primary"
                      >
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        Schedule
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleActive(doc.id, !doc.active)}
                        className="rounded-lg border border-outline-variant bg-surface-lowest px-2.5 py-1.5 text-[12px] font-medium text-on-surface-variant hover:text-on-surface"
                      >
                        {doc.active ? 'Pause' : 'Activate'}
                      </button>
                    </div>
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
                Add clinician to roster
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
                <span className="text-[12px] font-semibold text-on-surface">Doctor name</span>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Dr. Rajeshwari Kulkarni"
                  className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-on-surface">Department</span>
                <select
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-on-surface">Qualification</span>
                <input
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                  className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold text-on-surface">OPD Room</span>
                  <input
                    value={room}
                    onChange={(e) => setRoom(e.target.value)}
                    className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold text-on-surface">Fee ({hospital.currencySymbol})</span>
                  <input
                    type="number"
                    min={0}
                    value={fee}
                    onChange={(e) => setFee(e.target.value)}
                    className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
                  />
                </label>
              </div>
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
                  Save doctor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
