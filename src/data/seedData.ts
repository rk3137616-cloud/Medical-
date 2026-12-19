import {
  AuditEvent,
  ClinicProfile,
  DrugCatalogItem,
  Invoice,
  InvoiceStatus,
  OpdHourSlot,
  Patient,
  QueueItem,
  QueueStatus,
  VisitType,
} from '../types/emr';

export const AVATAR_COLORS = [
  '#0d9488',
  '#0ea5e9',
  '#4f46e5',
  '#0f766e',
  '#0284c7',
  '#64748b',
];

export const INITIAL_CLINIC_PROFILE: ClinicProfile = {
  clinicName: 'Demo Clinic',
  city: 'Bengaluru',
  address: '100 Feet Road, Indiranagar, Bengaluru 560038',
  phone: '+91 80 4123 7890',
  gstin: '29AABCM4821K1Z5',
  doctorName: 'Dr. Ananya Rao',
  registrationNo: 'KMC-84219',
  specialty: 'General Medicine',
};

export const INITIAL_PATIENTS: Patient[] = [
  {
    id: 'p1',
    name: 'Ramesh Kumar',
    initials: 'RK',
    color: '#0d9488',
    age: 42,
    gender: 'Male',
    phone: '+91 98450 23190',
    visitType: VisitType.OPD,
    abha: '12-3456-7890-1234',
    abhaLinked: true,
    consentGranted: true,
    lastVisit: 'Today, 10:20 AM',
    syncStatus: 'Synced',
    vitals: {
      bp: '128/82 mmHg',
      pulse: '76 bpm',
      temp: '98.4 °F',
      spo2: '97%',
      weight: '74 kg',
    },
    diagnosis: 'Type 2 Diabetes Mellitus (E11.9)',
    allergies: ['Penicillin'],
    meds: [
      {
        id: 'm1',
        name: 'Metformin',
        generic: 'Metformin Hydrochloride',
        dose: '500 mg',
        schedule: '1-0-1',
        duration: '30 days',
        instructions: 'After food',
        prescribedAt: 'Today',
      },
      {
        id: 'm2',
        name: 'Atorvastatin',
        generic: 'Atorvastatin Calcium',
        dose: '10 mg',
        schedule: '0-0-1',
        duration: '30 days',
        instructions: 'At bedtime',
        prescribedAt: 'Today',
      },
      {
        id: 'm3',
        name: 'Telmisartan',
        generic: 'Telmisartan',
        dose: '40 mg',
        schedule: '1-0-0',
        duration: '30 days',
        instructions: 'Before breakfast',
        prescribedAt: 'Today',
      },
    ],
    notes: [
      {
        id: 'n1',
        by: 'Dr. Ananya Rao',
        time: 'Today, 10:20 AM',
        category: 'SOAP',
        text: 'HbA1c 7.4%. Continue metformin, review diet adherence in 3 months.',
      },
      {
        id: 'n2',
        by: 'Dr. Ananya Rao',
        time: '12 Nov 2026',
        category: 'Follow-up',
        text: 'BP controlled. No hypoglycaemia episodes reported.',
      },
    ],
  },
  {
    id: 'p2',
    name: 'Sunita Patel',
    initials: 'SP',
    color: '#0ea5e9',
    age: 35,
    gender: 'Female',
    phone: '+91 98801 44512',
    visitType: VisitType.OPD,
    abha: '98-7654-3210-5678',
    abhaLinked: true,
    consentGranted: true,
    lastVisit: 'Today, 11:05 AM',
    syncStatus: 'Synced',
    vitals: {
      bp: '146/94 mmHg',
      pulse: '88 bpm',
      temp: '98.6 °F',
      spo2: '98%',
      weight: '62 kg',
    },
    diagnosis: 'Essential Hypertension (I10)',
    allergies: [],
    meds: [
      {
        id: 'm4',
        name: 'Amlodipine',
        generic: 'Amlodipine Besylate',
        dose: '5 mg',
        schedule: '1-0-0',
        duration: '30 days',
        instructions: 'Morning with water',
        prescribedAt: 'Today',
      },
      {
        id: 'm5',
        name: 'Hydrochlorothiazide',
        generic: 'Hydrochlorothiazide',
        dose: '12.5 mg',
        schedule: '1-0-0',
        duration: '30 days',
        instructions: 'After breakfast',
        prescribedAt: 'Today',
      },
    ],
    notes: [
      {
        id: 'n3',
        by: 'Dr. Ananya Rao',
        time: 'Today, 11:05 AM',
        category: 'SOAP',
        text: 'BP still elevated. Advised salt restriction and 30 min daily walk. Review in 2 weeks.',
      },
    ],
  },
  {
    id: 'p3',
    name: 'Arjun Mehta',
    initials: 'AM',
    color: '#4f46e5',
    age: 58,
    gender: 'Male',
    phone: '+91 99002 77831',
    visitType: VisitType.FollowUp,
    abha: '45-6789-0123-9012',
    abhaLinked: true,
    consentGranted: true,
    lastVisit: '08 Nov 2026',
    syncStatus: 'Pending',
    vitals: {
      bp: '134/86 mmHg',
      pulse: '72 bpm',
      temp: '98.1 °F',
      spo2: '96%',
      weight: '68 kg',
    },
    diagnosis: 'Chronic Obstructive Pulmonary Disease (J44.9)',
    allergies: ['Sulfa drugs'],
    meds: [
      {
        id: 'm6',
        name: 'Formoterol + Budesonide inhaler',
        generic: 'Formoterol / Budesonide',
        dose: '2 puffs',
        schedule: '1-0-1',
        duration: '30 days',
        instructions: 'Rinse mouth after inhalation',
        prescribedAt: '08 Nov 2026',
      },
      {
        id: 'm7',
        name: 'Tiotropium',
        generic: 'Tiotropium Bromide',
        dose: '18 mcg',
        schedule: '1-0-0',
        duration: '30 days',
        instructions: '1 puff OD via rotahaler',
        prescribedAt: '08 Nov 2026',
      },
    ],
    notes: [
      {
        id: 'n4',
        by: 'Dr. Ananya Rao',
        time: '08 Nov 2026',
        category: 'Lab',
        text: 'Spirometry shows moderate obstruction. Inhaler technique reviewed and corrected.',
      },
    ],
  },
];

