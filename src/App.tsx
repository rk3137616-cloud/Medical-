import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Building2,
  ClipboardList,
  Home,
  ReceiptIndianRupee,
  Ticket,
  UserPlus,
} from 'lucide-react';
import { BillingView } from './components/BillingView';
import { ClinicView } from './components/ClinicView';
import { DashboardView } from './components/DashboardView';
import { PatientsView } from './components/PatientsView';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { PrintableInvoiceSheet, PrintableRxSheet } from './components/PrintableSheet';
import { QueueView } from './components/QueueView';
import {
  NewInvoiceSheet,
  NewPatientSheet,
  NewTokenSheet,
} from './components/QuickCreateSheets';
import { useClinicStore } from './hooks/useClinicStore';
import { Invoice, NavTab, Patient, QueueStatus } from './types/emr';

const NAV_ITEMS: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: NavTab.Home, label: 'Home', icon: Home },
  { id: NavTab.Patients, label: 'Patients', icon: ClipboardList },
  { id: NavTab.Queue, label: 'Queue', icon: Ticket },
  { id: NavTab.Billing, label: 'Billing', icon: ReceiptIndianRupee },
  { id: NavTab.Clinic, label: 'Clinic', icon: Building2 },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>(NavTab.Home);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>('p1');
  const [mobileShowDetail, setMobileShowDetail] = useState(false);

  // Toast / Android snackbar
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const store = useClinicStore(notify);

  // Global quick sheets
  const [newPatientOpen, setNewPatientOpen] = useState(false);
  const [newTokenOpen, setNewTokenOpen] = useState(false);
  const [tokenDefaultPatientId, setTokenDefaultPatientId] = useState<string | null>(null);
  const [newInvoiceOpen, setNewInvoiceOpen] = useState(false);
  const [invoiceDefaultPatientId, setInvoiceDefaultPatientId] = useState<string | null>(null);
  const [openRxForPatientId, setOpenRxForPatientId] = useState<string | null>(null);

  // Print modals
  const [printRxPatient, setPrintRxPatient] = useState<Patient | null>(null);
  const [printInvoice, setPrintInvoice] = useState<Invoice | null>(null);

  const waitingCount = store.queue.filter((q) => q.status === QueueStatus.Waiting).length;

  const openPatientChart = (patientId: string) => {
    setSelectedPatientId(patientId);
    setActiveTab(NavTab.Patients);
    setMobileShowDetail(true);
  };

  const handleTabChange = (tab: NavTab) => {
    setActiveTab(tab);
    if (tab !== NavTab.Patients) {
      setMobileShowDetail(false);
    }
  };

  const openRxFlow = (patientId: string) => {
    setSelectedPatientId(patientId);
    setOpenRxForPatientId(patientId);
    setActiveTab(NavTab.Patients);
    setMobileShowDetail(true);
  };

  const openTokenFlow = (patientId?: string) => {
    setTokenDefaultPatientId(patientId || null);
    setNewTokenOpen(true);
  };

  const openInvoiceFlow = (patientId?: string) => {
    setInvoiceDefaultPatientId(patientId || null);
    setNewInvoiceOpen(true);
  };

  return (
    <div className="min-h-dvh bg-[#f5f8fb] text-[#0b1a2b] lg:flex">
      {/* Desktop Left Navigation Rail (Material 3 style) */}
      <aside className="no-print hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-60 lg:shrink-0 lg:flex-col lg:border-r lg:border-[#e3ebf2] lg:bg-white">
        <div className="flex h-16 items-center gap-2.5 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0d9488] to-[#0ea5e9] text-sm font-black text-white">
            M
          </div>
          <span className="text-base font-extrabold tracking-tight text-[#0b1a2b] whitespace-nowrap">
            MediRecord
          </span>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-3" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTabChange(item.id)}
                className={`flex min-h-[44px] w-full items-center justify-between rounded-xl px-3.5 text-sm font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#e6f7f5] text-[#0f766e]'
                    : 'text-[#5b7285] hover:bg-[#f5f8fb] hover:text-[#0b1a2b]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-[18px] w-[18px]" />
                  <span>{item.label}</span>
                </span>
                {item.id === NavTab.Queue && waitingCount > 0 && (
                  <span className="font-mono text-xs font-semibold tabular-nums">
                    {waitingCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-[#e3ebf2] p-4">
          <button
            type="button"
            onClick={() => setNewPatientOpen(true)}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#0d9488] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#0f766e] whitespace-nowrap"
          >
            <UserPlus className="h-4 w-4" />
            New Patient
          </button>
          <div className="px-1">
            <div className="truncate text-xs font-bold text-[#0b1a2b]">
              {store.profile.doctorName}
            </div>
            <div className="truncate text-[11px] text-[#5b7285]">
              {store.profile.clinicName} · {store.profile.city}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Compact Mobile Top App Bar (52px) */}
        <header className="no-print pt-safe sticky top-0 z-30 flex h-[52px] items-center justify-between gap-4 border-b border-[#e3ebf2] bg-white/95 px-4 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => handleTabChange(NavTab.Home)}
            className="flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#0d9488] to-[#0ea5e9] text-sm font-black text-white">
              M
            </span>
            <span className="text-base font-extrabold tracking-tight text-[#0b1a2b]">
              MediRecord
            </span>
          </button>
          <PWAInstallButton variant="compact" />
        </header>

        {/* Subtle Desktop Top Bar */}
        <header className="no-print hidden h-16 items-center justify-between gap-8 border-b border-[#e3ebf2] bg-white px-8 lg:flex">
          <div className="text-sm font-semibold text-[#5b7285]">
            {NAV_ITEMS.find((i) => i.id === activeTab)?.label}
          </div>
          <div className="flex items-center gap-3">
            <PWAInstallButton variant="compact" />
          </div>
        </header>

        {/* Page Body */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 pb-24 sm:px-6 lg:px-8 lg:py-7 lg:pb-10">
          {activeTab === NavTab.Home && (
            <DashboardView
              profile={store.profile}
              patients={store.patients}
              queue={store.queue}
              invoices={store.invoices}
              onNavigate={handleTabChange}
              onOpenPatient={openPatientChart}
              onOpenNewPatient={() => setNewPatientOpen(true)}
              onOpenNewToken={() => openTokenFlow()}
              onOpenNewInvoice={() => openInvoiceFlow()}
              onOpenRxForPatient={openRxFlow}
            />
          )}

          {activeTab === NavTab.Patients && (
            <PatientsView
              patients={store.patients}
              selectedPatientId={selectedPatientId}
              mobileShowDetail={mobileShowDetail}
              onSelectPatient={(id) => {
                setSelectedPatientId(id);
                setMobileShowDetail(true);
              }}
              onBackToList={() => setMobileShowDetail(false)}
              onOpenNewPatient={() => setNewPatientOpen(true)}
              onAddNote={store.addClinicalNote}
              onDeleteNote={store.deleteClinicalNote}
              onUpdateVitals={store.updateVitals}
              onUpdateDiagnosis={store.updateDiagnosis}
              onToggleConsent={store.toggleAbhaConsent}
              onSyncPatient={store.markPatientSynced}
              onAddMedication={store.addMedication}
              onRemoveMedication={store.removeMedication}
              onPrintRx={(patient) => setPrintRxPatient(patient)}
              onQueuePatient={(id) => openTokenFlow(id)}
              onBillPatient={(id) => openInvoiceFlow(id)}
              openRxSheetForPatientId={openRxForPatientId}
              onCloseRxSheet={() => setOpenRxForPatientId(null)}
            />
          )}

          {activeTab === NavTab.Queue && (
            <QueueView
              queue={store.queue}
              onOpenNewToken={() => openTokenFlow()}
              onSetStatus={store.setQueueStatus}
              onToggleReminder={store.toggleQueueReminder}
              onRemove={store.removeQueueItem}
              onOpenPatient={openPatientChart}
            />
          )}

          {activeTab === NavTab.Billing && (
            <BillingView
              invoices={store.invoices}
              patients={store.patients}
              onOpenNewInvoice={() => openInvoiceFlow()}
              onSetInvoiceStatus={store.setInvoiceStatus}
              onPrintInvoice={(inv) => setPrintInvoice(inv)}
              onPrintRx={(patient) => setPrintRxPatient(patient)}
              onOpenRxForPatient={openRxFlow}
            />
          )}

          {activeTab === NavTab.Clinic && (
            <ClinicView
              profile={store.profile}
              auditLog={store.auditLog}
              onSaveProfile={store.updateProfile}
              onExportBackup={store.exportBackup}
              onResetDemoData={store.resetDemoData}
            />
          )}
        </main>
      </div>

      {/* Android Material-3 Fixed Bottom Navigation Bar (60px) */}
      <nav
        aria-label="Bottom navigation"
        className="no-print pb-safe fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-[#e3ebf2] bg-white/95 backdrop-blur-md lg:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleTabChange(item.id)}
              aria-current={active ? 'page' : undefined}
              className="flex h-[60px] flex-col items-center justify-center gap-0.5 px-1 transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#0d9488]"
            >
              <span
                className={`relative flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
                  active ? 'bg-[#e6f7f5] text-[#0f766e]' : 'text-[#5b7285]'
                }`}
              >
                <Icon className="h-[19px] w-[19px]" />
              </span>
              <span
                className={`text-[11px] leading-none whitespace-nowrap ${
                  active ? 'font-bold text-[#0f766e]' : 'font-medium text-[#5b7285]'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Snackbar Toast */}
      {toastMsg && (
        <div
          role="status"
          className="no-print fixed bottom-[76px] left-1/2 z-50 -translate-x-1/2 rounded-xl bg-[#0b1a2b] px-4 py-2.5 text-xs font-semibold text-white shadow-lg whitespace-nowrap lg:bottom-6 lg:left-auto lg:right-6 lg:translate-x-0"
        >
          {toastMsg}
        </div>
      )}

      <OfflineIndicator />

      {/* Action Bottom Sheets */}
      <NewPatientSheet
        open={newPatientOpen}
        onClose={() => setNewPatientOpen(false)}
        onCreate={(input) => {
          const newId = store.addPatient(input);
          openPatientChart(newId);
        }}
      />

      <NewTokenSheet
        open={newTokenOpen}
        patients={store.patients}
        defaultPatientId={tokenDefaultPatientId}
        onClose={() => setNewTokenOpen(false)}
        onCreate={store.addToQueue}
      />

      <NewInvoiceSheet
        open={newInvoiceOpen}
        patients={store.patients}
        defaultPatientId={invoiceDefaultPatientId}
        onClose={() => setNewInvoiceOpen(false)}
        onCreate={store.createInvoice}
      />

      {/* Printable Overlays */}
      {printRxPatient && (
        <PrintableRxSheet
          patient={printRxPatient}
          profile={store.profile}
          onClose={() => setPrintRxPatient(null)}
        />
      )}

      {printInvoice && (
        <PrintableInvoiceSheet
          invoice={printInvoice}
          profile={store.profile}
          onClose={() => setPrintInvoice(null)}
        />
      )}
    </div>
  );
}
