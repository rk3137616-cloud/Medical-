import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  MessageSquare,
  Play,
  Plus,
  Trash2,
  Video,
} from 'lucide-react';
import { formatINR } from '../data/seedData';
import { QueueItem, QueueStatus, VisitType } from '../types/emr';

interface QueueViewProps {
  queue: QueueItem[];
  onOpenNewToken: () => void;
  onSetStatus: (queueId: string, status: QueueStatus) => void;
  onToggleReminder: (queueId: string) => void;
  onRemove: (queueId: string) => void;
  onOpenPatient: (patientId: string) => void;
}

export const QueueView: React.FC<QueueViewProps> = ({
  queue,
  onOpenNewToken,
  onSetStatus,
  onToggleReminder,
  onRemove,
  onOpenPatient,
}) => {
  const [filter, setFilter] = useState<'all' | QueueStatus>('all');

  const counts = useMemo(
    () => ({
      all: queue.length,
      [QueueStatus.Waiting]: queue.filter((q) => q.status === QueueStatus.Waiting).length,
      [QueueStatus.InConsult]: queue.filter((q) => q.status === QueueStatus.InConsult).length,
      [QueueStatus.Completed]: queue.filter((q) => q.status === QueueStatus.Completed).length,
    }),
    [queue],
  );

  const visible = useMemo(
    () => (filter === 'all' ? queue : queue.filter((q) => q.status === filter)),
    [queue, filter],
  );

  const activeConsult = queue.find((q) => q.status === QueueStatus.InConsult);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0b1a2b]">
            OPD Token Queue
          </h1>
          <p className="mt-0.5 text-xs text-[#5b7285]">
            Live waiting room order · {counts[QueueStatus.Waiting]} waiting · {counts[QueueStatus.Completed]} seen today
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenNewToken}
          className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0d9488] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0f766e] whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          Issue Token
        </button>
      </div>

      {/* Currently in consultation banner */}
      {activeConsult && (
        <div className="flex flex-col gap-4 rounded-2xl bg-gradient-to-r from-[#0f766e] to-[#0d9488] p-5 text-white sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-xs font-medium text-white/80">
              Now in consultation · Token #{activeConsult.tokenNumber}
            </div>
            <div className="mt-1 text-lg font-extrabold tracking-tight">
              {activeConsult.patientName}
            </div>
            <div className="mt-0.5 text-xs text-white/85">
              {activeConsult.visitType} · {activeConsult.chiefComplaint}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onOpenPatient(activeConsult.patientId)}
              className="min-h-[44px] rounded-xl bg-white px-4 text-xs font-bold text-[#0f766e] transition-colors hover:bg-[#e6f7f5]"
            >
              Open Chart
            </button>
            <button
              type="button"
              onClick={() => onSetStatus(activeConsult.id, QueueStatus.Completed)}
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-white/15 px-4 text-xs font-semibold text-white transition-colors hover:bg-white/25"
            >
              <CheckCircle2 className="h-4 w-4" />
              Mark Done
            </button>
          </div>
        </div>
      )}

      {/* Segmented Filter Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto rounded-xl border border-[#e3ebf2] bg-white p-1">
        {(
          [
            ['all', `All (${counts.all})`],
            [QueueStatus.Waiting, `Waiting (${counts[QueueStatus.Waiting]})`],
            [QueueStatus.InConsult, `In Room (${counts[QueueStatus.InConsult]})`],
            [QueueStatus.Completed, `Done (${counts[QueueStatus.Completed]})`],
          ] as const
        ).map(([val, label]) => (
          <button
            key={val}
            type="button"
            onClick={() => setFilter(val)}
            className={`min-h-[38px] flex-1 rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
              filter === val
                ? 'bg-[#e6f7f5] text-[#0f766e]'
                : 'text-[#5b7285] hover:text-[#0b1a2b]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Queue List */}
      <section className="divide-y divide-[#eef3f7] rounded-2xl border border-[#e3ebf2] bg-white">
        {visible.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-semibold text-[#0b1a2b]">No tokens in this list</p>
            <p className="mt-1 text-xs text-[#5b7285]">
              Issue a walk-in or scheduled appointment token to populate the waiting room.
            </p>
          </div>
        ) : (
          visible.map((item) => {
            const statusText =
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
              <div
                key={item.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <button
                  type="button"
                  onClick={() => onOpenPatient(item.patientId)}
                  className="flex min-w-0 flex-1 items-start gap-3.5 text-left"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f5f8fb] font-mono text-base font-bold text-[#0b1a2b] tabular-nums">
                    #{item.tokenNumber}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2">
                      <span className="text-sm font-bold text-[#0b1a2b]">
                        {item.patientName}
                      </span>
                      <span className={`text-xs font-semibold ${statusColor}`}>
                        {statusText}
                      </span>
                    </div>
                    <div className="mt-0.5 text-xs text-[#5b7285]">
                      {item.slotTime} · {item.visitType} · {formatINR(item.fee)}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#2b4157]">
                      {item.visitType === VisitType.Teleconsult && (
                        <Video className="h-3.5 w-3.5 text-[#0ea5e9]" />
                      )}
                      <span>{item.chiefComplaint}</span>
                    </div>
                  </div>
                </button>

                <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleReminder(item.id)}
                    className={`flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                      item.reminderSent
                        ? 'border-[#c9ece8] bg-[#e6f7f5] text-[#0f766e]'
                        : 'border-[#e3ebf2] bg-white text-[#5b7285] hover:border-[#0d9488] hover:text-[#0f766e]'
                    }`}
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    {item.reminderSent ? 'Reminded' : 'Remind'}
                  </button>

                  {item.status === QueueStatus.Waiting && (
                    <button
                      type="button"
                      onClick={() => onSetStatus(item.id, QueueStatus.InConsult)}
                      className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#0d9488] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#0f766e] whitespace-nowrap"
                    >
                      <Play className="h-3.5 w-3.5" />
                      Call In
                    </button>
                  )}

                  {item.status === QueueStatus.InConsult && (
                    <button
                      type="button"
                      onClick={() => onSetStatus(item.id, QueueStatus.Completed)}
                      className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#0b1a2b] px-3.5 text-xs font-semibold text-white whitespace-nowrap"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Done
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    aria-label={`Remove token ${item.tokenNumber}`}
                    className="flex h-10 w-10 items-center justify-center rounded-xl text-[#7c93a6] hover:bg-[#fef2f2] hover:text-[#dc2626]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </section>
    </div>
  );
};
