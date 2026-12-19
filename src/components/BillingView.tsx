import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Plus,
  Printer,
  ShieldAlert,
} from 'lucide-react';
import { formatINR } from '../data/seedData';
import { Invoice, InvoiceStatus, Patient } from '../types/emr';

interface BillingViewProps {
  invoices: Invoice[];
  patients: Patient[];
  onOpenNewInvoice: () => void;
  onSetInvoiceStatus: (invoiceId: string, status: InvoiceStatus) => void;
  onPrintInvoice: (invoice: Invoice) => void;
  onPrintRx: (patient: Patient) => void;
  onOpenRxForPatient: (patientId: string) => void;
}

function invoiceTotal(inv: Invoice): number {
  const sub = inv.items.reduce((sum, item) => sum + item.qty * item.rate, 0);
  return sub + Math.round((sub * inv.gstRate) / 100);
}

export const BillingView: React.FC<BillingViewProps> = ({
  invoices,
  patients,
  onOpenNewInvoice,
  onSetInvoiceStatus,
  onPrintInvoice,
  onPrintRx,
  onOpenRxForPatient,
}) => {
  const [section, setSection] = useState<'invoices' | 'rx'>('invoices');
  const [statusFilter, setStatusFilter] = useState<'all' | InvoiceStatus>('all');

  const totals = useMemo(() => {
    let paid = 0;
    let pending = 0;
    let tpa = 0;
    for (const inv of invoices) {
      const amt = invoiceTotal(inv);
      if (inv.status === InvoiceStatus.Paid) paid += amt;
      else if (inv.status === InvoiceStatus.TPAClaim) tpa += amt;
      else pending += amt;
    }
    return { paid, pending, tpa };
  }, [invoices]);

  const filteredInvoices = useMemo(
    () =>
      statusFilter === 'all'
        ? invoices
        : invoices.filter((i) => i.status === statusFilter),
    [invoices, statusFilter],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0b1a2b]">
            Billing &amp; e-Prescriptions
          </h1>
          <p className="mt-0.5 text-xs text-[#5b7285]">
            GST invoicing, NHCX TPA cashless claims, and printable ℞ records
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenNewInvoice}
          className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0d9488] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0f766e] whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          New Invoice
        </button>
      </div>

      {/* Revenue Strip */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl border border-[#e3ebf2] bg-white p-4">
          <div className="text-xs font-medium text-[#5b7285]">Collected</div>
          <div className="mt-1.5 text-xl font-extrabold tracking-tight text-[#0f766e] tabular-nums sm:text-2xl">
            {formatINR(totals.paid)}
          </div>
        </div>
        <div className="rounded-2xl border border-[#e3ebf2] bg-white p-4">
          <div className="text-xs font-medium text-[#5b7285]">Pending</div>
          <div className="mt-1.5 text-xl font-extrabold tracking-tight text-[#b45309] tabular-nums sm:text-2xl">
            {formatINR(totals.pending)}
          </div>
        </div>
        <div className="rounded-2xl border border-[#e3ebf2] bg-white p-4">
          <div className="text-xs font-medium text-[#5b7285]">TPA claims</div>
          <div className="mt-1.5 text-xl font-extrabold tracking-tight text-[#0b1a2b] tabular-nums sm:text-2xl">
            {formatINR(totals.tpa)}
          </div>
        </div>
      </div>

      {/* Section Switch */}
      <div className="flex items-center gap-1 rounded-xl border border-[#e3ebf2] bg-white p-1">
        <button
          type="button"
          onClick={() => setSection('invoices')}
          className={`min-h-[40px] flex-1 rounded-lg px-3 text-xs font-semibold transition-colors ${
            section === 'invoices'
              ? 'bg-[#e6f7f5] text-[#0f766e]'
              : 'text-[#5b7285] hover:text-[#0b1a2b]'
          }`}
        >
          GST Invoices ({invoices.length})
        </button>
        <button
          type="button"
          onClick={() => setSection('rx')}
          className={`min-h-[40px] flex-1 rounded-lg px-3 text-xs font-semibold transition-colors ${
            section === 'rx'
              ? 'bg-[#e6f7f5] text-[#0f766e]'
              : 'text-[#5b7285] hover:text-[#0b1a2b]'
          }`}
        >
          e-Prescriptions ({patients.length})
        </button>
      </div>

      {section === 'invoices' ? (
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {(
              [
                ['all', 'All'],
                [InvoiceStatus.Paid, 'Paid'],
                [InvoiceStatus.Pending, 'Pending'],
                [InvoiceStatus.TPAClaim, 'TPA Claim'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setStatusFilter(val)}
                className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                  statusFilter === val
                    ? 'bg-[#0b1a2b] text-white'
                    : 'border border-[#e3ebf2] bg-white text-[#5b7285] hover:text-[#0b1a2b]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <section className="divide-y divide-[#eef3f7] rounded-2xl border border-[#e3ebf2] bg-white">
            {filteredInvoices.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#5b7285]">
                No invoices match the selected filter.
              </div>
            ) : (
              filteredInvoices.map((inv) => {
                const total = invoiceTotal(inv);
                const statusLabel =
                  inv.status === InvoiceStatus.Paid
                    ? 'Paid'
                    : inv.status === InvoiceStatus.TPAClaim
                    ? 'TPA claim'
                    : 'Pending';
                const statusColor =
                  inv.status === InvoiceStatus.Paid
                    ? 'text-[#0f766e]'
                    : inv.status === InvoiceStatus.TPAClaim
                    ? 'text-[#0284c7]'
                    : 'text-[#b45309]';

                return (
                  <div
                    key={inv.id}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <span className="font-mono text-xs font-semibold text-[#5b7285]">
                          {inv.invoiceNumber}
                        </span>
                        <span className="text-sm font-bold text-[#0b1a2b]">
                          {inv.patientName}
                        </span>
                        <span className={`text-xs font-semibold ${statusColor}`}>
                          {statusLabel}
                        </span>
                      </div>
                      <div className="mt-1 text-xs text-[#5b7285]">
                        {inv.date} · {inv.paymentMode}
                        {inv.tpaName ? ` (${inv.tpaName})` : ''} · GST {inv.gstRate}%
                      </div>
                      <div className="mt-1 text-xs text-[#2b4157]">
                        {inv.items.map((i) => i.description).join(' · ')}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <div className="font-mono text-base font-bold text-[#0b1a2b] tabular-nums">
                        {formatINR(total)}
                      </div>
                      <div className="flex items-center gap-2">
                        {inv.status !== InvoiceStatus.Paid && (
                          <button
                            type="button"
                            onClick={() => onSetInvoiceStatus(inv.id, InvoiceStatus.Paid)}
                            className="flex min-h-[38px] items-center gap-1 rounded-xl bg-[#e6f7f5] px-3 text-xs font-semibold text-[#0f766e] hover:bg-[#d3f2ee] whitespace-nowrap"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Mark Paid
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onPrintInvoice(inv)}
                          className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#e3ebf2] bg-white px-3 text-xs font-semibold text-[#0b1a2b] hover:border-[#0d9488] hover:text-[#0f766e] whitespace-nowrap"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          PDF
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </section>
        </div>
      ) : (
        <section className="divide-y divide-[#eef3f7] rounded-2xl border border-[#e3ebf2] bg-white">
          {patients.map((p) => (
            <div
              key={p.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[#0b1a2b]">{p.name}</span>
                  <span className="font-mono text-[11px] text-[#5b7285]">{p.abha}</span>
                </div>
                <div className="mt-0.5 text-xs text-[#5b7285]">
                  {p.diagnosis} · {p.meds.length} active medicines
                </div>
                {p.allergies.length > 0 && (
                  <div className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#b45309]">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Allergy: {p.allergies.join(', ')}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenRxForPatient(p.id)}
                  className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#0d9488] px-3.5 text-xs font-semibold text-white hover:bg-[#0f766e] whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Rx
                </button>
                <button
                  type="button"
                  onClick={() => onPrintRx(p)}
                  className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#e3ebf2] bg-white px-3 text-xs font-semibold text-[#0b1a2b] hover:border-[#0d9488] hover:text-[#0f766e] whitespace-nowrap"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print
                </button>
              </div>
            </div>
          ))}
        </section>
      )}
    </div>
  );
};
