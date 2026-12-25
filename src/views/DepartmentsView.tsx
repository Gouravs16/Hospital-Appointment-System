import React, { useMemo, useState } from 'react';
import { Plus, X } from 'lucide-react';
import type { Appointment, Department, Doctor } from '../types';
import { TODAY_ISO } from '../utils/slots';
import { StatusBadge } from '../components/StatusBadge';

interface DepartmentsViewProps {
  departments: Department[];
  doctors: Doctor[];
  appointments: Appointment[];
  onAddDepartment: (input: Omit<Department, 'id' | 'hospitalId'>) => void;
}

export const DepartmentsView: React.FC<DepartmentsViewProps> = ({
  departments,
  doctors,
  appointments,
  onAddDepartment,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [floor, setFloor] = useState('Floor 3 · Wing B');
  const [headDoctorName, setHeadDoctorName] = useState('');

  const doctorCounts = useMemo(() => {
    const map = new Map<string, number>();
    doctors.forEach((d) => {
      if (d.active) map.set(d.departmentId, (map.get(d.departmentId) || 0) + 1);
    });
    return map;
  }, [doctors]);

  const queueCounts = useMemo(() => {
    const map = new Map<string, number>();
    appointments.forEach((a) => {
      if (a.date === TODAY_ISO && a.status !== 'Cancelled') {
        map.set(a.departmentId, (map.get(a.departmentId) || 0) + 1);
      }
    });
    return map;
  }, [appointments]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddDepartment({
      name: name.trim(),
      floor: floor.trim() || 'Floor 1',
      headDoctorName: headDoctorName.trim() || 'Assigned Lead',
      active: true,
    });
    setName('');
    setHeadDoctorName('');
    setModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-on-surface">
            Departments
          </h1>
          <p className="text-[14px] leading-[20px] text-on-surface-variant">
            Clinical units, OPD wings, assigned specialists, and today&apos;s queue load.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-on-primary text-[14px] font-semibold shrink-0 hover:bg-primary-container whitespace-nowrap"
        >
          <Plus className="h-[18px] w-[18px]" aria-hidden="true" />
          <span>Add department</span>
        </button>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {departments.map((dept) => (
          <article
            key={dept.id}
            className="rounded-xl border border-outline-variant bg-surface-lowest p-6 flex flex-col justify-between gap-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-title text-[18px] font-semibold text-on-surface">
                  {dept.name}
                </h2>
                <p className="text-[13px] text-on-surface-variant mt-0.5">{dept.floor}</p>
              </div>
              <StatusBadge label={dept.active ? 'Active' : 'Paused'} tone={dept.active ? 'success' : 'neutral'} />
            </div>

            <div className="border-t border-outline-variant pt-4 flex items-center justify-between text-[13px]">
              <span className="text-on-surface-variant">Lead: <strong className="text-on-surface font-medium">{dept.headDoctorName}</strong></span>
            </div>

            <div className="flex items-center gap-4 text-[13px] text-on-surface-variant tabular-nums">
              <span><strong className="font-mono text-on-surface">{doctorCounts.get(dept.id) || 0}</strong> active doctors</span>
              <span aria-hidden="true">·</span>
              <span><strong className="font-mono text-primary">{queueCounts.get(dept.id) || 0}</strong> visits today</span>
            </div>
          </article>
        ))}
      </section>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45">
          <div className="w-full max-w-md rounded-xl border border-outline-variant bg-surface-lowest shadow-xl">
            <header className="flex items-center justify-between border-b border-outline-variant px-6 py-4">
              <h2 className="font-title text-[18px] font-semibold text-on-surface">
                Add clinical department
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
                <span className="text-[12px] font-semibold text-on-surface">Department name</span>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Endocrinology"
                  className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-on-surface">Floor / Wing</span>
                <input
                  value={floor}
                  onChange={(e) => setFloor(e.target.value)}
                  className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-on-surface">Head of department</span>
                <input
                  value={headDoctorName}
                  onChange={(e) => setHeadDoctorName(e.target.value)}
                  placeholder="Dr. Lead Name"
                  className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
                />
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
                  Create department
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
