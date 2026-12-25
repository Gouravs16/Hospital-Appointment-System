import React, { useMemo, useState } from 'react';
import { CheckCircle2, MessageSquare, RotateCcw } from 'lucide-react';
import type { Hospital, PaymentMethod, PaymentRecord, PaymentStatus } from '../types';
import { formatINR } from '../utils/slots';
import { StatusBadge, paymentTone } from '../components/StatusBadge';

interface PaymentsViewProps {
  hospital: Hospital;
  payments: PaymentRecord[];
  onUpdatePayment: (id: string, status: PaymentStatus, method?: PaymentMethod) => void;
  onResendLink: (appointmentId: string) => void;
}

export const PaymentsView: React.FC<PaymentsViewProps> = ({
  hospital,
  payments,
  onUpdatePayment,
  onResendLink,
}) => {
  const [filter, setFilter] = useState<'all' | PaymentStatus>('all');

  const paidTotal = useMemo(
    () => payments.filter((p) => p.status === 'Paid').reduce((acc, p) => acc + p.amount, 0),
    [payments]
  );

  const pendingTotal = useMemo(
    () =>
      payments
        .filter((p) => p.status === 'Pending link')
        .reduce((acc, p) => acc + p.amount, 0),
    [payments]
  );

  const pendingCount = useMemo(
    () => payments.filter((p) => p.status === 'Pending link').length,
    [payments]
  );

  const filtered = useMemo(
    () => (filter === 'all' ? payments : payments.filter((p) => p.status === filter)),
    [payments, filter]
  );

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-headline text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-on-surface">
          Payments &amp; Reconciliation
        </h1>
        <p className="text-[14px] leading-[20px] text-on-surface-variant">
          Outpatient consultation collections, UPI/card settlements, and pending WhatsApp payment links.
        </p>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <article className="rounded-xl border border-outline-variant bg-surface-lowest p-5 flex flex-col gap-1.5">
          <span className="text-[12px] font-semibold text-on-surface-variant">Collected total</span>
          <span className="font-display text-[30px] font-bold text-on-surface tabular-nums">
            {formatINR(paidTotal, hospital.currencySymbol)}
          </span>
          <span className="text-[12px] text-success font-medium">
            {payments.filter((p) => p.status === 'Paid').length} settled receipts
          </span>
        </article>
        <article className="rounded-xl border border-outline-variant bg-surface-lowest p-5 flex flex-col gap-1.5">
          <span className="text-[12px] font-semibold text-on-surface-variant">Pending payment links</span>
          <span className="font-display text-[30px] font-bold text-on-surface tabular-nums">
            {formatINR(pendingTotal, hospital.currencySymbol)}
          </span>
          <span className="text-[12px] text-warning font-medium">
            {pendingCount} awaiting payment
          </span>
        </article>
        <article className="rounded-xl border border-outline-variant bg-surface-lowest p-5 flex flex-col gap-1.5">
          <span className="text-[12px] font-semibold text-on-surface-variant">Refunded</span>
          <span className="font-display text-[30px] font-bold text-on-surface tabular-nums">
            {formatINR(
              payments.filter((p) => p.status === 'Refunded').reduce((acc, p) => acc + p.amount, 0),
              hospital.currencySymbol
            )}
          </span>
          <span className="text-[12px] text-on-surface-variant">
            {payments.filter((p) => p.status === 'Refunded').length} refunded entries
          </span>
        </article>
      </section>

      <article className="rounded-xl border border-outline-variant bg-surface-lowest p-6 flex flex-col gap-4">
        <div className="flex items-center gap-1 rounded-lg bg-surface-low p-1 self-start">
          {(['all', 'Pending link', 'Paid', 'Refunded'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`rounded-md px-3 py-1.5 text-[12px] font-semibold transition-colors whitespace-nowrap ${
                filter === status
                  ? 'bg-surface-lowest text-on-surface shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {status === 'all' ? 'All transactions' : status}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant text-on-surface-variant">
                <th className="py-2.5 pr-4 text-[12px] font-semibold">Token</th>
                <th className="py-2.5 pr-4 text-[12px] font-semibold">Patient</th>
                <th className="py-2.5 pr-4 text-[12px] font-semibold">Doctor</th>
                <th className="py-2.5 pr-4 text-[12px] font-semibold">Method / Ref</th>
                <th className="py-2.5 pr-4 text-[12px] font-semibold text-right">Amount</th>
                <th className="py-2.5 pr-4 text-[12px] font-semibold">Status</th>
                <th className="py-2.5 text-[12px] font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filtered.slice(0, 20).map((pay) => (
                <tr key={pay.id} className="hover:bg-surface-low/60 transition-colors">
                  <td className="py-3 pr-4 font-mono text-[13px] font-medium text-primary tabular-nums whitespace-nowrap">
                    {pay.token}
                  </td>
                  <td className="py-3 pr-4 text-[14px] text-on-surface whitespace-nowrap">
                    {pay.patientName}
                  </td>
                  <td className="py-3 pr-4 text-[13px] text-on-surface-variant whitespace-nowrap">
                    {pay.doctorName}
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap">
                    <div className="text-[13px] text-on-surface">{pay.method}</div>
                    <div className="font-mono text-[11px] text-on-surface-variant">{pay.reference}</div>
                  </td>
                  <td className="py-3 pr-4 font-mono text-[13px] font-semibold text-on-surface text-right tabular-nums whitespace-nowrap">
                    {formatINR(pay.amount, hospital.currencySymbol)}
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap">
                    <StatusBadge label={pay.status} tone={paymentTone(pay.status)} />
                  </td>
                  <td className="py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      {pay.status === 'Pending link' && (
                        <>
                          <button
                            type="button"
                            onClick={() => onUpdatePayment(pay.id, 'Paid', 'UPI')}
                            className="inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1.5 text-[12px] font-semibold text-on-primary hover:bg-primary-container"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Mark paid
                          </button>
                          <button
                            type="button"
                            onClick={() => onResendLink(pay.appointmentId)}
                            className="inline-flex items-center gap-1 rounded-lg border border-outline-variant bg-surface-lowest px-2.5 py-1.5 text-[12px] font-semibold text-on-surface hover:bg-surface-low"
                            title="Send payment link via WhatsApp"
                          >
                            <MessageSquare className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                            Link
                          </button>
                        </>
                      )}
                      {pay.status === 'Paid' && (
                        <button
                          type="button"
                          onClick={() => onUpdatePayment(pay.id, 'Refunded')}
                          className="inline-flex items-center gap-1 rounded-lg border border-outline-variant bg-surface-lowest px-2.5 py-1.5 text-[12px] font-medium text-on-surface-variant hover:text-error"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          Refund
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </div>
  );
};
