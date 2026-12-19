import React, { useState } from 'react';
import {
  Check,
  ChevronDown,
  Download,
  RotateCcw,
  Save,
  ShieldCheck,
} from 'lucide-react';
import { FAQ_ITEMS, PRICING_PLANS, formatINR } from '../data/seedData';
import { AuditEvent, ClinicProfile } from '../types/emr';
import { BottomSheet } from './BottomSheet';
import { PWAInstallButton } from './PWAInstallButton';

interface ClinicViewProps {
  profile: ClinicProfile;
  auditLog: AuditEvent[];
  onSaveProfile: (profile: ClinicProfile) => void;
  onExportBackup: () => void;
  onResetDemoData: () => void;
}

export const ClinicView: React.FC<ClinicViewProps> = ({
  profile,
  auditLog,
  onSaveProfile,
  onExportBackup,
  onResetDemoData,
}) => {
  const [form, setForm] = useState<ClinicProfile>(profile);
  const [isAnnual, setIsAnnual] = useState(true);
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(form);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#0b1a2b]">
          Clinic, ABDM &amp; Settings
        </h1>
        <p className="mt-0.5 text-xs text-[#5b7285]">
          Install on Android, manage clinic letterhead, review DPDP audit logs, and compare plans
        </p>
      </div>

      {/* Android Install Card */}
      <PWAInstallButton variant="card" />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Clinic Profile Form */}
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-[#e3ebf2] bg-white p-5 lg:col-span-6"
        >
          <div>
            <h2 className="text-sm font-bold text-[#0b1a2b]">Clinic letterhead &amp; doctor</h2>
            <p className="mt-0.5 text-xs text-[#5b7285]">
              Used on printed e-prescriptions and GST tax invoices
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(
              [
                ['clinicName', 'Clinic name'],
                ['city', 'City'],
                ['doctorName', 'Doctor name'],
                ['specialty', 'Specialty'],
                ['registrationNo', 'Medical reg. no.'],
                ['gstin', 'GSTIN'],
                ['phone', 'Phone'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="block text-xs font-semibold text-[#5b7285]">
                {label}
                <input
                  type="text"
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-3 text-sm text-[#0b1a2b] focus:border-[#0d9488] focus:bg-white focus:outline-none"
                />
              </label>
            ))}
            <label className="block text-xs font-semibold text-[#5b7285] sm:col-span-2">
              Address
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-3 text-sm text-[#0b1a2b] focus:border-[#0d9488] focus:bg-white focus:outline-none"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="submit"
              className="flex min-h-[42px] items-center gap-2 rounded-xl bg-[#0d9488] px-4 text-sm font-semibold text-white hover:bg-[#0f766e]"
            >
              <Save className="h-4 w-4" />
              Save profile
            </button>
            <button
              type="button"
              onClick={onExportBackup}
              className="flex min-h-[42px] items-center gap-2 rounded-xl border border-[#e3ebf2] bg-white px-4 text-sm font-semibold text-[#0b1a2b] hover:border-[#0d9488] hover:text-[#0f766e]"
            >
              <Download className="h-4 w-4" />
              Export JSON
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex min-h-[42px] items-center gap-2 rounded-xl border border-[#e3ebf2] bg-white px-4 text-sm font-semibold text-[#b45309] hover:border-[#b45309]/50"
            >
              <RotateCcw className="h-4 w-4" />
              Reset demo
            </button>
          </div>
        </form>

        {/* DPDP Audit Log */}
        <section className="flex flex-col rounded-2xl border border-[#e3ebf2] bg-white lg:col-span-6">
          <div className="flex items-center justify-between border-b border-[#e3ebf2] px-5 py-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#0f766e]" />
              <h2 className="text-sm font-bold text-[#0b1a2b]">
                DPDP &amp; ABDM audit trail
              </h2>
            </div>
            <span className="font-mono text-xs text-[#5b7285] tabular-nums">
              {auditLog.length} events
            </span>
          </div>
          <div className="thin-scroll max-h-[340px] divide-y divide-[#eef3f7] overflow-y-auto">
            {auditLog.map((evt) => (
              <div key={evt.id} className="px-5 py-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#0b1a2b]">{evt.action}</span>
                  <span className="shrink-0 font-mono text-[11px] text-[#5b7285]">
                    {evt.category}
                  </span>
                </div>
                <div className="mt-0.5 text-xs text-[#5b7285]">
                  {evt.target} · {evt.actor} · {evt.timestamp}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Pricing Plans */}
      <section className="space-y-4 rounded-2xl border border-[#e3ebf2] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-[#0b1a2b]">MediRecord SaaS plans</h2>
            <p className="text-xs text-[#5b7285]">
              All prices in INR, exclusive of GST. 14-day free trial included.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-[#f5f8fb] p-1">
            <button
              type="button"
              onClick={() => setIsAnnual(false)}
              className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold transition-colors ${
                !isAnnual ? 'bg-white text-[#0b1a2b] shadow-xs' : 'text-[#5b7285]'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setIsAnnual(true)}
              className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold transition-colors ${
                isAnnual ? 'bg-white text-[#0f766e] shadow-xs' : 'text-[#5b7285]'
              }`}
            >
              Annual · Save 17%
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {PRICING_PLANS.map((plan) => {
            const { monthly, annual } = plan;
            const displayPrice =
              monthly === null
                ? 'Custom'
                : formatINR(isAnnual && annual !== null ? annual : monthly);

            return (
            <div
              key={plan.id}
              className={`flex flex-col rounded-2xl border p-5 ${
                plan.featured
                  ? 'border-[#0d9488] bg-[#f7fdfc]'
                  : 'border-[#e3ebf2] bg-white'
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-bold text-[#0b1a2b]">{plan.name}</h3>
                {plan.featured && (
                  <span className="text-[11px] font-bold text-[#0f766e]">Most popular</span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-[#5b7285]">{plan.subtitle}</p>
              <div className="mt-4 font-mono text-2xl font-extrabold tracking-tight text-[#0b1a2b] tabular-nums">
                {displayPrice}
                {monthly !== null && (
                  <span className="ml-1 font-sans text-xs font-medium text-[#5b7285]">
                    /month
                  </span>
                )}
              </div>
              <div className="mt-0.5 text-[11px] text-[#5b7285]">
                {monthly === null
                  ? 'Priced per bed / location'
                  : isAnnual
                  ? 'Billed annually'
                  : 'Billed monthly'}
              </div>

              <ul className="mt-4 flex-1 space-y-2 text-xs text-[#2b4157]">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0d9488]" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
            );
          })}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="rounded-2xl border border-[#e3ebf2] bg-white">
        <div className="border-b border-[#e3ebf2] px-5 py-4">
          <h2 className="text-sm font-bold text-[#0b1a2b]">Frequently asked questions</h2>
        </div>
        <div className="divide-y divide-[#eef3f7]">
          {FAQ_ITEMS.map((item, idx) => {
            const expanded = openFaq === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(expanded ? -1 : idx)}
                  aria-expanded={expanded}
                  className="flex min-h-[52px] w-full items-center justify-between gap-4 px-5 py-3 text-left text-sm font-semibold text-[#0b1a2b] hover:bg-[#f7fbfd]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#0d9488] transition-transform ${
                      expanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {expanded && (
                  <p className="px-5 pb-4 text-xs leading-relaxed text-[#5b7285]">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <BottomSheet
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Restore demo clinic data?"
        subtitle="This replaces locally saved patients, queue tokens, and invoices."
        footer={
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="min-h-[44px] flex-1 rounded-xl border border-[#e3ebf2] bg-white text-sm font-semibold text-[#0b1a2b]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onResetDemoData();
                setConfirmReset(false);
              }}
              className="min-h-[44px] flex-1 rounded-xl bg-[#b45309] text-sm font-semibold text-white hover:bg-[#92400e]"
            >
              Restore Demo Data
            </button>
          </div>
        }
      >
        <p className="text-sm text-[#2b4157]">
          All changes added on this device will be reset to the initial MediRecord clinic records for Ramesh Kumar, Sunita Patel, and Arjun Mehta.
        </p>
      </BottomSheet>
    </div>
  );
};
