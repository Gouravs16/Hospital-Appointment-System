import type {
  Appointment,
  AutomationWorkflow,
  CareFlowState,
  Department,
  Doctor,
  Hospital,
  Patient,
  PaymentRecord,
  StaffAccount,
  WhatsAppLog,
} from '../types';
import { TODAY_ISO, TOMORROW_ISO } from '../utils/slots';

const HOSP_METRO = 'hosp-metro';
const HOSP_CITY = 'hosp-city';

const hospitals: Hospital[] = [
  {
    id: HOSP_METRO,
    name: 'Metro General Hospital',
    shortName: 'Metro General',
    city: 'Pune, Maharashtra',
    phone: '+91 20 6724 8800',
    address: '42 Baner Road, Aundh Medical District, Pune 411007',
    timezone: 'Asia/Kolkata (IST)',
    currencySymbol: '₹',
    whatsappNumber: '+91 98200 41100',
    n8nEndpointLabel: 'workflows.metrogeneral.internal/hooks',
    autoReminder24h: true,
    autoReminder2h: true,
    requirePrepayment: false,
  },
  {
    id: HOSP_CITY,
    name: 'City Heart & Trauma Center',
    shortName: 'City Heart',
    city: 'Mumbai, Maharashtra',
    phone: '+91 22 4100 9200',
    address: '18 Worli Sea Face, Mumbai 400018',
    timezone: 'Asia/Kolkata (IST)',
    currencySymbol: '₹',
    whatsappNumber: '+91 98201 77210',
    n8nEndpointLabel: 'workflows.cityheart.internal/hooks',
    autoReminder24h: true,
    autoReminder2h: true,
    requirePrepayment: true,
  },
];

const staffAccounts: StaffAccount[] = [
  {
    id: 'staff-1',
    name: 'Admin User',
    email: 'admin@citygeneral.org',
    role: 'Hospital Admin',
    hospitalId: HOSP_METRO,
    title: 'Hospital Admin',
  },
  {
    id: 'staff-2',
    name: 'Ananya Deshmukh',
    email: 'frontdesk@metrogeneral.org',
    role: 'Receptionist',
    hospitalId: HOSP_METRO,
    title: 'Front Desk (Receptionist)',
  },
  {
    id: 'staff-3',
    name: 'Dr. Meera Iyer',
    email: 'meera.iyer@metrogeneral.org',
    role: 'Doctor',
    hospitalId: HOSP_METRO,
    title: 'Senior Cardiologist',
  },
  {
    id: 'staff-4',
    name: 'Siddharth Rao',
    email: 'accounts@metrogeneral.org',
    role: 'Accounts Staff',
    hospitalId: HOSP_METRO,
    title: 'Billing & Reconciliation',
  },
  {
    id: 'staff-5',
    name: 'Kavita Menon',
    email: 'superadmin@careflow.org',
    role: 'Super Admin',
    hospitalId: HOSP_METRO,
    title: 'Multi-Hospital Super Admin',
  },
];

const departments: Department[] = [
  { id: 'dept-card', hospitalId: HOSP_METRO, name: 'Cardiology', floor: 'Floor 3 · Wing A', headDoctorName: 'Dr. Meera Iyer', active: true },
  { id: 'dept-gen', hospitalId: HOSP_METRO, name: 'General Medicine', floor: 'Floor 1 · Wing A', headDoctorName: 'Dr. Rohan Kulkarni', active: true },
  { id: 'dept-ortho', hospitalId: HOSP_METRO, name: 'Orthopedics', floor: 'Floor 2 · Wing B', headDoctorName: 'Dr. Vivek Patwardhan', active: true },
  { id: 'dept-peds', hospitalId: HOSP_METRO, name: 'Pediatrics', floor: 'Floor 2 · Wing A', headDoctorName: 'Dr. Neha Kapoor', active: true },
  { id: 'dept-neuro', hospitalId: HOSP_METRO, name: 'Neurology', floor: 'Floor 4 · Wing A', headDoctorName: 'Dr. Arvind Nair', active: true },
  { id: 'dept-derm', hospitalId: HOSP_METRO, name: 'Dermatology', floor: 'Floor 1 · Wing B', headDoctorName: 'Dr. Sneha Gokhale', active: true },
  // Secondary hospital departments
  { id: 'dept-city-card', hospitalId: HOSP_CITY, name: 'Interventional Cardiology', floor: 'Floor 5 · Tower 1', headDoctorName: 'Dr. Rajiv Sen', active: true },
  { id: 'dept-city-trauma', hospitalId: HOSP_CITY, name: 'Emergency & Trauma', floor: 'Ground · Bay 1', headDoctorName: 'Dr. Farhan Shaikh', active: true },
];

