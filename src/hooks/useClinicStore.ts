import { useCallback, useEffect, useState } from 'react';
import {
  AVATAR_COLORS,
  INITIAL_AUDIT_LOG,
  INITIAL_CLINIC_PROFILE,
  INITIAL_INVOICES,
  INITIAL_PATIENTS,
  INITIAL_QUEUE,
  generateAbhaId,
  getInitials,
  nowLabel,
} from '../data/seedData';
import {
  AuditEvent,
  ClinicProfile,
  Invoice,
  InvoiceLineItem,
  InvoiceStatus,
  Medication,
  Patient,
  QueueItem,
  QueueStatus,
  VisitType,
  Vitals,
} from '../types/emr';

const STORAGE_KEY = 'medirecord_android_state_v1';

interface ClinicStoreState {
  patients: Patient[];
  queue: QueueItem[];
  invoices: Invoice[];
  auditLog: AuditEvent[];
  profile: ClinicProfile;
}

function loadState(): ClinicStoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ClinicStoreState>;
      if (Array.isArray(parsed.patients) && parsed.patients.length > 0) {
        return {
          patients: parsed.patients,
          queue: Array.isArray(parsed.queue) ? parsed.queue : INITIAL_QUEUE,
          invoices: Array.isArray(parsed.invoices) ? parsed.invoices : INITIAL_INVOICES,
          auditLog: Array.isArray(parsed.auditLog) ? parsed.auditLog : INITIAL_AUDIT_LOG,
          profile: parsed.profile ? { ...INITIAL_CLINIC_PROFILE, ...parsed.profile } : INITIAL_CLINIC_PROFILE,
        };
      }
    }
  } catch {
    // Fallback to initial seeded clinic state
  }
  return {
    patients: INITIAL_PATIENTS,
    queue: INITIAL_QUEUE,
    invoices: INITIAL_INVOICES,
    auditLog: INITIAL_AUDIT_LOG,
    profile: INITIAL_CLINIC_PROFILE,
  };
}

