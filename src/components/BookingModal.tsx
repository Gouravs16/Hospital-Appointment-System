import React, { useEffect, useMemo, useState } from 'react';
import { CalendarCheck, X } from 'lucide-react';
import type {
  Appointment,
  BookingSource,
  Department,
  Doctor,
  Hospital,
  Patient,
  PaymentMethod,
  PaymentStatus,
} from '../types';
import { TOMORROW_ISO, formatINR, generateDoctorSlots } from '../utils/slots';

interface BookingModalProps {
  open: boolean;
  onClose: () => void;
  hospital: Hospital;
  departments: Department[];
  doctors: Doctor[];
  patients: Patient[];
  appointments: Appointment[];
  initialDoctorId?: string;
  initialDate?: string;
  initialSlot?: string;
  initialPatientId?: string;
  onBook: (input: {
    doctorId: string;
    date: string;
    slot: string;
    patientId?: string;
    newPatientName?: string;
    newPatientPhone?: string;
    source: BookingSource;
    paymentStatus: PaymentStatus;
    paymentMethod?: PaymentMethod;
    notes?: string;
  }) => { ok: boolean; error?: string };
}

export const BookingModal: React.FC<BookingModalProps> = ({
  open,
  onClose,
  hospital,
  departments,
  doctors,
  patients,
  appointments,
  initialDoctorId,
  initialDate,
  initialSlot,
  initialPatientId,
  onBook,
}) => {
  const activeDoctors = useMemo(() => doctors.filter((d) => d.active), [doctors]);
  const [departmentId, setDepartmentId] = useState<string>('all');
  const [doctorId, setDoctorId] = useState<string>(initialDoctorId || activeDoctors[0]?.id || '');
  const [date, setDate] = useState<string>(initialDate || TOMORROW_ISO);
  const [slot, setSlot] = useState<string>(initialSlot || '');
  const [patientMode, setPatientMode] = useState<'existing' | 'new'>('existing');
  const [patientId, setPatientId] = useState<string>(initialPatientId || patients[0]?.id || '');
  const [newPatientName, setNewPatientName] = useState('');
  const [newPatientPhone, setNewPatientPhone] = useState('+91 ');
  const [source, setSource] = useState<BookingSource>('WhatsApp');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('Paid');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    const docId = initialDoctorId || activeDoctors[0]?.id || '';
    setDoctorId(docId);
    setDepartmentId('all');
    setDate(initialDate || TOMORROW_ISO);
    setSlot(initialSlot || '');
    setPatientMode(initialPatientId ? 'existing' : 'existing');
    setPatientId(initialPatientId || patients[0]?.id || '');
    setNewPatientName('');
    setNewPatientPhone('+91 ');
    setSource('WhatsApp');
    setPaymentStatus(hospital.requirePrepayment ? 'Pending link' : 'Paid');
    setPaymentMethod(hospital.requirePrepayment ? 'Razorpay Link' : 'UPI');
    setNotes('');
    setError('');
  }, [open, initialDoctorId, initialDate, initialSlot, initialPatientId, activeDoctors, patients, hospital.requirePrepayment]);

  const filteredDoctors = useMemo(
    () =>
      departmentId === 'all'
        ? activeDoctors
        : activeDoctors.filter((d) => d.departmentId === departmentId),
    [activeDoctors, departmentId]
  );

  const selectedDoctor = useMemo(
    () => doctors.find((d) => d.id === doctorId) || filteredDoctors[0],
    [doctors, doctorId, filteredDoctors]
  );

  const slots = useMemo(
    () => generateDoctorSlots(selectedDoctor, date, appointments),
    [selectedDoctor, date, appointments]
  );

  useEffect(() => {
    if (!open) return;
    if (slots.length === 0) {
      setSlot('');
      return;
    }
    const stillOpen = slots.find((s) => s.time === slot && s.available);
    if (!stillOpen) {
      const firstOpen = slots.find((s) => s.available);
      setSlot(firstOpen?.time || '');
    }
  }, [open, slots, slot]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoctor) {
      setError('Select a doctor.');
      return;
    }
    if (!slot) {
      setError('Select an available time slot.');
      return;
    }
    if (patientMode === 'new' && !newPatientName.trim()) {
      setError('Enter the new patient name.');
      return;
    }

    const result = onBook({
      doctorId: selectedDoctor.id,
      date,
      slot,
      patientId: patientMode === 'existing' ? patientId : undefined,
      newPatientName: patientMode === 'new' ? newPatientName : undefined,
      newPatientPhone: patientMode === 'new' ? newPatientPhone : undefined,
      source,
      paymentStatus,
      paymentMethod,
      notes,
    });

    if (!result.ok) {
      setError(result.error || 'Could not create booking.');
      return;
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-modal-title"
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-xl border border-outline-variant bg-surface-lowest shadow-xl"
      >
        <header className="flex items-center justify-between border-b border-outline-variant px-6 py-4">
          <div className="flex flex-col">
            <h2 id="booking-modal-title" className="font-title text-[18px] font-semibold text-on-surface">
              Book outpatient appointment
            </h2>
            <span className="text-[12px] text-on-surface-variant">
              {hospital.name} · Atomic slot lock active
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-on-surface-variant hover:bg-surface-low hover:text-on-surface"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold text-on-surface">Department</span>
              <select
                value={departmentId}
                onChange={(e) => {
                  const nextDept = e.target.value;
                  setDepartmentId(nextDept);
                  const firstDoc =
                    nextDept === 'all'
                      ? activeDoctors[0]
                      : activeDoctors.find((d) => d.departmentId === nextDept);
                  if (firstDoc) setDoctorId(firstDoc.id);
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
              <span className="text-[12px] font-semibold text-on-surface">Doctor</span>
              <select
                value={selectedDoctor?.id || ''}
                onChange={(e) => setDoctorId(e.target.value)}
                className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
              >
                {filteredDoctors.map((doc) => (
                  <option key={doc.id} value={doc.id}>
                    {doc.name} ({formatINR(doc.consultationFee, hospital.currencySymbol)})
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold text-on-surface">Appointment Date</span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold text-on-surface">Available Slot</span>
              <select
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
                className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 font-mono text-[13px] text-on-surface tabular-nums focus:border-primary focus:outline-none"
              >
                {slots.filter((s) => s.available).length === 0 && (
                  <option value="">No open slots on this date</option>
                )}
                {slots
                  .filter((s) => s.available)
                  .map((s) => (
                    <option key={s.time} value={s.time}>
                      {s.time}
                    </option>
                  ))}
              </select>
            </label>
          </div>

          {/* Patient Selection */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold text-on-surface">Patient</span>
              <div className="flex items-center gap-1 rounded-lg bg-surface-low p-0.5">
                <button
                  type="button"
                  onClick={() => setPatientMode('existing')}
                  className={`rounded-md px-2.5 py-1 text-[12px] font-semibold transition-colors ${
                    patientMode === 'existing'
                      ? 'bg-surface-lowest text-on-surface shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  Existing
                </button>
                <button
                  type="button"
                  onClick={() => setPatientMode('new')}
                  className={`rounded-md px-2.5 py-1 text-[12px] font-semibold transition-colors ${
                    patientMode === 'new'
                      ? 'bg-surface-lowest text-on-surface shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  New patient
                </button>
              </div>
            </div>

            {patientMode === 'existing' ? (
              <select
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                className="w-full rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · {p.phone}
                  </option>
                ))}
              </select>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Full name"
                  value={newPatientName}
                  onChange={(e) => setNewPatientName(e.target.value)}
                  className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
                />
                <input
                  type="tel"
                  placeholder="+91 98200 12345"
                  value={newPatientPhone}
                  onChange={(e) => setNewPatientPhone(e.target.value)}
                  className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold text-on-surface">Source</span>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value as BookingSource)}
                className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[13px] text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="WhatsApp">WhatsApp</option>
                <option value="Walk-in">Walk-in</option>
                <option value="Phone">Phone</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold text-on-surface">Payment</span>
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[13px] text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="Paid">Paid</option>
                <option value="Pending link">Pending link</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold text-on-surface">Method</span>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[13px] text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="UPI">UPI</option>
                <option value="Razorpay Link">Razorpay Link</option>
                <option value="Card">Card</option>
                <option value="Cash">Cash</option>
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-semibold text-on-surface">Clinical notes (optional)</span>
            <input
              type="text"
              placeholder="Reason for visit, follow-up instructions..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
            />
          </label>

          {error && (
            <p className="rounded-lg bg-error-container px-3 py-2 text-[13px] font-medium text-on-error-container" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center justify-between border-t border-outline-variant pt-4 gap-3">
            <div className="flex flex-col">
              <span className="text-[12px] text-on-surface-variant">Consultation fee</span>
              <span className="font-mono text-[15px] font-semibold text-on-surface tabular-nums">
                {selectedDoctor ? formatINR(selectedDoctor.consultationFee, hospital.currencySymbol) : '—'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-outline-variant bg-surface-lowest px-4 py-2 text-[14px] font-semibold text-on-surface hover:bg-surface-low"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-[14px] font-semibold text-on-primary hover:bg-primary-container transition-colors"
              >
                <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                Confirm booking
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
