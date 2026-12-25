import { useMemo, useState } from 'react';
import { Hospital as HospitalIcon, Menu } from 'lucide-react';
import { AppointmentDetailModal } from './components/AppointmentDetailModal';
import { BookingModal } from './components/BookingModal';
import { Sidebar } from './components/Sidebar';
import { Toast } from './components/Toast';
import { useCareFlowStore } from './store/useCareFlowStore';
import type { Appointment, NavRoute } from './types';
import { AppointmentsView } from './views/AppointmentsView';
import { AutomationView } from './views/AutomationView';
import { AvailabilityView } from './views/AvailabilityView';
import { DashboardView } from './views/DashboardView';
import { DepartmentsView } from './views/DepartmentsView';
import { DoctorsView } from './views/DoctorsView';
import { PatientsView } from './views/PatientsView';
import { PaymentsView } from './views/PaymentsView';
import { SettingsView } from './views/SettingsView';
import { StaffLoginView } from './views/StaffLoginView';
import { WhatsAppLogsView } from './views/WhatsAppLogsView';

export default function App() {
  const store = useCareFlowStore();
  const [activeRoute, setActiveRoute] = useState<NavRoute>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [bookingModalState, setBookingModalState] = useState<{
    open: boolean;
    doctorId?: string;
    date?: string;
    slot?: string;
    patientId?: string;
  }>({ open: false });

  const [selectedAppointmentId, setSelectedAppointmentId] = useState<string | null>(null);
  const [availabilityDoctorId, setAvailabilityDoctorId] = useState<string | undefined>(undefined);

  const selectedAppointment: Appointment | null = useMemo(() => {
    if (!selectedAppointmentId) return null;
    return store.appointments.find((a) => a.id === selectedAppointmentId) || null;
  }, [selectedAppointmentId, store.appointments]);

  const selectedPayment = useMemo(() => {
    if (!selectedAppointment) return undefined;
    return store.payments.find((p) => p.appointmentId === selectedAppointment.id);
  }, [selectedAppointment, store.payments]);

  const queuedRetriesCount = useMemo(
    () => store.workflows.reduce((acc, w) => acc + w.retriesQueued, 0),
    [store.workflows]
  );

  // Full-screen Staff Login view when signed out
  if (!store.currentUser) {
    return (
      <>
        <StaffLoginView
          staffAccounts={store.staffAccounts}
          onSignIn={(email, password, preset) => {
            store.signIn(email, password, preset);
            setActiveRoute('dashboard');
          }}
        />
        <Toast toast={store.toast} onDismiss={store.dismissToast} />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface text-on-surface">
      {/* Mobile Header Bar */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-outline-variant bg-surface-lowest px-4 py-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <HospitalIcon className="h-5 w-5 text-primary shrink-0" aria-hidden="true" />
          <span className="font-title text-[15px] font-semibold text-primary truncate">
            CareFlow OS · {store.activeHospital.shortName}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="rounded-lg border border-outline-variant p-2 text-on-surface hover:bg-surface-low"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </button>
      </header>

      <Sidebar
        activeRoute={activeRoute}
        onNavigate={setActiveRoute}
        activeHospital={store.activeHospital}
        hospitals={store.hospitals}
        currentUser={store.currentUser}
        onSwitchHospital={store.switchHospital}
        onSignOut={store.signOut}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        queuedRetriesCount={queuedRetriesCount}
      />

      {/* Main Content Workspace */}
      <main className="flex-1 min-w-0 px-5 py-6 lg:px-10 lg:py-8">
        <div className="max-w-6xl w-full">
          {activeRoute === 'dashboard' && (
            <DashboardView
              hospital={store.activeHospital}
              appointments={store.appointments}
              doctors={store.doctors}
              departments={store.departments}
              onOpenBooking={() => setBookingModalState({ open: true })}
              onSelectAppointment={(apt) => setSelectedAppointmentId(apt.id)}
            />
          )}

          {activeRoute === 'appointments' && (
            <AppointmentsView
              departments={store.departments}
              doctors={store.doctors}
              appointments={store.appointments}
              onCreateBooking={(prefill) =>
                setBookingModalState({
                  open: true,
                  doctorId: prefill.doctorId,
                  date: prefill.date,
                  slot: prefill.slot,
                })
              }
              onSelectAppointment={(apt) => setSelectedAppointmentId(apt.id)}
            />
          )}

          {activeRoute === 'patients' && (
            <PatientsView
              patients={store.patients}
              appointments={store.appointments}
              onAddPatient={store.addPatient}
              onBookForPatient={(patientId) =>
                setBookingModalState({ open: true, patientId })
              }
            />
          )}

          {activeRoute === 'doctors' && (
            <DoctorsView
              hospital={store.activeHospital}
              departments={store.departments}
              doctors={store.doctors}
              onAddDoctor={store.addDoctor}
              onToggleActive={(id, active) => store.updateDoctor(id, { active })}
              onManageSchedule={(doctorId) => {
                setAvailabilityDoctorId(doctorId);
                setActiveRoute('availability');
              }}
            />
          )}

          {activeRoute === 'departments' && (
            <DepartmentsView
              departments={store.departments}
              doctors={store.doctors}
              appointments={store.appointments}
              onAddDepartment={store.addDepartment}
            />
          )}

          {activeRoute === 'availability' && (
            <AvailabilityView
              doctors={store.doctors}
              initialDoctorId={availabilityDoctorId}
              onUpdateSchedule={store.updateDoctorSchedule}
            />
          )}

          {activeRoute === 'payments' && (
            <PaymentsView
              hospital={store.activeHospital}
              payments={store.payments}
              onUpdatePayment={store.updatePaymentStatus}
              onResendLink={(appointmentId) =>
                store.sendWhatsAppReminder(appointmentId, 'payment_link_retry')
              }
            />
          )}

          {activeRoute === 'whatsapp' && (
            <WhatsAppLogsView
              hospital={store.activeHospital}
              logs={store.whatsappLogs}
              patients={store.patients}
              onSendMessage={store.sendCustomWhatsApp}
            />
          )}

          {activeRoute === 'automation' && (
            <AutomationView
              workflows={store.workflows}
              onRetryQueue={store.retryWorkflowQueue}
              onRunTest={store.runWorkflowTest}
            />
          )}

          {activeRoute === 'settings' && (
            <SettingsView
              hospital={store.activeHospital}
              hospitals={store.hospitals}
              theme={store.theme}
              onToggleTheme={store.toggleTheme}
              onSwitchHospital={store.switchHospital}
              onSaveSettings={store.updateHospitalSettings}
              onResetDemoData={store.resetDemoData}
            />
          )}
        </div>
      </main>

      <BookingModal
        open={bookingModalState.open}
        onClose={() => setBookingModalState({ open: false })}
        hospital={store.activeHospital}
        departments={store.departments}
        doctors={store.doctors}
        patients={store.patients}
        appointments={store.appointments}
        initialDoctorId={bookingModalState.doctorId}
        initialDate={bookingModalState.date}
        initialSlot={bookingModalState.slot}
        initialPatientId={bookingModalState.patientId}
        onBook={store.createAppointment}
      />

      <AppointmentDetailModal
        appointment={selectedAppointment}
        payment={selectedPayment}
        hospital={store.activeHospital}
        onClose={() => setSelectedAppointmentId(null)}
        onUpdateStatus={store.updateAppointmentStatus}
        onSendReminder={store.sendWhatsAppReminder}
        onMarkPaid={(paymentId) => store.updatePaymentStatus(paymentId, 'Paid', 'UPI')}
      />

      <Toast toast={store.toast} onDismiss={store.dismissToast} />
    </div>
  );
}