const defaultSchedule = (slotDurationMinutes: 15 | 20 | 30 = 15, startTime = '09:00', endTime = '13:00') => ({
  workingDays: [1, 2, 3, 4, 5, 6],
  startTime,
  endTime,
  breakStart: '11:30',
  breakEnd: '11:45',
  slotDurationMinutes,
  blockedDates: [] as string[],
});

const doctors: Doctor[] = [
  { id: 'doc-1', hospitalId: HOSP_METRO, departmentId: 'dept-card', name: 'Dr. Meera Iyer', qualification: 'MD, DM Cardiology', room: 'OPD-301', consultationFee: 800, active: true, schedule: defaultSchedule(15, '09:00', '13:30') },
  { id: 'doc-2', hospitalId: HOSP_METRO, departmentId: 'dept-gen', name: 'Dr. Rohan Kulkarni', qualification: 'MD Internal Medicine', room: 'OPD-102', consultationFee: 500, active: true, schedule: defaultSchedule(15, '09:00', '14:00') },
  { id: 'doc-3', hospitalId: HOSP_METRO, departmentId: 'dept-card', name: 'Dr. Sanjay Verma', qualification: 'MD Cardiology', room: 'OPD-302', consultationFee: 750, active: true, schedule: defaultSchedule(15, '10:00', '15:00') },
  { id: 'doc-4', hospitalId: HOSP_METRO, departmentId: 'dept-card', name: 'Dr. Priya Menon', qualification: 'MD, Fellowship Echo', room: 'OPD-304', consultationFee: 700, active: true, schedule: defaultSchedule(20, '09:00', '13:00') },
  { id: 'doc-5', hospitalId: HOSP_METRO, departmentId: 'dept-gen', name: 'Dr. Nikhil Joshi', qualification: 'MBBS, DNB Medicine', room: 'OPD-103', consultationFee: 450, active: true, schedule: defaultSchedule(15, '09:00', '14:00') },
  { id: 'doc-6', hospitalId: HOSP_METRO, departmentId: 'dept-gen', name: 'Dr. Tanvi Bhat', qualification: 'MD General Medicine', room: 'OPD-105', consultationFee: 500, active: true, schedule: defaultSchedule(15, '10:00', '16:00') },
  { id: 'doc-7', hospitalId: HOSP_METRO, departmentId: 'dept-ortho', name: 'Dr. Vivek Patwardhan', qualification: 'MS Orthopedics', room: 'OPD-204', consultationFee: 700, active: true, schedule: defaultSchedule(15, '09:30', '14:30') },
  { id: 'doc-8', hospitalId: HOSP_METRO, departmentId: 'dept-ortho', name: 'Dr. Karan Malhotra', qualification: 'DNB Ortho, Sports Med', room: 'OPD-206', consultationFee: 650, active: true, schedule: defaultSchedule(20, '09:00', '13:00') },
  { id: 'doc-9', hospitalId: HOSP_METRO, departmentId: 'dept-peds', name: 'Dr. Neha Kapoor', qualification: 'MD Pediatrics', room: 'OPD-201', consultationFee: 600, active: true, schedule: defaultSchedule(15, '09:00', '13:30') },
  { id: 'doc-10', hospitalId: HOSP_METRO, departmentId: 'dept-peds', name: 'Dr. Amit Chatterjee', qualification: 'DCH, MD Pediatrics', room: 'OPD-202', consultationFee: 550, active: true, schedule: defaultSchedule(15, '10:00', '15:00') },
  { id: 'doc-11', hospitalId: HOSP_METRO, departmentId: 'dept-neuro', name: 'Dr. Arvind Nair', qualification: 'DM Neurology', room: 'OPD-401', consultationFee: 900, active: true, schedule: defaultSchedule(20, '09:00', '13:00') },
  { id: 'doc-12', hospitalId: HOSP_METRO, departmentId: 'dept-neuro', name: 'Dr. Ritu Sharma', qualification: 'MD, DM Neurology', room: 'OPD-402', consultationFee: 850, active: true, schedule: defaultSchedule(30, '10:00', '14:00') },
  { id: 'doc-13', hospitalId: HOSP_METRO, departmentId: 'dept-derm', name: 'Dr. Sneha Gokhale', qualification: 'MD Dermatology', room: 'OPD-108', consultationFee: 600, active: true, schedule: defaultSchedule(15, '09:00', '13:00') },
  { id: 'doc-14', hospitalId: HOSP_METRO, departmentId: 'dept-derm', name: 'Dr. Devika Rao', qualification: 'DVD, DNB Derm', room: 'OPD-109', consultationFee: 550, active: true, schedule: defaultSchedule(15, '10:00', '15:00') },
  // City Heart doctors
  { id: 'doc-city-1', hospitalId: HOSP_CITY, departmentId: 'dept-city-card', name: 'Dr. Rajiv Sen', qualification: 'MD, DM Interventional', room: 'Suite-501', consultationFee: 1200, active: true, schedule: defaultSchedule(15, '09:00', '14:00') },
  { id: 'doc-city-2', hospitalId: HOSP_CITY, departmentId: 'dept-city-trauma', name: 'Dr. Farhan Shaikh', qualification: 'MS Emergency Surgery', room: 'Bay-02', consultationFee: 900, active: true, schedule: defaultSchedule(15, '08:00', '16:00') },
];

