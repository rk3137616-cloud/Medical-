import React from 'react';
import { Printer, X } from 'lucide-react';
import { formatINR } from '../data/seedData';
import { ClinicProfile, Invoice, Patient } from '../types/emr';

interface PrintableRxProps {
  patient: Patient;
  profile: ClinicProfile;
  onClose: () => void;
}

export const PrintableRxSheet: React.FC<PrintableRxProps> = ({ patient, profile, onClose }) => {
  const today = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1a2b]/50 p-3 backdrop-blur-[2px] sm:p-6">
      <div className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="no-print flex items-center justify-between border-b border-[#e3ebf2] px-5 py-3.5">
          <h3 className="text-sm font-bold text-[#0b1a2b]">e-Prescription Preview</h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#0d9488] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0f766e]"
            >
              <Printer className="h-4 w-4" />
              Print / PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close prescription preview"
              className="flex h-10 w-10 items-center justify-center rounded-xl text-[#5b7285] hover:bg-[#f5f8fb]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div id="printable-sheet" className="thin-scroll overflow-y-auto p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#0b1a2b]/15 pb-5 sm:flex-row sm:items-start">
            <div>
              <div className="text-lg font-extrabold tracking-tight text-[#0f766e]">
                {profile.clinicName}
              </div>
              <p className="mt-1 text-xs text-[#5b7285]">{profile.address}</p>
              <p className="text-xs text-[#5b7285]">{profile.phone}</p>
            </div>
            <div className="sm:text-right">
              <div className="text-sm font-bold text-[#0b1a2b]">{profile.doctorName}</div>
              <p className="text-xs text-[#5b7285]">
                {profile.specialty} · Reg {profile.registrationNo}
              </p>
              <p className="mt-1 font-mono text-xs text-[#5b7285]">Date: {today}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 border-b border-[#e3ebf2] py-4 text-xs sm:grid-cols-4">
            <div>
              <div className="text-[#5b7285]">Patient</div>
              <div className="mt-0.5 font-bold text-[#0b1a2b]">{patient.name}</div>
            </div>
            <div>
              <div className="text-[#5b7285]">Age / Gender</div>
              <div className="mt-0.5 font-semibold text-[#0b1a2b] tabular-nums">
                {patient.age} yrs · {patient.gender}
              </div>
            </div>
            <div className="col-span-2">
              <div className="text-[#5b7285]">ABHA ID</div>
              <div className="mt-0.5 font-mono font-semibold text-[#0f766e]">{patient.abha}</div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#f5f8fb] p-3.5 text-xs sm:grid-cols-4">
            <div>
              <span className="text-[#5b7285]">BP</span>
              <div className="font-mono font-semibold text-[#0b1a2b]">{patient.vitals.bp}</div>
            </div>
            <div>
              <span className="text-[#5b7285]">Pulse</span>
              <div className="font-mono font-semibold text-[#0b1a2b]">{patient.vitals.pulse}</div>
            </div>
            <div>
              <span className="text-[#5b7285]">Temp</span>
              <div className="font-mono font-semibold text-[#0b1a2b]">{patient.vitals.temp}</div>
            </div>
            <div>
              <span className="text-[#5b7285]">SpO₂</span>
              <div className="font-mono font-semibold text-[#0b1a2b]">{patient.vitals.spo2}</div>
            </div>
          </div>

          <div className="mt-5">
            <div className="text-xs font-semibold text-[#5b7285]">Diagnosis</div>
            <div className="mt-1 text-sm font-bold text-[#0b1a2b]">{patient.diagnosis}</div>
            {patient.allergies.length > 0 && (
              <div className="mt-1 text-xs font-semibold text-[#b45309]">
                Known allergies: {patient.allergies.join(', ')}
              </div>
            )}
          </div>

          <div className="mt-6">
            <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[#0f766e]">
              <span>℞ Medications</span>
            </div>
            {patient.meds.length === 0 ? (
              <p className="text-xs text-[#5b7285]">No medications prescribed for this visit.</p>
            ) : (
              <div className="overflow-x-auto border-y border-[#e3ebf2]">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#e3ebf2] text-[#5b7285]">
                      <th className="py-2.5 pr-3 font-semibold">Medicine</th>
                      <th className="py-2.5 pr-3 font-semibold">Dose</th>
                      <th className="py-2.5 pr-3 font-semibold">Schedule</th>
                      <th className="py-2.5 pr-3 font-semibold">Duration</th>
                      <th className="py-2.5 font-semibold">Advice</th>
                    </tr>
                  </thead>
                  <tbody>
                    {patient.meds.map((med) => (
                      <tr key={med.id} className="border-b border-[#f0f4f8] last:border-b-0">
                        <td className="py-2.5 pr-3">
                          <div className="font-semibold text-[#0b1a2b]">{med.name}</div>
                          <div className="text-[11px] text-[#5b7285]">{med.generic}</div>
                        </td>
                        <td className="py-2.5 pr-3 font-mono text-[#0b1a2b]">{med.dose}</td>
                        <td className="py-2.5 pr-3 font-mono font-semibold text-[#0f766e]">
                          {med.schedule}
                        </td>
                        <td className="py-2.5 pr-3 text-[#0b1a2b]">{med.duration}</td>
                        <td className="py-2.5 text-[#5b7285]">{med.instructions}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {patient.notes[0] && (
            <div className="mt-5">
              <div className="text-xs font-semibold text-[#5b7285]">Clinical advice</div>
              <p className="mt-1 text-xs leading-relaxed text-[#2b4157]">
                {patient.notes[0].text}
              </p>
            </div>
          )}

          <div className="mt-10 flex items-end justify-between border-t border-[#e3ebf2] pt-4 text-xs text-[#5b7285]">
            <span>Digitally prepared via MediRecord · ABDM-aligned format</span>
            <div className="text-right">
              <div className="font-bold text-[#0b1a2b]">{profile.doctorName}</div>
              <div>{profile.registrationNo}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface PrintableInvoiceProps {
  invoice: Invoice;
  profile: ClinicProfile;
  onClose: () => void;
}

export const PrintableInvoiceSheet: React.FC<PrintableInvoiceProps> = ({
  invoice,
  profile,
  onClose,
}) => {
  const subtotal = invoice.items.reduce((sum, item) => sum + item.qty * item.rate, 0);
  const tax = Math.round((subtotal * invoice.gstRate) / 100);
  const halfTax = Math.round(tax / 2);
  const grandTotal = subtotal + tax;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1a2b]/50 p-3 backdrop-blur-[2px] sm:p-6">
      <div className="flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="no-print flex items-center justify-between border-b border-[#e3ebf2] px-5 py-3.5">
          <h3 className="text-sm font-bold text-[#0b1a2b]">Tax Invoice Preview</h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#0d9488] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0f766e]"
            >
              <Printer className="h-4 w-4" />
              Print / PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close invoice preview"
              className="flex h-10 w-10 items-center justify-center rounded-xl text-[#5b7285] hover:bg-[#f5f8fb]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div id="printable-sheet" className="thin-scroll overflow-y-auto p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#0b1a2b]/15 pb-5 sm:flex-row">
            <div>
              <div className="text-lg font-extrabold tracking-tight text-[#0f766e]">
                {profile.clinicName}
              </div>
              <p className="mt-1 text-xs text-[#5b7285]">{profile.address}</p>
              <p className="mt-1 font-mono text-xs text-[#5b7285]">GSTIN: {profile.gstin}</p>
            </div>
            <div className="sm:text-right">
              <div className="text-xs font-semibold text-[#5b7285]">Invoice</div>
              <div className="font-mono text-sm font-bold text-[#0b1a2b]">
                {invoice.invoiceNumber}
              </div>
              <div className="mt-1 text-xs text-[#5b7285]">{invoice.date}</div>
            </div>
          </div>

          <div className="flex flex-wrap justify-between gap-3 border-b border-[#e3ebf2] py-4 text-xs">
            <div>
              <span className="text-[#5b7285]">Billed to</span>
              <div className="mt-0.5 text-sm font-bold text-[#0b1a2b]">{invoice.patientName}</div>
            </div>
            <div className="text-right">
              <span className="text-[#5b7285]">Payment</span>
              <div className="mt-0.5 font-semibold text-[#0b1a2b]">
                {invoice.paymentMode}
                {invoice.tpaName ? ` · ${invoice.tpaName}` : ''}
              </div>
            </div>
          </div>

          <table className="mt-5 w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#e3ebf2] text-[#5b7285]">
                <th className="py-2 pr-3 font-semibold">Description</th>
                <th className="py-2 pr-3 text-right font-semibold">Qty</th>
                <th className="py-2 pr-3 text-right font-semibold">Rate</th>
                <th className="py-2 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item, idx) => (
                <tr key={idx} className="border-b border-[#f0f4f8]">
                  <td className="py-2.5 pr-3 text-[#0b1a2b]">{item.description}</td>
                  <td className="py-2.5 pr-3 text-right font-mono tabular-nums">{item.qty}</td>
                  <td className="py-2.5 pr-3 text-right font-mono tabular-nums">
                    {formatINR(item.rate)}
                  </td>
                  <td className="py-2.5 text-right font-mono font-semibold tabular-nums">
                    {formatINR(item.qty * item.rate)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-5 ml-auto max-w-xs space-y-1.5 text-xs">
            <div className="flex justify-between text-[#5b7285]">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums">{formatINR(subtotal)}</span>
            </div>
            {invoice.gstRate > 0 ? (
              <>
                <div className="flex justify-between text-[#5b7285]">
                  <span>CGST ({invoice.gstRate / 2}%)</span>
                  <span className="font-mono tabular-nums">{formatINR(halfTax)}</span>
                </div>
                <div className="flex justify-between text-[#5b7285]">
                  <span>SGST ({invoice.gstRate / 2}%)</span>
                  <span className="font-mono tabular-nums">{formatINR(tax - halfTax)}</span>
                </div>
              </>
            ) : (
              <div className="flex justify-between text-[#5b7285]">
                <span>GST (Healthcare exempt)</span>
                <span className="font-mono tabular-nums">₹0</span>
              </div>
            )}
            <div className="flex justify-between border-t border-[#e3ebf2] pt-2 text-sm font-bold text-[#0b1a2b]">
              <span>Total</span>
              <span className="font-mono tabular-nums">{formatINR(grandTotal)}</span>
            </div>
          </div>

          <div className="mt-8 border-t border-[#e3ebf2] pt-4 text-center text-[11px] text-[#5b7285]">
            Thank you for visiting {profile.clinicName}. Computer-generated invoice via MediRecord.
          </div>
        </div>
      </div>
    </div>
  );
};
