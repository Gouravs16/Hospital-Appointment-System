import React, { useEffect, useState } from 'react';
import { Moon, RotateCcw, Save, Sun } from 'lucide-react';
import type { Hospital } from '../types';

interface SettingsViewProps {
  hospital: Hospital;
  hospitals: Hospital[];
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onSwitchHospital: (hospitalId: string) => void;
  onSaveSettings: (updates: Partial<Hospital>) => void;
  onResetDemoData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  hospital,
  hospitals,
  theme,
  onToggleTheme,
  onSwitchHospital,
  onSaveSettings,
  onResetDemoData,
}) => {
  const [name, setName] = useState(hospital.name);
  const [phone, setPhone] = useState(hospital.phone);
  const [address, setAddress] = useState(hospital.address);
  const [whatsappNumber, setWhatsappNumber] = useState(hospital.whatsappNumber);
  const [autoReminder24h, setAutoReminder24h] = useState(hospital.autoReminder24h);
  const [autoReminder2h, setAutoReminder2h] = useState(hospital.autoReminder2h);
  const [requirePrepayment, setRequirePrepayment] = useState(hospital.requirePrepayment);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setName(hospital.name);
    setPhone(hospital.phone);
    setAddress(hospital.address);
    setWhatsappNumber(hospital.whatsappNumber);
    setAutoReminder24h(hospital.autoReminder24h);
    setAutoReminder2h(hospital.autoReminder2h);
    setRequirePrepayment(hospital.requirePrepayment);
  }, [hospital]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      name: name.trim() || hospital.name,
      phone: phone.trim(),
      address: address.trim(),
      whatsappNumber: whatsappNumber.trim(),
      autoReminder24h,
      autoReminder2h,
      requirePrepayment,
    });
  };

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <header className="flex flex-col gap-1">
        <h1 className="font-headline text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-on-surface">
          Hospital Settings
        </h1>
        <p className="text-[14px] leading-[20px] text-on-surface-variant">
          Facility profile, WhatsApp automation defaults, tenant isolation, and display preferences.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-outline-variant bg-surface-lowest p-6 flex flex-col gap-5"
      >
        <h2 className="font-title text-[16px] font-semibold text-on-surface border-b border-outline-variant pb-3">
          Facility profile
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-semibold text-on-surface">Hospital name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-semibold text-on-surface">Main desk phone</span>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-[12px] font-semibold text-on-surface">Address</span>
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[14px] text-on-surface focus:border-primary focus:outline-none"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-semibold text-on-surface">WhatsApp Business number</span>
            <input
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 font-mono text-[13px] text-on-surface focus:border-primary focus:outline-none"
            />
          </label>
          <div className="flex flex-col gap-1.5">
            <span className="text-[12px] font-semibold text-on-surface">Timezone & Currency</span>
            <div className="rounded-lg border border-outline-variant bg-surface-low px-3 py-2 text-[13px] text-on-surface-variant">
              {hospital.timezone} · {hospital.currencySymbol} (INR)
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-outline-variant pt-4">
          <span className="text-[12px] font-semibold text-on-surface">Automation rules</span>
          <label className="flex items-center gap-2.5 text-[14px] text-on-surface">
            <input
              type="checkbox"
              checked={autoReminder24h}
              onChange={(e) => setAutoReminder24h(e.target.checked)}
              className="rounded border-outline-variant text-primary"
            />
            Send automated 24-hour WhatsApp reminders (WF06)
          </label>
          <label className="flex items-center gap-2.5 text-[14px] text-on-surface">
            <input
              type="checkbox"
              checked={autoReminder2h}
              onChange={(e) => setAutoReminder2h(e.target.checked)}
              className="rounded border-outline-variant text-primary"
            />
            Send 2-hour arrival alert with OPD room and token (WF06)
          </label>
          <label className="flex items-center gap-2.5 text-[14px] text-on-surface">
            <input
              type="checkbox"
              checked={requirePrepayment}
              onChange={(e) => setRequirePrepayment(e.target.checked)}
              className="rounded border-outline-variant text-primary"
            />
            Default new bookings to payment link pending (WF08)
          </label>
        </div>

        <div className="flex justify-end border-t border-outline-variant pt-4">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-[14px] font-semibold text-on-primary hover:bg-primary-container"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            Save settings
          </button>
        </div>
      </form>

      {/* Appearance & Multi-Hospital Tenant Switcher */}
      <section className="rounded-xl border border-outline-variant bg-surface-lowest p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-title text-[16px] font-semibold text-on-surface">Appearance</h2>
            <p className="text-[13px] text-on-surface-variant">
              Switch between CareFlow clinical light and dark palettes.
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center gap-2 rounded-lg border border-outline-variant bg-surface-lowest px-4 py-2 text-[13px] font-semibold text-on-surface hover:bg-surface-low"
          >
            {theme === 'light' ? (
              <>
                <Moon className="h-4 w-4" aria-hidden="true" />
                Switch to dark mode
              </>
            ) : (
              <>
                <Sun className="h-4 w-4" aria-hidden="true" />
                Switch to light mode
              </>
            )}
          </button>
        </div>

        <div className="border-t border-outline-variant pt-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-title text-[16px] font-semibold text-on-surface">
              Hospital workspace
            </h2>
            <p className="text-[13px] text-on-surface-variant">
              Preview tenant isolation by switching active hospital datasets.
            </p>
          </div>
          <select
            value={hospital.id}
            onChange={(e) => onSwitchHospital(e.target.value)}
            className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[13px] font-medium text-on-surface focus:border-primary focus:outline-none"
          >
            {hospitals.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>
        </div>

        <div className="border-t border-outline-variant pt-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-title text-[16px] font-semibold text-on-surface">
              Reset demo data
            </h2>
            <p className="text-[13px] text-on-surface-variant">
              Restore all appointments, patients, payments, and workflow logs to the initial snapshot.
            </p>
          </div>
          {confirmReset ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-outline-variant px-3 py-2 text-[13px] font-semibold text-on-surface hover:bg-surface-low"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetDemoData();
                  setConfirmReset(false);
                }}
                className="rounded-lg bg-error px-3 py-2 text-[13px] font-semibold text-on-error hover:opacity-90"
              >
                Confirm reset
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-outline-variant bg-surface-lowest px-4 py-2 text-[13px] font-semibold text-on-surface hover:bg-surface-low"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset data
            </button>
          )}
        </div>
      </section>
    </div>
  );
};
