import { useEffect, useState } from 'react';
import { Link2, X, Trash2, Check, ArrowRight, Edit3, AlertTriangle } from 'lucide-react';

/**
 * @component EdgeEditorPanel
 * @description A slide-in panel that appears when an edge is selected on
 * the canvas. Lets the operator view the edge's source & target routers,
 * edit the OSPF link cost (with live validation), and delete the link —
 * all without leaving the canvas context.
 *
 * Design decisions
 * ─────────────────
 * • Anchored to the bottom-center of the canvas so it never obscures the
 *   MiniMap or Controls while remaining easy to reach.
 * • Animated slide-up on mount / slide-down on dismiss.
 * • Input commits on Enter or blur; invalid values are rejected and the
 *   field is reset to the last known-good cost.
 *
 * @param {Object}   props
 * @param {Object|null} props.edge        — the selected edge object (from flowEdges)
 * @param {Function} props.onCostChange  — (edgeId, newCost) => void
 * @param {Function} props.onDelete      — (edgeId) => void
 * @param {Function} props.onClose       — () => void — deselects the edge
 * @author Ojasv Singh
 */
export default function EdgeEditorPanel({ edge, onCostChange, onDelete, onClose }) {
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  // Sync draft with incoming edge data
  useEffect(() => {
    if (edge) {
      setDraft(String(edge.data?.cost ?? 1));
      setError('');
      setSaved(false);
    }
  }, [edge?.id, edge?.data?.cost]);

  if (!edge) return null;

  const validate = (val) => {
    const num = Number(val);
    if (!Number.isFinite(num) || num <= 0 || !Number.isInteger(num)) {
      return 'Cost must be a positive integer.';
    }
    return '';
  };

  const commitCost = () => {
    const err = validate(draft);
    if (err) {
      setError(err);
      return;
    }
    setError('');
    onCostChange(edge.id, Number(draft));
    setSaved(true);
    setTimeout(() => setSaved(false), 1400);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') commitCost();
    if (e.key === 'Escape') onClose();
  };

  const handleDelete = () => {
    onDelete(edge.id);
    onClose();
  };

  const src = edge.source;
  const tgt = edge.target;
  const isHighlighted = Boolean(edge.data?.isHighlighted);

  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-0 z-50 flex justify-center pb-6"
      aria-label="Edge editor panel"
    >
      <div
        className="pointer-events-auto animate-slide-up flex items-center gap-4 rounded-2xl border border-slate-700 bg-[#0c1628]/95 px-5 py-3.5 shadow-2xl shadow-black/60 backdrop-blur-md"
        style={{ minWidth: 420 }}
      >
        {/* Header label */}
        <div className="flex shrink-0 items-center gap-2">
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-lg border ${
              isHighlighted
                ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-400'
                : 'border-slate-700 bg-slate-800/60 text-slate-400'
            }`}
          >
            <Link2 size={14} />
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">Edge Editor</p>
            <p className="font-mono text-xs font-bold text-slate-200">{edge.id}</p>
          </div>
        </div>

        <div className="mx-1 h-8 w-px shrink-0 bg-slate-700/60" />

        {/* Source → Target */}
        <div className="flex shrink-0 items-center gap-2">
          <span className="rounded-lg border border-sky-400/30 bg-sky-400/10 px-2.5 py-1 font-mono text-xs font-bold text-sky-300">
            {src}
          </span>
          <ArrowRight size={14} className="text-slate-600" />
          <span className="rounded-lg border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 font-mono text-xs font-bold text-amber-300">
            {tgt}
          </span>
        </div>

        <div className="mx-1 h-8 w-px shrink-0 bg-slate-700/60" />

        {/* Cost editor */}
        <div className="flex shrink-0 items-center gap-2">
          <Edit3 size={13} className="text-slate-500" />
          <label className="font-mono text-[10px] uppercase tracking-widest text-slate-500" htmlFor="edge-cost-input">
            OSPF Cost
          </label>
          <input
            id="edge-cost-input"
            type="number"
            min={1}
            step={1}
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              setError('');
              setSaved(false);
            }}
            onBlur={commitCost}
            onKeyDown={handleKeyDown}
            className={`w-20 rounded-lg border px-2.5 py-1.5 text-center font-mono text-sm font-bold outline-none transition-colors ${
              error
                ? 'border-red-500/60 bg-red-500/10 text-red-300 focus:ring-1 focus:ring-red-500'
                : saved
                ? 'border-emerald-400/60 bg-emerald-400/10 text-emerald-300'
                : 'border-slate-700 bg-[#0a1120] text-slate-100 focus:border-sky-400 focus:ring-1 focus:ring-sky-400'
            }`}
            aria-label="Link OSPF cost"
          />
          <button
            type="button"
            onClick={commitCost}
            className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wide transition-all ${
              saved
                ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-300'
                : 'border-sky-400/30 bg-sky-400/10 text-sky-300 hover:bg-sky-400/20'
            }`}
            aria-label="Apply cost"
          >
            {saved ? <Check size={12} strokeWidth={3} /> : 'Apply'}
          </button>
        </div>

        {/* Validation error */}
        {error && (
          <div className="flex shrink-0 items-center gap-1 font-mono text-[10px] text-red-400">
            <AlertTriangle size={11} />
            {error}
          </div>
        )}

        {isHighlighted && (
          <span className="shrink-0 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest text-emerald-400">
            On Path
          </span>
        )}

        <div className="ml-auto flex shrink-0 items-center gap-2">
          {/* Delete */}
          <button
            type="button"
            onClick={handleDelete}
            className="flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wide text-red-300 transition-colors hover:bg-red-500/20"
            aria-label="Delete link"
          >
            <Trash2 size={12} />
            Delete
          </button>

          {/* Close */}
          <button
            type="button"
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/60 text-slate-400 transition-colors hover:border-slate-600 hover:text-slate-200"
            aria-label="Close edge editor"
          >
            <X size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}