export const INITIAL_QUEUE: QueueItem[] = [
  {
    id: 'q1',
    tokenNumber: 1,
    patientId: 'p1',
    patientName: 'Ramesh Kumar',
    visitType: VisitType.OPD,
    slotTime: '10:00 AM',
    chiefComplaint: 'HbA1c review & refill',
    status: QueueStatus.Completed,
    reminderSent: true,
    fee: 600,
  },
  {
    id: 'q2',
    tokenNumber: 2,
    patientId: 'p2',
    patientName: 'Sunita Patel',
    visitType: VisitType.OPD,
    slotTime: '10:45 AM',
    chiefComplaint: 'Elevated home BP readings',
    status: QueueStatus.InConsult,
    reminderSent: true,
    fee: 600,
  },
  {
    id: 'q3',
    tokenNumber: 3,
    patientId: 'p3',
    patientName: 'Arjun Mehta',
    visitType: VisitType.FollowUp,
    slotTime: '11:30 AM',
    chiefComplaint: 'COPD inhaler follow-up',
    status: QueueStatus.Waiting,
    reminderSent: false,
    fee: 450,
  },
];

export const INITIAL_INVOICES: Invoice[] = [
  {
    id: 'inv1',
    invoiceNumber: 'MR-2026-0412',
    patientId: 'p1',
    patientName: 'Ramesh Kumar',
    date: 'Today, 10:35 AM',
    items: [
      { description: 'General Medicine Consultation', qty: 1, rate: 600 },
      { description: 'HbA1c Rapid Point-of-Care Test', qty: 1, rate: 450 },
    ],
    gstRate: 0,
    status: InvoiceStatus.Paid,
    paymentMode: 'UPI',
  },
  {
    id: 'inv2',
    invoiceNumber: 'MR-2026-0413',
    patientId: 'p2',
    patientName: 'Sunita Patel',
    date: 'Today, 11:12 AM',
    items: [
      { description: 'OPD Consultation & BP Monitoring', qty: 1, rate: 600 },
      { description: '12-Lead ECG Interpretation', qty: 1, rate: 500 },
    ],
    gstRate: 0,
    status: InvoiceStatus.Pending,
    paymentMode: 'UPI',
  },
  {
    id: 'inv3',
    invoiceNumber: 'MR-2026-0409',
    patientId: 'p3',
    patientName: 'Arjun Mehta',
    date: '08 Nov 2026',
    items: [
      { description: 'Pulmonary Follow-up Consultation', qty: 1, rate: 600 },
      { description: 'Spirometry Lung Function Panel', qty: 1, rate: 1400 },
      { description: 'Nebulisation Kit (GST 12%)', qty: 1, rate: 350 },
    ],
    gstRate: 12,
    status: InvoiceStatus.TPAClaim,
    paymentMode: 'NHCX TPA',
    tpaName: 'Star Health Cashless',
  },
];

