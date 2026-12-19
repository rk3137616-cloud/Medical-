import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { ICD10_QUICK_PICKS, formatINR, generateAbhaId } from '../data/seedData';
import {
  Invoice,
  InvoiceLineItem,
  InvoiceStatus,
  Patient,
  VisitType,
  Vitals,
} from '../types/emr';
import { BottomSheet } from './BottomSheet';

export const NewPatientSheet: React.FC<{
  open: boolean;
  onClose: () => void;
  onCreate: (input: {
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
  }) => void;
}> = ({ open, onClose, onCreate }) => {
  const [name, setName] = useState('');
  const [age, setAge] = useState('34');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Female');
  const [phone, setPhone] = useState('');
  const [visitType, setVisitType] = useState<VisitType>(VisitType.OPD);
  const [diagnosis, setDiagnosis] = useState(ICD10_QUICK_PICKS[3]);
  const [abha, setAbha] = useState('');
  const [allergies, setAllergies] = useState('');
  const [consent, setConsent] = useState(true);
  const [bp, setBp] = useState('120/80 mmHg');
  const [pulse, setPulse] = useState('76 bpm');

  useEffect(() => {
    if (open) {
      setName('');
      setAge('34');
      setPhone('');
      setAbha(generateAbhaId());
      setAllergies('');
      setConsent(true);
    }
  }, [open]);

  const valid = name.trim().length >= 2;

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Register patient"
      subtitle="Link ABHA ID & capture DPDP consent"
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
            disabled={!valid}
            onClick={() => {
              onCreate({
                name,
                age: Math.max(0, parseInt(age, 10) || 0),
                gender,
                phone,
                visitType,
                diagnosis,
                abha,
                consentGranted: consent,
                allergies: allergies
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
                vitals: {
                  bp: bp.trim() || '120/80 mmHg',
                  pulse: pulse.trim() || '76 bpm',
                  temp: '98.4 °F',
                  spo2: '98%',
                },
              });
              onClose();
            }}
            className="min-h-[44px] flex-1 rounded-xl bg-[#0d9488] text-sm font-semibold text-white hover:bg-[#0f766e] disabled:opacity-50"
          >
            Save &amp; Open Chart
          </button>
        </div>
      }
    >
      <div className="space-y-3.5">
        <label className="block text-xs font-semibold text-[#5b7285]">
          Full name *
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Kavita Nair"
            className="mt-1 min-h-[44px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-3 text-sm text-[#0b1a2b] focus:border-[#0d9488] focus:bg-white focus:outline-none"
          />
        </label>

        <div className="grid grid-cols-3 gap-2.5">
          <label className="block text-xs font-semibold text-[#5b7285]">
            Age
            <input
              type="number"
              min={0}
              max={120}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-3 font-mono text-sm text-[#0b1a2b] focus:border-[#0d9488] focus:bg-white focus:outline-none"
            />
          </label>
          <label className="block text-xs font-semibold text-[#5b7285]">
            Gender
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value as 'Male' | 'Female' | 'Other')}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-2.5 text-sm text-[#0b1a2b] focus:border-[#0d9488] focus:bg-white focus:outline-none"
            >
              <option>Female</option>
              <option>Male</option>
              <option>Other</option>
            </select>
          </label>
          <label className="block text-xs font-semibold text-[#5b7285]">
            Visit
            <select
              value={visitType}
              onChange={(e) => setVisitType(e.target.value as VisitType)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-2.5 text-sm text-[#0b1a2b] focus:border-[#0d9488] focus:bg-white focus:outline-none"
            >
              <option value={VisitType.OPD}>OPD</option>
              <option value={VisitType.FollowUp}>Follow-up</option>
              <option value={VisitType.Teleconsult}>Teleconsult</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <label className="block text-xs font-semibold text-[#5b7285]">
            Mobile number
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98450 00000"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-3 text-sm text-[#0b1a2b] focus:border-[#0d9488] focus:bg-white focus:outline-none"
            />
          </label>
          <label className="block text-xs font-semibold text-[#5b7285]">
            ABHA ID (auto-generated)
            <input
              type="text"
              value={abha}
              onChange={(e) => setAbha(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-3 font-mono text-sm text-[#0f766e] focus:border-[#0d9488] focus:bg-white focus:outline-none"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="block text-xs font-semibold text-[#5b7285]">
            BP
            <input
              type="text"
              value={bp}
              onChange={(e) => setBp(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-3 font-mono text-sm text-[#0b1a2b] focus:border-[#0d9488] focus:bg-white focus:outline-none"
            />
          </label>
          <label className="block text-xs font-semibold text-[#5b7285]">
            Pulse
            <input
              type="text"
              value={pulse}
              onChange={(e) => setPulse(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-3 font-mono text-sm text-[#0b1a2b] focus:border-[#0d9488] focus:bg-white focus:outline-none"
            />
          </label>
        </div>

        <label className="block text-xs font-semibold text-[#5b7285]">
          Provisional diagnosis
          <input
            type="text"
            value={diagnosis}
            onChange={(e) => setDiagnosis(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-3 text-sm text-[#0b1a2b] focus:border-[#0d9488] focus:bg-white focus:outline-none"
          />
        </label>

        <label className="block text-xs font-semibold text-[#5b7285]">
          Allergies (comma-separated)
          <input
            type="text"
            value={allergies}
            onChange={(e) => setAllergies(e.target.value)}
            placeholder="None"
            className="mt-1 min-h-[44px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-3 text-sm text-[#0b1a2b] focus:border-[#0d9488] focus:bg-white focus:outline-none"
          />
        </label>

        <label className="flex cursor-pointer items-center gap-2.5 rounded-xl bg-[#f5f8fb] p-3 text-xs text-[#2b4157]">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="h-4 w-4 accent-[#0d9488]"
          />
          <span>Patient granted DPDP Act 2023 consent for ABHA-linked record storage</span>
        </label>
      </div>
    </BottomSheet>
  );
};

export const NewTokenSheet: React.FC<{
  open: boolean;
  patients: Patient[];
  defaultPatientId?: string | null;
  onClose: () => void;
  onCreate: (input: {
    patientId: string;
    visitType: VisitType;
    slotTime: string;
    chiefComplaint: string;
    fee: number;
  }) => void;
}> = ({ open, patients, defaultPatientId, onClose, onCreate }) => {
  const [patientId, setPatientId] = useState(defaultPatientId || patients[0]?.id || '');
  const [visitType, setVisitType] = useState<VisitType>(VisitType.OPD);
  const [slotTime, setSlotTime] = useState('Walk-in');
  const [complaint, setComplaint] = useState('');
  const [fee, setFee] = useState('600');

  useEffect(() => {
    if (open) {
      setPatientId(defaultPatientId || patients[0]?.id || '');
      setComplaint('');
      setSlotTime('Walk-in');
      setFee('600');
    }
  }, [open, defaultPatientId, patients]);

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Issue queue token"
      subtitle="Add walk-in, follow-up, or teleconsult to waiting room"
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
            disabled={!patientId}
            onClick={() => {
              onCreate({
                patientId,
                visitType,
                slotTime,
                chiefComplaint: complaint,
                fee: Math.max(0, parseInt(fee, 10) || 0),
              });
              onClose();
            }}
            className="min-h-[44px] flex-1 rounded-xl bg-[#0d9488] text-sm font-semibold text-white hover:bg-[#0f766e] disabled:opacity-50"
          >
            Add to Queue
          </button>
        </div>
      }
    >
      <div className="space-y-3.5">
        <label className="block text-xs font-semibold text-[#5b7285]">
          Patient
          <select
            value={patientId}
            onChange={(e) => setPatientId(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-3 text-sm text-[#0b1a2b] focus:border-[#0d9488] focus:bg-white focus:outline-none"
          >
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.abha})
              </option>
            ))}
          </select>
        </label>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="block text-xs font-semibold text-[#5b7285]">
            Visit type
            <select
              value={visitType}
              onChange={(e) => setVisitType(e.target.value as VisitType)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-3 text-sm text-[#0b1a2b] focus:border-[#0d9488] focus:bg-white focus:outline-none"
            >
              <option value={VisitType.OPD}>OPD</option>
              <option value={VisitType.FollowUp}>Follow-up</option>
              <option value={VisitType.Teleconsult}>Teleconsult</option>
            </select>
          </label>
          <label className="block text-xs font-semibold text-[#5b7285]">
            Slot time
            <input
              type="text"
              value={slotTime}
              onChange={(e) => setSlotTime(e.target.value)}
              placeholder="12:15 PM"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-3 text-sm text-[#0b1a2b] focus:border-[#0d9488] focus:bg-white focus:outline-none"
            />
          </label>
        </div>

        <label className="block text-xs font-semibold text-[#5b7285]">
          Chief complaint
          <input
            type="text"
            value={complaint}
            onChange={(e) => setComplaint(e.target.value)}
            placeholder="e.g. Fever & cough since 2 days"
            className="mt-1 min-h-[44px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-3 text-sm text-[#0b1a2b] focus:border-[#0d9488] focus:bg-white focus:outline-none"
          />
        </label>

        <label className="block text-xs font-semibold text-[#5b7285]">
          Consultation fee (INR)
          <input
            type="number"
            min={0}
            value={fee}
            onChange={(e) => setFee(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-3 font-mono text-sm text-[#0b1a2b] focus:border-[#0d9488] focus:bg-white focus:outline-none"
          />
        </label>
      </div>
    </BottomSheet>
  );
};

export const NewInvoiceSheet: React.FC<{
  open: boolean;
  patients: Patient[];
  defaultPatientId?: string | null;
  onClose: () => void;
  onCreate: (input: {
    patientId: string;
    items: InvoiceLineItem[];
    gstRate: number;
    status: InvoiceStatus;
    paymentMode: Invoice['paymentMode'];
    tpaName?: string;
  }) => void;
}> = ({ open, patients, defaultPatientId, onClose, onCreate }) => {
  const [patientId, setPatientId] = useState(defaultPatientId || patients[0]?.id || '');
  const [items, setItems] = useState<InvoiceLineItem[]>([
    { description: 'OPD Consultation', qty: 1, rate: 600 },
  ]);
  const [gstRate, setGstRate] = useState(0);
  const [paymentMode, setPaymentMode] = useState<Invoice['paymentMode']>('UPI');
  const [status, setStatus] = useState<InvoiceStatus>(InvoiceStatus.Paid);
  const [tpaName, setTpaName] = useState('');

  useEffect(() => {
    if (open) {
      setPatientId(defaultPatientId || patients[0]?.id || '');
      setItems([{ description: 'OPD Consultation', qty: 1, rate: 600 }]);
      setGstRate(0);
      setPaymentMode('UPI');
      setStatus(InvoiceStatus.Paid);
      setTpaName('');
    }
  }, [open, defaultPatientId, patients]);

  const subtotal = items.reduce((s, i) => s + i.qty * i.rate, 0);
  const grandTotal = subtotal + Math.round((subtotal * gstRate) / 100);

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Create GST invoice"
      subtitle="Bill consultation, diagnostics, or NHCX TPA claim"
      footer={
        <div className="flex items-center gap-3">
          <div className="mr-auto">
            <div className="text-[11px] text-[#5b7285]">Total</div>
            <div className="font-mono text-base font-extrabold text-[#0b1a2b] tabular-nums">
              {formatINR(grandTotal)}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-xl border border-[#e3ebf2] bg-white px-4 text-sm font-semibold text-[#0b1a2b]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!patientId || items.length === 0}
            onClick={() => {
              onCreate({
                patientId,
                items: items.filter((i) => i.description.trim()),
                gstRate,
                status,
                paymentMode,
                tpaName: paymentMode === 'NHCX TPA' ? tpaName.trim() || 'Cashless TPA' : undefined,
              });
              onClose();
            }}
            className="min-h-[44px] rounded-xl bg-[#0d9488] px-5 text-sm font-semibold text-white hover:bg-[#0f766e] disabled:opacity-50"
          >
            Save Invoice
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <label className="block text-xs font-semibold text-[#5b7285]">
          Patient
          <select
            value={patientId}
            onChange={(e) => setPatientId(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-3 text-sm text-[#0b1a2b] focus:border-[#0d9488] focus:bg-white focus:outline-none"
          >
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5b7285]">Line items</span>
            <button
              type="button"
              onClick={() =>
                setItems([...items, { description: 'Lab / Diagnostic Test', qty: 1, rate: 400 }])
              }
              className="flex items-center gap-1 text-xs font-semibold text-[#0f766e] hover:underline"
            >
              <Plus className="h-3.5 w-3.5" />
              Add line
            </button>
          </div>
          {items.map((item, idx) => (
            <div key={idx} className="grid grid-cols-12 items-center gap-2">
              <input
                type="text"
                value={item.description}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, description: e.target.value };
                  setItems(next);
                }}
                placeholder="Item description"
                className="col-span-6 min-h-[40px] rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-3 text-xs text-[#0b1a2b] focus:border-[#0d9488] focus:bg-white focus:outline-none"
              />
              <input
                type="number"
                min={1}
                value={item.qty}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, qty: Math.max(1, parseInt(e.target.value, 10) || 1) };
                  setItems(next);
                }}
                aria-label="Quantity"
                className="col-span-2 min-h-[40px] rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-2 font-mono text-xs text-[#0b1a2b] tabular-nums"
              />
              <input
                type="number"
                min={0}
                value={item.rate}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, rate: Math.max(0, parseInt(e.target.value, 10) || 0) };
                  setItems(next);
                }}
                aria-label="Rate in INR"
                className="col-span-3 min-h-[40px] rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-2 font-mono text-xs text-[#0b1a2b] tabular-nums"
              />
              <button
                type="button"
                aria-label="Remove line item"
                disabled={items.length === 1}
                onClick={() => setItems(items.filter((_, i) => i !== idx))}
                className="col-span-1 flex h-9 items-center justify-center rounded-lg text-[#7c93a6] hover:text-[#dc2626] disabled:opacity-30"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <label className="block text-xs font-semibold text-[#5b7285]">
            GST rate
            <select
              value={gstRate}
              onChange={(e) => setGstRate(Number(e.target.value))}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-2 text-xs text-[#0b1a2b]"
            >
              <option value={0}>0% (Exempt)</option>
              <option value={5}>5% GST</option>
              <option value={12}>12% GST</option>
              <option value={18}>18% GST</option>
            </select>
          </label>
          <label className="block text-xs font-semibold text-[#5b7285]">
            Mode
            <select
              value={paymentMode}
              onChange={(e) => {
                const mode = e.target.value as Invoice['paymentMode'];
                setPaymentMode(mode);
                if (mode === 'NHCX TPA') setStatus(InvoiceStatus.TPAClaim);
              }}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-2 text-xs text-[#0b1a2b]"
            >
              <option value="UPI">UPI</option>
              <option value="Cash">Cash</option>
              <option value="Card">Card</option>
              <option value="NHCX TPA">NHCX TPA</option>
            </select>
          </label>
          <label className="block text-xs font-semibold text-[#5b7285]">
            Status
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as InvoiceStatus)}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-2 text-xs text-[#0b1a2b]"
            >
              <option value={InvoiceStatus.Paid}>Paid</option>
              <option value={InvoiceStatus.Pending}>Pending</option>
              <option value={InvoiceStatus.TPAClaim}>TPA Claim</option>
            </select>
          </label>
        </div>

        {paymentMode === 'NHCX TPA' && (
          <label className="block text-xs font-semibold text-[#5b7285]">
            TPA / Insurer name
            <input
              type="text"
              value={tpaName}
              onChange={(e) => setTpaName(e.target.value)}
              placeholder="e.g. Star Health Cashless"
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[#e3ebf2] bg-[#f5f8fb] px-3 text-sm text-[#0b1a2b]"
            />
          </label>
        )}
      </div>
    </BottomSheet>
  );
};
