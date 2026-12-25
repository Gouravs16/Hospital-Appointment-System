import React from 'react';

type BadgeTone = 'success' | 'warning' | 'secondary' | 'error' | 'neutral';

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
}

const toneClasses: Record<BadgeTone, string> = {
  success: 'bg-success-bg text-success-fg',
  warning: 'bg-warning-bg text-warning-fg',
  secondary: 'bg-secondary-container text-on-secondary-container',
  error: 'bg-error-container text-on-error-container',
  neutral: 'bg-surface-container text-on-surface-variant',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ label, tone = 'neutral' }) => {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[12px] font-semibold leading-[14px] tracking-[0.2px] whitespace-nowrap shrink-0 ${toneClasses[tone]}`}
    >
      {label}
    </span>
  );
};

export function appointmentTone(status: string): BadgeTone {
  switch (status) {
    case 'Checked in':
    case 'Completed':
      return 'success';
    case 'Confirmed':
      return 'secondary';
    case 'Pending payment':
      return 'warning';
    case 'Cancelled':
      return 'error';
    default:
      return 'neutral';
  }
}

export function paymentTone(status: string): BadgeTone {
  switch (status) {
    case 'Paid':
      return 'success';
    case 'Pending link':
      return 'warning';
    case 'Refunded':
      return 'error';
    default:
      return 'neutral';
  }
}

export function workflowTone(status: string): BadgeTone {
  switch (status) {
    case 'Healthy':
    case 'Scheduled':
      return 'success';
    case 'Warning':
      return 'warning';
    case 'Degraded':
      return 'error';
    default:
      return 'neutral';
  }
}
