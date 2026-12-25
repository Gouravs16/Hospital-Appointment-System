import React, { useMemo, useState } from 'react';
import { Send, Search, X } from 'lucide-react';
import type { Hospital, Patient, WhatsAppLog } from '../types';
import { StatusBadge } from '../components/StatusBadge';

interface WhatsAppLogsViewProps {
  hospital: Hospital;
  logs: WhatsAppLog[];
  patients: Patient[];
  onSendMessage: (input: {
    patientName: string;
    phone: string;
    template: string;
    body: string;
  }) => void;
}

export const WhatsAppLogsView: React.FC<WhatsAppLogsViewProps> = ({
  hospital,
  logs,
  patients,
  onSendMessage,
}) => {
  const [search, setSearch] = useState('');
  const [directionFilter, setDirectionFilter] = useState<'all' | 'Inbound' | 'Outbound'>('all');
  const [composeOpen, setComposeOpen] = useState(false);
  const [patientId, setPatientId] = useState(patients[0]?.id || '');
  const [template, setTemplate] = useState('reminder_24h_slot');
  const [body, setBody] = useState(
    'Reminder: Please arrive 15 minutes early for your outpatient consultation at ' + hospital.shortName + '.'
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((log) => {
      if (directionFilter !== 'all' && log.direction !== directionFilter) return false;
      if (!q) return true;
      return (
        log.patientName.toLowerCase().includes(q) ||
        log.template.toLowerCase().includes(q) ||
        log.body.toLowerCase().includes(q) ||
        (log.appointmentToken && log.appointmentToken.toLowerCase().includes(q))
      );
    });
  }, [logs, search, directionFilter]);

  const handleCompose = (e: React.FormEvent) => {
    e.preventDefault();
    const p = patients.find((x) => x.id === patientId) || patients[0];
    if (!p || !body.trim()) return;
    onSendMessage({
      patientName: p.name,
      phone: p.phone,
      template,
      body: body.trim(),
    });
    setComposeOpen(false);
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-on-surface">
            WhatsApp Delivery Logs
          </h1>
          <p className="text-[14px] leading-[20px] text-on-surface-variant">
            Cloud API inbound replies, outbound booking tickets, and template alerts for {hospital.whatsappNumber}.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setComposeOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-on-primary text-[14px] font-semibold shrink-0 hover:bg-primary-container transition-colors whitespace-nowrap"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span>Send template alert</span>
        </button>
      </header>

      <article className="rounded-xl border border-outline-variant bg-surface-lowest p-6 flex flex-col gap-4">
        <div className="flex flex-col md:flex-row gap-3 md:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-on-surface-variant"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search patient, token, template, or message text..."
              className="w-full rounded-lg border border-outline-variant bg-surface-lowest pl-9 pr-3 py-2 text-[13px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-surface-low p-1 self-start">
            {(['all', 'Outbound', 'Inbound'] as const).map((dir) => (
              <button
                key={dir}
                type="button"
                onClick={() => setDirectionFilter(dir)}
                className={`rounded-md px-3 py-1.5 text-[12px] font-semibold transition-colors whitespace-nowrap ${
                  directionFilter === dir
                    ? 'bg-surface-lowest text-on-surface shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {dir === 'all' ? 'All messages' : dir}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant text-on-surface-variant">
                <th className="py-2.5 pr-4 text-[12px] font-semibold">Time</th>
                <th className="py-2.5 pr-4 text-[12px] font-semibold">Patient</th>
                <th className="py-2.5 pr-4 text-[12px] font-semibold">Direction</th>
                <th className="py-2.5 pr-4 text-[12px] font-semibold">Template & Message</th>
                <th className="py-2.5 pr-4 text-[12px] font-semibold">Flow</th>
                <th className="py-2.5 text-[12px] font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[13px] text-on-surface-variant">
                    No WhatsApp delivery logs match this filter.
                  </td>
                </tr>
              ) : (
                filtered.map((log) => (
                  <tr key={log.id} className="align-top">
                    <td className="py-3 pr-4 font-mono text-[12px] text-on-surface-variant tabular-nums whitespace-nowrap">
                      {log.timestamp}
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap">
                      <div className="text-[14px] font-medium text-on-surface">{log.patientName}</div>
                      <div className="font-mono text-[11px] text-on-surface-variant">{log.phone}</div>
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap">
                      <span className="text-[12px] font-medium text-on-surface-variant">
                        {log.direction}
                      </span>
                    </td>
                    <td className="py-3 pr-4 max-w-md">
                      <div className="font-mono text-[12px] text-primary">
                        {log.template}
                        {log.appointmentToken ? ` · ${log.appointmentToken}` : ''}
                      </div>
                      <p className="mt-0.5 text-[13px] text-on-surface leading-snug">{log.body}</p>
                    </td>
                    <td className="py-3 pr-4 font-mono text-[12px] text-on-surface-variant whitespace-nowrap">
                      {log.workflowCode}
                    </td>
                    <td className="py-3 whitespace-nowrap">
                      <StatusBadge
                        label={log.status}
                        tone={
                          log.status === 'Read' || log.status === 'Delivered'
                            ? 'success'
                            : log.status === 'Queued'
                            ? 'warning'
                            : log.status === 'Failed'
                            ? 'error'
                            : 'secondary'
                        }
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </article>

      {composeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45">
          <div className="w-full max-w-lg rounded-xl border border-outline-variant bg-surface-lowest shadow-xl">
            <header className="flex items-center justify-between border-b border-outline-variant px-6 py-4">
              <h2 className="font-title text-[18px] font-semibold text-on-surface">
                Send WhatsApp template message
              </h2>
              <button
                type="button"
                onClick={() => setComposeOpen(false)}
                className="rounded-lg p-1.5 text-on-surface-variant hover:bg-surface-low"
                aria-label="Close composer"
              >
                <X className="h-5 w-5" />
              </button>
            </header>
            <form onSubmit={handleCompose} className="p-6 flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-on-surface">Recipient</span>
                <select
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                  className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.phone})
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-on-surface">Template</span>
                <select
                  value={template}
                  onChange={(e) => setTemplate(e.target.value)}
                  className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 font-mono text-[13px] text-on-surface focus:border-primary focus:outline-none"
                >
                  <option value="reminder_24h_slot">reminder_24h_slot</option>
                  <option value="booking_confirmed_v2">booking_confirmed_v2</option>
                  <option value="payment_link_retry">payment_link_retry</option>
                  <option value="reschedule_notice">reschedule_notice</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-on-surface">Message preview</span>
                <textarea
                  rows={3}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
              <div className="flex justify-end gap-2 pt-2 border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => setComposeOpen(false)}
                  className="rounded-lg border border-outline-variant px-4 py-2 text-[13px] font-semibold text-on-surface hover:bg-surface-low"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-[13px] font-semibold text-on-primary hover:bg-primary-container"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Dispatch alert
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
