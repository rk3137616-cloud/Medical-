import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Edit3,
  Plus,
  Printer,
  ReceiptIndianRupee,
  RefreshCw,
  Search,
  ShieldCheck,
  Ticket,
  Trash2,
  UserPlus,
} from 'lucide-react';
import {
  DRUG_CATALOG,
  ICD10_QUICK_PICKS,
  checkDrugInteractions,
} from '../data/seedData';
import {
  Medication,
  Patient,
  VisitType,
  Vitals,
} from '../types/emr';
import { BottomSheet } from './BottomSheet';

interface PatientsViewProps {
  patients: Patient[];
  selectedPatientId: string | null;
  mobileShowDetail: boolean;
  onSelectPatient: (patientId: string) => void;
  onBackToList: () => void;
  onOpenNewPatient: () => void;
  onAddNote: (patientId: string, text: string, category: 'SOAP' | 'Follow-up' | 'Lab' | 'General') => void;
  onDeleteNote: (patientId: string, noteId: string) => void;
  onUpdateVitals: (patientId: string, vitals: Vitals) => void;
  onUpdateDiagnosis: (patientId: string, diagnosis: string, allergies: string[]) => void;
  onToggleConsent: (patientId: string) => void;
  onSyncPatient: (patientId: string) => void;
  onAddMedication: (patientId: string, med: Omit<Medication, 'id' | 'prescribedAt'>) => void;
  onRemoveMedication: (patientId: string, medId: string) => void;
  onPrintRx: (patient: Patient) => void;
  onQueuePatient: (patientId: string) => void;
  onBillPatient: (patientId: string) => void;
  openRxSheetForPatientId: string | null;
  onCloseRxSheet: () => void;
}

