export type NavRoute =
  | 'dashboard'
  | 'appointments'
  | 'patients'
  | 'doctors'
  | 'departments'
  | 'availability'
  | 'payments'
  | 'whatsapp'
  | 'automation'
  | 'settings';

export type StaffRole =
  | 'Super Admin'
  | 'Hospital Admin'
  | 'Doctor'
  | 'Receptionist'
  | 'Accounts Staff';

export type AppointmentStatus =
  | 'Confirmed'
  | 'Checked in'
  | 'Pending payment'
  | 'Completed'
  | 'Cancelled';

export type BookingSource = 'WhatsApp' | 'Walk-in' | 'Phone';

export type PaymentStatus = 'Paid' | 'Pending link' | 'Refunded';

export type PaymentMethod = 'UPI' | 'Razorpay Link' | 'Card' | 'Cash';

export type MessageDirection = 'Inbound' | 'Outbound';

export type MessageDeliveryStatus = 'Read' | 'Delivered' | 'Sent' | 'Failed' | 'Queued';

export type WorkflowStatus = 'Healthy' | 'Scheduled' | 'Warning' | 'Degraded';

export interface Hospital {
  id: string;
  name: string;
  shortName: string;
  city: string;
  phone: string;
  address: string;
  timezone: string;
  currencySymbol: string;
  whatsappNumber: string;
  n8nEndpointLabel: string;
  autoReminder24h: boolean;
  autoReminder2h: boolean;
  requirePrepayment: boolean;
}

export interface StaffAccount {
  id: string;
  name: string;
  email: string;
  role: StaffRole;
  hospitalId: string;
  title: string;
}

export interface Department {
  id: string;
  hospitalId: string;
  name: string;
  floor: string;
  headDoctorName: string;
  active: boolean;
}

export interface DoctorSchedule {
  workingDays: number[]; // 0 = Sun, 1 = Mon ... 6 = Sat
  startTime: string; // HH:mm 24h
  endTime: string; // HH:mm 24h
  breakStart: string; // HH:mm
  breakEnd: string; // HH:mm
  slotDurationMinutes: 15 | 20 | 30;
  blockedDates: string[]; // YYYY-MM-DD
}

export interface Doctor {
  id: string;
  hospitalId: string;
  departmentId: string;
  name: string;
  qualification: string;
  room: string;
  consultationFee: number;
  active: boolean;
  schedule: DoctorSchedule;
}

export interface Patient {
  id: string;
  hospitalId: string;
  name: string;
  phone: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  lastVisitDate: string;
  whatsappOptIn: boolean;
  notes?: string;
}

export interface Appointment {
  id: string;
  hospitalId: string;
  token: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  departmentId: string;
  departmentName: string;
  date: string; // YYYY-MM-DD
  slot: string; // e.g. "10:15 AM"
  status: AppointmentStatus;
  source: BookingSource;
  fee: number;
  paymentStatus: PaymentStatus;
  reminder24hSent: boolean;
  reminder2hSent: boolean;
  notes?: string;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  hospitalId: string;
  appointmentId: string;
  token: string;
  patientName: string;
  doctorName: string;
  amount: number;
  status: PaymentStatus;
  method: PaymentMethod;
  reference: string;
  date: string;
  updatedAt: string;
}

export interface WhatsAppLog {
  id: string;
  hospitalId: string;
  patientName: string;
  phone: string;
  direction: MessageDirection;
  template: string;
  body: string;
  status: MessageDeliveryStatus;
  workflowCode: string;
  timestamp: string;
  appointmentToken?: string;
}

export interface WorkflowExecution {
  id: string;
  timestamp: string;
  status: 'Success' | 'Retried' | 'Queued' | 'Failed';
  idempotencyKey: string;
  durationMs: number;
  summary: string;
}

export interface AutomationWorkflow {
  id: string;
  hospitalId: string;
  code: string;
  stage: string;
  title: string;
  badgeText: string;
  status: WorkflowStatus;
  retriesQueued: number;
  totalRunsToday: number;
  successRate: string;
  lastRunAt: string;
  description: string;
  executions: WorkflowExecution[];
}

export interface CareFlowState {
  activeHospitalId: string;
  currentUser: StaffAccount | null;
  theme: 'light' | 'dark';
  hospitals: Hospital[];
  staffAccounts: StaffAccount[];
  departments: Department[];
  doctors: Doctor[];
  patients: Patient[];
  appointments: Appointment[];
  payments: PaymentRecord[];
  whatsappLogs: WhatsAppLog[];
  workflows: AutomationWorkflow[];
}