function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export function useClinicStore(onNotify: (msg: string) => void) {
  const [state, setState] = useState<ClinicStoreState>(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage full or unavailable
    }
  }, [state]);

  const appendAudit = (
    auditLog: AuditEvent[],
    action: string,
    target: string,
    category: AuditEvent['category'],
    actor?: string,
  ): AuditEvent[] => [
    {
      id: uid('aud'),
      timestamp: nowLabel(),
      actor: actor || state.profile.doctorName,
      action,
      target,
      category,
    },
    ...auditLog.slice(0, 49),
  ];

  const addPatient = useCallback(
    (input: {
      name: string;
      age: number;
      gender: 'Male' | 'Female' | 'Other';
      phone: string;
      visitType: VisitType;
      diagnosis: string;
      abha?: string;
      consentGranted: boolean;
      allergies: string[];
      vitals: Vitals;
    }) => {
      const abha = input.abha?.trim() || generateAbhaId();
      const patient: Patient = {
        id: uid('p'),
        name: input.name.trim(),
        initials: getInitials(input.name),
        color: AVATAR_COLORS[state.patients.length % AVATAR_COLORS.length],
        age: input.age,
        gender: input.gender,
        phone: input.phone.trim() || '+91 —',
        visitType: input.visitType,
        abha,
        abhaLinked: true,
        consentGranted: input.consentGranted,
        lastVisit: nowLabel(),
        syncStatus: 'Synced',
        vitals: input.vitals,
        diagnosis: input.diagnosis.trim() || 'General Consultation (Z00.0)',
        allergies: input.allergies,
        meds: [],
        notes: [
          {
            id: uid('n'),
            by: state.profile.doctorName,
            time: nowLabel(),
            category: 'General',
            text: `Patient registered with ABHA ${abha}. DPDP consent: ${input.consentGranted ? 'granted' : 'pending'}.`,
          },
        ],
      };

      setState((prev) => ({
        ...prev,
        patients: [patient, ...prev.patients],
        auditLog: appendAudit(
          prev.auditLog,
          `Registered patient & linked ABHA`,
          `${patient.name} (${abha})`,
          'ABHA',
        ),
      }));
      onNotify(`${patient.name} registered`);
      return patient.id;
    },
    [onNotify, state.patients.length, state.profile.doctorName],
  );

  const addClinicalNote = useCallback(
    (patientId: string, text: string, category: 'SOAP' | 'Follow-up' | 'Lab' | 'General' = 'SOAP') => {
      const trimmed = text.trim();
      if (!trimmed) return;
      setState((prev) => {
        const patient = prev.patients.find((p) => p.id === patientId);
        if (!patient) return prev;
        return {
          ...prev,
          patients: prev.patients.map((p) =>
            p.id === patientId
              ? {
                  ...p,
                  lastVisit: nowLabel(),
                  syncStatus: 'Synced',
                  notes: [
                    {
                      id: uid('n'),
                      by: prev.profile.doctorName,
                      time: nowLabel(),
                      category,
                      text: trimmed,
                    },
                    ...p.notes,
                  ],
                }
              : p,
          ),
          auditLog: appendAudit(prev.auditLog, 'Added clinical note', patient.name, 'Clinical'),
        };
      });
      onNotify('Note saved to chart');
    },
    [onNotify],
  );

  const deleteClinicalNote = useCallback(
    (patientId: string, noteId: string) => {
      setState((prev) => ({
        ...prev,
        patients: prev.patients.map((p) =>
          p.id === patientId
            ? { ...p, notes: p.notes.filter((n) => n.id !== noteId) }
            : p,
        ),
      }));
      onNotify('Note removed');
    },
    [onNotify],
  );

  const updateVitals = useCallback(
    (patientId: string, vitals: Vitals) => {
      setState((prev) => {
        const patient = prev.patients.find((p) => p.id === patientId);
        if (!patient) return prev;
        return {
          ...prev,
          patients: prev.patients.map((p) =>
            p.id === patientId ? { ...p, vitals, lastVisit: nowLabel(), syncStatus: 'Synced' } : p,
          ),
          auditLog: appendAudit(prev.auditLog, 'Updated patient vitals', patient.name, 'Clinical'),
        };
      });
      onNotify('Vitals updated');
    },
    [onNotify],
  );

  const updateDiagnosis = useCallback(
    (patientId: string, diagnosis: string, allergies: string[]) => {
      setState((prev) => {
        const patient = prev.patients.find((p) => p.id === patientId);
        if (!patient) return prev;
        return {
          ...prev,
          patients: prev.patients.map((p) =>
            p.id === patientId ? { ...p, diagnosis: diagnosis.trim(), allergies } : p,
          ),
          auditLog: appendAudit(prev.auditLog, 'Updated diagnosis & allergies', patient.name, 'Clinical'),
        };
      });
      onNotify('Diagnosis updated');
    },
    [onNotify],
  );

  const toggleAbhaConsent = useCallback(
    (patientId: string) => {
      setState((prev) => {
        const patient = prev.patients.find((p) => p.id === patientId);
        if (!patient) return prev;
        const nextConsent = !patient.consentGranted;
        return {
          ...prev,
          patients: prev.patients.map((p) =>
            p.id === patientId ? { ...p, consentGranted: nextConsent } : p,
          ),
          auditLog: appendAudit(
            prev.auditLog,
            nextConsent ? 'DPDP consent granted' : 'DPDP consent paused',
            `${patient.name} (${patient.abha})`,
            'DPDP Consent',
          ),
        };
      });
      onNotify('Consent status updated');
    },
    [onNotify],
  );

  const markPatientSynced = useCallback(
    (patientId: string) => {
      setState((prev) => {
        const patient = prev.patients.find((p) => p.id === patientId);
        if (!patient) return prev;
        return {
          ...prev,
          patients: prev.patients.map((p) =>
            p.id === patientId ? { ...p, syncStatus: 'Synced', abhaLinked: true } : p,
          ),
          auditLog: appendAudit(
            prev.auditLog,
            'Synced FHIR R4 bundle to ABDM',
            `${patient.name} (${patient.abha})`,
            'ABHA',
          ),
        };
      });
      onNotify('Chart synced with ABDM');
    },
    [onNotify],
  );

  const addMedication = useCallback(
    (patientId: string, med: Omit<Medication, 'id' | 'prescribedAt'>) => {
      setState((prev) => {
        const patient = prev.patients.find((p) => p.id === patientId);
        if (!patient) return prev;
        const newMed: Medication = {
          ...med,
          id: uid('m'),
          prescribedAt: 'Today',
        };
        return {
          ...prev,
          patients: prev.patients.map((p) =>
            p.id === patientId ? { ...p, meds: [newMed, ...p.meds] } : p,
          ),
          auditLog: appendAudit(
            prev.auditLog,
            `Prescribed ${med.name} ${med.dose} (${med.schedule})`,
            patient.name,
            'Clinical',
          ),
        };
      });
      onNotify(`${med.name} added to Rx`);
    },
    [onNotify],
  );

  const removeMedication = useCallback(
    (patientId: string, medId: string) => {
      setState((prev) => ({
        ...prev,
        patients: prev.patients.map((p) =>
          p.id === patientId ? { ...p, meds: p.meds.filter((m) => m.id !== medId) } : p,
        ),
      }));
      onNotify('Medication removed');
    },
    [onNotify],
  );

  const addToQueue = useCallback(
    (input: {
      patientId: string;
      visitType: VisitType;
      slotTime: string;
      chiefComplaint: string;
      fee: number;
    }) => {
      setState((prev) => {
        const patient = prev.patients.find((p) => p.id === input.patientId);
        if (!patient) return prev;
        const nextToken = prev.queue.reduce((max, item) => Math.max(max, item.tokenNumber), 0) + 1;
        const item: QueueItem = {
          id: uid('q'),
          tokenNumber: nextToken,
          patientId: patient.id,
          patientName: patient.name,
          visitType: input.visitType,
          slotTime: input.slotTime || 'Walk-in',
          chiefComplaint: input.chiefComplaint.trim() || 'OPD Consultation',
          status: QueueStatus.Waiting,
          reminderSent: false,
          fee: input.fee,
        };
        return {
          ...prev,
          queue: [...prev.queue, item],
          auditLog: appendAudit(
            prev.auditLog,
            `Issued Token #${nextToken} (${input.visitType})`,
            patient.name,
            'Queue',
            'Front Desk',
          ),
        };
      });
      onNotify('Added to live queue');
    },
    [onNotify],
  );

  const setQueueStatus = useCallback(
    (queueId: string, status: QueueStatus) => {
      setState((prev) => {
        const item = prev.queue.find((q) => q.id === queueId);
        if (!item) return prev;
        return {
          ...prev,
          queue: prev.queue.map((q) => (q.id === queueId ? { ...q, status } : q)),
          auditLog: appendAudit(
            prev.auditLog,
            `Token #${item.tokenNumber} marked ${status.replace('_', ' ')}`,
            item.patientName,
            'Queue',
          ),
        };
      });
    },
    [],
  );

  const toggleQueueReminder = useCallback(
    (queueId: string) => {
      setState((prev) => ({
        ...prev,
        queue: prev.queue.map((q) =>
          q.id === queueId ? { ...q, reminderSent: !q.reminderSent } : q,
        ),
      }));
      onNotify('WhatsApp/SMS reminder logged');
    },
    [onNotify],
  );

  const removeQueueItem = useCallback(
    (queueId: string) => {
      setState((prev) => ({
        ...prev,
        queue: prev.queue.filter((q) => q.id !== queueId),
      }));
      onNotify('Token removed');
    },
    [onNotify],
  );

  const createInvoice = useCallback(
    (input: {
      patientId: string;
      items: InvoiceLineItem[];
      gstRate: number;
      status: InvoiceStatus;
      paymentMode: Invoice['paymentMode'];
      tpaName?: string;
    }) => {
      setState((prev) => {
        const patient = prev.patients.find((p) => p.id === input.patientId);
        if (!patient) return prev;
        const seq = 414 + prev.invoices.length;
        const inv: Invoice = {
          id: uid('inv'),
          invoiceNumber: `MR-2026-0${seq}`,
          patientId: patient.id,
          patientName: patient.name,
          date: nowLabel(),
          items: input.items,
          gstRate: input.gstRate,
          status: input.status,
          paymentMode: input.paymentMode,
          tpaName: input.tpaName,
        };
        return {
          ...prev,
          invoices: [inv, ...prev.invoices],
          auditLog: appendAudit(
            prev.auditLog,
            `Created invoice ${inv.invoiceNumber} (${input.paymentMode})`,
            patient.name,
            'Billing',
            'Front Desk',
          ),
        };
      });
      onNotify('GST invoice created');
    },
    [onNotify],
  );

  const setInvoiceStatus = useCallback(
    (invoiceId: string, status: InvoiceStatus) => {
      setState((prev) => {
        const inv = prev.invoices.find((i) => i.id === invoiceId);
        if (!inv) return prev;
        return {
          ...prev,
          invoices: prev.invoices.map((i) => (i.id === invoiceId ? { ...i, status } : i)),
          auditLog: appendAudit(
            prev.auditLog,
            `Invoice ${inv.invoiceNumber} updated to ${status.replace('_', ' ')}`,
            inv.patientName,
            'Billing',
            'Front Desk',
          ),
        };
      });
      onNotify('Invoice status updated');
    },
    [onNotify],
  );

  const updateProfile = useCallback(
    (profile: ClinicProfile) => {
      setState((prev) => ({ ...prev, profile }));
      onNotify('Clinic profile saved');
    },
    [onNotify],
  );

  const exportBackup = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `medirecord-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Clinic backup downloaded');
  }, [onNotify, state]);

  const resetDemoData = useCallback(() => {
    const fresh: ClinicStoreState = {
      patients: INITIAL_PATIENTS,
      queue: INITIAL_QUEUE,
      invoices: INITIAL_INVOICES,
      auditLog: INITIAL_AUDIT_LOG,
      profile: INITIAL_CLINIC_PROFILE,
    };
    setState(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    onNotify('Demo clinic data restored');
  }, [onNotify]);

  return {
    ...state,
    addPatient,
    addClinicalNote,
    deleteClinicalNote,
    updateVitals,
    updateDiagnosis,
    toggleAbhaConsent,
    markPatientSynced,
    addMedication,
    removeMedication,
    addToQueue,
    setQueueStatus,
    toggleQueueReminder,
    removeQueueItem,
    createInvoice,
    setInvoiceStatus,
    updateProfile,
    exportBackup,
    resetDemoData,
  };
}
