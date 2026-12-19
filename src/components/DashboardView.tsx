import React, { useState } from 'react';
import {
  ChevronRight,
  FileText,
  Pill,
  ReceiptIndianRupee,
  Ticket,
  UserPlus,
} from 'lucide-react';
import { OPD_HOURLY_ACTIVITY, formatINR } from '../data/seedData';
import {
  ClinicProfile,
  Invoice,
  InvoiceStatus,
  NavTab,
  Patient,
  QueueItem,
  QueueStatus,
} from '../types/emr';
import { PWAInstallButton } from './PWAInstallButton';

interface DashboardViewProps {
  profile: ClinicProfile;
  patients: Patient[];
  queue: QueueItem[];
  invoices: Invoice[];
  onNavigate: (tab: NavTab) => void;
  onOpenPatient: (patientId: string) => void;
  onOpenNewPatient: () => void;
  onOpenNewToken: () => void;
  onOpenNewInvoice: () => void;
  onOpenRxForPatient: (patientId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  patients,
  queue,
  invoices,
  onNavigate,
  onOpenPatient,
  onOpenNewPatient,
  onOpenNewToken,
  onOpenNewInvoice,
  onOpenRxForPatient,
}) => {
  const [selectedBar, setSelectedBar] = useState<number>(5);

  const syncedCount = patients.filter((p) => p.syncStatus === 'Synced').length;
  const waitingCount = queue.filter((q) => q.status === QueueStatus.Waiting).length;
  const pendingClaims = invoices.filter(
    (inv) => inv.status === InvoiceStatus.Pending || inv.status === InvoiceStatus.TPAClaim,
  ).length;
  const collectedToday = invoices
    .filter((inv) => inv.status === InvoiceStatus.Paid)
    .reduce((acc, inv) => {
      const sub = inv.items.reduce((s, i) => s + i.qty * i.rate, 0);
      return acc + sub + Math.round((sub * inv.gstRate) / 100);
    }, 0);

  const maxBar = Math.max(...OPD_HOURLY_ACTIVITY.map((s) => s.patients));
  const activeConsult = queue.find((q) => q.status === QueueStatus.InConsult);

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#5b7285]">
            {profile.clinicName}, {profile.city} · {profile.specialty}
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0b1a2b] [text-wrap:balance] sm:text-3xl">
            Good morning, {profile.doctorName}
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenNewPatient}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0d9488] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0f766e] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0d9488]"
          >
            <UserPlus className="h-4 w-4" />
            <span>New Patient</span>
          </button>
          <button
            type="button"
            onClick={onOpenNewToken}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#e3ebf2] bg-white px-4 py-2.5 text-sm font-semibold text-[#0b1a2b] transition-colors hover:border-[#0d9488] hover:text-[#0f766e] whitespace-nowrap"
          >
            <Ticket className="h-4 w-4" />
            <span>Issue Token</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <button
          type="button"
          onClick={() => onNavigate(NavTab.Queue)}
          className="rounded-2xl border border-[#e3ebf2] bg-white p-4 text-left transition-colors hover:border-[#0d9488]/60"
        >
          <div className="text-xs font-medium text-[#5b7285]">Live OPD queue</div>
          <div className="mt-2 text-2xl font-extrabold tracking-tight text-[#0b1a2b] tabular-nums sm:text-3xl">
            {queue.length}
          </div>
          <div className="mt-1 text-xs text-[#5b7285] tabular-nums">
            {waitingCount} waiting · {activeConsult ? `Token #${activeConsult.tokenNumber} in room` : 'Room free'}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate(NavTab.Patients)}
          className="rounded-2xl border border-[#e3ebf2] bg-white p-4 text-left transition-colors hover:border-[#0d9488]/60"
        >
          <div className="text-xs font-medium text-[#5b7285]">Records synced</div>
          <div className="mt-2 text-2xl font-extrabold tracking-tight text-[#0f766e] tabular-nums sm:text-3xl">
            {syncedCount}/{patients.length}
          </div>
          <div className="mt-1 text-xs text-[#5b7285]">ABHA FHIR R4 cache</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate(NavTab.Billing)}
          className="rounded-2xl border border-[#e3ebf2] bg-white p-4 text-left transition-colors hover:border-[#0d9488]/60"
        >
          <div className="text-xs font-medium text-[#5b7285]">Pending bills &amp; TPA</div>
          <div className="mt-2 text-2xl font-extrabold tracking-tight text-[#0b1a2b] tabular-nums sm:text-3xl">
            {String(pendingClaims).padStart(2, '0')}
          </div>
          <div className="mt-1 text-xs text-[#5b7285]">NHCX claims tracked</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate(NavTab.Billing)}
          className="rounded-2xl border border-[#e3ebf2] bg-white p-4 text-left transition-colors hover:border-[#0d9488]/60"
        >
          <div className="text-xs font-medium text-[#5b7285]">Collected revenue</div>
          <div className="mt-2 text-2xl font-extrabold tracking-tight text-[#0b1a2b] tabular-nums sm:text-3xl">
            {formatINR(collectedToday)}
          </div>
          <div className="mt-1 text-xs text-[#5b7285]">GST-ready ledger</div>
        </button>
      </div>

      {/* Quick Android Actions Grid */}
      <div className="grid grid-cols-4 gap-2.5 sm:gap-3 lg:hidden">
        <QuickActionTile
          icon={<UserPlus className="h-5 w-5" />}
          label="Register"
          onClick={onOpenNewPatient}
        />
        <QuickActionTile
          icon={<Ticket className="h-5 w-5" />}
          label="Token"
          onClick={onOpenNewToken}
        />
        <QuickActionTile
          icon={<Pill className="h-5 w-5" />}
          label="Write Rx"
          onClick={() => {
            if (patients[0]) onOpenRxForPatient(patients[0].id);
          }}
        />
        <QuickActionTile
          icon={<ReceiptIndianRupee className="h-5 w-5" />}
          label="New Bill"
          onClick={onOpenNewInvoice}
        />
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: OPD Activity Chart + Active Queue */}
        <div className="space-y-5 lg:col-span-7">
          <section className="rounded-2xl border border-[#e3ebf2] bg-white p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-[#0b1a2b]">OPD patient flow</h2>
                <p className="mt-0.5 text-xs text-[#5b7285]">
                  Tap any hour slot to inspect clinic load
                </p>
              </div>
              <div className="font-mono text-xs font-semibold text-[#0f766e] tabular-nums">
                {OPD_HOURLY_ACTIVITY[selectedBar].label} · {OPD_HOURLY_ACTIVITY[selectedBar].patients} visits
              </div>
            </div>

            <div className="mt-5 flex h-40 items-end gap-2 sm:gap-3">
              {OPD_HOURLY_ACTIVITY.map((slot, idx) => {
                const heightPct = Math.round((slot.patients / maxBar) * 100);
                const isSelected = idx === selectedBar;
                return (
                  <button
                    key={slot.label}
                    type="button"
                    onClick={() => setSelectedBar(idx)}
                    aria-label={`${slot.label}: ${slot.patients} patients`}
                    className="group flex h-full flex-1 flex-col items-center justify-end gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0d9488]"
                  >
                    <div className="relative flex w-full flex-1 items-end">
                      <div
                        style={{ height: `${heightPct}%` }}
                        className={`w-full rounded-t-lg transition-all duration-200 ${
                          isSelected
                            ? 'bg-[#0d9488]'
                            : 'bg-[#b9ece6] group-hover:bg-[#5ec7bc]'
                        }`}
                      />
                    </div>
                    <span
                      className={`text-[11px] font-medium tabular-nums whitespace-nowrap ${
                        isSelected ? 'text-[#0f766e]' : 'text-[#5b7285]'
                      }`}
                    >
                      {slot.label.replace(' ', '')}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Active Waiting Room Snapshot */}
          <section className="rounded-2xl border border-[#e3ebf2] bg-white">
            <div className="flex items-center justify-between border-b border-[#e3ebf2] px-5 py-4">
              <div>
                <h2 className="text-sm font-bold text-[#0b1a2b]">Today&apos;s token queue</h2>
                <p className="mt-0.5 text-xs text-[#5b7285]">
                  Live waiting room order · {waitingCount} pending
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(NavTab.Queue)}
                className="flex min-h-[36px] items-center gap-1 text-xs font-semibold text-[#0f766e] hover:underline whitespace-nowrap"
              >
                Manage queue
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="divide-y divide-[#eef3f7]">
              {queue.slice(0, 4).map((item) => {
                const statusLabel =
                  item.status === QueueStatus.InConsult
                    ? 'In consultation'
                    : item.status === QueueStatus.Completed
                    ? 'Completed'
                    : 'Waiting';
                const statusColor =
                  item.status === QueueStatus.InConsult
                    ? 'text-[#0f766e]'
                    : item.status === QueueStatus.Completed
                    ? 'text-[#5b7285]'
                    : 'text-[#b45309]';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenPatient(item.patientId)}
                    className="flex min-h-[64px] w-full items-center gap-3.5 px-5 py-3 text-left transition-colors hover:bg-[#f7fbfd]"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f5f8fb] font-mono text-sm font-bold text-[#0b1a2b] tabular-nums">
                      #{item.tokenNumber}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-[#0b1a2b]">
                        {item.patientName}
                      </div>
                      <div className="mt-0.5 truncate text-xs text-[#5b7285]">
                        {item.slotTime} · {item.chiefComplaint}
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className={`text-xs font-semibold ${statusColor}`}>
                        {statusLabel}
                      </div>
                      <div className="text-[11px] text-[#5b7285]">{item.visitType}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right: Recent Patient Charts + Android Install */}
        <div className="space-y-5 lg:col-span-5">
          <section className="rounded-2xl border border-[#e3ebf2] bg-white">
            <div className="flex items-center justify-between border-b border-[#e3ebf2] px-5 py-4">
              <div>
                <h2 className="text-sm font-bold text-[#0b1a2b]">Recent patient charts</h2>
                <p className="mt-0.5 text-xs text-[#5b7285]">
                  Tap a patient to open notes, vitals, and Rx
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(NavTab.Patients)}
                className="flex min-h-[36px] items-center gap-1 text-xs font-semibold text-[#0f766e] hover:underline whitespace-nowrap"
              >
                All ({patients.length})
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="divide-y divide-[#eef3f7]">
              {patients.slice(0, 5).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onOpenPatient(p.id)}
                  className="flex min-h-[68px] w-full items-center gap-3.5 px-5 py-3 text-left transition-colors hover:bg-[#f7fbfd]"
                >
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                    style={{ backgroundColor: p.color }}
                  >
                    {p.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-[#0b1a2b]">
                      {p.name}
                    </div>
                    <div className="mt-0.5 truncate text-xs text-[#5b7285]">
                      {p.age} yrs · {p.diagnosis}
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div
                      className={`text-xs font-semibold ${
                        p.syncStatus === 'Synced' ? 'text-[#0f766e]' : 'text-[#b45309]'
                      }`}
                    >
                      {p.syncStatus}
                    </div>
                    <div className="mt-0.5 flex items-center justify-end gap-1 text-[11px] text-[#5b7285]">
                      <FileText className="h-3 w-3" />
                      <span className="tabular-nums">{p.notes.length}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <PWAInstallButton variant="card" />

          {/* Concise ABDM Status Card */}
          <section className="rounded-2xl bg-gradient-to-br from-[#0f766e] via-[#0d9488] to-[#0ea5e9] p-5 text-white">
            <h2 className="text-sm font-bold">ABDM &amp; DPDP readiness</h2>
            <p className="mt-1 text-xs leading-relaxed text-white/85">
              Records follow HL7 FHIR R4 structure with local offline chart caching and patient consent logging.
            </p>
            <div className="mt-4 divide-y divide-white/20 text-xs">
              <div className="flex items-center justify-between py-2">
                <span className="text-white/85">ABDM certification tier</span>
                <span className="font-mono font-semibold">M1 / M2</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-white/85">Exchange standard</span>
                <span className="font-mono font-semibold">HL7 FHIR R4</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-white/85">Data residency</span>
                <span className="font-semibold">India · DPDP aligned</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

const QuickActionTile: React.FC<{
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}> = ({ icon, label, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex min-h-[72px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-[#e3ebf2] bg-white px-2 py-3 text-[#0b1a2b] transition-colors active:bg-[#e6f7f5] hover:border-[#0d9488]/60"
  >
    <span className="text-[#0d9488]">{icon}</span>
    <span className="text-xs font-semibold whitespace-nowrap">{label}</span>
  </button>
);
