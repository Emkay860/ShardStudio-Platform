import React, { useState } from 'react';
import { Workflow, DbTable, UIElement, WorkflowAction, WorkflowActionType } from '../types';
import { 
  Play, 
  Plus, 
  Trash2, 
  ArrowRight, 
  Zap, 
  Database, 
  Bell, 
  MapPin, 
  CheckCircle2, 
  RefreshCw,
  Cpu,
  Layers,
  ArrowDownRight,
  Sparkles,
  ExternalLink
} from 'lucide-react';

interface WorkflowDesignerProps {
  workflows: Workflow[];
  tables: DbTable[];
  elements: UIElement[];
  onAddWorkflow: (name: string, triggerElementId: string, triggerEvent: 'click' | 'submit') => void;
  onDeleteWorkflow: (id: string) => void;
  onAddAction: (workflowId: string, actionType: WorkflowActionType, params: any) => void;
  onDeleteAction: (workflowId: string, actionId: string) => void;
  onExecuteWorkflowLocally: (workflowId: string) => void; // Interactive builder testing dry run!
}

export default function WorkflowDesigner({
  workflows,
  tables,
  elements,
  onAddWorkflow,
  onDeleteWorkflow,
  onAddAction,
  onDeleteAction,
  onExecuteWorkflowLocally,
}: WorkflowDesignerProps) {
  const [selectedWorkflowId, setSelectedWorkflowId] = useState<string>(workflows[0]?.id || '');
  const [newWorkflowName, setNewWorkflowName] = useState('');
  const [newTriggerElement, setNewTriggerElement] = useState('');
  const [newTriggerEvent, setNewTriggerEvent] = useState<'click' | 'submit'>('click');

  // New action form states
  const [newActionType, setNewActionType] = useState<WorkflowActionType>('notify');
  const [actTableId, setActTableId] = useState('');
  const [actNotifyType, setActNotifyType] = useState<'success' | 'info' | 'warning' | 'error'>('success');
  const [actMessage, setActMessage] = useState('');
  const [actPage, setActPage] = useState('');

  const [dryRunningId, setDryRunningId] = useState<string | null>(null);
  const [dryRunLogs, setDryRunLogs] = useState<string[]>([]);

  const selectedWorkflow = workflows.find(w => w.id === selectedWorkflowId) || workflows[0];

  const handleCreateWorkflow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorkflowName || !newTriggerElement) return;
    onAddWorkflow(newWorkflowName, newTriggerElement, newTriggerEvent);
    setNewWorkflowName('');
  };

  const handleCreateAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWorkflow) return;

    const params: any = {};
    if (newActionType === 'insert' || newActionType === 'delete') {
      params.tableId = actTableId || tables[0]?.id;
    } else if (newActionType === 'notify') {
      params.notificationType = actNotifyType;
      params.messageText = actMessage || 'Task completed successfully.';
    } else if (newActionType === 'navigate') {
      params.destinationPage = actPage || 'Database Grid';
    } else if (newActionType === 'api_trigger') {
      params.url = '/api/v1/external-webhook';
      params.method = 'POST';
    }

    onAddAction(selectedWorkflow.id, newActionType, params);
    setActMessage('');
    setActPage('');
  };

  const handleDryRun = (wId: string) => {
    setDryRunningId(wId);
    setDryRunLogs([
      "⚡ Initializing workflow sequence engine...",
      `⚡ Listening event: "${workflows.find(w => w.id === wId)?.triggerEvent}" registered on DOM node.`,
    ]);

    setTimeout(() => {
      setDryRunLogs(prev => [...prev, "⚡ Resolving metadata state parameters... SUCCESS."]);
    }, 600);

    setTimeout(() => {
      setDryRunLogs(prev => [...prev, "⚡ Triggering action chain executor. (Multi-tenant isolated script sandbox)"]);
    }, 1200);

    setTimeout(() => {
      setDryRunLogs(prev => [...prev, "⚡ All actions evaluated successfully. Committing DB changes..."]);
      onExecuteWorkflowLocally(wId); // Fire real UI alerts/DB changes
    }, 1800);

    setTimeout(() => {
      setDryRunningId(null);
    }, 2500);
  };

  // Find label of active elements safely
  const getElementLabel = (id: string) => {
    const el = elements.find(item => item.id === id);
    if (!el) return 'Canvas Node';
    return `[${el.type}] "${el.label || el.properties.content || el.properties.placeholder || id.slice(-4)}"`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 animate-fade-in" id="workflow-designer">
      {/* Sidebar: Workflows Directory */}
      <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-sm flex flex-col h-[calc(100vh-14rem)] lg:h-auto min-h-[460px]">
        <div className="border-b border-zinc-150 pb-4 mb-4">
          <h2 className="text-sm font-semibold text-zinc-950 font-heading tracking-tight flex items-center gap-2">
            <Zap className="w-4 h-4 text-zinc-500 animate-pulse" />
            Logic & Workflows
          </h2>
          <p className="text-[11px] text-zinc-500 mt-0.5">Wire user events to back-end logic, table records, alerts, and API tunnels.</p>
        </div>

        {/* Create Workflow form */}
        <form onSubmit={handleCreateWorkflow} className="space-y-3 mb-5">
          <div className="space-y-1">
            <label className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 font-semibold block">Workflow Label name</label>
            <input 
              type="text"
              required
              placeholder="e.g. Save Customer Profile"
              value={newWorkflowName}
              onChange={(e) => setNewWorkflowName(e.target.value)}
              className="w-full bg-zinc-50 focus:bg-white border border-zinc-200 focus:border-zinc-850 rounded px-2.5 py-1.5 text-xs focus:outline-hidden font-sans"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 font-semibold block">Element</label>
              <select
                value={newTriggerElement}
                onChange={(e) => setNewTriggerElement(e.target.value)}
                required
                className="w-full bg-zinc-50 border border-zinc-200 rounded p-1 text-xs focus:outline-hidden"
              >
                <option value="">Select Target...</option>
                {elements.map(el => (
                  <option key={el.id} value={el.id}>
                    {el.label || el.type}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 font-semibold block">Trigger Event</label>
              <select
                value={newTriggerEvent}
                onChange={(e) => setNewTriggerEvent(e.target.value as any)}
                className="w-full bg-zinc-50 border border-zinc-200 rounded p-1 text-xs focus:outline-hidden"
              >
                <option value="click">click event</option>
                <option value="submit">submit Form</option>
                <option value="page_load">viewport enter</option>
              </select>
            </div>
          </div>

          <button 
            type="submit" 
            className="w-full bg-zinc-900 hover:bg-zinc-850 text-white text-xs font-semibold py-1.5 rounded-lg transition-colors shadow-xs"
          >
            Create Visual Flow
          </button>
        </form>

        {/* Existing workflows listing */}
        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
          <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 block font-semibold mb-2">My Playbooks ({workflows.length})</span>
          {workflows.map(wf => (
            <div 
              key={wf.id}
              onClick={() => setSelectedWorkflowId(wf.id)}
              className={`p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                selectedWorkflowId === wf.id 
                  ? 'bg-zinc-900 border-zinc-900 text-white shadow-xs' 
                  : 'bg-white border-zinc-200 text-zinc-650 hover:bg-zinc-50 hover:border-zinc-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-heading font-semibold truncate block max-w-[130px]">{wf.name}</span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteWorkflow(wf.id);
                      if (selectedWorkflowId === wf.id) {
                        const next = workflows.find(w => w.id !== wf.id);
                        setSelectedWorkflowId(next?.id || '');
                      }
                    }}
                    className={`p-1 rounded hover:bg-zinc-100 text-zinc-400 hover:text-rose-600 ${
                      selectedWorkflowId === wf.id ? 'hover:bg-zinc-800 hover:text-white' : ''
                    }`}
                  >
                    <Trash2 className="w-3" />
                  </button>
                </div>
              </div>
              
              <div className="mt-2 text-[10px] font-mono opacity-80 flex items-center gap-1">
                <Zap className="w-3 text-amber-500" />
                <span>On {wf.triggerEvent} of {elements.find(e => e.id === wf.triggerElementId)?.label || 'element'}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Focus: Workflow Visual Designer Sequence Board */}
      <div className="lg:col-span-3 space-y-6">
        {selectedWorkflow ? (
          <>
            {/* Visual Block Board Representation */}
            <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-zinc-150 pb-5 mb-5 gap-3">
                <div>
                  <h3 className="font-heading font-semibold text-zinc-900 text-lg flex items-center gap-1.5">
                    <Zap className="text-zinc-500 w-5" />
                    <span>Visual Workflow Editor: <code className="bg-zinc-100 text-sm font-mono text-zinc-800 px-1.5 py-0.5 rounded">{selectedWorkflow.name}</code></span>
                  </h3>
                  <p className="text-xs text-zinc-500 mt-1">Stitch together sequences of background automation and UI updates.</p>
                </div>

                <button
                  type="button"
                  onClick={() => handleDryRun(selectedWorkflow.id)}
                  disabled={dryRunningId !== null}
                  className="flex items-center gap-2 px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold rounded-lg transition-all shadow-xs disabled:opacity-50"
                >
                  <Play className={`w-3.5 h-3.5 ${dryRunningId ? 'animate-spin' : ''}`} />
                  <span>{dryRunningId ? 'Compiling Sandboxed JS...' : 'Dry Run Automation'}</span>
                </button>
              </div>

              {/* Dry Run Simulation Output Box if active */}
              {dryRunningId === selectedWorkflow.id && (
                <div className="mb-6 p-4 bg-zinc-950 border border-zinc-900 rounded-xl font-mono text-zinc-300 text-[11px] leading-relaxed select-all">
                  <div className="text-zinc-450 uppercase mb-2 text-[10px] border-b border-zinc-850 pb-1 font-semibold flex justify-between items-center">
                    <span>Active Script Sandbox Exec Logs</span>
                    <span className="text-emerald-500 flex items-center gap-1 animate-pulse">
                      ● RUNNING
                    </span>
                  </div>
                  {dryRunLogs.map((log, lIdx) => (
                    <div key={lIdx} className="font-mono mt-0.5">{log}</div>
                  ))}
                </div>
              )}

              {/* Diagrams block maps */}
              <div className="space-y-4">
                <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 font-semibold block mb-4">Functional Action Sequence Map</span>
                
                <div className="flex flex-col lg:flex-row items-center justify-center p-6 bg-zinc-50 border border-zinc-200 rounded-xl gap-4 relative overflow-hidden w-full">
                  
                  {/* Step 1: Element Node */}
                  <div className="flex flex-col items-center p-3.5 bg-white border border-zinc-200 rounded-xl text-center shadow-xs w-52 shrink-0 relative">
                    <div className="p-2 bg-amber-50 text-amber-800 border border-amber-200 rounded-full mb-2">
                      <Zap className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-semibold text-zinc-800 block">Trigger Node</span>
                    <span className="text-[10px] text-zinc-400 font-mono mt-0.5">On {selectedWorkflow.triggerEvent} Event</span>
                    <div className="mt-2 text-[10px] font-mono text-zinc-500 bg-zinc-50 border border-zinc-250 rounded px-1.5 max-w-[140px] truncate">
                      {getElementLabel(selectedWorkflow.triggerElementId)}
                    </div>
                  </div>

                  {/* Flow Arrow */}
                  <ArrowRight className="w-5 h-5 text-zinc-400 shrink-0 rotate-90 lg:rotate-0" />

                  {/* Step 2: Action Chain loop */}
                  {selectedWorkflow.actions.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center p-5 bg-white border border-dashed border-zinc-200 rounded-xl text-zinc-400 text-xs min-h-[140px]">
                      <span>No Action Blocks connected. Pick an action template below to stitch logic.</span>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col md:flex-row items-center gap-4 py-2 w-full justify-center">
                      {selectedWorkflow.actions.map((act, actIdx) => (
                        <div key={act.id} className="flex items-center gap-3 w-full max-w-[200px]">
                          <div className="flex-1 flex flex-col items-center p-3.5 bg-zinc-900 text-white rounded-xl text-center shadow-md relative w-max min-w-[140px]">
                            
                            {/* Actions design styles */}
                            <div className="p-1.5 bg-zinc-800 border border-zinc-700 text-zinc-300 rounded-full mb-1.5">
                              {act.type === 'notify' ? <Bell className="w-3.5 h-3.5 text-blue-400" /> :
                               act.type === 'insert' ? <Database className="w-3.5 h-3.5 text-emerald-400" /> :
                               act.type === 'delete' ? <Trash2 className="w-3.5 h-3.5 text-rose-400" /> :
                               act.type === 'navigate' ? <MapPin className="w-3.5 h-3.5 text-purple-400" /> :
                               <ExternalLink className="w-3.5 h-3.5 text-orange-400" />}
                            </div>

                            <span className="text-[10px] font-semibold tracking-wide uppercase font-mono block">Action #{actIdx + 1}</span>
                            <span className="text-xs text-zinc-300 font-heading tracking-tight capitalize mt-0.5">{act.type} Event</span>
                            
                            {/* Parameters label */}
                            <div className="mt-1 text-[9px] font-mono text-zinc-400 truncate max-w-[120px]">
                              {act.type === 'notify' && `"${act.parameters.messageText}"`}
                              {act.type === 'insert' && `Table ID: ${tables.find(t => t.id === act.parameters.tableId)?.name || 'Order'}`}
                              {act.type === 'delete' && `Table ID: ${tables.find(t => t.id === act.parameters.tableId)?.name || 'Order'}`}
                              {act.type === 'navigate' && `Goto: ${act.parameters.destinationPage}`}
                              {act.type === 'api_trigger' && `POST /external_api`}
                            </div>

                            <button
                              type="button"
                              onClick={() => onDeleteAction(selectedWorkflow.id, act.id)}
                              className="absolute top-1 right-1 text-zinc-400 hover:text-rose-500 transition-colors p-0.5 rounded hover:bg-zinc-800"
                              title="Delete action"
                            >
                              <Trash2 className="w-2.5 h-2.5" />
                            </button>
                          </div>
                          {actIdx < selectedWorkflow.actions.length - 1 && (
                            <ArrowRight className="w-4 h-4 text-zinc-400 shrink-0" />
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Endpoint Status Icon */}
                  <ArrowRight className="w-5 h-5 text-zinc-400 shrink-0 rotate-90 lg:rotate-0" />

                  <div className="flex flex-col items-center p-3.5 bg-zinc-100 border border-zinc-200 rounded-xl text-center w-36 shrink-0">
                    <CheckCircle2 className="w-6 text-emerald-600 mb-1 animate-pulse" />
                    <span className="text-[10px] font-mono text-zinc-500">Output complete</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions Creator Block Panel */}
            <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-sm">
              <div className="border-b border-zinc-150 pb-4 mb-5">
                <h4 className="font-heading font-semibold text-zinc-900 text-sm flex items-center gap-1.5">
                  <Plus className="text-zinc-500 w-4 h-4" />
                  Stitch logic nodes to automation sequence
                </h4>
                <p className="text-xs text-zinc-500 mt-0.5">Select a pre-configured action template to run on event triggers.</p>
              </div>

              <form onSubmit={handleCreateAction} className="space-y-4 max-w-xl">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-zinc-700 block">Action Block Template</label>
                    <select
                      value={newActionType}
                      onChange={(e) => setNewActionType(e.target.value as WorkflowActionType)}
                      className="w-full bg-white border border-zinc-200 focus:border-zinc-800 rounded p-2 text-xs focus:outline-hidden"
                    >
                      <option value="notify">🎨 Show UI Toast Notification</option>
                      <option value="insert">🗄️ Database: Insert Record</option>
                      <option value="delete">🗄️ Database: Wipe Record</option>
                      <option value="navigate">🧭 Interface Router: Navigate Page</option>
                      <option value="api_trigger">⚙️ API Gateway Routing Trigger</option>
                    </select>
                  </div>

                  {/* Context parameters depending on action type */}
                  {newActionType === 'notify' && (
                    <>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-zinc-700 block">Toast Profile Level</label>
                        <select
                          value={actNotifyType}
                          onChange={(e) => setActNotifyType(e.target.value as any)}
                          className="w-full bg-white border border-zinc-200 rounded p-2 text-xs focus:outline-hidden"
                        >
                          <option value="success">Success Spark Alert</option>
                          <option value="info">Info Advisory Notification</option>
                          <option value="warning">Warning Shield Advisory</option>
                          <option value="error">Hardware Failure Warning</option>
                        </select>
                      </div>

                      <div className="space-y-1 sm:col-span-2">
                        <label className="text-xs font-semibold text-zinc-700 block font-sans">Notification Phrase</label>
                        <input 
                          type="text"
                          required
                          placeholder="e.g. Record synchronized successfully!"
                          value={actMessage}
                          onChange={(e) => setActMessage(e.target.value)}
                          className="w-full bg-white border border-zinc-200 focus:border-zinc-800 rounded px-2.5 py-2 text-xs focus:outline-hidden"
                        />
                      </div>
                    </>
                  )}

                  {(newActionType === 'insert' || newActionType === 'delete') && (
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-zinc-700 block">Target Cluster Table</label>
                      <select
                        value={actTableId}
                        onChange={(e) => setActTableId(e.target.value)}
                        className="w-full bg-white border border-zinc-200 rounded p-2 text-xs focus:outline-hidden font-mono"
                      >
                        {tables.map(table => (
                          <option key={table.id} value={table.id}>
                            {table.name} ({table.fields.length} schemas)
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {newActionType === 'navigate' && (
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-zinc-700 block">Destination Page Screen</label>
                      <select
                        value={actPage}
                        onChange={(e) => setActPage(e.target.value)}
                        className="w-full bg-white border border-zinc-200 rounded p-2 text-xs focus:outline-hidden"
                      >
                        <option value="Database Grid">View spreadsheets dashboard</option>
                        <option value="API Playground">Venture inside REST sandbox</option>
                        <option value="Logs Terminal">Review server cluster log stream</option>
                      </select>
                    </div>
                  )}

                  {newActionType === 'api_trigger' && (
                    <div className="space-y-1 border border-amber-200 p-3 bg-amber-50 rounded-xl sm:col-span-2">
                      <span className="text-[11px] font-semibold text-amber-800 block">API Webhook trigger configured automatically</span>
                      <p className="text-[10px] text-amber-700/80 leading-relaxed font-sans mt-0.5">
                        Whenever this gets triggered, it dispatches structured metadata payloads as JSON targeting <code className="bg-amber-100 font-mono px-1 rounded">POST /api/v1/external-webhook</code> inside our secure, outbound proxy tunnels.
                      </p>
                    </div>
                  )}
                </div>

                <div className="border-t border-zinc-100 pt-4">
                  <button 
                    type="submit"
                    className="bg-zinc-950 text-white hover:bg-zinc-900 text-xs font-semibold px-4 py-2 rounded-lg transition-colors shadow-xs"
                  >
                    Append to Sequence
                  </button>
                </div>
              </form>
            </div>
          </>
        ) : (
          <div className="bg-white border border-zinc-200 rounded-2xl p-10 text-center text-zinc-400 font-mono text-xs">
            No active workflows mapped yet. Configure your triggers on the workspace sidebar.
          </div>
        )}
      </div>
    </div>
  );
}