export const PatientsView: React.FC<PatientsViewProps> = ({
  patients,
  selectedPatientId,
  mobileShowDetail,
  onSelectPatient,
  onBackToList,
  onOpenNewPatient,
  onAddNote,
  onDeleteNote,
  onUpdateVitals,
  onUpdateDiagnosis,
  onToggleConsent,
  onSyncPatient,
  onAddMedication,
  onRemoveMedication,
  onPrintRx,
  onQueuePatient,
  onBillPatient,
  openRxSheetForPatientId,
  onCloseRxSheet,
}) => {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | VisitType>('all');
  const [noteText, setNoteText] = useState('');
  const [noteCategory, setNoteCategory] = useState<'SOAP' | 'Follow-up' | 'Lab' | 'General'>('SOAP');

  // Sheets
  const [vitalsSheetOpen, setVitalsSheetOpen] = useState(false);
  const [dxSheetOpen, setDxSheetOpen] = useState(false);
  const [localRxOpen, setLocalRxOpen] = useState(false);

  const filteredPatients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return patients.filter((p) => {
      const matchesType = filterType === 'all' || p.visitType === filterType;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.abha.toLowerCase().includes(q) ||
        p.diagnosis.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [patients, search, filterType]);

  const activePatient =
    patients.find((p) => p.id === selectedPatientId) || patients[0] || null;

  const isRxOpen = localRxOpen || (openRxSheetForPatientId !== null && openRxSheetForPatientId === activePatient?.id);

  const handleCloseRx = () => {
    setLocalRxOpen(false);
    onCloseRxSheet();
  };

  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePatient || !noteText.trim()) return;
    onAddNote(activePatient.id, noteText, noteCategory);
    setNoteText('');
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left Patient Directory (hidden on mobile when inspecting a patient chart) */}
      <section
        className={`flex flex-col rounded-2xl border border-[#e3ebf2] bg-white lg:col-span-4 lg:max-h-[calc(100dvh-132px)] ${
          mobileShowDetail ? 'hidden lg:flex' : 'flex'
        }`}
      >
        <div className="border-b border-[#e3ebf2] p-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="text-base font-bold text-[#0b1a2b]">
                Patients ({patients.length})
              </h1>
              <p className="text-xs text-[#5b7285]">ABHA-linked clinic registry</p>
            </div>
            <button
              type="button"
              onClick={onOpenNewPatient}
              className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#0d9488] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0f766e] whitespace-nowrap"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </div>

          <div className="relative mt-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5b7285]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, ABHA, diagnosis..."
              className="min-h-[44px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] pl-9 pr-3 text-sm text-[#0b1a2b] placeholder:text-[#7c93a6] focus:border-[#0d9488] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="mt-3 flex items-center gap-1 rounded-xl bg-[#f5f8fb] p-1">
            {(['all', VisitType.OPD, VisitType.FollowUp] as const).map((tab) => {
              const active = filterType === tab;
              const label = tab === 'all' ? 'All' : tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilterType(tab)}
                  className={`min-h-[34px] flex-1 rounded-lg px-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white text-[#0b1a2b] shadow-xs'
                      : 'text-[#5b7285] hover:text-[#0b1a2b]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="thin-scroll flex-1 divide-y divide-[#eef3f7] overflow-y-auto">
          {filteredPatients.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-medium text-[#0b1a2b]">No matching patients</p>
              <p className="mt-1 text-xs text-[#5b7285]">
                Try a different search or register a new patient.
              </p>
            </div>
          ) : (
            filteredPatients.map((p) => {
              const active = activePatient?.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectPatient(p.id)}
                  className={`flex min-h-[72px] w-full items-center gap-3 px-4 py-3 text-left transition-colors ${
                    active ? 'bg-[#e6f7f5]/80' : 'hover:bg-[#f7fbfd]'
                  }`}
                >
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                    style={{ backgroundColor: p.color }}
                  >
                    {p.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-bold text-[#0b1a2b]">
                        {p.name}
                      </span>
                      <span
                        className={`shrink-0 text-[11px] font-semibold ${
                          p.syncStatus === 'Synced' ? 'text-[#0f766e]' : 'text-[#b45309]'
                        }`}
                      >
                        {p.syncStatus}
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-xs text-[#5b7285]">
                      {p.age} yrs · {p.gender} · {p.visitType}
                    </div>
                    <div className="mt-0.5 truncate font-mono text-[11px] text-[#5b7285]">
                      {p.abha}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </section>

      {/* Right Patient Chart Detail */}
      <section
        className={`rounded-2xl border border-[#e3ebf2] bg-white lg:col-span-8 lg:max-h-[calc(100dvh-132px)] lg:overflow-y-auto thin-scroll ${
          !mobileShowDetail ? 'hidden lg:block' : 'block'
        }`}
      >
        {!activePatient ? (
          <div className="flex min-h-[360px] flex-col items-center justify-center p-8 text-center">
            <p className="text-sm font-semibold text-[#0b1a2b]">Select a patient chart</p>
            <p className="mt-1 text-xs text-[#5b7285]">
              Choose a patient from the directory to review vitals, medications, and notes.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#eef3f7]">
            {/* Chart Header */}
            <div className="p-5 sm:p-6">
              <button
                type="button"
                onClick={onBackToList}
                className="mb-3 flex min-h-[36px] items-center gap-1.5 text-xs font-semibold text-[#0f766e] lg:hidden"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to patients
              </button>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3.5">
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                    style={{ backgroundColor: activePatient.color }}
                  >
                    {activePatient.initials}
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-extrabold tracking-tight text-[#0b1a2b] sm:text-xl">
                      {activePatient.name}
                    </h2>
                    <div className="mt-0.5 text-xs text-[#5b7285]">
                      {activePatient.age} yrs · {activePatient.gender} · {activePatient.visitType} · {activePatient.phone}
                    </div>
                    <div className="mt-1 font-mono text-xs font-medium text-[#0f766e]">
                      ABHA {activePatient.abha}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onPrintRx(activePatient)}
                    className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#e3ebf2] bg-white px-3 py-2 text-xs font-semibold text-[#0b1a2b] transition-colors hover:border-[#0d9488] hover:text-[#0f766e] whitespace-nowrap"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print Rx
                  </button>
                  <button
                    type="button"
                    onClick={() => onQueuePatient(activePatient.id)}
                    className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#e3ebf2] bg-white px-3 py-2 text-xs font-semibold text-[#0b1a2b] transition-colors hover:border-[#0d9488] hover:text-[#0f766e] whitespace-nowrap"
                  >
                    <Ticket className="h-3.5 w-3.5" />
                    Add token
                  </button>
                  <button
                    type="button"
                    onClick={() => onBillPatient(activePatient.id)}
                    className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#e3ebf2] bg-white px-3 py-2 text-xs font-semibold text-[#0b1a2b] transition-colors hover:border-[#0d9488] hover:text-[#0f766e] whitespace-nowrap"
                  >
                    <ReceiptIndianRupee className="h-3.5 w-3.5" />
                    Bill
                  </button>
                </div>
              </div>

              {/* ABDM & DPDP Action Row */}
              <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => onToggleConsent(activePatient.id)}
                  className="flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#f5f8fb] px-3 py-1.5 font-medium text-[#0b1a2b] transition-colors hover:bg-[#e6f7f5]"
                >
                  <ShieldCheck
                    className={`h-3.5 w-3.5 ${
                      activePatient.consentGranted ? 'text-[#0f766e]' : 'text-[#b45309]'
                    }`}
                  />
                  <span>
                    DPDP consent: {activePatient.consentGranted ? 'Granted' : 'Paused'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onSyncPatient(activePatient.id)}
                  className="flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#f5f8fb] px-3 py-1.5 font-medium text-[#0b1a2b] transition-colors hover:bg-[#e6f7f5]"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-[#0f766e]" />
                  <span>
                    {activePatient.syncStatus === 'Synced' ? 'Synced to ABDM' : 'Sync now'}
                  </span>
                </button>
                <span className="text-[#5b7285]">
                  Last updated · {activePatient.lastVisit}
                </span>
              </div>
            </div>

            {/* Vitals Section */}
            <div className="p-5 sm:p-6">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-xs font-bold text-[#5b7285]">Vitals</h3>
                <button
                  type="button"
                  onClick={() => setVitalsSheetOpen(true)}
                  className="flex min-h-[34px] items-center gap-1 text-xs font-semibold text-[#0f766e] hover:underline"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Record vitals
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                {[
                  ['BP', activePatient.vitals.bp],
                  ['Pulse', activePatient.vitals.pulse],
                  ['Temp', activePatient.vitals.temp],
                  ['SpO₂', activePatient.vitals.spo2],
                  ['Weight', activePatient.vitals.weight || '—'],
                ].map(([label, val]) => (
                  <div
                    key={label}
                    className="rounded-xl border border-[#e3ebf2] bg-[#f7fbfd] px-3 py-2.5"
                  >
                    <div className="text-[11px] font-medium text-[#5b7285]">{label}</div>
                    <div className="mt-1 font-mono text-sm font-semibold text-[#0b1a2b] tabular-nums">
                      {val}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Diagnosis & Allergies */}
            <div className="p-5 sm:p-6">
              <div className="mb-2.5 flex items-center justify-between">
                <h3 className="text-xs font-bold text-[#5b7285]">Diagnosis &amp; allergies</h3>
                <button
                  type="button"
                  onClick={() => setDxSheetOpen(true)}
                  className="flex min-h-[34px] items-center gap-1 text-xs font-semibold text-[#0f766e] hover:underline"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </button>
              </div>
              <div className="rounded-xl bg-[#e6f7f5] px-4 py-3 text-sm font-semibold text-[#0f766e]">
                {activePatient.diagnosis}
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-medium text-[#5b7285]">Allergies:</span>
                {activePatient.allergies.length === 0 ? (
                  <span className="text-[#5b7285]">No known drug allergies</span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#b45309]">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {activePatient.allergies.join(' · ')}
                  </span>
                )}
              </div>
            </div>

            {/* Active Medications / e-Prescription */}
            <div className="p-5 sm:p-6">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-xs font-bold text-[#5b7285]">
                  Current medications ({activePatient.meds.length})
                </h3>
                <button
                  type="button"
                  onClick={() => setLocalRxOpen(true)}
                  className="flex min-h-[36px] items-center gap-1 rounded-xl bg-[#0d9488] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0f766e]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Prescribe
                </button>
              </div>

              {activePatient.meds.length === 0 ? (
                <p className="rounded-xl bg-[#f5f8fb] px-4 py-3 text-xs text-[#5b7285]">
                  No active medications yet. Tap Prescribe to add medicines with interaction checks.
                </p>
              ) : (
                <div className="divide-y divide-[#eef3f7] rounded-xl border border-[#e3ebf2]">
                  {activePatient.meds.map((med) => (
                    <div
                      key={med.id}
                      className="flex items-start justify-between gap-3 px-4 py-3"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2 text-sm">
                          <span className="font-bold text-[#0f766e]" aria-hidden="true">℞</span>
                          <span className="font-semibold text-[#0b1a2b]">{med.name}</span>
                          <span className="font-mono text-xs text-[#5b7285]">{med.dose}</span>
                        </div>
                        <div className="mt-1 text-xs text-[#5b7285]">
                          <span className="font-mono font-medium text-[#0b1a2b]">{med.schedule}</span>
                          {' · '}
                          {med.duration}
                          {' · '}
                          {med.instructions}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveMedication(activePatient.id, med.id)}
                        aria-label={`Remove ${med.name}`}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#5b7285] transition-colors hover:bg-[#fef2f2] hover:text-[#dc2626]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Clinical Notes */}
            <div className="p-5 sm:p-6">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-xs font-bold text-[#5b7285]">
                  Clinical notes ({activePatient.notes.length})
                </h3>
              </div>

              <form onSubmit={handleNoteSubmit} className="mb-4 space-y-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['SOAP', 'Follow-up', 'Lab', 'General'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setNoteCategory(cat)}
                      className={`min-h-[34px] rounded-lg px-3 text-xs font-semibold transition-colors ${
                        noteCategory === cat
                          ? 'bg-[#e6f7f5] text-[#0f766e]'
                          : 'bg-[#f5f8fb] text-[#5b7285] hover:text-[#0b1a2b]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <textarea
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder={`Add a clinical note for ${activePatient.name}...`}
                    rows={2}
                    className="min-h-[56px] flex-1 resize-y rounded-xl border border-[#e3ebf2] bg-white px-3.5 py-2.5 text-sm text-[#0b1a2b] placeholder:text-[#7c93a6] focus:border-[#0d9488] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="min-h-[44px] shrink-0 rounded-xl bg-[#0d9488] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0f766e] sm:self-end"
                  >
                    Save note
                  </button>
                </div>
              </form>

              <div className="space-y-2.5">
                {activePatient.notes.map((n) => (
                  <article
                    key={n.id}
                    className="rounded-xl border border-[#e3ebf2] bg-[#f7fbfd] px-4 py-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-semibold text-[#5b7285]">
                        {n.by} · {n.time}
                        {n.category ? ` · ${n.category}` : ''}
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteNote(activePatient.id, n.id)}
                        aria-label="Delete clinical note"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#7c93a6] hover:bg-white hover:text-[#dc2626]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#2b4157]">{n.text}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Edit Vitals Sheet */}
      {activePatient && (
        <EditVitalsSheet
          open={vitalsSheetOpen}
          vitals={activePatient.vitals}
          patientName={activePatient.name}
          onClose={() => setVitalsSheetOpen(false)}
          onSave={(vitals) => {
            onUpdateVitals(activePatient.id, vitals);
            setVitalsSheetOpen(false);
          }}
        />
      )}

      {/* Edit Diagnosis Sheet */}
      {activePatient && (
        <EditDiagnosisSheet
          open={dxSheetOpen}
          diagnosis={activePatient.diagnosis}
          allergies={activePatient.allergies}
          patientName={activePatient.name}
          onClose={() => setDxSheetOpen(false)}
          onSave={(dx, allergies) => {
            onUpdateDiagnosis(activePatient.id, dx, allergies);
            setDxSheetOpen(false);
          }}
        />
      )}

      {/* Smart e-Prescribing Sheet */}
      {activePatient && (
        <SmartRxSheet
          open={isRxOpen}
          patient={activePatient}
          onClose={handleCloseRx}
          onAdd={(med) => {
            onAddMedication(activePatient.id, med);
            handleCloseRx();
          }}
        />
      )}
    </div>
  );
};

const EditVitalsSheet: React.FC<{
  open: boolean;
  vitals: Vitals;
  patientName: string;
  onClose: () => void;
  onSave: (v: Vitals) => void;
}> = ({ open, vitals, patientName, onClose, onSave }) => {
  const [form, setForm] = useState<Vitals>(vitals);

  React.useEffect(() => {
    if (open) setForm(vitals);
  }, [open, vitals]);

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Record vitals"
      subtitle={patientName}
      footer={
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] flex-1 rounded-xl border border-[#e3ebf2] bg-white text-sm font-semibold text-[#0b1a2b]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onSave(form)}
            className="min-h-[44px] flex-1 rounded-xl bg-[#0d9488] text-sm font-semibold text-white hover:bg-[#0f766e]"
          >
            Save vitals
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-2 gap-3">
        {(
          [
            ['bp', 'Blood pressure', '120/80 mmHg'],
            ['pulse', 'Pulse rate', '74 bpm'],
            ['temp', 'Temperature', '98.4 °F'],
            ['spo2', 'SpO₂', '98%'],
            ['weight', 'Weight', '70 kg'],
          ] as const
        ).map(([key, label, ph]) => (
          <label key={key} className="block text-xs font-semibold text-[#5b7285]">
            {label}
            <input
              type="text"
              value={form[key] || ''}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              placeholder={ph}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-3 font-mono text-sm text-[#0b1a2b] focus:border-[#0d9488] focus:bg-white focus:outline-none"
            />
          </label>
        ))}
      </div>
    </BottomSheet>
  );
};

const EditDiagnosisSheet: React.FC<{
  open: boolean;
  diagnosis: string;
  allergies: string[];
  patientName: string;
  onClose: () => void;
  onSave: (dx: string, allergies: string[]) => void;
}> = ({ open, diagnosis, allergies, patientName, onClose, onSave }) => {
  const [dx, setDx] = useState(diagnosis);
  const [allergyInput, setAllergyInput] = useState(allergies.join(', '));

  React.useEffect(() => {
    if (open) {
      setDx(diagnosis);
      setAllergyInput(allergies.join(', '));
    }
  }, [open, diagnosis, allergies]);

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Edit diagnosis & allergies"
      subtitle={patientName}
      footer={
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] flex-1 rounded-xl border border-[#e3ebf2] bg-white text-sm font-semibold text-[#0b1a2b]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() =>
              onSave(
                dx,
                allergyInput
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
              )
            }
            className="min-h-[44px] flex-1 rounded-xl bg-[#0d9488] text-sm font-semibold text-white hover:bg-[#0f766e]"
          >
            Save
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <label className="block text-xs font-semibold text-[#5b7285]">
          Primary diagnosis (ICD-10)
          <input
            type="text"
            value={dx}
            onChange={(e) => setDx(e.target.value)}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-3 text-sm text-[#0b1a2b] focus:border-[#0d9488] focus:bg-white focus:outline-none"
          />
        </label>

        <div>
          <div className="mb-2 text-xs font-semibold text-[#5b7285]">Quick ICD-10 picks</div>
          <div className="flex flex-wrap gap-1.5">
            {ICD10_QUICK_PICKS.map((pick) => (
              <button
                key={pick}
                type="button"
                onClick={() => setDx(pick)}
                className="min-h-[34px] rounded-lg border border-[#e3ebf2] bg-white px-2.5 py-1 text-left text-xs text-[#2b4157] hover:border-[#0d9488] hover:text-[#0f766e]"
              >
                {pick}
              </button>
            ))}
          </div>
        </div>

        <label className="block text-xs font-semibold text-[#5b7285]">
          Known allergies (comma-separated)
          <input
            type="text"
            value={allergyInput}
            onChange={(e) => setAllergyInput(e.target.value)}
            placeholder="e.g. Penicillin, Sulfa drugs"
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-3 text-sm text-[#0b1a2b] focus:border-[#0d9488] focus:bg-white focus:outline-none"
          />
        </label>
      </div>
    </BottomSheet>
  );
};

const SmartRxSheet: React.FC<{
  open: boolean;
  patient: Patient;
  onClose: () => void;
  onAdd: (med: Omit<Medication, 'id' | 'prescribedAt'>) => void;
}> = ({ open, patient, onClose, onAdd }) => {
  const [name, setName] = useState(DRUG_CATALOG[0].brand);
  const [generic, setGeneric] = useState(DRUG_CATALOG[0].generic);
  const [dose, setDose] = useState(DRUG_CATALOG[0].defaultDose);
  const [schedule, setSchedule] = useState(DRUG_CATALOG[0].defaultSchedule);
  const [duration, setDuration] = useState(DRUG_CATALOG[0].defaultDuration);
  const [instructions, setInstructions] = useState('After food');

  const catalogMatch = DRUG_CATALOG.find(
    (d) => d.brand.toLowerCase() === name.toLowerCase(),
  );
  const warnings = useMemo(
    () => checkDrugInteractions(name, patient.meds, patient.allergies),
    [name, patient.meds, patient.allergies],
  );

  const selectFromCatalog = (brand: string) => {
    const entry = DRUG_CATALOG.find((d) => d.brand === brand);
    if (!entry) return;
    setName(entry.brand);
    setGeneric(entry.generic);
    setDose(entry.defaultDose);
    setSchedule(entry.defaultSchedule);
    setDuration(entry.defaultDuration);
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Smart e-Prescription"
      subtitle={`For ${patient.name} · ${patient.meds.length} active meds`}
      footer={
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] flex-1 rounded-xl border border-[#e3ebf2] bg-white text-sm font-semibold text-[#0b1a2b]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!name.trim()}
            onClick={() =>
              onAdd({
                name: name.trim(),
                generic: generic.trim() || name.trim(),
                dose: dose.trim() || 'As directed',
                schedule: schedule.trim() || '1-0-0',
                duration: duration.trim() || '5 days',
                instructions: instructions.trim() || 'After food',
              })
            }
            className="min-h-[44px] flex-1 rounded-xl bg-[#0d9488] text-sm font-semibold text-white hover:bg-[#0f766e] disabled:opacity-50"
          >
            Add to Rx
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <div>
          <div className="mb-2 text-xs font-semibold text-[#5b7285]">
            Common Indian clinic formulary
          </div>
          <div className="flex flex-wrap gap-1.5">
            {DRUG_CATALOG.map((d) => (
              <button
                key={d.brand}
                type="button"
                onClick={() => selectFromCatalog(d.brand)}
                className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  name === d.brand
                    ? 'border-[#0d9488] bg-[#e6f7f5] text-[#0f766e]'
                    : 'border-[#e3ebf2] bg-white text-[#2b4157] hover:border-[#0d9488]/60'
                }`}
              >
                {d.brand}
              </button>
            ))}
          </div>
        </div>

        {warnings.length > 0 && (
          <div className="rounded-xl border border-[#f5c2c7] bg-[#fef2f2] p-3 text-xs text-[#991b1b]">
            <div className="flex items-center gap-1.5 font-bold">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              Safety check warning
            </div>
            <ul className="mt-1 space-y-0.5 pl-5 list-disc">
              {warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
        )}

        {catalogMatch && warnings.length === 0 && (
          <div className="flex items-start gap-2 rounded-xl bg-[#e6f7f5] p-3 text-xs text-[#0f766e]">
            <Check className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{catalogMatch.genericTip}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block text-xs font-semibold text-[#5b7285]">
            Medicine name
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-3 text-sm text-[#0b1a2b] focus:border-[#0d9488] focus:bg-white focus:outline-none"
            />
          </label>
          <label className="block text-xs font-semibold text-[#5b7285]">
            Generic substitute
            <input
              type="text"
              value={generic}
              onChange={(e) => setGeneric(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-3 text-sm text-[#0b1a2b] focus:border-[#0d9488] focus:bg-white focus:outline-none"
            />
          </label>
          <label className="block text-xs font-semibold text-[#5b7285]">
            Dose
            <input
              type="text"
              value={dose}
              onChange={(e) => setDose(e.target.value)}
              placeholder="500 mg"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-3 font-mono text-sm text-[#0b1a2b] focus:border-[#0d9488] focus:bg-white focus:outline-none"
            />
          </label>
          <label className="block text-xs font-semibold text-[#5b7285]">
            Duration
            <input
              type="text"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="30 days"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-3 text-sm text-[#0b1a2b] focus:border-[#0d9488] focus:bg-white focus:outline-none"
            />
          </label>
        </div>

        <div>
          <div className="mb-1.5 text-xs font-semibold text-[#5b7285]">Schedule</div>
          <div className="flex flex-wrap gap-1.5">
            {['1-0-0', '0-0-1', '1-0-1', '1-1-1', 'SOS'].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSchedule(s)}
                className={`min-h-[38px] rounded-xl border px-3 font-mono text-xs font-semibold ${
                  schedule === s
                    ? 'border-[#0d9488] bg-[#e6f7f5] text-[#0f766e]'
                    : 'border-[#e3ebf2] bg-white text-[#5b7285]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <label className="block text-xs font-semibold text-[#5b7285]">
          Advice / timing
          <input
            type="text"
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="After food"
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-3 text-sm text-[#0b1a2b] focus:border-[#0d9488] focus:bg-white focus:outline-none"
          />
        </label>
      </div>
    </BottomSheet>
  );
};