export const INITIAL_AUDIT_LOG: AuditEvent[] = [
  {
    id: 'a1',
    timestamp: 'Today, 11:05 AM',
    actor: 'Dr. Ananya Rao',
    action: 'Updated clinical note & vitals',
    target: 'Sunita Patel (ABHA 98-7654-3210-5678)',
    category: 'Clinical',
  },
  {
    id: 'a2',
    timestamp: 'Today, 10:35 AM',
    actor: 'Front Desk',
    action: 'Issued invoice MR-2026-0412 (UPI)',
    target: 'Ramesh Kumar',
    category: 'Billing',
  },
  {
    id: 'a3',
    timestamp: 'Today, 10:20 AM',
    actor: 'Dr. Ananya Rao',
    action: 'DPDP consent verified for FHIR exchange',
    target: 'Ramesh Kumar (ABHA 12-3456-7890-1234)',
    category: 'DPDP Consent',
  },
  {
    id: 'a4',
    timestamp: '08 Nov 2026',
    actor: 'Dr. Ananya Rao',
    action: 'Submitted NHCX cashless claim MR-2026-0409',
    target: 'Arjun Mehta',
    category: 'Billing',
  },
];

export const OPD_HOURLY_ACTIVITY: OpdHourSlot[] = [
  { label: '9 AM', patients: 4 },
  { label: '10 AM', patients: 7 },
  { label: '11 AM', patients: 6 },
  { label: '12 PM', patients: 9 },
  { label: '2 PM', patients: 5 },
  { label: '4 PM', patients: 10 },
  { label: '5 PM', patients: 8 },
  { label: '6 PM', patients: 5 },
];

export const DRUG_CATALOG: DrugCatalogItem[] = [
  {
    brand: 'Metformin',
    generic: 'Metformin Hydrochloride',
    defaultDose: '500 mg',
    defaultSchedule: '1-0-1',
    defaultDuration: '30 days',
    interactions: ['Iodinated contrast', 'High alcohol intake'],
    genericTip: 'Jan Aushadhi generic available (~₹12 / 15 tabs)',
  },
  {
    brand: 'Telmisartan',
    generic: 'Telmisartan',
    defaultDose: '40 mg',
    defaultSchedule: '1-0-0',
    defaultDuration: '30 days',
    interactions: ['Potassium supplements', 'NSAIDs (Ibuprofen)', 'ACE inhibitors'],
    genericTip: 'Generic Telmisartan 40mg reduces cost by ~65%',
  },
  {
    brand: 'Amlodipine',
    generic: 'Amlodipine Besylate',
    defaultDose: '5 mg',
    defaultSchedule: '1-0-0',
    defaultDuration: '30 days',
    interactions: ['Simvastatin >20mg'],
    genericTip: 'Generic Amlodipine 5mg available across pharmacies',
  },
  {
    brand: 'Atorvastatin',
    generic: 'Atorvastatin Calcium',
    defaultDose: '10 mg',
    defaultSchedule: '0-0-1',
    defaultDuration: '30 days',
    interactions: ['Clarithromycin', 'Grapefruit juice'],
    genericTip: 'Standard generic Atorvastatin 10mg widely stocked',
  },
  {
    brand: 'Paracetamol',
    generic: 'Acetaminophen',
    defaultDose: '650 mg',
    defaultSchedule: '1-1-1',
    defaultDuration: '5 days',
    interactions: ['Warfarin (high doses)', 'Chronic alcohol'],
    genericTip: 'Avoid combining with other cold remedies containing PCM',
  },
  {
    brand: 'Pantoprazole',
    generic: 'Pantoprazole Sodium',
    defaultDose: '40 mg',
    defaultSchedule: '1-0-0',
    defaultDuration: '14 days',
    interactions: ['Clopidogrel (monitor)', 'Iron absorption'],
    genericTip: 'Take 30 minutes before breakfast for best efficacy',
  },
  {
    brand: 'Amoxicillin + Clavulanate',
    generic: 'Co-amoxiclav',
    defaultDose: '625 mg',
    defaultSchedule: '1-0-1',
    defaultDuration: '5 days',
    interactions: ['Penicillin allergy', 'Methotrexate'],
    genericTip: 'Check beta-lactam / penicillin allergy before prescribing',
  },
  {
    brand: 'Ibuprofen',
    generic: 'Ibuprofen',
    defaultDose: '400 mg',
    defaultSchedule: '1-0-1',
    defaultDuration: '3 days',
    interactions: ['Telmisartan', 'Aspirin', 'Amlodipine', 'Hydrochlorothiazide'],
    genericTip: 'NSAID caution: may elevate BP and reduce antihypertensive effect',
  },
  {
    brand: 'Azithromycin',
    generic: 'Azithromycin Dihydrate',
    defaultDose: '500 mg',
    defaultSchedule: '1-0-0',
    defaultDuration: '3 days',
    interactions: ['Amiodarone', 'Antacids (separate by 2h)'],
    genericTip: 'Single daily dose improves patient adherence',
  },
];

