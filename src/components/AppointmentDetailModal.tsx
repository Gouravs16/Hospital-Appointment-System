import React from 'react';
import { MessageSquare, CheckCircle2, CreditCard, XCircle, X } from 'lucide-react';
import type { Appointment, AppointmentStatus, Hospital, PaymentRecord } from '../types';
import { formatDisplayDate, formatINR } from '../utils/slots';
import { StatusBadge, appointmentTone, paymentTone } from './StatusBadge';

interface AppointmentDetailModalProps {
  appointment: Appointment | null;
  payment?: PaymentRecord;
  hospital: Hospital;
  onClose: () => void;
  onUpdateStatus: (id: string, status: AppointmentStatus) => void;
  onSendReminder: (id: string, template?: string) => void;
  onMarkPaid: (paymentId: string) => void;
}

export const AppointmentDetailModal: React.FC<AppointmentDetailModalProps> = ({
  appointment,
  payment,
  hospital,
  onClose,
  onUpdateStatus,
  onSendReminder,
  onMarkPaid,
}) => {
  if (!appointment) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-lg rounded-xl border border-outline-variant bg-surface-lowest shadow-xl overflow-hidden"
      >
        <header className="flex items-center justify-between border-b border-outline-variant px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[15px] font-semibold text-primary tabular-nums">
              {appointment.token}
            </span>
            <StatusBadge label={appointment.status} tone={appointmentTone(appointment.status)} />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-on-surface-variant hover:bg-surface-low"
            aria-label="Close appointment details"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="p-6 flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <h3 className="font-headline text-[20px] font-semibold text-on-surface">
              {appointment.patientName}
            </h3>
            <p className="text-[14px] text-on-surface-variant">
              {appointment.doctorName} · {appointment.departmentName}
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-4 rounded-lg bg-surface-low p-4 text-[13px]">
            <div>
              <dt className="text-on-surface-variant">Date & Slot</dt>
              <dd className="mt-0.5 font-mono font-medium text-on-surface tabular-nums">
                {formatDisplayDate(appointment.date)} · {appointment.slot}
              </dd>
            </div>
            <div>
              <dt className="text-on-surface-variant">Booking Source</dt>
              <dd className="mt-0.5 font-medium text-on-surface">{appointment.source}</dd>
            </div>
            <div>
              <dt className="text-on-surface-variant">Consultation Fee</dt>
              <dd className="mt-0.5 font-mono font-semibold text-on-surface tabular-nums">
                {formatINR(appointment.fee, hospital.currencySymbol)}
              </dd>
            </div>
            <div>
              <dt className="text-on-surface-variant">Payment Status</dt>
              <dd className="mt-1">
                <StatusBadge
                  label={appointment.paymentStatus}
                  tone={paymentTone(appointment.paymentStatus)}
                />
              </dd>
            </div>
            <div>
              <dt className="text-on-surface-variant">24h Reminder</dt>
              <dd className="mt-0.5 font-medium text-on-surface">
                {appointment.reminder24hSent ? 'Sent via WhatsApp' : 'Not yet sent'}
              </dd>
            </div>
            <div>
              <dt className="text-on-surface-variant">Hospital</dt>
              <dd className="mt-0.5 font-medium text-on-surface">{hospital.shortName}</dd>
            </div>
          </dl>

          {appointment.notes && (
            <div className="rounded-lg border border-outline-variant p-3.5 text-[13px]">
              <span className="font-semibold text-on-surface">Notes: </span>
              <span className="text-on-surface-variant">{appointment.notes}</span>
            </div>
          )}

          {/* Quick Workflow Actions */}
          <div className="flex flex-wrap gap-2 border-t border-outline-variant pt-4">
            {appointment.status !== 'Checked in' && appointment.status !== 'Completed' && appointment.status !== 'Cancelled' && (
              <button
                type="button"
                onClick={() => onUpdateStatus(appointment.id, 'Checked in')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-[13px] font-semibold text-on-primary hover:bg-primary-container"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Check in
              </button>
            )}
            {appointment.status === 'Checked in' && (
              <button
                type="button"
                onClick={() => onUpdateStatus(appointment.id, 'Completed')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-success px-3.5 py-2 text-[13px] font-semibold text-on-success hover:opacity-90"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Mark completed
              </button>
            )}
            {payment && appointment.paymentStatus === 'Pending link' && (
              <button
                type="button"
                onClick={() => onMarkPaid(payment.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-lowest px-3.5 py-2 text-[13px] font-semibold text-on-surface hover:bg-surface-low"
              >
                <CreditCard className="h-4 w-4 text-primary" aria-hidden="true" />
                Record payment
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                onSendReminder(
                  appointment.id,
                  appointment.paymentStatus === 'Pending link'
                    ? 'payment_link_retry'
                    : 'reminder_24h_slot'
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-lowest px-3.5 py-2 text-[13px] font-semibold text-on-surface hover:bg-surface-low"
            >
              <MessageSquare className="h-4 w-4 text-primary" aria-hidden="true" />
              {appointment.paymentStatus === 'Pending link' ? 'Resend payment link' : 'Send reminder'}
            </button>
            {appointment.status !== 'Cancelled' && appointment.status !== 'Completed' && (
              <button
                type="button"
                onClick={() => {
                  onUpdateStatus(appointment.id, 'Cancelled');
                  onClose();
                }}
                className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-error/30 bg-error-container/50 px-3.5 py-2 text-[13px] font-semibold text-on-error-container hover:bg-error-container"
              >
                <XCircle className="h-4 w-4" aria-hidden="true" />
                Cancel & release slot
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