const patientNames = [
  'Aarav Sharma',
  'Priya Nair',
  'Vikram Joshi',
  'Snehal Kulkarni',
  'Rohan Mehta',
  'Anjali Deshpande',
  'Kabir Verma',
  'Diya Iyer',
  'Manish Tiwari',
  'Pooja Sawant',
  'Arjun Reddy',
  'Shruti Patwardhan',
  'Kunal Bhosale',
  'Meenakshi Sundaram',
  'Harshvardhan Kale',
  'Nandini Rao',
  'Aditya Gokhale',
  'Roshni Chawla',
  'Sameer Merchant',
  'Gauri Joshi',
  'Nikhil Apte',
  'Aditi Shah',
  'Pranav Naik',
  'Ishita Sen',
  'Tejas Pawar',
  'Bhavna Agarwal',
  'Varun Kapoor',
  'Komal Jadhav',
  'Suresh Menon',
  'Ritika Bansal',
  'Omkar Shinde',
  'Swati Pandey',
  'Dhruv Malhotra',
  'Pallavi More',
  'Aryan Khanna',
  'Shilpa Rane',
  'Yashwant Patil',
  'Neha Choudhary',
  'Kartik Subramanian',
  'Vandana Gupta',
  'Raghavendra Hegde',
  'Sonia Fernandes',
];

const patients: Patient[] = patientNames.map((name, idx) => ({
  id: `pat-${idx + 1}`,
  hospitalId: HOSP_METRO,
  name,
  phone: `+91 98${String(21000000 + idx * 13719).slice(0, 8)}`,
  age: 22 + ((idx * 7) % 48),
  gender: idx % 2 === 0 ? 'Male' : 'Female',
  lastVisitDate: idx < 3 ? TODAY_ISO : `2026-11-${String(10 + (idx % 18)).padStart(2, '0')}`,
  whatsappOptIn: idx % 9 !== 8,
  notes: idx === 0 ? 'Annual cardiac follow-up · ECG uploaded' : idx === 2 ? 'Payment link sent via WhatsApp' : undefined,
}));

// Secondary hospital patients
patients.push(
  {
    id: 'pat-city-1',
    hospitalId: HOSP_CITY,
    name: 'Mitesh Parekh',
    phone: '+91 98204 55110',
    age: 54,
    gender: 'Male',
    lastVisitDate: TODAY_ISO,
    whatsappOptIn: true,
    notes: 'Post-angioplasty checkup',
  },
  {
    id: 'pat-city-2',
    hospitalId: HOSP_CITY,
    name: 'Zoya Khan',
    phone: '+91 98204 66219',
    age: 31,
    gender: 'Female',
    lastVisitDate: TODAY_ISO,
    whatsappOptIn: true,
  }
);

