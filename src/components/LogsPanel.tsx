import { useState, useEffect, useRef } from 'react';
import { TelemetryLog } from '../types';
import { 
  Terminal, 
  Activity, 
  TrendingUp, 
  Database, 
  Cpu, 
  Zap, 
  RefreshCw, 
  Trash2, 
  AlertOctagon,
  CheckCircle2,
  Filter,
  Flame,
  Clock,
  Info
} from 'lucide-react';

interface LogsPanelProps {
  logs: TelemetryLog[];
  onClearLogs: () => void;
  onAddLog: (message: string, level: 'info' | 'warn' | 'error', category: TelemetryLog['category']) => void;
}

export default function LogsPanel({
  logs,
  onClearLogs,
  onAddLog,
}: LogsPanelProps) {
  const [filterLevel, setFilterLevel] = useState<'all' | 'info' | 'warn' | 'error'>('all');
  const [filterCategory, setFilterCategory] = useState<'all' | 'API' | 'DATABASE' | 'WORKFLOW' | 'HOSTING' | 'AUTH'>('all');
  
  // Real-time server telemetry fluctuating numbers
  const [cpuUsage, setCpuUsage] = useState(24);
  const [ramUsage, setRamUsage] = useState(4.2);
  const [requestsPerMin, setRequestsPerMin] = useState(480);
  const [latencyMs, setLatencyMs] = useState(18);

  const [surgeActive, setSurgeActive] = useState(false);
  const [detailedErrorLog, setDetailedErrorLog] = useState<TelemetryLog | null>(null);

  const logEndRef = useRef<HTMLDivElement>(null);

  // Fluctuations loops
  useEffect(() => {
    const timer = setInterval(() => {
      if (surgeActive) {
        setCpuUsage(Math.round(78 + Math.random() * 12));
        setRamUsage(Number((6.8 + Math.random() * 1.1).toFixed(1)));
        setRequestsPerMin(Math.round(2800 + Math.random() * 600));
        setLatencyMs(Math.round(45 + Math.random() * 35));
        
        // Randomly append a load test log
        const paths = ['/api/v1/users', '/api/v1/products', '/auth/tenant-token'];
        const p = paths[Math.floor(Math.random() * paths.length)];
        onAddLog(`Load-Test traffic hitting path: "${p}". Executing cache checks.`, 'info', 'API');
      } else {
        setCpuUsage(Math.round(18 + Math.random() * 8));
        setRamUsage(Number((4.0 + Math.random() * 0.3).toFixed(1)));
        setRequestsPerMin(Math.round(380 + Math.random() * 50));
        setLatencyMs(Math.round(12 + Math.random() * 8));
      }
    }, 1500);

    return () => clearInterval(timer);
  }, [surgeActive, onAddLog]);

  // Autoscroll logic inside log output
  useEffect(() => {
    if (logEndRef.current) {
      logEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  // Surge Trigger Loop
  const toggleSurgeLoad = () => {
    if (surgeActive) {
      setSurgeActive(false);
    } else {
      setSurgeActive(true);
      onAddLog("🔴 TRIGGERED TRAFFIC SURGE ADVISORY: Simulating 5,000 concurrent database connections.", "warn", "HOSTING");
      onAddLog("🛠️ EDGE SHARDS WARNING: Scaling dynamic route shards to scale-factor 3.", "info", "HOSTING");
    }
  };

  // Filter logs logic
  const filteredLogs = logs.filter(log => {
    const passLevel = filterLevel === 'all' || log.level === filterLevel;
    const passCat = filterCategory === 'all' || log.category === filterCategory;
    return passLevel && passCat;
  });

  return (
    <div className="space-y-6 animate-fade-in" id="telemetry-dashboard">
      
      {/* Live Server Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 shadow-xs text-zinc-300 font-mono">
          <div className="flex justify-between items-center text-[10px] text-zinc-500 font-semibold uppercase tracking-wider select-none">
            <span>Container Memory</span>
            <Cpu className="w-3.5 text-zinc-650" />
          </div>
          <div className="mt-2 text-2xl font-bold font-heading text-zinc-100 flex items-baseline gap-1">
            <span>{ramUsage} GB</span>
            <span className="text-[10px] font-normal text-zinc-500 font-mono">/ 16GB Cluster</span>
          </div>
          <div className="mt-2 w-full bg-zinc-900 rounded-full h-1">
            <div className={`h-1 rounded-full transition-all duration-700 ${surgeActive ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${(ramUsage/16)*100}%` }} />
          </div>
        </div>

        <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 shadow-xs text-zinc-300 font-mono">
          <div className="flex justify-between items-center text-[10px] text-zinc-500 font-semibold uppercase tracking-wider select-none">
            <span>Aggregated CPU load</span>
            <Activity className="w-3.5 text-zinc-650" />
          </div>
          <div className="mt-2 text-2xl font-bold font-heading text-zinc-100 flex items-baseline gap-1">
            <span>{cpuUsage}%</span>
            <span className="text-[10px] font-normal text-zinc-500 font-mono">usage factor</span>
          </div>
          <div className="mt-2 w-full bg-zinc-900 rounded-full h-1">
            <div className={`h-1 rounded-full transition-all duration-700 ${surgeActive ? 'bg-red-500' : 'bg-emerald-500'}`} style={{ width: `${cpuUsage}%` }} />
          </div>
        </div>

        <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 shadow-xs text-zinc-300 font-mono">
          <div className="flex justify-between items-center text-[10px] text-zinc-500 font-semibold uppercase tracking-wider select-none">
            <span>Gateway Traffic Shards</span>
            <TrendingUp className="w-3.5 text-zinc-650" />
          </div>
          <div className="mt-2 text-2xl font-bold font-heading text-zinc-100 flex items-baseline gap-1">
            <span>{requestsPerMin} / min</span>
            <span className="text-[10px] font-normal text-zinc-500 font-mono">Queries routed</span>
          </div>
          <div className="mt-2 w-full bg-zinc-900 rounded-full h-1">
            <div className="h-1 bg-sky-500 rounded-full transition-all duration-700" style={{ width: surgeActive ? '85%' : '18%' }} />
          </div>
        </div>

        <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 shadow-xs text-zinc-300 font-mono">
          <div className="flex justify-between items-center text-[10px] text-zinc-500 font-semibold uppercase tracking-wider select-none">
            <span>SNDB Queries Latency</span>
            <Clock className="w-3.5 text-zinc-650" />
          </div>
          <div className="mt-2 text-2xl font-bold font-heading text-zinc-100 flex items-baseline gap-1">
            <span>{latencyMs} ms</span>
            <span className="text-[10px] font-normal text-zinc-500 font-mono">avg transit time</span>
          </div>
          <div className="mt-2 w-full bg-zinc-900 rounded-full h-1">
            <div className="h-1 bg-emerald-500 rounded-full transition-all duration-700" style={{ width: surgeActive ? '65%' : '20%' }} />
          </div>
        </div>
      </div>

      {/* Terminal View Container representing active server terminal logging */}
      <div className="bg-zinc-950 border border-zinc-900 rounded-2xl flex flex-col h-[500px] shadow-2xl relative overflow-hidden text-zinc-350 font-mono">
        
        {/* Terminal toolbar header */}
        <div className="px-5 py-3.5 bg-zinc-900 border-b border-zinc-850/70 flex flex-wrap justify-between items-center gap-3 select-none">
          
          <div className="flex items-center gap-2">
            <Terminal className="text-zinc-500 w-4.5" />
            <span className="text-xs font-semibold text-zinc-200">Edge Gateway Console logs</span>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Filter by classification Level */}
            <div className="flex items-center gap-1 bg-zinc-950 border border-zinc-800 roundedpx-2.5 py-1 text-[10px]">
              <Filter className="w-3 text-zinc-500" />
              <select
                value={filterLevel}
                onChange={(e) => setFilterLevel(e.target.value as any)}
                className="bg-transparent border-0 text-zinc-350 focus:outline-hidden font-semibold cursor-pointer"
              >
                <option value="all">Levels (All)</option>
                <option value="info">INFO ONLY</option>
                <option value="warn">⚠️ WARNING ONLY</option>
                <option value="error">🚨 ERROR ONLY</option>
              </select>
            </div>

            {/* Filter by Category */}
            <div className="flex items-center gap-1 bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-[10px]">
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value as any)}
                className="bg-transparent border-0 text-zinc-350 focus:outline-hidden font-semibold cursor-pointer"
              >
                <option value="all">Sectors (All)</option>
                <option value="API">API Gateway</option>
                <option value="DATABASE">DB Engine</option>
                <option value="WORKFLOW">Workflow Engine</option>
                <option value="HOSTING">Hosting Layers</option>
                <option value="AUTH">Isolated Auth</option>
              </select>
            </div>

            {/* Clear button */}
            <button
               onClick={onClearLogs}
               className="p-1 border border-zinc-800 hover:border-zinc-700 bg-zinc-950 text-zinc-400 hover:text-white rounded transition-colors"
               title="Flush Terminal Buffer"
            >
              <Trash2 className="w-3.5" />
            </button>

            {/* Trigger Load surge button model */}
            <button
              onClick={toggleSurgeLoad}
              className={`flex items-center gap-1 px-2.5 py-1 text-[10px] font-semibold border rounded transition-all cursor-pointer uppercase ${
                surgeActive 
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-500 hover:bg-amber-500/20 shadow-inner' 
                  : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-900'
              }`}
            >
              <Flame className={`w-3.5 shrink-0 ${surgeActive ? 'animate-bounce' : ''}`} />
              <span>{surgeActive ? 'Stop Surge' : 'Force Surge Test'}</span>
            </button>
          </div>
        </div>

        {/* Console line lists output scrolling body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-2 select-text selection:bg-emerald-500/20">
          {filteredLogs.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-zinc-500 space-y-2 select-none">
              <Activity className="w-5 h-5 text-zinc-700" />
              <span className="font-semibold text-xs text-zinc-450">Console output empty</span>
              <span className="text-[10px] text-zinc-500">Wait for dynamic mock logs or clear filters.</span>
            </div>
          ) : (
            filteredLogs.map(log => (
              <div 
                key={log.id} 
                onClick={() => { if (log.level === 'error') setDetailedErrorLog(log); }}
                className={`py-1 hover:bg-zinc-900/60 transition-colors flex items-start gap-3.5 text-[10.5px] leading-relaxed cursor-default ${
                  log.level === 'error' ? 'text-rose-450 hover:bg-rose-500/5 cursor-pointer border-l-2 border-rose-650 pl-2' : 
                  log.level === 'warn' ? 'text-amber-450' : 'text-zinc-300'
                }`}
              >
                {/* Timestamp */}
                <span className="text-zinc-600 font-mono select-none mt-0.5 shrink-0">{log.timestamp}</span>

                {/* Classification Category badge */}
                <span className={`px-1.5 py-0.5 rounded text-[8.5px] font-bold tracking-tight shrink-0 select-none ${
                  log.category === 'API' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                  log.category === 'DATABASE' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                  log.category === 'WORKFLOW' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                  log.category === 'AUTH' ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20' :
                  'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                }`}>
                  {log.category}
                </span>

                {/* Level badge if warn or error */}
                {log.level !== 'info' && (
                  <span className={`font-bold text-[8.5px] select-none ${log.level === 'error' ? 'text-rose-500' : 'text-amber-500'}`}>
                    [{log.level.toUpperCase()}]
                  </span>
                )}

                {/* Message */}
                <span className="font-mono flex-1 select-all">{log.message}</span>

                {log.level === 'error' && (
                  <span className="text-[9px] bg-rose-500/10 text-rose-500 border border-rose-500/20 px-1 rounded hover:bg-rose-500/20 transition-all cursor-pointer font-serif font-semibold select-none">
                    DIAGNOSE ERR
                  </span>
                )}
              </div>
            ))
          )}
          <div ref={logEndRef} />
        </div>

        {/* Footer help line */}
        <div className="px-5 py-2.5 bg-zinc-950 border-t border-zinc-900 text-[10px] text-zinc-550 flex justify-between select-none shrink-0 font-sans">
          <span>Multi-tenant Isolation Subnet: active</span>
          <span>Buffer: showing up to 100 entries</span>
        </div>
      </div>

      {/* ERROR DIAGNOSTICS DETAILED POPUP MODAL */}
      {detailedErrorLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/65 backdrop-blur-xs">
          <div className="bg-white border border-zinc-200 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-slide-up">
            <div className="px-6 py-4.5 border-b border-rose-150 bg-rose-50 flex justify-between items-center text-rose-900 select-none">
              <h3 className="font-heading font-semibold flex items-center gap-2 text-sm uppercase tracking-wider text-rose-950">
                <AlertOctagon className="w-5 text-rose-600 animate-pulse" />
                Vercel Serverless Trace Advisory
              </h3>
              <button 
                onClick={() => setDetailedErrorLog(null)}
                className="text-rose-500 hover:text-rose-800 font-mono text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-5 font-sans">
              <div className="space-y-1 bg-zinc-950 text-rose-450 p-4 rounded-xl border border-rose-900/40 font-mono text-xs select-all">
                <div className="font-bold flex justify-between uppercase text-[9px] text-zinc-550 border-b border-zinc-900 pb-1 mb-1.5">
                  <span>Thrown Callstack trace</span>
                  <span>SYSTEM_ERR_91</span>
                </div>
                <div>{detailedErrorLog.message}</div>
                <div className="text-[10px] text-zinc-500 mt-2 hover:text-zinc-400">
                  at RouterShards.proxyGatekeeper (/var/task/routes/gateway.js:42:19)<br />
                  at process.processTicksAndRejections (node:internal/process/task_queues:95:5)
                </div>
              </div>

              <div className="space-y-2.5 text-xs text-zinc-600">
                <span className="font-semibold text-zinc-805 block">Likely Thrown Cause:</span>
                <p className="leading-relaxed text-zinc-550 font-sans">
                  The client application attempted DB read instructions targeting a schema parameter which was deleted or renamed in a parallel tenant editor thread without compiling workspace routing files first.
                </p>

                <div className="border-t border-zinc-150 pt-3 mt-1.5 space-y-2 bg-emerald-50/50 p-3.5 border rounded-xl">
                  <span className="font-semibold text-emerald-850 block flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Recommended Remediation Steps:
                  </span>
                  <ol className="list-decimal list-inside text-emerald-800 space-y-1.5 pl-0.5 leading-relaxed font-sans text-[11px]">
                    <li>Navigate to the **Database Builder** panel.</li>
                    <li>Verify that the requested field schema coordinates match the query structure of the client button trigger components on canvas.</li>
                    <li>Head to **Code compiler** and trigger a fresh "Deploy to Vercel" compilation build.</li>
                  </ol>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => setDetailedErrorLog(null)}
                  className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg text-xs font-semibold shadow-xs"
                >
                  Dismiss Investigator
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
