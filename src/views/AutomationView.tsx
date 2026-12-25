import React, { useMemo, useState } from 'react';
import { Play, RefreshCw } from 'lucide-react';
import type { AutomationWorkflow } from '../types';
import { StatusBadge, workflowTone } from '../components/StatusBadge';

interface AutomationViewProps {
  workflows: AutomationWorkflow[];
  onRetryQueue: (workflowId: string) => void;
  onRunTest: (workflowId: string) => void;
}

export const AutomationView: React.FC<AutomationViewProps> = ({
  workflows,
  onRetryQueue,
  onRunTest,
}) => {
  const [selectedId, setSelectedId] = useState<string>(workflows[0]?.id || '');

  const primaryCodes = ['WF01', 'WF04', 'WF06', 'WF08'];
  const orderedWorkflows = useMemo(() => {
    const primary = workflows.filter((w) => primaryCodes.includes(w.code));
    primary.sort((a, b) => primaryCodes.indexOf(a.code) - primaryCodes.indexOf(b.code));
    const secondary = workflows.filter((w) => !primaryCodes.includes(w.code));
    secondary.sort((a, b) => a.code.localeCompare(b.code));
    return [...primary, ...secondary];
  }, [workflows]);

  const selectedWorkflow =
    orderedWorkflows.find((w) => w.id === selectedId) || orderedWorkflows[0];

  const totalRuns = useMemo(
    () => workflows.reduce((acc, w) => acc + w.totalRunsToday, 0),
    [workflows]
  );

  const totalQueued = useMemo(
    () => workflows.reduce((acc, w) => acc + w.retriesQueued, 0),
    [workflows]
  );

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-on-surface">
            Automation Monitoring (WF01–WF08)
          </h1>
          <p className="text-[14px] leading-[20px] text-on-surface-variant">
            Execution status, retry tracking, duplicate-event prevention, and WhatsApp Cloud API delivery logs.
          </p>
        </div>
        <div className="flex items-center gap-4 text-[13px] text-on-surface-variant shrink-0">
          <span className="tabular-nums">
            <strong className="text-on-surface font-mono">{totalRuns}</strong> runs today
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            <strong className={totalQueued > 0 ? 'text-warning font-mono' : 'text-success font-mono'}>
              {totalQueued}
            </strong>{' '}
            {totalQueued === 1 ? 'retry queued' : 'retries queued'}
          </span>
        </div>
      </header>

      {/* Primary Workflow Cards (WF01, WF04, WF06, WF08 + remaining WF02, WF03, WF05, WF07) */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {orderedWorkflows.map((wf) => {
          const isSelected = selectedWorkflow?.id === wf.id;
          return (
            <button
              key={wf.id}
              type="button"
              onClick={() => setSelectedId(wf.id)}
              className={`text-left rounded-xl border bg-surface-lowest p-4 flex flex-col gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                isSelected
                  ? 'border-primary ring-1 ring-primary/30'
                  : 'border-outline-variant hover:border-primary/60'
              }`}
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <span className="font-mono text-[13px] font-medium text-primary">
                  {wf.code} · {wf.stage}
                </span>
                <span className="font-mono text-[12px] text-on-surface-variant tabular-nums">
                  {wf.totalRunsToday} runs
                </span>
              </div>
              <span className="font-title text-[16px] font-semibold leading-[22px] text-on-surface">
                {wf.title}
              </span>
              <div className="pt-1">
                <StatusBadge label={wf.badgeText} tone={workflowTone(wf.status)} />
              </div>
            </button>
          );
        })}
      </section>

      {/* Selected Workflow Inspection Panel */}
      {selectedWorkflow && (
        <article className="rounded-xl border border-outline-variant bg-surface-lowest p-6 flex flex-col gap-5">
          <header className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 border-b border-outline-variant pb-4">
            <div className="flex flex-col gap-1.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-[13px] font-semibold text-primary">
                  {selectedWorkflow.code} · {selectedWorkflow.stage}
                </span>
                <StatusBadge
                  label={selectedWorkflow.badgeText}
                  tone={workflowTone(selectedWorkflow.status)}
                />
              </div>
              <h2 className="font-headline text-[22px] font-semibold text-on-surface">
                {selectedWorkflow.title}
              </h2>
              <p className="text-[14px] text-on-surface-variant">
                {selectedWorkflow.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {selectedWorkflow.retriesQueued > 0 && (
                <button
                  type="button"
                  onClick={() => onRetryQueue(selectedWorkflow.id)}
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-3.5 py-2 text-[13px] font-semibold text-on-primary hover:bg-primary-container transition-colors whitespace-nowrap"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  Retry queued ({selectedWorkflow.retriesQueued})
                </button>
              )}
              <button
                type="button"
                onClick={() => onRunTest(selectedWorkflow.id)}
                className="inline-flex items-center gap-2 rounded-lg border border-outline-variant bg-surface-lowest px-3.5 py-2 text-[13px] font-semibold text-on-surface hover:bg-surface-low transition-colors whitespace-nowrap"
              >
                <Play className="h-4 w-4 text-primary" aria-hidden="true" />
                Run health test
              </button>
            </div>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-lg bg-surface-low p-4 text-[13px]">
            <div>
              <span className="text-on-surface-variant block">Executions today</span>
              <span className="font-mono text-[16px] font-semibold text-on-surface tabular-nums">
                {selectedWorkflow.totalRunsToday}
              </span>
            </div>
            <div>
              <span className="text-on-surface-variant block">Success rate</span>
              <span className="font-mono text-[16px] font-semibold text-on-surface tabular-nums">
                {selectedWorkflow.successRate}
              </span>
            </div>
            <div>
              <span className="text-on-surface-variant block">Last execution</span>
              <span className="font-mono text-[15px] font-medium text-on-surface tabular-nums">
                {selectedWorkflow.lastRunAt}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant text-on-surface-variant">
                  <th className="py-2 pr-4 text-[12px] font-semibold">Time</th>
                  <th className="py-2 pr-4 text-[12px] font-semibold">Summary</th>
                  <th className="py-2 pr-4 text-[12px] font-semibold">Idempotency Key</th>
                  <th className="py-2 pr-4 text-[12px] font-semibold text-right">Duration</th>
                  <th className="py-2 text-[12px] font-semibold">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {selectedWorkflow.executions.map((ex) => (
                  <tr key={ex.id}>
                    <td className="py-3 pr-4 font-mono text-[12px] text-on-surface-variant tabular-nums whitespace-nowrap">
                      {ex.timestamp}
                    </td>
                    <td className="py-3 pr-4 text-[13px] text-on-surface">{ex.summary}</td>
                    <td className="py-3 pr-4 font-mono text-[12px] text-on-surface-variant whitespace-nowrap">
                      {ex.idempotencyKey}
                    </td>
                    <td className="py-3 pr-4 font-mono text-[12px] text-on-surface-variant tabular-nums text-right whitespace-nowrap">
                      {ex.durationMs} ms
                    </td>
                    <td className="py-3 whitespace-nowrap">
                      <StatusBadge
                        label={ex.status}
                        tone={
                          ex.status === 'Success' || ex.status === 'Retried'
                            ? 'success'
                            : ex.status === 'Queued'
                            ? 'warning'
                            : 'error'
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      )}
    </div>
  );
};