export const PRICING_PLANS = [
  {
    id: 'starter',
    name: 'Clinic Starter',
    subtitle: 'For solo practitioners',
    monthly: 2999,
    annual: 2499,
    featured: false,
    features: [
      '1 doctor, 1 clinic location',
      'Unlimited patient records',
      'e-Prescribing & printing',
      'Appointment scheduling',
      'ABHA ID linking',
      'Email support (48 hrs)',
    ],
  },
  {
    id: 'growth',
    name: 'Polyclinic Growth',
    subtitle: 'For multi-doctor clinics',
    monthly: 9999,
    annual: 8299,
    featured: true,
    features: [
      'Up to 5 doctors, 2 locations',
      'Everything in Starter',
      'Billing, GST invoices & TPA claims',
      'Teleconsultation module',
      'Lab & pharmacy integration',
      'WhatsApp reminders',
      'Priority phone support',
    ],
  },
  {
    id: 'enterprise',
    name: 'Hospital Enterprise',
    subtitle: 'For nursing homes & hospitals',
    monthly: null,
    annual: null,
    featured: false,
    features: [
      'Unlimited doctors & locations',
      'IPD, OT & discharge workflows',
      'Full HIS integration',
      'HL7/FHIR API access',
      'Dedicated account manager',
      'On-site training & 24×7 SLA',
    ],
  },
];

export const FAQ_ITEMS = [
  {
    q: 'Do I need to install any software?',
    a: 'No. MediRecord runs directly in the browser and installs to your Android home screen as a lightweight app. Nothing needs to be maintained on clinic PCs.',
  },
  {
    q: 'Is my patient data stored in India?',
    a: 'Production clinic deployments keep all records in Indian data centres with AES-256 encryption at rest and TLS 1.3 in transit, with hourly encrypted backups retained for 30 days.',
  },
  {
    q: 'How does ABDM integration work?',
    a: 'You can create or link an ABHA ID directly from the patient registration screen. Records exchange using HL7 FHIR R4, with consent captured and logged under the ABDM framework.',
  },
  {
    q: 'What happens if my internet goes down?',
    a: 'MediRecord keeps a local cache of recent patient charts, letting you read charts, manage the queue, and draft clinical notes offline.',
  },
  {
    q: 'Can I migrate my existing records?',
    a: 'Yes. Bulk import from Excel/CSV and major EMR systems is supported. Standard migration for up to 10,000 patient records is included in the Growth plan.',
  },
  {
    q: 'Is there a free trial?',
    a: 'Yes — 14 days with full feature access and no credit card required. Your clinic data carries over if you subscribe.',
  },
];

export const ICD10_QUICK_PICKS = [
  'Type 2 Diabetes Mellitus (E11.9)',
  'Essential Hypertension (I10)',
  'Chronic Obstructive Pulmonary Disease (J44.9)',
  'Acute Upper Respiratory Infection (J06.9)',
  'Viral Fever (B34.9)',
  'Gastro-oesophageal Reflux Disease (K21.9)',
  'Hypothyroidism (E03.9)',
  'Migraine without Aura (G43.0)',
];

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function generateAbhaId(): string {
  const seg = (len: number) =>
    Array.from({ length: len }, () => Math.floor(Math.random() * 10)).join('');
  return `${seg(2)}-${seg(4)}-${seg(4)}-${seg(4)}`;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'PT';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function nowLabel(): string {
  const d = new Date();
  const time = d.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  return `Today, ${time}`;
}

export function checkDrugInteractions(
  candidateBrand: string,
  currentMeds: { name: string }[],
  allergies: string[],
): string[] {
  const entry = DRUG_CATALOG.find(
    (d) => d.brand.toLowerCase() === candidateBrand.toLowerCase(),
  );
  if (!entry) return [];
  const warnings: string[] = [];
  const medNames = currentMeds.map((m) => m.name.toLowerCase());
  const allergyText = allergies.map((a) => a.toLowerCase());

  for (const rule of entry.interactions) {
    const rLow = rule.toLowerCase();
    if (allergyText.some((a) => rLow.includes(a) || a.includes(rLow.replace(' allergy', '')))) {
      warnings.push(`Allergy alert: ${rule}`);
    } else if (medNames.some((m) => rLow.includes(m.split(' ')[0]) || m.includes(rLow.split(' ')[0]))) {
      warnings.push(`Interaction with active med: ${rule}`);
    }
  }
  return warnings;
}