const slotCycle = [
  '09:00 AM', '09:15 AM', '09:30 AM', '09:45 AM',
  '10:00 AM', '10:15 AM', '10:30 AM', '10:45 AM',
  '11:00 AM', '11:15 AM', '11:45 AM', '12:00 PM',
  '12:15 PM', '12:30 PM', '12:45 PM', '01:00 PM',
];

const metroDoctors = doctors.filter((d) => d.hospitalId === HOSP_METRO);
const deptMap = new Map(departments.map((d) => [d.id, d.name]));

// Build exactly 42 today's appointments totaling ₹24,500 paid across paid consultations
// with 28 booked via WhatsApp, 39 with 24h reminders sent, and 3 pending payment links.
const paidAmountsPattern = [
  800, 500, 0, 700, 600, 600, 700, 800, 500, 900,
  600, 650, 700, 550, 500, 800, 600, 550, 700, 500,
  600, 850, 550, 650, 700, 450, 600, 550, 650, 800,
  500, 750, 600, 550, 650, 700, 600, 500, 550, 0,
  0, 600,
];
// Sum check of paidAmountsPattern: let's adjust the last paid entry so sum === 24500 exact.
const rawSum = paidAmountsPattern.reduce((acc, v) => acc + v, 0);
const diff = 24500 - rawSum;
paidAmountsPattern[41] += diff;

const todayAppointments: Appointment[] = patientNames.map((name, idx) => {
  const tokenNum = 14 + idx;
  const isFirst = idx === 0;
  const isSecond = idx === 1;
  const isThird = idx === 2;

  let doctor = metroDoctors[idx % metroDoctors.length];
  let slot = slotCycle[Math.floor(idx / 3) % slotCycle.length];
  let status: Appointment['status'] = idx < 10 ? 'Checked in' : idx < 22 ? 'Confirmed' : 'Completed';
  let paymentStatus: Appointment['paymentStatus'] = 'Paid';

  if (isFirst) {
    doctor = metroDoctors[0]; // Dr. Meera Iyer
    slot = '10:15 AM';
    status = 'Checked in';
    paymentStatus = 'Paid';
  } else if (isSecond) {
    doctor = metroDoctors[1]; // Dr. Rohan Kulkarni
    slot = '10:30 AM';
    status = 'Confirmed';
    paymentStatus = 'Paid';
  } else if (isThird) {
    doctor = metroDoctors[0]; // Dr. Meera Iyer
    slot = '10:45 AM';
    status = 'Pending payment';
    paymentStatus = 'Pending link';
  } else if (idx === 39 || idx === 40) {
    status = 'Pending payment';
    paymentStatus = 'Pending link';
  }

  const fee = paymentStatus === 'Pending link' ? doctor.consultationFee : paidAmountsPattern[idx];
  const source: Appointment['source'] = idx < 28 ? 'WhatsApp' : idx < 36 ? 'Walk-in' : 'Phone';
  const reminder24hSent = idx < 39;

  return {
    id: `apt-today-${idx + 1}`,
    hospitalId: HOSP_METRO,
    token: `#T-${String(tokenNum).padStart(3, '0')}`,
    patientId: `pat-${idx + 1}`,
    patientName: name,
    doctorId: doctor.id,
    doctorName: doctor.name,
    departmentId: doctor.departmentId,
    departmentName: deptMap.get(doctor.departmentId) || 'General Medicine',
    date: TODAY_ISO,
    slot,
    status,
    source,
    fee,
    paymentStatus,
    reminder24hSent,
    reminder2hSent: idx < 24,
    notes: isFirst
      ? 'Follow-up ECG review'
      : isThird
      ? 'Awaiting UPI payment confirmation'
      : undefined,
    createdAt: `${TODAY_ISO}T08:${String(10 + (idx % 45)).padStart(2, '0')}:00Z`,
  };
});

