export enum NavTab {
  Home = 'home',
  Patients = 'patients',
  Queue = 'queue',
  Billing = 'billing',
  Clinic = 'clinic',
}

export enum VisitType {
  OPD = 'OPD',
  FollowUp = 'Follow-up',
  Teleconsult = 'Teleconsult',
}

export enum QueueStatus {
  Waiting = 'waiting',
  InConsult = 'in_consult',
  Completed = 'completed',
}

export enum InvoiceStatus {
  Paid = 'paid',
  Pending = 'pending',
  TPAClaim = 'tpa_claim',
}

export interface Vitals {
  bp: string;
  pulse: string;
  temp: string;
  spo2: string;
  weight?: string;
}

export interface Medication {
  id: string;
  name: string;
  generic: string;
  dose: string;
  schedule: string;
  duration: string;
  instructions: string;
  prescribedAt: string;
}

export interface ClinicalNote {
  id: string;
  by: string;
  time: string;
  text: string;
  category?: 'SOAP' | 'Follow-up' | 'Lab' | 'General';
}

export interface Patient {
  id: string;
  name: string;
  initials: string;
  color: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  phone: string;
  visitType: VisitType;
  abha: string;
  abhaLinked: boolean;
  consentGranted: boolean;
  lastVisit: string;
  syncStatus: 'Synced' | 'Pending';
  vitals: Vitals;
  diagnosis: string;
  allergies: string[];
  meds: Medication[];
  notes: ClinicalNote[];
}

export interface QueueItem {
  id: string;
  tokenNumber: number;
  patientId: string;
  patientName: string;
  visitType: VisitType;
  slotTime: string;
  chiefComplaint: string;
  status: QueueStatus;
  reminderSent: boolean;
  fee: number;
}

export interface InvoiceLineItem {
  description: string;
  qty: number;
  rate: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  patientId: string;
  patientName: string;
  date: string;
  items: InvoiceLineItem[];
  gstRate: number;
  status: InvoiceStatus;
  paymentMode: 'UPI' | 'Cash' | 'Card' | 'NHCX TPA';
  tpaName?: string;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
  category: 'ABHA' | 'DPDP Consent' | 'Clinical' | 'Billing' | 'Queue';
}

export interface ClinicProfile {
  clinicName: string;
  city: string;
  address: string;
  phone: string;
  gstin: string;
  doctorName: string;
  registrationNo: string;
  specialty: string;
}

export interface DrugCatalogItem {
  brand: string;
  generic: string;
  defaultDose: string;
  defaultSchedule: string;
  defaultDuration: string;
  interactions: string[];
  genericTip: string;
}

export interface OpdHourSlot {
  label: string;
  patients: number;
}
