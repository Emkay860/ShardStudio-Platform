import React, { useState } from 'react';
import { ApiRoute, DbTable } from '../types';
import { 
  Play, 
  Plus, 
  Trash2, 
  Globe, 
  Key, 
  Database, 
  ShieldAlert, 
  Lock, 
  ArrowRight, 
  Activity, 
  RefreshCw,
  Clock,
  Sparkles,
  Layers,
  Code2
} from 'lucide-react';

interface APIManagerProps {
  apiRoutes: ApiRoute[];
  tables: DbTable[];
  onAddApiRoute: (route: Omit<ApiRoute, 'id'>) => void;
  onDeleteApiRoute: (id: string) => void;
}

export default function APIManager({
  apiRoutes,
  tables,
  onAddApiRoute,
  onDeleteApiRoute,
}: APIManagerProps) {
  const [selectedRouteId, setSelectedRouteId] = useState<string>(apiRoutes[0]?.id || '');
  const [newPath, setNewPath] = useState('/api/v1/');
  const [newMethod, setNewMethod] = useState<'GET' | 'POST' | 'DELETE' | 'PUT'>('GET');
  const [newLinkedTable, setNewLinkedTable] = useState('');
  const [newSecurity, setNewSecurity] = useState<'public' | 'private' | 'admin-only'>('public');
  const [newRateLimit, setNewRateLimit] = useState(120);

  // Play testing state
  const [testPayload, setTestPayload] = useState('{\n  "name": "Alex Mercer",\n  "email": "alex@mercer.dev",\n  "role": "Moderator"\n}');
  const [sendingRequest, setSendingRequest] = useState(false);
  const [responseTime, setResponseTime] = useState<number | null>(null);
  const [responseStatus, setResponseStatus] = useState<string | null>(null);
  const [responseHeaders, setResponseHeaders] = useState<Record<string, string> | null>(null);
  const [responseBody, setResponseBody] = useState<string | null>(null);

  const selectedRoute = apiRoutes.find(r => r.id === selectedRouteId) || apiRoutes[0];

  const handleCreateRoute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPath || !newLinkedTable) return;
    
    // Clean path name
    let cleanPath = newPath.trim();
    if (!cleanPath.startsWith('/')) cleanPath = '/' + cleanPath;
    
    onAddApiRoute({
      path: cleanPath,
      method: newMethod,
      description: `Auto-managed REST endpoint serving entity: ${tables.find(t => t.id === newLinkedTable)?.name}`,
      linkedTableId: newLinkedTable,
      securityLevel: newSecurity,
      rateLimit: Number(newRateLimit),
    });
    setNewPath('/api/v1/');
  };

  const handleTestTrigger = () => {
    if (!selectedRoute) return;
    
    setSendingRequest(true);
    setResponseBody(null);
    setResponseStatus(null);
    setResponseTime(null);
    setResponseHeaders(null);

    // Simulate active API routing sequence
    setTimeout(() => {
      const boundTable = tables.find(t => t.id === selectedRoute.linkedTableId);
      let outputPayload: any = [];

      if (selectedRoute.method === 'GET') {
        outputPayload = boundTable ? boundTable.rows : [];
        setResponseStatus('200 OK');
      } else if (selectedRoute.method === 'POST') {
        try {
          const parsed = JSON.parse(testPayload);
          outputPayload = { status: 'success', record_created: { id: `row-${Date.now().toString().slice(-4)}`, ...parsed } };
          setResponseStatus('201 Created');
        } catch (err) {
          outputPayload = { error: 'Bad Request', details: 'Malformed JSON schema body payload input' };
          setResponseStatus('400 Bad Request');
        }
      } else if (selectedRoute.method === 'DELETE') {
        outputPayload = { status: 'success', message: `All matching entries dropped inside cluster table: ${boundTable?.name || 'entity'}` };
        setResponseStatus('200 OK');
      } else {
        outputPayload = { status: 'success', message: `Updated matching node inside table ${boundTable?.name || 'entity'}` };
        setResponseStatus('200 OK');
      }

      setSendingRequest(false);
      setResponseTime(Math.round(15 + Math.random() * 45)); // Actual API timing simulation
      setResponseBody(JSON.stringify(outputPayload, null, 2));
      setResponseHeaders({
        'content-type': 'application/json; charset=utf-8',
        'x-powered-by': 'Vercel / No-Code Engine',
        'x-tenant-isolation': 'verified',
        'cache-control': 'private, no-cache, no-store, must-revalidate',
        'rate-limit-remaining': String(selectedRoute.rateLimit - 1),
      });
    }, 1200);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 animate-fade-in" id="api-manager">
      {/* Sidebar: API Routes Controller */}
      <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-sm flex flex-col h-[calc(100vh-14rem)] lg:h-auto min-h-[460px]">
        <div className="border-b border-zinc-150 pb-4 mb-4">
          <h2 className="text-sm font-semibold text-zinc-950 font-heading tracking-tight flex items-center gap-2">
            <Globe className="w-4 h-4 text-zinc-500 animate-pulse" />
            API Gateway Routes
          </h2>
          <p className="text-[11px] text-zinc-500 mt-0.5">Deploy serverless REST endpoints wired straight to postgres databases or MongoDB buckets.</p>
        </div>

        {/* Create Route form */}
        <form onSubmit={handleCreateRoute} className="space-y-3 mb-5 flex-shrink-0">
          <div className="space-y-1">
            <label className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 font-semibold block">Router Path</label>
            <div className="flex gap-2">
              <select
                value={newMethod}
                onChange={(e) => setNewMethod(e.target.value as any)}
                className="bg-zinc-50 border border-zinc-200 rounded px-1 text-[11px] font-mono text-zinc-800 focus:outline-hidden"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DEL</option>
              </select>
              <input 
                type="text"
                required
                value={newPath}
                onChange={(e) => setNewPath(e.target.value)}
                className="flex-1 bg-zinc-50 hover:bg-zinc-100/50 focus:bg-white border border-zinc-200 focus:border-zinc-850 rounded px-2.5 py-1 text-xs focus:outline-hidden font-mono"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 font-semibold block">Linked DB Table</label>
            <select
              value={newLinkedTable}
              onChange={(e) => setNewLinkedTable(e.target.value)}
              required
              className="w-full bg-zinc-50 border border-zinc-200 rounded p-1 text-xs focus:outline-hidden font-mono"
            >
              <option value="">Select linked table...</option>
              {tables.map(table => (
                <option key={table.id} value={table.id}>
                  {table.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 font-semibold block">SLA Rate Limit</label>
              <input 
                type="number"
                value={newRateLimit}
                onChange={(e) => setNewRateLimit(Number(e.target.value))}
                className="w-full bg-zinc-50 border border-zinc-200 rounded p-1 text-xs focus:outline-hidden font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 font-semibold block">Shield Level</label>
              <select
                value={newSecurity}
                onChange={(e) => setNewSecurity(e.target.value as any)}
                className="w-full bg-zinc-50 border border-zinc-200 rounded p-1 text-xs focus:outline-hidden"
              >
                <option value="public">Public JSON</option>
                <option value="private">OAuth Hook</option>
                <option value="admin-only">Super-User</option>
              </select>
            </div>
          </div>

          <button 
            type="submit" 
            className="w-full bg-zinc-900 hover:bg-zinc-850 text-white text-xs font-semibold py-1.5 rounded-lg transition-colors shadow-xs"
          >
            Deploy Route Endpoint
          </button>
        </form>

        {/* Existing Routes listing */}
        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 font-mono">
          <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 block font-semibold mb-2">Deployed API Hub ({apiRoutes.length})</span>
          {apiRoutes.map(route => {
            const bound = tables.find(t => t.id === route.linkedTableId);
            return (
              <div 
                key={route.id}
                onClick={() => {
                  setSelectedRouteId(route.id);
                  setResponseBody(null);
                  setResponseStatus(null);
                }}
                className={`p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                  selectedRouteId === route.id 
                    ? 'bg-zinc-900 border-zinc-900 text-white shadow-xs' 
                    : 'bg-white border-zinc-200 text-zinc-650 hover:bg-zinc-50 hover:border-zinc-300'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5 font-mono">
                  <div className="flex items-center gap-1.5 overflow-hidden">
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                      route.method === 'GET' ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20' :
                      route.method === 'POST' ? 'bg-blue-500/10 text-blue-600 border border-blue-500/20' :
                      route.method === 'DELETE' ? 'bg-rose-500/10 text-rose-600 border border-rose-500/20' :
                      'bg-amber-500/10 text-amber-600 border border-amber-500/20'
                    }`}>
                      {route.method}
                    </span>
                    <span className="font-semibold truncate max-w-[110px] text-zinc-800 dark:text-zinc-200">{route.path}</span>
                  </div>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`Deprovision API Route "${route.method} ${route.path}"?`)) {
                        onDeleteApiRoute(route.id);
                        if (selectedRouteId === route.id) {
                          const next = apiRoutes.find(r => r.id !== route.id);
                          setSelectedRouteId(next?.id || '');
                        }
                      }
                    }}
                    className={`p-1 rounded text-zinc-400 hover:text-rose-500 ${selectedRouteId === route.id ? 'hover:bg-zinc-800 hover:text-white' : ''}`}
                  >
                    <Trash2 className="w-3" />
                  </button>
                </div>

                <div className="mt-2.5 flex items-center justify-between text-[10px] opacity-85 text-zinc-450 border-t border-zinc-200/50 pt-2">
                  <div className="flex items-center gap-1">
                    <Database className="w-3 text-zinc-400" />
                    <span>{bound?.name || 'Wiped DB'}</span>
                  </div>
                  {route.securityLevel !== 'public' && (
                    <Lock className="w-3 text-amber-500" title="JWT token required" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Focus: HTTP API REST testbench */}
      <div className="lg:col-span-3 space-y-6">
        {selectedRoute ? (
          <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-sm space-y-6">
            
            {/* API Headboard documentation */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-zinc-150 pb-5 gap-3">
              <div>
                <div className="flex items-center gap-2 font-mono text-base font-semibold text-zinc-850">
                  <span className={`px-2 py-0.5 rounded text-xs font-bold leading-none ${
                    selectedRoute.method === 'GET' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' :
                    selectedRoute.method === 'POST' ? 'bg-blue-50 text-blue-800 border border-blue-200' :
                    selectedRoute.method === 'DELETE' ? 'bg-rose-50 text-rose-800 border border-rose-200' :
                    'bg-amber-50 text-amber-800 border border-amber-200'
                  }`}>
                    {selectedRoute.method}
                  </span>
                  <span>{selectedRoute.path}</span>
                </div>
                <p className="text-xs text-zinc-500 mt-2 font-sans">{selectedRoute.description}</p>
              </div>

              {/* Endpoint configurations metadata */}
              <div className="flex flex-wrap gap-2 text-[10px] font-mono leading-none border border-zinc-200 rounded-lg p-3 bg-zinc-50 font-semibold text-zinc-550 select-none">
                <div className="flex items-center gap-1 pr-2.5 border-r border-zinc-200">
                  <Activity className="w-3 text-zinc-400" />
                  <span>Rate: {selectedRoute.rateLimit}/min</span>
                </div>
                <div className="flex items-center gap-1.5 pl-1">
                  <Lock className={`w-3 ${selectedRoute.securityLevel === 'public' ? 'text-zinc-400' : 'text-amber-500'}`} />
                  <span className="uppercase">{selectedRoute.securityLevel} Shield</span>
                </div>
              </div>
            </div>

            {/* HTTP Interface Sandbox Request Setup */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              
              {/* Left Column Input fields */}
              <div className="space-y-4">
                <div className="space-y-1.5 bg-zinc-50 border border-zinc-200 rounded-xl p-4">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 font-bold block mb-2.5">API Request headers</span>
                  
                  <div className="space-y-2 font-mono text-[11px] text-zinc-500">
                    <div className="flex justify-between border-b border-zinc-150 pb-1.5">
                      <span>Content-Type:</span>
                      <strong className="text-zinc-800 select-all font-semibold">application/json</strong>
                    </div>
                    <div className="flex justify-between border-b border-zinc-150 pb-1.5">
                      <span>X-NoCode-AppKey:</span>
                      <strong className="text-zinc-800 select-all font-semibold">app_sec_prd_xxxx918</strong>
                    </div>
                    <div className="flex justify-between text-zinc-450">
                      <span>Authorization Bearer:</span>
                      <strong className="text-zinc-800 truncate max-w-[140px] select-all font-semibold">
                        {selectedRoute.securityLevel === 'public' ? 'N/A (public)' : 'jwt_user_tok_ey92_s'}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Body payload entry if POST or PUT request */}
                {selectedRoute.method === 'POST' ? (
                  <div className="space-y-1">
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 block font-semibold">JSON Body payload</label>
                      <span className="text-[10px] text-zinc-500 font-mono">Variables allowed</span>
                    </div>
                    <textarea
                      rows={5}
                      value={testPayload}
                      onChange={(e) => setTestPayload(e.target.value)}
                      className="w-full bg-zinc-950 text-emerald-400 font-mono text-xs rounded-xl p-4 focus:outline-hidden shadow-inner border border-zinc-900 select-all"
                    />
                  </div>
                ) : (
                  <div className="p-5 border border-dashed border-zinc-200 rounded-xl bg-zinc-50 text-center text-zinc-400 font-mono text-xs h-[130px] flex items-center justify-center">
                    No JSON payload needed for {selectedRoute.method} operations catalog.
                  </div>
                )}
                
                <button
                  type="button"
                  onClick={handleTestTrigger}
                  disabled={sendingRequest || tables.find(t => t.id === selectedRoute.linkedTableId)?.rows.length === 0 && selectedRoute.method === 'GET'}
                  className="w-full py-2.5 bg-zinc-950 hover:bg-zinc-850 text-white rounded-xl text-xs font-semibold shadow-md flex items-center justify-center gap-1.5 transition-all text-center"
                >
                  {sendingRequest ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Play className="w-3.5 h-3.5" />
                  )}
                  <span>{sendingRequest ? 'Dispatched to Proxy...' : 'Send HTTP REST Request'}</span>
                </button>
              </div>

              {/* Right Column Response Terminal Monitor */}
              <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-5 text-zinc-350 font-mono text-[11px] min-h-[300px] flex flex-col shadow-lg">
                <div className="text-zinc-500 uppercase pb-2 mb-3 border-b border-zinc-850 font-semibold flex justify-between items-center text-[10px] select-none">
                  <span>Isolated Client Console Console</span>
                  <div className="flex items-center gap-1 flex-row">
                    <div className={`w-1.5 h-1.5 rounded-full ${sendingRequest ? 'bg-amber-400 animate-ping' : 'bg-zinc-700'}`} />
                    <span>STATUS: {sendingRequest ? 'AWAITING RESPONSE' : 'IDLE'}</span>
                  </div>
                </div>

                {sendingRequest ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-zinc-500 space-y-2 select-none">
                    <RefreshCw className="w-5 h-5 animate-spin text-zinc-400" />
                    <span>Evaluating cluster route schemas...</span>
                  </div>
                ) : responseBody ? (
                  <div className="flex-1 space-y-4 overflow-y-auto">
                    {/* Status Code Headboards */}
                    <div className="flex flex-wrap gap-2.5 justify-start text-[10px] select-none">
                      <div className="flex flex-row items-center gap-1.5 bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1">
                        <span className="text-zinc-500 font-bold">TIMING:</span>
                        <span className="text-zinc-200 flex items-center gap-0.5">
                          <Clock className="w-3 text-zinc-500" />
                          {responseTime}ms
                        </span>
                      </div>

                      <div className="flex flex-row items-center gap-1.5 bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1">
                        <span className="text-zinc-500 font-bold font-mono">STATUS:</span>
                        <strong className={`font-mono font-semibold ${responseStatus?.startsWith('2') ? 'text-emerald-500' : 'text-rose-500'}`}>{responseStatus}</strong>
                      </div>
                    </div>

                    {/* Headers collapsible review */}
                    <div className="space-y-1">
                      <span className="text-[9px] font-semibold text-zinc-500 font-mono uppercase block select-none">Response Headers</span>
                      <div className="bg-zinc-900 border border-zinc-900 rounded p-2.5 font-mono text-[10px] text-zinc-500 space-y-1 leading-snug">
                        {responseHeaders && Object.entries(responseHeaders).map(([k, v]) => (
                          <div key={k} className="truncate">
                            <span className="text-zinc-400">{k}:</span> <span className="text-zinc-300 font-semibold">{v}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* JSON body */}
                    <div className="space-y-1">
                      <span className="text-[9px] font-semibold text-zinc-500 font-mono uppercase block select-none">Response Body payload</span>
                      <pre className="bg-zinc-900/60 p-3.5 rounded-lg text-zinc-200 border border-zinc-900/80 overflow-x-auto leading-relaxed select-all">
                        {responseBody}
                      </pre>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-zinc-500 space-y-1.5 text-center select-none">
                    <Layers className="w-6 h-6 text-zinc-700" />
                    <span className="font-semibold text-xs text-zinc-450 font-heading">REST Sandbox Terminal</span>
                    <span className="text-[10px] text-zinc-500 max-w-[190px]">Fire custom mock requests to preview database integration outcomes inside the platform.</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white border border-zinc-200 rounded-2xl p-10 text-center text-zinc-400 font-mono text-xs">
            Deploy an API Route trigger from the sidebar controllers to activate REST testing sandbox.
          </div>
        )}
      </div>
    </div>
  );
}