// Pre-booked slots for tomorrow (2026-12-26) matching Appointments___Availability.html
// Dr. Meera Iyer has 09:15 AM and 10:15 AM booked so those render disabled/strikethrough.
const tomorrowAppointments: Appointment[] = [
  {
    id: 'apt-tmrw-1',
    hospitalId: HOSP_METRO,
    token: '#T-101',
    patientId: 'pat-4',
    patientName: 'Snehal Kulkarni',
    doctorId: 'doc-1',
    doctorName: 'Dr. Meera Iyer',
    departmentId: 'dept-card',
    departmentName: 'Cardiology',
    date: TOMORROW_ISO,
    slot: '09:15 AM',
    status: 'Confirmed',
    source: 'WhatsApp',
    fee: 800,
    paymentStatus: 'Paid',
    reminder24hSent: true,
    reminder2hSent: false,
    notes: 'Blood pressure monitoring review',
    createdAt: `${TODAY_ISO}T11:20:00Z`,
  },
  {
    id: 'apt-tmrw-2',
    hospitalId: HOSP_METRO,
    token: '#T-102',
    patientId: 'pat-5',
    patientName: 'Rohan Mehta',
    doctorId: 'doc-1',
    doctorName: 'Dr. Meera Iyer',
    departmentId: 'dept-card',
    departmentName: 'Cardiology',
    date: TOMORROW_ISO,
    slot: '10:15 AM',
    status: 'Confirmed',
    source: 'Walk-in',
    fee: 800,
    paymentStatus: 'Pending link',
    reminder24hSent: false,
    reminder2hSent: false,
    createdAt: `${TODAY_ISO}T11:45:00Z`,
  },
  {
    id: 'apt-tmrw-3',
    hospitalId: HOSP_METRO,
    token: '#T-103',
    patientId: 'pat-6',
    patientName: 'Anjali Deshpande',
    doctorId: 'doc-2',
    doctorName: 'Dr. Rohan Kulkarni',
    departmentId: 'dept-gen',
    departmentName: 'General Medicine',
    date: TOMORROW_ISO,
    slot: '09:30 AM',
    status: 'Confirmed',
    source: 'WhatsApp',
    fee: 500,
    paymentStatus: 'Paid',
    reminder24hSent: true,
    reminder2hSent: false,
    createdAt: `${TODAY_ISO}T12:05:00Z`,
  },
];

// Secondary hospital appointments
const cityAppointments: Appointment[] = [
  {
    id: 'apt-city-1',
    hospitalId: HOSP_CITY,
    token: '#C-008',
    patientId: 'pat-city-1',
    patientName: 'Mitesh Parekh',
    doctorId: 'doc-city-1',
    doctorName: 'Dr. Rajiv Sen',
    departmentId: 'dept-city-card',
    departmentName: 'Interventional Cardiology',
    date: TODAY_ISO,
    slot: '10:00 AM',
    status: 'Checked in',
    source: 'WhatsApp',
    fee: 1200,
    paymentStatus: 'Paid',
    reminder24hSent: true,
    reminder2hSent: true,
    createdAt: `${TODAY_ISO}T08:15:00Z`,
  },
  {
    id: 'apt-city-2',
    hospitalId: HOSP_CITY,
    token: '#C-009',
    patientId: 'pat-city-2',
    patientName: 'Zoya Khan',
    doctorId: 'doc-city-2',
    doctorName: 'Dr. Farhan Shaikh',
    departmentId: 'dept-city-trauma',
    departmentName: 'Emergency & Trauma',
    date: TODAY_ISO,
    slot: '10:30 AM',
    status: 'Confirmed',
    source: 'Phone',
    fee: 900,
    paymentStatus: 'Pending link',
    reminder24hSent: true,
    reminder2hSent: false,
    createdAt: `${TODAY_ISO}T08:40:00Z`,
  },
];

const appointments: Appointment[] = [
  ...todayAppointments,
  ...tomorrowAppointments,
  ...cityAppointments,
];

const paymentMethods: PaymentRecord['method'][] = ['UPI', 'Razorpay Link', 'Card', 'Cash'];

const payments: PaymentRecord[] = todayAppointments.map((apt, idx) => ({
  id: `pay-${idx + 1}`,
  hospitalId: apt.hospitalId,
  appointmentId: apt.id,
  token: apt.token,
  patientName: apt.patientName,
  doctorName: apt.doctorName,
  amount: apt.fee,
  status: apt.paymentStatus,
  method: apt.paymentStatus === 'Pending link' ? 'Razorpay Link' : paymentMethods[idx % paymentMethods.length],
  reference: apt.paymentStatus === 'Pending link' ? `plink_MGH${1040 + idx}` : `pay_MGH${8820 + idx}`,
  date: apt.date,
  updatedAt: `${TODAY_ISO} · ${apt.slot}`,
}));

