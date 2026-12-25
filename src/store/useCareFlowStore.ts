import { useCallback, useEffect, useMemo, useState } from 'react';
import { createSeedState } from '../data/seedData';
import type {
  Appointment,
  AppointmentStatus,
  BookingSource,
  CareFlowState,
  Department,
  Doctor,
  DoctorSchedule,
  Hospital,
  Patient,
  PaymentMethod,
  PaymentStatus,
  StaffAccount,
} from '../types';
import { TODAY_ISO } from '../utils/slots';

const STORAGE_KEY = 'careflow_hospital_os_v1';

function loadInitialState(): CareFlowState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CareFlowState;
      if (parsed && Array.isArray(parsed.hospitals) && Array.isArray(parsed.appointments)) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return createSeedState();
}

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}

export function useCareFlowStore() {
  const [state, setState] = useState<CareFlowState>(loadInitialState);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `toast-${Date.now()}`;
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3200);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const activeHospital = useMemo(
    () => state.hospitals.find((h) => h.id === state.activeHospitalId) || state.hospitals[0],
    [state.hospitals, state.activeHospitalId]
  );

  // Tenant-isolated slices for active hospital
  const departments = useMemo(
    () => state.departments.filter((d) => d.hospitalId === activeHospital.id),
    [state.departments, activeHospital.id]
  );

  const doctors = useMemo(
    () => state.doctors.filter((d) => d.hospitalId === activeHospital.id),
    [state.doctors, activeHospital.id]
  );

  const patients = useMemo(
    () => state.patients.filter((p) => p.hospitalId === activeHospital.id),
    [state.patients, activeHospital.id]
  );

  const appointments = useMemo(
    () => state.appointments.filter((a) => a.hospitalId === activeHospital.id),
    [state.appointments, activeHospital.id]
  );

  const payments = useMemo(
    () => state.payments.filter((p) => p.hospitalId === activeHospital.id),
    [state.payments, activeHospital.id]
  );

  const whatsappLogs = useMemo(
    () => state.whatsappLogs.filter((w) => w.hospitalId === activeHospital.id),
    [state.whatsappLogs, activeHospital.id]
  );

  const workflows = useMemo(
    () => state.workflows.filter((wf) => wf.hospitalId === activeHospital.id),
    [state.workflows, activeHospital.id]
  );

  const nowTimeLabel = () => {
    const now = new Date();
    return now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  // Auth & Workspace actions
  const signIn = useCallback(
    (email: string, _password?: string, presetAccount?: StaffAccount) => {
      let account = presetAccount;
      if (!account) {
        account =
          state.staffAccounts.find((s) => s.email.toLowerCase() === email.trim().toLowerCase()) || {
            id: `staff-custom-${Date.now()}`,
            name: email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
            email: email.trim(),
            role: 'Hospital Admin',
            hospitalId: state.activeHospitalId,
            title: 'Hospital Admin',
          };
      }
      setState((prev) => ({
        ...prev,
        currentUser: account!,
        activeHospitalId: account!.hospitalId || prev.activeHospitalId,
      }));
      showToast(`Signed in as ${account.name} (${account.role})`, 'success');
    },
    [state.staffAccounts, state.activeHospitalId, showToast]
  );

  const signOut = useCallback(() => {
    setState((prev) => ({ ...prev, currentUser: null }));
  }, []);

  const switchHospital = useCallback(
    (hospitalId: string) => {
      const target = state.hospitals.find((h) => h.id === hospitalId);
      if (!target) return;
      setState((prev) => ({ ...prev, activeHospitalId: hospitalId }));
      showToast(`Switched workspace to ${target.name}`, 'info');
    },
    [state.hospitals, showToast]
  );

  const toggleTheme = useCallback(() => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'light' ? 'dark' : 'light' }));
  }, []);

  // Book appointment with atomic double-booking check
  const createAppointment = useCallback(
    (input: {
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
    }): { ok: boolean; error?: string; appointment?: Appointment } => {
      const doctor = state.doctors.find((d) => d.id === input.doctorId && d.hospitalId === state.activeHospitalId);
      if (!doctor) return { ok: false, error: 'Selected doctor was not found.' };

      const dept = state.departments.find((d) => d.id === doctor.departmentId);

      // Atomic slot lock check
      const collision = state.appointments.some(
        (a) =>
          a.hospitalId === state.activeHospitalId &&
          a.doctorId === input.doctorId &&
          a.date === input.date &&
          a.slot === input.slot &&
          a.status !== 'Cancelled'
      );
      if (collision) {
        return {
          ok: false,
          error: `Slot ${input.slot} on ${input.date} is already locked for ${doctor.name}. Choose another slot.`,
        };
      }

      let patient = input.patientId
        ? state.patients.find((p) => p.id === input.patientId)
        : undefined;

      const createdNewPatient: Patient | null =
        !patient && input.newPatientName?.trim()
          ? {
              id: `pat-${Date.now()}`,
              hospitalId: state.activeHospitalId,
              name: input.newPatientName.trim(),
              phone: input.newPatientPhone?.trim() || '+91 98200 00000',
              age: 34,
              gender: 'Other',
              lastVisitDate: input.date,
              whatsappOptIn: true,
            }
          : null;

      if (createdNewPatient) {
        patient = createdNewPatient;
      }

      if (!patient) {
        return { ok: false, error: 'Select an existing patient or enter a new patient name.' };
      }

      const tokenNum = 104 + state.appointments.length;
      const prefix = state.activeHospitalId === 'hosp-city' ? 'C' : 'T';
      const token = `#${prefix}-${String(tokenNum).padStart(3, '0')}`;

      const appointment: Appointment = {
        id: `apt-${Date.now()}`,
        hospitalId: state.activeHospitalId,
        token,
        patientId: patient.id,
        patientName: patient.name,
        doctorId: doctor.id,
        doctorName: doctor.name,
        departmentId: doctor.departmentId,
        departmentName: dept?.name || 'General',
        date: input.date,
        slot: input.slot,
        status: input.paymentStatus === 'Pending link' ? 'Pending payment' : 'Confirmed',
        source: input.source,
        fee: doctor.consultationFee,
        paymentStatus: input.paymentStatus,
        reminder24hSent: false,
        reminder2hSent: false,
        notes: input.notes?.trim() || undefined,
        createdAt: new Date().toISOString(),
      };

      const paymentRecord = {
        id: `pay-${Date.now()}`,
        hospitalId: state.activeHospitalId,
        appointmentId: appointment.id,
        token,
        patientName: patient.name,
        doctorName: doctor.name,
        amount: doctor.consultationFee,
        status: input.paymentStatus,
        method: input.paymentMethod || (input.paymentStatus === 'Pending link' ? 'Razorpay Link' : 'UPI'),
        reference:
          input.paymentStatus === 'Pending link'
            ? `plink_${tokenNum}`
            : `pay_${tokenNum}`,
        date: input.date,
        updatedAt: `Today · ${nowTimeLabel()}`,
      };

      const waEntry = {
        id: `wa-${Date.now()}`,
        hospitalId: state.activeHospitalId,
        patientName: patient.name,
        phone: patient.phone,
        direction: 'Outbound' as const,
        template: input.paymentStatus === 'Pending link' ? 'payment_link_booking' : 'booking_confirmed_v2',
        body:
          input.paymentStatus === 'Pending link'
            ? `Slot ${input.slot} reserved with ${doctor.name} (${dept?.name || 'OPD'}). Token ${token}. Complete payment to confirm.`
            : `Confirmed: ${doctor.name} (${dept?.name || 'OPD'}) on ${input.date} at ${input.slot}. Token ${token}.`,
        status: 'Delivered' as const,
        workflowCode: 'WF04',
        timestamp: `25 Dec · ${nowTimeLabel()}`,
        appointmentToken: token,
      };

      setState((prev) => ({
        ...prev,
        patients: createdNewPatient ? [createdNewPatient, ...prev.patients] : prev.patients,
        appointments: [appointment, ...prev.appointments],
        payments: [paymentRecord, ...prev.payments],
        whatsappLogs: [waEntry, ...prev.whatsappLogs],
        workflows: prev.workflows.map((wf) =>
          wf.hospitalId === prev.activeHospitalId && wf.code === 'WF04'
            ? {
                ...wf,
                totalRunsToday: wf.totalRunsToday + 1,
                lastRunAt: `25 Dec · ${nowTimeLabel()}`,
                executions: [
                  {
                    id: `ex-${Date.now()}`,
                    timestamp: nowTimeLabel(),
                    status: 'Success',
                    idempotencyKey: `book_${doctor.id}_${input.date}_${input.slot.replace(/\s+/g, '')}`,
                    durationMs: 148,
                    summary: `Locked slot ${input.slot} for ${doctor.name} (${token})`,
                  },
                  ...wf.executions.slice(0, 7),
                ],
              }
            : wf
        ),
      }));

      showToast(`Booked ${token} for ${patient.name} at ${input.slot}`, 'success');
      return { ok: true, appointment };
    },
    [state.doctors, state.departments, state.patients, state.appointments, state.activeHospitalId, showToast]
  );

  const updateAppointmentStatus = useCallback(
    (appointmentId: string, status: AppointmentStatus) => {
      setState((prev) => {
        const target = prev.appointments.find((a) => a.id === appointmentId);
        if (!target) return prev;
        const nextAppointments = prev.appointments.map((a) =>
          a.id === appointmentId ? { ...a, status } : a
        );
        const shouldRelease = status === 'Cancelled';
        const nextWorkflows = shouldRelease
          ? prev.workflows.map((wf) =>
              wf.hospitalId === prev.activeHospitalId && wf.code === 'WF07'
                ? {
                    ...wf,
                    totalRunsToday: wf.totalRunsToday + 1,
                    lastRunAt: `25 Dec · ${nowTimeLabel()}`,
                    executions: [
                      {
                        id: `ex-${Date.now()}`,
                        timestamp: nowTimeLabel(),
                        status: 'Success' as const,
                        idempotencyKey: `rel_${target.doctorId}_${target.date}_${target.slot.replace(/\s+/g, '')}`,
                        durationMs: 88,
                        summary: `Released ${target.slot} slot for ${target.doctorName} (${target.token})`,
                      },
                      ...wf.executions.slice(0, 7),
                    ],
                  }
                : wf
            )
          : prev.workflows;
        return {
          ...prev,
          appointments: nextAppointments,
          workflows: nextWorkflows,
        };
      });
      showToast(
        status === 'Cancelled' ? 'Appointment cancelled and slot released' : `Status updated to ${status}`,
        status === 'Cancelled' ? 'warning' : 'success'
      );
    },
    [showToast]
  );

  const sendWhatsAppReminder = useCallback(
    (appointmentId: string, template = 'reminder_24h_slot') => {
      const apt = state.appointments.find((a) => a.id === appointmentId);
      if (!apt) return;
      const patient = state.patients.find((p) => p.id === apt.patientId);
      const body =
        template === 'payment_link_retry'
          ? `Payment reminder: Please complete ${activeHospital.currencySymbol}${apt.fee} for ${apt.doctorName} (${apt.token} · ${apt.slot}).`
          : `Reminder: Your appointment with ${apt.doctorName} (${apt.departmentName}) is scheduled on ${apt.date} at ${apt.slot}. Token ${apt.token}.`;

      setState((prev) => ({
        ...prev,
        appointments: prev.appointments.map((a) =>
          a.id === appointmentId ? { ...a, reminder24hSent: true } : a
        ),
        whatsappLogs: [
          {
            id: `wa-${Date.now()}`,
            hospitalId: prev.activeHospitalId,
            patientName: apt.patientName,
            phone: patient?.phone || '+91 98200 00000',
            direction: 'Outbound',
            template,
            body,
            status: 'Delivered',
            workflowCode: template === 'payment_link_retry' ? 'WF08' : 'WF06',
            timestamp: `25 Dec · ${nowTimeLabel()}`,
            appointmentToken: apt.token,
          },
          ...prev.whatsappLogs,
        ],
      }));
      showToast(`WhatsApp alert dispatched to ${apt.patientName}`, 'success');
    },
    [state.appointments, state.patients, activeHospital.currencySymbol, showToast]
  );

  const updatePaymentStatus = useCallback(
    (paymentId: string, nextStatus: PaymentStatus, method?: PaymentMethod) => {
      setState((prev) => {
        const payment = prev.payments.find((p) => p.id === paymentId);
        if (!payment) return prev;
        return {
          ...prev,
          payments: prev.payments.map((p) =>
            p.id === paymentId
              ? {
                  ...p,
                  status: nextStatus,
                  method: method || p.method,
                  updatedAt: `Today · ${nowTimeLabel()}`,
                }
              : p
          ),
          appointments: prev.appointments.map((a) =>
            a.id === payment.appointmentId
              ? {
                  ...a,
                  paymentStatus: nextStatus,
                  status:
                    nextStatus === 'Paid' && a.status === 'Pending payment'
                      ? 'Confirmed'
                      : a.status,
                }
              : a
          ),
        };
      });
      showToast(`Payment marked as ${nextStatus}`, nextStatus === 'Refunded' ? 'warning' : 'success');
    },
    [showToast]
  );

  // Patient CRUD
  const addPatient = useCallback(
    (input: Omit<Patient, 'id' | 'hospitalId' | 'lastVisitDate'>) => {
      const patient: Patient = {
        ...input,
        id: `pat-${Date.now()}`,
        hospitalId: state.activeHospitalId,
        lastVisitDate: TODAY_ISO,
      };
      setState((prev) => ({ ...prev, patients: [patient, ...prev.patients] }));
      showToast(`Added patient ${patient.name}`, 'success');
    },
    [state.activeHospitalId, showToast]
  );

  const updatePatient = useCallback(
    (patientId: string, updates: Partial<Omit<Patient, 'id' | 'hospitalId'>>) => {
      setState((prev) => ({
        ...prev,
        patients: prev.patients.map((p) => (p.id === patientId ? { ...p, ...updates } : p)),
      }));
      showToast('Patient record updated', 'success');
    },
    [showToast]
  );

  // Doctor CRUD & Schedule
  const addDoctor = useCallback(
    (input: Omit<Doctor, 'id' | 'hospitalId' | 'schedule'>) => {
      const doctor: Doctor = {
        ...input,
        id: `doc-${Date.now()}`,
        hospitalId: state.activeHospitalId,
        schedule: {
          workingDays: [1, 2, 3, 4, 5, 6],
          startTime: '09:00',
          endTime: '13:30',
          breakStart: '11:30',
          breakEnd: '11:45',
          slotDurationMinutes: 15,
          blockedDates: [],
        },
      };
      setState((prev) => ({ ...prev, doctors: [...prev.doctors, doctor] }));
      showToast(`Added ${doctor.name} to roster`, 'success');
    },
    [state.activeHospitalId, showToast]
  );

  const updateDoctor = useCallback(
    (doctorId: string, updates: Partial<Omit<Doctor, 'id' | 'hospitalId'>>) => {
      setState((prev) => ({
        ...prev,
        doctors: prev.doctors.map((d) => (d.id === doctorId ? { ...d, ...updates } : d)),
      }));
      showToast('Doctor profile saved', 'success');
    },
    [showToast]
  );

  const updateDoctorSchedule = useCallback(
    (doctorId: string, schedule: DoctorSchedule) => {
      setState((prev) => ({
        ...prev,
        doctors: prev.doctors.map((d) => (d.id === doctorId ? { ...d, schedule } : d)),
      }));
      showToast('Doctor availability schedule updated', 'success');
    },
    [showToast]
  );

  // Department CRUD
  const addDepartment = useCallback(
    (input: Omit<Department, 'id' | 'hospitalId'>) => {
      const dept: Department = {
        ...input,
        id: `dept-${Date.now()}`,
        hospitalId: state.activeHospitalId,
      };
      setState((prev) => ({ ...prev, departments: [...prev.departments, dept] }));
      showToast(`Department ${dept.name} created`, 'success');
    },
    [state.activeHospitalId, showToast]
  );

  const updateDepartment = useCallback(
    (departmentId: string, updates: Partial<Omit<Department, 'id' | 'hospitalId'>>) => {
      setState((prev) => ({
        ...prev,
        departments: prev.departments.map((d) => (d.id === departmentId ? { ...d, ...updates } : d)),
      }));
      showToast('Department updated', 'success');
    },
    [showToast]
  );

  // Automation workflow actions
  const retryWorkflowQueue = useCallback(
    (workflowId: string) => {
      setState((prev) => ({
        ...prev,
        workflows: prev.workflows.map((wf) =>
          wf.id === workflowId
            ? {
                ...wf,
                retriesQueued: 0,
                status: 'Healthy',
                badgeText: 'Healthy · 0 retries',
                successRate: '100%',
                lastRunAt: `25 Dec · ${nowTimeLabel()}`,
                totalRunsToday: wf.totalRunsToday + 1,
                executions: [
                  {
                    id: `ex-${Date.now()}`,
                    timestamp: nowTimeLabel(),
                    status: 'Retried',
                    idempotencyKey: `${wf.code.toLowerCase()}_retry_ok_${Date.now().toString().slice(-4)}`,
                    durationMs: 162,
                    summary: 'Queued webhook retry processed cleanly with idempotency lock',
                  },
                  ...wf.executions.map((ex) =>
                    ex.status === 'Queued' ? { ...ex, status: 'Success' as const } : ex
                  ),
                ],
              }
            : wf
        ),
        whatsappLogs: prev.whatsappLogs.map((w) =>
          w.status === 'Queued' && w.hospitalId === prev.activeHospitalId
            ? { ...w, status: 'Delivered' }
            : w
        ),
      }));
      showToast('Queued workflow retry completed successfully', 'success');
    },
    [showToast]
  );

  const runWorkflowTest = useCallback(
    (workflowId: string) => {
      setState((prev) => ({
        ...prev,
        workflows: prev.workflows.map((wf) =>
          wf.id === workflowId
            ? {
                ...wf,
                totalRunsToday: wf.totalRunsToday + 1,
                lastRunAt: `25 Dec · ${nowTimeLabel()}`,
                executions: [
                  {
                    id: `ex-${Date.now()}`,
                    timestamp: nowTimeLabel(),
                    status: 'Success',
                    idempotencyKey: `test_${wf.code.toLowerCase()}_${Date.now().toString().slice(-5)}`,
                    durationMs: 95 + (wf.totalRunsToday % 80),
                    summary: `Manual health check passed for ${wf.title}`,
                  },
                  ...wf.executions.slice(0, 8),
                ],
              }
            : wf
        ),
      }));
      showToast('Test workflow execution succeeded', 'info');
    },
    [showToast]
  );

  const sendCustomWhatsApp = useCallback(
    (input: { patientName: string; phone: string; template: string; body: string }) => {
      setState((prev) => ({
        ...prev,
        whatsappLogs: [
          {
            id: `wa-${Date.now()}`,
            hospitalId: prev.activeHospitalId,
            patientName: input.patientName,
            phone: input.phone,
            direction: 'Outbound',
            template: input.template,
            body: input.body,
            status: 'Delivered',
            workflowCode: 'WF05',
            timestamp: `25 Dec · ${nowTimeLabel()}`,
          },
          ...prev.whatsappLogs,
        ],
      }));
      showToast(`Message sent to ${input.patientName}`, 'success');
    },
    [showToast]
  );

  const updateHospitalSettings = useCallback(
    (updates: Partial<Hospital>) => {
      setState((prev) => ({
        ...prev,
        hospitals: prev.hospitals.map((h) =>
          h.id === prev.activeHospitalId ? { ...h, ...updates } : h
        ),
      }));
      showToast('Hospital settings saved', 'success');
    },
    [showToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh = createSeedState();
    setState(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    showToast('Demo data restored to default snapshot', 'info');
  }, [showToast]);

  return {
    state,
    activeHospital,
    hospitals: state.hospitals,
    currentUser: state.currentUser,
    staffAccounts: state.staffAccounts,
    theme: state.theme,
    departments,
    doctors,
    patients,
    appointments,
    payments,
    whatsappLogs,
    workflows,
    toast,
    dismissToast,
    signIn,
    signOut,
    switchHospital,
    toggleTheme,
    createAppointment,
    updateAppointmentStatus,
    sendWhatsAppReminder,
    updatePaymentStatus,
    addPatient,
    updatePatient,
    addDoctor,
    updateDoctor,
    updateDoctorSchedule,
    addDepartment,
    updateDepartment,
    retryWorkflowQueue,
    runWorkflowTest,
    sendCustomWhatsApp,
    updateHospitalSettings,
    resetDemoData,
  };
}
