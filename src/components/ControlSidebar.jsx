import { useState } from 'react';
import {
  ArrowRightLeft,
  Play,
  Signal,
  GitBranch,
  AlertTriangle,
  Waypoints,
  Settings2,
  Router,
  Ticket,
  Radio,
  Lock,
  Globe,
  User,
  KeyRound,
} from 'lucide-react';

/**
 * @component ControlSidebar
 * @description The operator-facing control surface: choose the source
 * and destination router, calculate the shortest path, switch the
 * ServiceNow integration between Demo and Live mode, and fire the
 * Change Request. Purely presentational — every mutation is delegated
 * to the callbacks passed in as props.
 * @author Ojasv Singh
 */

const inputClass =
  'w-full rounded-lg border border-slate-700 bg-[#0c1425] px-3 py-2 font-mono text-sm text-slate-100 outline-none transition-colors focus:border-sky-400 focus:ring-1 focus:ring-sky-400 placeholder:text-slate-600';

const labelClass = 'mb-1.5 block font-mono text-[11px] uppercase tracking-widest text-slate-500';

function Section({ icon: Icon, title, accent = 'text-sky-400', children }) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-[#0e1728]/80 p-4">
      <div className="mb-3 flex items-center gap-2">
        <Icon size={15} className={accent} />
        <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-300">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function RoutingTab({ routers, sourceId, targetId, onSourceChange, onTargetChange, onCalculate, result }) {
  const sameNodeError = sourceId && targetId && sourceId === targetId;
  const noRouters = routers.length === 0;
  const canCalculate = sourceId && targetId && !sameNodeError && !noRouters;

  return (
    <>
      <Section icon={ArrowRightLeft} title="Route Selection">
        <div className="space-y-3">
          <div>
            <label className={labelClass} htmlFor="source-select">
              Source router
            </label>
            <select
              id="source-select"
              className={inputClass}
              value={sourceId}
              onChange={(event) => onSourceChange(event.target.value)}
              disabled={noRouters}
            >
              {routers.map((router) => (
                <option key={router.id} value={router.id}>
                  {router.id}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass} htmlFor="target-select">
              Destination router
            </label>
            <select
              id="target-select"
              className={inputClass}
              value={targetId}
              onChange={(event) => onTargetChange(event.target.value)}
              disabled={noRouters}
            >
              {routers.map((router) => (
                <option key={router.id} value={router.id}>
                  {router.id}
                </option>
              ))}
            </select>
          </div>

          {noRouters && (
            <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0c1425] px-3 py-2 text-xs text-slate-400">
              <AlertTriangle size={14} />
              Add at least two routers to calculate a path.
            </div>
          )}

          {sameNodeError && (
            <div className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
              <AlertTriangle size={14} />
              Source and destination must differ.
            </div>
          )}

          <button
            type="button"
            onClick={onCalculate}
            disabled={!canCalculate}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-sky-400 px-3 py-2.5 font-mono text-xs font-bold uppercase tracking-widest text-[#08101f] transition-all hover:bg-sky-300 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
          >
            <Play size={14} fill="currentColor" />
            Calculate Shortest Path
          </button>
        </div>
      </Section>

      <Section icon={Signal} title="Path Result" accent="text-emerald-400">
        {result && result.reachable ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {result.path.map((nodeId, index) => (
                <span key={nodeId} className="flex items-center gap-1.5">
                  <span className="rounded-md border border-emerald-400/40 bg-emerald-400/10 px-2 py-1 font-mono text-xs font-bold text-emerald-300">
                    {nodeId}
                  </span>
                  {index < result.path.length - 1 && <GitBranch size={12} className="rotate-90 text-slate-600" />}
                </span>
              ))}
            </div>
            <div className="flex items-center justify-between rounded-lg bg-[#0c1425] px-3 py-2">
              <span className="font-mono text-[11px] uppercase tracking-widest text-slate-500">Total metric</span>
              <span className="font-mono text-sm font-bold text-emerald-300">{result.distance}</span>
            </div>
          </div>
        ) : result && !result.reachable ? (
          <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            <AlertTriangle size={14} />
            No path exists between these routers.
          </div>
        ) : (
          <p className="font-mono text-xs text-slate-600">Run a calculation to see the optimal path.</p>
        )}
      </Section>
    </>
  );
}

function SettingsTab({ config, onConfigChange }) {
  return (
    <Section icon={Settings2} title="ServiceNow Configuration" accent="text-violet-400">
      <div className="space-y-4">
        <div className="flex rounded-lg border border-slate-700 bg-[#0c1425] p-1">
          <button
            type="button"
            onClick={() => onConfigChange({ mode: 'mock' })}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 font-mono text-[11px] font-bold uppercase tracking-wide transition-colors ${
              config.mode === 'mock' ? 'bg-violet-400 text-[#08101f]' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Radio size={12} />
            Demo Mode
          </button>
          <button
            type="button"
            onClick={() => onConfigChange({ mode: 'live' })}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 font-mono text-[11px] font-bold uppercase tracking-wide transition-colors ${
              config.mode === 'live' ? 'bg-violet-400 text-[#08101f]' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Lock size={12} />
            Live Mode
          </button>
        </div>

        {config.mode === 'mock' ? (
          <p className="rounded-lg border border-slate-700 bg-[#0c1425] px-3 py-2 font-mono text-[11px] leading-relaxed text-slate-400">
            Demo Mode simulates the ServiceNow Table API entirely client-side — no network call is made. A realistic
            ticket number and response body are generated locally, ideal for offline presentations.
          </p>
        ) : (
          <div className="space-y-3">
            <div>
              <label className={labelClass} htmlFor="instance-url">
                <Globe size={11} className="mr-1 inline" />
                Instance URL
              </label>
              <input
                id="instance-url"
                type="text"
                placeholder="https://dev123456.service-now.com"
                className={inputClass}
                value={config.instanceUrl}
                onChange={(event) => onConfigChange({ instanceUrl: event.target.value })}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="sn-username">
                <User size={11} className="mr-1 inline" />
                Username
              </label>
              <input
                id="sn-username"
                type="text"
                placeholder="admin"
                className={inputClass}
                value={config.username}
                onChange={(event) => onConfigChange({ username: event.target.value })}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="sn-password">
                <KeyRound size={11} className="mr-1 inline" />
                Password / API Key
              </label>
              <input
                id="sn-password"
                type="password"
                placeholder="••••••••••"
                className={inputClass}
                value={config.password}
                onChange={(event) => onConfigChange({ password: event.target.value })}
              />
            </div>
            <p className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2 font-mono text-[10px] leading-relaxed text-amber-300/80">
              Sent as an HTTP Basic Authorization header directly to your instance. The target ServiceNow instance
              must have CORS enabled for this origin or the browser will block the request.
            </p>
          </div>
        )}
      </div>
    </Section>
  );
}

export default function ControlSidebar({
  routers,
  sourceId,
  targetId,
  onSourceChange,
  onTargetChange,
  onCalculate,
  result,
  config,
  onConfigChange,
  onTriggerChangeRequest,
  isSubmitting,
}) {
  const [activeTab, setActiveTab] = useState('routing');
  const canTrigger = Boolean(result && result.reachable) && !isSubmitting;

  return (
    <aside className="flex h-full w-[380px] shrink-0 flex-col gap-4 overflow-y-auto border-r border-slate-800 bg-[#0a1120] p-4">
      <div className="flex items-center gap-2.5 px-1 pt-1">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-sky-400 to-emerald-400">
          <Waypoints size={18} className="text-[#0a1120]" strokeWidth={2.5} />
        </div>
        <div>
          <p className="font-mono text-sm font-bold leading-tight text-slate-100">NOC Console</p>
          <p className="font-mono text-[10px] leading-tight text-slate-500">route-optimizer / enterprise</p>
        </div>
      </div>

      <div className="flex rounded-lg border border-slate-800 bg-[#0e1728] p-1">
        <button
          type="button"
          onClick={() => setActiveTab('routing')}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 font-mono text-[11px] font-bold uppercase tracking-wide transition-colors ${
            activeTab === 'routing' ? 'bg-sky-400 text-[#08101f]' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Router size={12} />
          Routing
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 font-mono text-[11px] font-bold uppercase tracking-wide transition-colors ${
            activeTab === 'settings' ? 'bg-violet-400 text-[#08101f]' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Settings2 size={12} />
          Settings
        </button>
      </div>

      {activeTab === 'routing' ? (
        <RoutingTab
          routers={routers}
          sourceId={sourceId}
          targetId={targetId}
          onSourceChange={onSourceChange}
          onTargetChange={onTargetChange}
          onCalculate={onCalculate}
          result={result}
        />
      ) : (
        <SettingsTab config={config} onConfigChange={onConfigChange} />
      )}

      <div className="mt-auto">
        <button
          type="button"
          onClick={onTriggerChangeRequest}
          disabled={!canTrigger}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 px-3 py-3 font-mono text-xs font-bold uppercase tracking-widest text-[#08101f] shadow-lg shadow-emerald-500/10 transition-all hover:from-emerald-300 hover:to-teal-300 disabled:cursor-not-allowed disabled:bg-none disabled:bg-slate-700 disabled:text-slate-400 disabled:shadow-none"
        >
          <Ticket size={16} />
          {isSubmitting ? 'Submitting to ServiceNow…' : 'Trigger Change Request'}
        </button>
        <p className="mt-2 text-center font-mono text-[10px] text-slate-600">
          {config.mode === 'mock' ? 'Simulated' : 'Live'} POST · /api/now/table/change_request
        </p>
      </div>
    </aside>
  );
}