// Add City Heart payments
cityAppointments.forEach((apt, idx) => {
  payments.push({
    id: `pay-city-${idx + 1}`,
    hospitalId: apt.hospitalId,
    appointmentId: apt.id,
    token: apt.token,
    patientName: apt.patientName,
    doctorName: apt.doctorName,
    amount: apt.fee,
    status: apt.paymentStatus,
    method: apt.paymentStatus === 'Pending link' ? 'Razorpay Link' : 'UPI',
    reference: apt.paymentStatus === 'Pending link' ? `plink_CHT${201 + idx}` : `pay_CHT${401 + idx}`,
    date: apt.date,
    updatedAt: `${TODAY_ISO} · ${apt.slot}`,
  });
});

const whatsappLogs: WhatsAppLog[] = [
  {
    id: 'wa-1',
    hospitalId: HOSP_METRO,
    patientName: 'Aarav Sharma',
    phone: '+91 98210000',
    direction: 'Outbound',
    template: 'appointment_checkin_token',
    body: 'Checked in for Dr. Meera Iyer (Cardiology) at 10:15 AM. Your outpatient token is #T-014.',
    status: 'Read',
    workflowCode: 'WF05',
    timestamp: '25 Dec · 10:02 AM',
    appointmentToken: '#T-014',
  },
  {
    id: 'wa-2',
    hospitalId: HOSP_METRO,
    patientName: 'Vikram Joshi',
    phone: '+91 98210274',
    direction: 'Outbound',
    template: 'payment_link_retry',
    body: 'Complete your ₹800 consultation fee for Dr. Meera Iyer (#T-016 · 10:45 AM) to confirm check-in.',
    status: 'Queued',
    workflowCode: 'WF08',
    timestamp: '25 Dec · 09:58 AM',
    appointmentToken: '#T-016',
  },
  {
    id: 'wa-3',
    hospitalId: HOSP_METRO,
    patientName: 'Priya Nair',
    phone: '+91 98210137',
    direction: 'Inbound',
    template: 'patient_reply_confirm',
    body: 'YES — confirming my 10:30 AM appointment with Dr. Rohan Kulkarni.',
    status: 'Delivered',
    workflowCode: 'WF01',
    timestamp: '25 Dec · 09:44 AM',
    appointmentToken: '#T-015',
  },
  {
    id: 'wa-4',
    hospitalId: HOSP_METRO,
    patientName: 'Snehal Kulkarni',
    phone: '+91 98210411',
    direction: 'Outbound',
    template: 'reminder_24h_slot',
    body: 'Reminder: Your appointment with Dr. Meera Iyer is tomorrow (26 Dec) at 09:15 AM. Reply RESCHEDULE to modify.',
    status: 'Read',
    workflowCode: 'WF06',
    timestamp: '25 Dec · 09:15 AM',
    appointmentToken: '#T-101',
  },
  {
    id: 'wa-5',
    hospitalId: HOSP_METRO,
    patientName: 'Rohan Mehta',
    phone: '+91 98210548',
    direction: 'Inbound',
    template: 'slot_booking_request',
    body: 'Book Cardiology tomorrow morning with Dr. Meera Iyer around 10:15 AM.',
    status: 'Read',
    workflowCode: 'WF04',
    timestamp: '25 Dec · 09:08 AM',
    appointmentToken: '#T-102',
  },
  {
    id: 'wa-6',
    hospitalId: HOSP_METRO,
    patientName: 'Anjali Deshpande',
    phone: '+91 98210685',
    direction: 'Outbound',
    template: 'booking_confirmed_v2',
    body: 'Confirmed: Dr. Rohan Kulkarni (General Medicine) on 26 Dec at 09:30 AM. Token #T-103.',
    status: 'Delivered',
    workflowCode: 'WF05',
    timestamp: '25 Dec · 08:52 AM',
    appointmentToken: '#T-103',
  },
  {
    id: 'wa-7',
    hospitalId: HOSP_CITY,
    patientName: 'Mitesh Parekh',
    phone: '+91 98204 55110',
    direction: 'Outbound',
    template: 'appointment_checkin_token',
    body: 'Checked in at City Heart & Trauma Center for Dr. Rajiv Sen. Token #C-008.',
    status: 'Read',
    workflowCode: 'WF05',
    timestamp: '25 Dec · 09:40 AM',
    appointmentToken: '#C-008',
  },
];

