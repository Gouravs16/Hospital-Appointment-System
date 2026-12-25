import type { Appointment, Doctor } from '../types';

export const TODAY_ISO = '2026-12-25';
export const TOMORROW_ISO = '2026-12-26';

export function formatMinutesTo12Hour(totalMinutes: number): string {
  const hours24 = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${String(hours12).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${period}`;
}

export function parseTimeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3) return isoDate;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatINR(amount: number, symbol = '₹'): string {
  return `${symbol}${amount.toLocaleString('en-IN')}`;
}

export function generateDoctorSlots(
  doctor: Doctor | undefined,
  dateIso: string,
  appointments: Appointment[],
  excludeAppointmentId?: string
): Array<{
  time: string;
  available: boolean;
  reason?: 'booked' | 'blocked';
  appointmentToken?: string;
  patientName?: string;
}> {
  if (!doctor || !doctor.active) return [];

  const [y, m, d] = dateIso.split('-').map(Number);
  const dayOfWeek = new Date(y, (m || 1) - 1, d || 1).getDay();

  if (doctor.schedule.blockedDates.includes(dateIso)) {
    return [];
  }

  if (!doctor.schedule.workingDays.includes(dayOfWeek)) {
    return [];
  }

  const start = parseTimeToMinutes(doctor.schedule.startTime);
  const end = parseTimeToMinutes(doctor.schedule.endTime);
  const breakStart = parseTimeToMinutes(doctor.schedule.breakStart);
  const breakEnd = parseTimeToMinutes(doctor.schedule.breakEnd);
  const step = doctor.schedule.slotDurationMinutes;

  const bookedMap = new Map<string, Appointment>();
  for (const apt of appointments) {
    if (
      apt.doctorId === doctor.id &&
      apt.date === dateIso &&
      apt.status !== 'Cancelled' &&
      apt.id !== excludeAppointmentId
    ) {
      bookedMap.set(apt.slot, apt);
    }
  }

  const slots: Array<{
    time: string;
    available: boolean;
    reason?: 'booked' | 'blocked';
    appointmentToken?: string;
    patientName?: string;
  }> = [];

  for (let mins = start; mins < end; mins += step) {
    if (mins >= breakStart && mins < breakEnd) continue;
    const label = formatMinutesTo12Hour(mins);
    const existing = bookedMap.get(label);
    slots.push({
      time: label,
      available: !existing,
      reason: existing ? 'booked' : undefined,
      appointmentToken: existing?.token,
      patientName: existing?.patientName,
    });
  }

  return slots;
}
