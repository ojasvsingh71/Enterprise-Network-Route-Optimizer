import { useState } from 'react';
import { CheckCircle2, XCircle, X, Copy, Check, ExternalLink } from 'lucide-react';

/**
 * @component ServiceNowModal
 * @description Renders the outcome of a Change Request submission —
 * mock or live — including the raw HTTP status, the resolved ticket
 * number, and the formatted request/response JSON bodies.
 * @author Ojasv Singh
 */

function StatusBadge({ status, ok }) {
  const label = status === 0 ? 'No Response' : status;
  const className = ok
    ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-300'
    : 'border-red-500/40 bg-red-500/10 text-red-300';

  return (
    <span className={`rounded-md border px-2 py-0.5 font-mono text-xs font-bold ${className}`}>{label}</span>
  );
}

function JsonPane({ label, value }) {
  const [copied, setCopied] = useState(false);
  const jsonString = JSON.stringify(value, null, 2);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(jsonString);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard permissions denied — non-critical, fail silently.
    }
  };

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <p className="font-mono text-[11px] uppercase tracking-widest text-slate-500">{label}</p>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 rounded-md border border-slate-700 px-2 py-1 font-mono text-[10px] text-slate-400 transition-colors hover:border-slate-600 hover:text-slate-200"
        >
          {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="max-h-48 overflow-auto rounded-xl border border-slate-800 bg-[#050910] p-4 font-mono text-[12px] leading-relaxed text-emerald-200/90">
{jsonString}
      </pre>
    </div>
  );
}

export default function ServiceNowModal({ isOpen, onClose, result }) {
  if (!isOpen || !result) return null;

  const { ok, status, statusText, ticketNumber, requestPayload, responseBody, errorMessage } = result;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#03060d]/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="servicenow-modal-title"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-lg overflow-hidden rounded-2xl border shadow-2xl ${
          ok ? 'border-emerald-400/20 shadow-emerald-500/10' : 'border-red-500/20 shadow-red-500/10'
        } bg-[#0b1220]`}
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div
          className={`relative border-b border-slate-800 bg-gradient-to-br px-6 py-6 ${
            ok ? 'from-emerald-400/10' : 'from-red-500/10'
          } to-transparent`}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-800 hover:text-slate-300"
            aria-label="Close"
          >
            <X size={18} />
          </button>

          <div className="flex items-start gap-3">
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${ok ? 'bg-emerald-400/15' : 'bg-red-500/15'}`}>
              {ok ? (
                <CheckCircle2 size={26} className="text-emerald-400" />
              ) : (
                <XCircle size={26} className="text-red-400" />
              )}
            </div>
            <div>
              <p className={`font-mono text-[11px] uppercase tracking-widest ${ok ? 'text-emerald-400' : 'text-red-400'}`}>
                ServiceNow · Change Management
              </p>
              <h2 id="servicenow-modal-title" className="mt-0.5 text-lg font-bold text-slate-100">
                {ok ? 'Change Request Submitted' : 'Change Request Failed'}
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                {ticketNumber ? (
                  <>
                    <span className="font-mono font-bold text-emerald-300">{ticketNumber}</span> generated successfully.
                  </>
                ) : (
                  errorMessage || 'No ticket number was returned.'
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="space-y-4 px-6 py-5">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-lg bg-[#0f1830] px-2 py-2.5">
              <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">HTTP Status</p>
              <div className="mt-1 flex justify-center">
                <StatusBadge status={status} ok={ok} />
              </div>
            </div>
            <div className="rounded-lg bg-[#0f1830] px-2 py-2.5">
              <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">Status Text</p>
              <p className="mt-1 truncate text-xs font-bold text-slate-300">{statusText}</p>
            </div>
            <div className="rounded-lg bg-[#0f1830] px-2 py-2.5">
              <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">Metric</p>
              <p className="mt-1 text-xs font-bold text-emerald-300">{requestPayload?.total_metric ?? '—'}</p>
            </div>
          </div>

          {!ok && errorMessage && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 font-mono text-[11px] leading-relaxed text-red-300">
              {errorMessage}
            </div>
          )}

          <JsonPane label="Request payload sent" value={requestPayload} />
          {responseBody && <JsonPane label="Response body received" value={responseBody} />}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-800 bg-[#0a1120] px-6 py-4">
          <p className="flex items-center gap-1.5 font-mono text-[10px] text-slate-600">
            <ExternalLink size={12} />
            POST /api/now/table/change_request
          </p>
          <button
            type="button"
            onClick={onClose}
            className={`rounded-lg px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest text-[#08101f] transition-colors ${
              ok ? 'bg-emerald-400 hover:bg-emerald-300' : 'bg-red-400 hover:bg-red-300'
            }`}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