const workflows: AutomationWorkflow[] = [
  {
    id: 'wf-01',
    hospitalId: HOSP_METRO,
    code: 'WF01',
    stage: 'Inbound',
    title: 'WhatsApp Webhook',
    badgeText: 'Healthy · 0 retries',
    status: 'Healthy',
    retriesQueued: 0,
    totalRunsToday: 128,
    successRate: '100%',
    lastRunAt: '25 Dec · 10:04 AM',
    description: 'Verifies Meta signature, deduplicates webhook message IDs, and routes inbound messages to triage.',
    executions: [
      { id: 'ex-101', timestamp: '10:04:12 AM', status: 'Success', idempotencyKey: 'wamid.HBgMOTE5ODIxMDA=', durationMs: 112, summary: 'Inbound confirmation reply routed for Priya Nair (#T-015)' },
      { id: 'ex-102', timestamp: '09:48:03 AM', status: 'Success', idempotencyKey: 'wamid.HBgMOTE5ODI0MTE=', durationMs: 98, summary: 'Deduplicated repeat webhook delivery ignored safely' },
      { id: 'ex-103', timestamp: '09:12:41 AM', status: 'Success', idempotencyKey: 'wamid.HBgMOTE5ODIxMDU=', durationMs: 126, summary: 'Slot inquiry forwarded to WF03' },
    ],
  },
  {
    id: 'wf-04',
    hospitalId: HOSP_METRO,
    code: 'WF04',
    stage: 'Booking',
    title: 'Atomic Creation',
    badgeText: 'Healthy · Idempotent',
    status: 'Healthy',
    retriesQueued: 0,
    totalRunsToday: 28,
    successRate: '100%',
    lastRunAt: '25 Dec · 09:51 AM',
    description: 'Creates outpatient appointments with slot conflict locking and unique composite index enforcement.',
    executions: [
      { id: 'ex-401', timestamp: '09:51:09 AM', status: 'Success', idempotencyKey: 'book_metro_doc1_20261226_1015', durationMs: 184, summary: 'Locked slot 10:15 AM for Dr. Meera Iyer (#T-102)' },
      { id: 'ex-402', timestamp: '09:30:22 AM', status: 'Success', idempotencyKey: 'book_metro_doc2_20261226_0930', durationMs: 162, summary: 'Locked slot 09:30 AM for Dr. Rohan Kulkarni (#T-103)' },
    ],
  },
  {
    id: 'wf-06',
    hospitalId: HOSP_METRO,
    code: 'WF06',
    stage: 'Reminders',
    title: '24h & 2h Alerts',
    badgeText: 'Scheduled',
    status: 'Scheduled',
    retriesQueued: 0,
    totalRunsToday: 39,
    successRate: '97.5%',
    lastRunAt: '25 Dec · 09:15 AM',
    description: 'Dispatches templated 24-hour and 2-hour WhatsApp reminders with one-tap confirmation buttons.',
    executions: [
      { id: 'ex-601', timestamp: '09:15:00 AM', status: 'Success', idempotencyKey: 'rem24_20261226_batch09', durationMs: 420, summary: 'Sent 39 scheduled 24h reminders (97.5% delivered)' },
      { id: 'ex-602', timestamp: '08:00:00 AM', status: 'Success', idempotencyKey: 'rem2_20261225_batch08', durationMs: 315, summary: 'Sent 24 morning 2h arrival alerts' },
    ],
  },
  {
    id: 'wf-08',
    hospitalId: HOSP_METRO,
    code: 'WF08',
    stage: 'Payments',
    title: 'Webhook & Retries',
    badgeText: '1 retry queued',
    status: 'Warning',
    retriesQueued: 1,
    totalRunsToday: 42,
    successRate: '97.6%',
    lastRunAt: '25 Dec · 09:58 AM',
    description: 'Reconciles Razorpay/UPI payment webhooks, updates ledger status, and retries timed-out callbacks.',
    executions: [
      { id: 'ex-801', timestamp: '09:58:14 AM', status: 'Queued', idempotencyKey: 'plink_MGH1042_retry1', durationMs: 2400, summary: 'Queued retry for Vikram Joshi (#T-016 · ₹800) payment webhook' },
      { id: 'ex-802', timestamp: '09:36:50 AM', status: 'Success', idempotencyKey: 'pay_MGH8820_ok', durationMs: 145, summary: 'Confirmed UPI payment ₹800 for Aarav Sharma (#T-014)' },
    ],
  },
  {
    id: 'wf-02',
    hospitalId: HOSP_METRO,
    code: 'WF02',
    stage: 'Triage',
    title: 'Intent & Menu Router',
    badgeText: 'Healthy · 0 retries',
    status: 'Healthy',
    retriesQueued: 0,
    totalRunsToday: 94,
    successRate: '100%',
    lastRunAt: '25 Dec · 09:49 AM',
    description: 'Parses patient quick-reply buttons (Book, Reschedule, Pay, Directions) and routes to domain workflows.',
    executions: [
      { id: 'ex-201', timestamp: '09:49:10 AM', status: 'Success', idempotencyKey: 'route_menu_88412', durationMs: 64, summary: 'Classified patient intent as BOOK_SLOT (Cardiology)' },
    ],
  },
  {
    id: 'wf-03',
    hospitalId: HOSP_METRO,
    code: 'WF03',
    stage: 'Availability',
    title: 'Live Slot Lookup',
    badgeText: 'Healthy · Idempotent',
    status: 'Healthy',
    retriesQueued: 0,
    totalRunsToday: 112,
    successRate: '100%',
    lastRunAt: '25 Dec · 09:50 AM',
    description: 'Queries active doctor shifts, break windows, leave dates, and locked appointments in real time.',
    executions: [
      { id: 'ex-301', timestamp: '09:50:44 AM', status: 'Success', idempotencyKey: 'slots_doc1_20261226', durationMs: 52, summary: 'Returned 13 open 15-min slots for Dr. Meera Iyer' },
    ],
  },
  {
    id: 'wf-05',
    hospitalId: HOSP_METRO,
    code: 'WF05',
    stage: 'Confirmation',
    title: 'Ticket & Token Dispatch',
    badgeText: 'Healthy · 0 retries',
    status: 'Healthy',
    retriesQueued: 0,
    totalRunsToday: 42,
    successRate: '100%',
    lastRunAt: '25 Dec · 10:02 AM',
    description: 'Sends structured WhatsApp confirmation cards with outpatient token number, OPD room, and floor.',
    executions: [
      { id: 'ex-501', timestamp: '10:02:18 AM', status: 'Success', idempotencyKey: 'tok_T014_sent', durationMs: 138, summary: 'Dispatched check-in token #T-014 to Aarav Sharma' },
    ],
  },
  {
    id: 'wf-07',
    hospitalId: HOSP_METRO,
    code: 'WF07',
    stage: 'Reschedule',
    title: 'Cancel & Slot Release',
    badgeText: 'Healthy · 0 retries',
    status: 'Healthy',
    retriesQueued: 0,
    totalRunsToday: 6,
    successRate: '100%',
    lastRunAt: '25 Dec · 08:47 AM',
    description: 'Releases cancelled appointment slots atomically and triggers waitlist notifications.',
    executions: [
      { id: 'ex-701', timestamp: '08:47:02 AM', status: 'Success', idempotencyKey: 'rel_doc5_20261225_1100', durationMs: 91, summary: 'Released 11:00 AM slot for Dr. Nikhil Joshi' },
    ],
  },
];

// Secondary hospital workflow entries so switching hospitals preserves isolation
const cityWorkflows: AutomationWorkflow[] = workflows.slice(0, 4).map((wf) => ({
  ...wf,
  id: `${wf.id}-city`,
  hospitalId: HOSP_CITY,
  retriesQueued: 0,
  status: wf.code === 'WF06' ? 'Scheduled' : 'Healthy',
  badgeText: wf.code === 'WF06' ? 'Scheduled' : 'Healthy · 0 retries',
  totalRunsToday: Math.max(4, Math.floor(wf.totalRunsToday / 3)),
}));

export function createSeedState(): CareFlowState {
  return {
    activeHospitalId: HOSP_METRO,
    currentUser: staffAccounts[0],
    theme: 'light',
    hospitals,
    staffAccounts,
    departments,
    doctors,
    patients,
    appointments,
    payments,
    whatsappLogs,
    workflows: [...workflows, ...cityWorkflows],
  };
}
