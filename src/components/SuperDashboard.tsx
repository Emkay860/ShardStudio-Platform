import React, { useState } from 'react';
import { TenantApp, RolePermission } from '../types';
import { 
  Shield, 
  Server, 
  Globe, 
  Database, 
  Activity, 
  Settings, 
  Plus, 
  UserCheck, 
  CheckCircle2, 
  XOctagon, 
  RefreshCw,
  TrendingUp,
  Cpu,
  Layers,
  Check,
  AlertTriangle,
  Trash2,
  Eye,
  Sliders,
  User,
  Lock,
  Unlock
} from 'lucide-react';

interface SuperDashboardProps {
  tenants: TenantApp[];
  onToggleStatus: (id: string) => void;
  onUpgradePlan: (id: string, plan: 'Hobby' | 'Scale' | 'Enterprise') => void;
  onAddTenant: (newTenant: Omit<TenantApp, 'id' | 'usagePercentage' | 'workflowsCount'>) => void;
  rbacPermissions: RolePermission[];
  onTogglePermission: (roleIndex: number, permissionKey: string) => void;
  onDeleteTenant: (id: string) => void;
  onImpersonateTenant: (id: string) => void;
  onUpdatePrivileges: (id: string, privileges: NonNullable<TenantApp['customPrivileges']>) => void;
}

export default function SuperDashboard({
  tenants,
  onToggleStatus,
  onUpgradePlan,
  onAddTenant,
  rbacPermissions,
  onTogglePermission,
  onDeleteTenant,
  onImpersonateTenant,
  onUpdatePrivileges,
}: SuperDashboardProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newAppName, setNewAppName] = useState('');
  const [newAppOwner, setNewAppOwner] = useState('');
  const [newAppDomain, setNewAppDomain] = useState('');
  const [newAppDb, setNewAppDb] = useState<'PostgreSQL' | 'MongoDB'>('PostgreSQL');
  const [newAppPlan, setNewAppPlan] = useState<'Hobby' | 'Scale' | 'Enterprise'>('Scale');
  
  // Custom privileges management states
  const [selectedPrivilegeTenant, setSelectedPrivilegeTenant] = useState<TenantApp | null>(null);
  const [privAllowDomain, setPrivAllowDomain] = useState(false);
  const [privEnableHA, setPrivEnableHA] = useState(false);
  const [privMaxTables, setPrivMaxTables] = useState(10);
  const [privMaxRoutes, setPrivMaxRoutes] = useState(10);
  const [privBetaGateway, setPrivBetaGateway] = useState(false);

  // Replication simulations state
  const [replicatingId, setReplicatingId] = useState<string | null>(null);
  const [replSuccess, setReplSuccess] = useState<string | null>(null);

  const handleReplicate = (id: string) => {
    setReplicatingId(id);
    setTimeout(() => {
      setReplicatingId(null);
      setReplSuccess(id);
      setTimeout(() => setReplSuccess(null), 3500);
    }, 1500);
  };

  const handleCreateTenant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAppName || !newAppOwner) return;
    onAddTenant({
      name: newAppName,
      ownerEmail: newAppOwner,
      domain: newAppDomain || `${newAppName.toLowerCase().replace(/\s+/g, '-')}.no-code.app`,
      status: 'active',
      plan: newAppPlan,
      region: 'us-east-1',
      databaseType: newAppDb,
    });
    setNewAppName('');
    setNewAppOwner('');
    setNewAppDomain('');
    setShowAddModal(false);
  };

  // Aggregated calculations
  const activeTenantsCount = tenants.filter(t => t.status === 'active').length;
  const avgUsage = Math.round(tenants.reduce((acc, t) => acc + t.usagePercentage, 0) / tenants.length || 0);
  const totalWorkflows = tenants.reduce((acc, t) => acc + t.workflowsCount, 0);

  return (
    <div className="space-y-8 animate-fade-in" id="super-dashboard">
      {/* Header section with telemetry bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-zinc-150 pb-5 gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-zinc-900 tracking-tight">Super-User Operator</h1>
          <p className="text-sm font-sans text-zinc-500 mt-1">
            Global administrative panel managing multi-tenant scale, active routing shards, customer databases, and RBAC safety layers.
          </p>
        </div>
        
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-full px-4 py-1.5 text-emerald-800 text-xs font-mono">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>EDGE NETWORK STATUS: OPERATIONAL (3 CHANNELS)</span>
        </div>
      </div>

      {/* Operator Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-xs flex items-center justify-between transition-all hover:border-zinc-300">
          <div className="space-y-1">
            <span className="text-xs font-mono text-zinc-400 uppercase tracking-widest">Active Tenancies</span>
            <div className="text-2xl font-semibold text-zinc-900 font-heading">{activeTenantsCount} / {tenants.length}</div>
            <p className="text-xs text-zinc-500 flex items-center gap-1">
              <TrendingUp className="w-3 shrink-0 text-emerald-500" />
              <span>Hosting active container shards</span>
            </p>
          </div>
          <div className="p-3 bg-zinc-50 rounded-lg text-zinc-600 border border-zinc-100">
            <Layers className="w-5 h-5 animate-pulse" />
          </div>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-xs flex items-center justify-between transition-all hover:border-zinc-300">
          <div className="space-y-1">
            <span className="text-xs font-mono text-zinc-400 uppercase tracking-widest">Aggregate Storage</span>
            <div className="text-2xl font-semibold text-zinc-900 font-heading">{avgUsage}%</div>
            <p className="text-xs text-zinc-500 flex items-center gap-1">
              <Cpu className="w-3 shrink-0 text-zinc-500" />
              <span>Cluster average database load</span>
            </p>
          </div>
          <div className="p-3 bg-zinc-50 rounded-lg text-zinc-600 border border-zinc-100">
            <Database className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-xs flex items-center justify-between transition-all hover:border-zinc-300">
          <div className="space-y-1">
            <span className="text-xs font-mono text-zinc-400 uppercase tracking-widest">System Workflows</span>
            <div className="text-2xl font-semibold text-zinc-900 font-heading">{totalWorkflows}</div>
            <p className="text-xs text-zinc-500 flex items-center gap-1">
              <CheckCircle2 className="w-3 shrink-0 text-emerald-500" />
              <span>Visual action loops mapped</span>
            </p>
          </div>
          <div className="p-3 bg-zinc-50 rounded-lg text-zinc-600 border border-zinc-100">
            <Activity className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-xs flex items-center justify-between transition-all hover:border-zinc-300">
          <div className="space-y-1">
            <span className="text-xs font-mono text-zinc-400 uppercase tracking-widest">Global RBAC Roles</span>
            <div className="text-2xl font-semibold text-zinc-900 font-heading">{rbacPermissions.length} Active</div>
            <p className="text-xs text-amber-600 flex items-center gap-1 font-mono">
              <Shield className="w-3 shrink-0" />
              <span>Multi-tenant isolated profiles</span>
            </p>
          </div>
          <div className="p-3 bg-zinc-50 rounded-lg text-zinc-600 border border-zinc-100">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Multi-Tenant Apps Directory */}
      <div className="bg-white border border-zinc-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-zinc-150 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-zinc-50/50">
          <div>
            <h2 className="text-lg font-heading font-medium text-zinc-900 flex items-center gap-2">
              <Globe className="w-5 h-5 text-zinc-500" />
              <span>Tenant Applications Directory</span>
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">Control live customer routing namespaces, toggle firewalls, and trigger migrations.</p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            id="btn-add-tenant"
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium rounded-lg transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Provision New Tenant App</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-600">
            <thead className="bg-zinc-50 text-zinc-400 uppercase font-mono tracking-widest border-b border-zinc-200 text-[10px]">
              <tr>
                <th className="px-6 py-4">Application Details</th>
                <th className="px-6 py-4">Status & Domain</th>
                <th className="px-6 py-4">Database Type</th>
                <th className="px-6 py-4">Tiers & Metrics</th>
                <th className="px-6 py-4 text-right">Cluster Management Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/80">
              {tenants.map((tenant) => (
                <tr key={tenant.id} className="hover:bg-zinc-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-zinc-900 text-sm font-heading">{tenant.name}</div>
                    <div className="text-zinc-500 font-mono text-[11px] mt-0.5">{tenant.ownerEmail}</div>
                    <div className="mt-1 flex items-center gap-1.5 text-[10px] bg-zinc-100 hover:bg-zinc-150 text-zinc-500 px-2 py-0.5 rounded w-max select-none">
                      <span className="font-semibold text-zinc-600">Region:</span> {tenant.region}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-mono text-[10px] font-medium uppercase tracking-wider ${
                      tenant.status === 'active' 
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
                        : 'bg-rose-50 text-rose-800 border border-rose-200'
                    }`}>
                      <span className={`w-1 h-1 rounded-full ${tenant.status === 'active' ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                      {tenant.status}
                    </span>
                    <div className="text-[11px] text-zinc-500 font-mono mt-1 w-max bg-zinc-50 border border-zinc-200 rounded px-1 flex items-center gap-1">
                      <Globe className="w-3 text-zinc-400" />
                      <span>{tenant.domain}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-mono font-medium ${
                      tenant.databaseType === 'PostgreSQL' 
                        ? 'bg-indigo-50 text-indigo-800 border border-indigo-200' 
                        : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    }`}>
                      <Database className="w-3" />
                      {tenant.databaseType}
                    </span>
                    <div className="text-[10px] text-zinc-400 font-mono mt-1">Multi-tenant Schema</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      <span className={`font-semibold px-2 py-0.5 rounded text-[10px] ${
                        tenant.plan === 'Enterprise' ? 'bg-purple-50 text-purple-800 border border-purple-200' :
                        tenant.plan === 'Scale' ? 'bg-blue-50 text-blue-800 border border-blue-200' : 'bg-zinc-100 text-zinc-800'
                      }`}>
                        {tenant.plan}
                      </span>
                    </div>
                    {/* Progress Bar represent core volume */}
                    <div className="mt-2 text-zinc-500 w-32">
                      <div className="flex justify-between text-[10px] font-mono text-zinc-400 mb-0.5">
                        <span>Cluster Storage:</span>
                        <span>{tenant.usagePercentage}%</span>
                      </div>
                      <div className="w-full bg-zinc-100 rounded-full h-1.5 overflow-hidden">
                        <div 
                          className={`h-1.5 rounded-full ${
                            tenant.usagePercentage > 85 ? 'bg-rose-500' : 
                            tenant.usagePercentage > 50 ? 'bg-amber-500' : 'bg-zinc-700'
                          }`}
                          style={{ width: `${tenant.usagePercentage}%` }}
                        />
                      </div>
                    </div>
                    {/* Granular Active Privilege Indicators */}
                    {tenant.customPrivileges && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {tenant.customPrivileges.allowCustomDomains && (
                          <span className="text-[8px] uppercase tracking-wider bg-indigo-50 border border-indigo-150 text-indigo-700 px-1.5 py-0.2 rounded font-mono font-bold">Domain+</span>
                        )}
                        {tenant.customPrivileges.enableHA && (
                          <span className="text-[8px] uppercase tracking-wider bg-emerald-50 border border-emerald-150 text-emerald-700 px-1.5 py-0.2 rounded font-mono font-bold">HA-Repl 3x</span>
                        )}
                        {tenant.customPrivileges.allowBetaGateways && (
                          <span className="text-[8px] uppercase tracking-wider bg-amber-50 border border-amber-150 text-amber-700 px-1.5 py-0.2 rounded font-mono font-bold">Beta-Edge</span>
                        )}
                        <span className="text-[8px] uppercase tracking-wider bg-zinc-100 text-zinc-500 px-1.5 py-0.2 rounded font-mono">
                          Tbls: {tenant.customPrivileges.maxTables}
                        </span>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex flex-col gap-2.5 items-end">
                      {/* Interactive Workspace Actions */}
                      <div className="flex items-center gap-1.5 flex-wrap justify-end">
                        <button
                          onClick={() => onImpersonateTenant(tenant.id)}
                          className="px-2.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-[10px] rounded flex items-center gap-1 transition-colors font-sans"
                          title="Manage account workspace as regular user (Developer Impersonation)"
                        >
                          <Eye className="w-3" />
                          <span>Manage Account</span>
                        </button>

                        <button
                          onClick={() => {
                            setSelectedPrivilegeTenant(tenant);
                            setPrivAllowDomain(tenant.customPrivileges?.allowCustomDomains ?? (tenant.plan === 'Enterprise'));
                            setPrivEnableHA(tenant.customPrivileges?.enableHA ?? (tenant.plan === 'Enterprise'));
                            setPrivMaxTables(tenant.customPrivileges?.maxTables ?? (tenant.plan === 'Enterprise' ? 50 : tenant.plan === 'Scale' ? 15 : 5));
                            setPrivMaxRoutes(tenant.customPrivileges?.maxApiRoutes ?? (tenant.plan === 'Enterprise' ? 30 : tenant.plan === 'Scale' ? 10 : 3));
                            setPrivBetaGateway(tenant.customPrivileges?.allowBetaGateways ?? (tenant.plan === 'Enterprise'));
                          }}
                          className="px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200/80 font-bold text-[10px] rounded flex items-center gap-1 transition-colors font-sans"
                          title="Customize and Upgrade Account Privileges"
                        >
                          <Sliders className="w-3" />
                          <span>Privileges</span>
                        </button>

                        <button
                          onClick={() => handleReplicate(tenant.id)}
                          disabled={replicatingId === tenant.id}
                          className={`p-1.5 border rounded-md transition-colors ${
                            replSuccess === tenant.id ? 'bg-emerald-50 border-emerald-400 text-emerald-800' : 
                            replicatingId === tenant.id ? 'bg-zinc-50 border-zinc-200 text-zinc-400 cursor-not-allowed' :
                            'bg-white border-zinc-200 text-zinc-500 hover:text-zinc-800 hover:bg-zinc-50'
                          }`}
                          title="Sync Clusters & Trigger DB Hot Snapshot Replication"
                        >
                          {replicatingId === tenant.id ? (
                            <RefreshCw className="w-3 h-3 animate-spin" />
                          ) : replSuccess === tenant.id ? (
                            <Check className="w-3 h-3" />
                          ) : (
                            <RefreshCw className="w-3 h-3" />
                          )}
                        </button>
                      </div>

                      {/* SLA and Status Configuration */}
                      <div className="flex items-center gap-1.5">
                        <select
                          value={tenant.plan}
                          onChange={(e) => onUpgradePlan(tenant.id, e.target.value as any)}
                          className="bg-white border border-zinc-200 rounded px-1.5 py-1 text-[11px] font-mono text-zinc-700 hover:border-zinc-300 focus:outline-hidden"
                        >
                          <option value="Hobby">Hobby</option>
                          <option value="Scale">Scale Upgrade</option>
                          <option value="Enterprise">Enterprise Elite</option>
                        </select>

                        <button 
                          onClick={() => onToggleStatus(tenant.id)}
                          className={`px-2 py-1 tracking-wide font-medium rounded text-[10px] font-mono transition-colors ${
                            tenant.status === 'active' 
                              ? 'bg-red-50 hover:bg-red-100 text-rose-800 border border-red-200' 
                              : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200'
                          }`}
                        >
                          {tenant.status === 'active' ? 'Block Shard' : 'Unblock Shard'}
                        </button>

                        <button
                          onClick={() => {
                            if (confirm(`CRITICAL HARD DELETION DESTRUCTIVE OPERATION:\n\nAre you absolutely sure you want to permanently delete "${tenant.name}"?\nThis drops all multi-tenant SQL database tables, drops elements canvas records, untethers "${tenant.domain}" and wipes routing namespaces cleanly.`)) {
                              onDeleteTenant(tenant.id);
                            }
                          }}
                          className="p-1.5 bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 rounded transition-colors"
                          title="Hard Delete Tenant Application Shard"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    {replSuccess === tenant.id && (
                      <span className="text-[10px] font-mono text-emerald-600 block mt-1">Snapshot Synchronized ✓</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Role-Based Access Control (RBAC) System Setup */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-sm lg:col-span-2">
          <div className="border-b border-zinc-150 pb-4 mb-5">
            <h2 className="text-lg font-heading font-medium text-zinc-900 flex items-center gap-2">
              <Shield className="w-5 h-5 text-zinc-500" />
              <span>Multi-Tenant Permission RBAC Matrix</span>
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Secure application layers securely. Adjust real-time permissions directly mapping to API key and UI permissions across client containers.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 text-zinc-400 uppercase font-mono text-[10px] tracking-wider border-b border-zinc-200">
                <tr>
                  <th className="px-4 py-3">Security Group / Active Role</th>
                  <th className="px-3 py-3 text-center">Read Structure</th>
                  <th className="px-3 py-3 text-center">Write Schema</th>
                  <th className="px-3 py-3 text-center">Destructive (Delete)</th>
                  <th className="px-3 py-3 text-center">Production Deploy</th>
                  <th className="px-3 py-3 text-center">API Gateway Config</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {rbacPermissions.map((item, idx) => (
                  <tr key={item.role} className="hover:bg-zinc-50/50">
                    <td className="px-4 py-3.5 align-middle">
                      <span className="font-heading font-medium text-zinc-800 text-sm block">{item.role}</span>
                      <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-tight">Active Policy Group</span>
                    </td>
                    
                    <td className="px-3 py-3.5 text-center align-middle">
                      <input 
                        type="checkbox"
                        checked={item.permissions.read}
                        onChange={() => onTogglePermission(idx, 'read')}
                        className="w-4 h-4 rounded-md border-zinc-300 text-zinc-950 focus:ring-zinc-800 accent-zinc-900 cursor-pointer"
                      />
                    </td>
                    
                    <td className="px-3 py-3.5 text-center align-middle">
                      <input 
                        type="checkbox"
                        checked={item.permissions.write}
                        onChange={() => onTogglePermission(idx, 'write')}
                        className="w-4 h-4 rounded-md border-zinc-300 text-zinc-950 focus:ring-zinc-800 accent-zinc-900 cursor-pointer"
                      />
                    </td>
                    
                    <td className="px-3 py-3.5 text-center align-middle">
                      <input 
                        type="checkbox"
                        checked={item.permissions.delete}
                        onChange={() => onTogglePermission(idx, 'delete')}
                        className="w-4 h-4 rounded-md border-zinc-300 text-zinc-950 focus:ring-zinc-800 accent-zinc-900 cursor-pointer"
                      />
                    </td>
                    
                    <td className="px-3 py-3.5 text-center align-middle">
                      <input 
                        type="checkbox"
                        checked={item.permissions.publish}
                        onChange={() => onTogglePermission(idx, 'publish')}
                        className="w-4 h-4 rounded-md border-zinc-300 text-zinc-950 focus:ring-zinc-800 accent-zinc-900 cursor-pointer"
                      />
                    </td>
                    
                    <td className="px-3 py-3.5 text-center align-middle">
                      <input 
                        type="checkbox"
                        checked={item.permissions.apiDeploy}
                        onChange={() => onTogglePermission(idx, 'apiDeploy')}
                        className="w-4 h-4 rounded-md border-zinc-300 text-zinc-950 focus:ring-zinc-800 accent-zinc-900 cursor-pointer"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 mt-5 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="text-xs font-semibold text-zinc-800 block">Shared Tenancy Shard Policy Enforced</span>
              <p className="text-[11px] text-zinc-500 font-sans leading-relaxed">
                Toggling permissions here hot-updates JWT scopes. Any request attempting write operations on another tenant DB bucket yields immediate <code className="bg-zinc-200 px-1 py-0.5 rounded font-mono text-[10px] text-zinc-800">403 BlockedByGatekeeper</code> network responses.
              </p>
            </div>
          </div>
        </div>

        {/* Global Security Policies */}
        <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="border-b border-zinc-150 pb-4">
            <h3 className="text-base font-heading font-medium text-zinc-900 flex items-center gap-2">
              <Server className="w-5 h-5 text-zinc-500" />
              <span>Hosting Guardrails</span>
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5 font-sans">Multi-tenant hardware limits & reverse proxy routes.</p>
          </div>

          <div className="space-y-4 font-sans text-xs">
            <div className="space-y-1">
              <div className="flex justify-between items-center text-zinc-700">
                <span className="font-medium">Active Pod Replication Factor</span>
                <span className="font-mono text-[10px] font-semibold text-zinc-500">HA MODE (3x Shards)</span>
              </div>
              <div className="w-full bg-zinc-150 rounded-full h-1.5">
                <div className="bg-zinc-800 h-1.5 rounded-full" style={{ width: '100%' }} />
              </div>
            </div>

            <div className="space-y-2 border-t border-zinc-100 pt-4">
              <span className="font-semibold text-zinc-850 block">Automated Security Auditing</span>
              <label className="flex items-center gap-2 text-zinc-600 select-none">
                <input type="checkbox" defaultChecked className="rounded text-zinc-900 border-zinc-300 accent-zinc-800 cursor-pointer" />
                <span>Enforce HTTPS on customer domains</span>
              </label>
              <label className="flex items-center gap-2 text-zinc-600 select-none">
                <input type="checkbox" defaultChecked className="rounded text-zinc-900 border-zinc-300 accent-zinc-800 cursor-pointer" />
                <span>Guard SQL Injections with Automatic ORM mapping</span>
              </label>
              <label className="flex items-center gap-2 text-zinc-600 select-none">
                <input type="checkbox" defaultChecked className="rounded text-zinc-900 border-zinc-300 accent-zinc-800 cursor-pointer" />
                <span>Rate-limit client APIs (Max 1500 req/sec IP limit)</span>
              </label>
            </div>

            <div className="bg-zinc-50 border border-zinc-100/80 rounded-xl p-4 space-y-2.5 font-mono text-[10px] text-zinc-500">
              <div className="flex items-center justify-between">
                <span>Vercel Deploy Webhook:</span>
                <span className="text-emerald-700 font-semibold uppercase font-mono">Ready</span>
              </div>
              <div className="flex items-center justify-between">
                <span>TLS Expiry Watchdog:</span>
                <span className="text-emerald-700 font-semibold uppercase font-mono">Active</span>
              </div>
              <div className="flex items-center justify-between">
                <span>VPC Tunnel Replication:</span>
                <span>Eu-West/US-East</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add Tenant Modal Design */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/40 backdrop-blur-xs">
          <div className="bg-white border border-zinc-200 rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-slide-up">
            <div className="px-6 py-4 border-b border-zinc-150 flex justify-between items-center bg-zinc-50">
              <h3 className="font-heading font-semibold text-zinc-900 flex items-center gap-2 text-sm uppercase tracking-wider">
                <Server className="w-5 text-zinc-600" />
                Provision Container Shard
              </h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-zinc-400 hover:text-zinc-600 font-mono text-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTenant} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-700 block">Tenant Application Name</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Zenith Global Store"
                  value={newAppName}
                  onChange={(e) => setNewAppName(e.target.value)}
                  className="w-full bg-white border border-zinc-200 focus:border-zinc-800 rounded px-3 py-2 text-xs focus:outline-hidden"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-700 block">Owner Registered Email Address</label>
                <input 
                  type="email"
                  required
                  placeholder="e.g. lead@zenithcorp.com"
                  value={newAppOwner}
                  onChange={(e) => setNewAppOwner(e.target.value)}
                  className="w-full bg-white border border-zinc-200 focus:border-zinc-800 rounded px-3 py-2 text-xs focus:outline-hidden"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-700 block">Custom Domain Router Path</label>
                <div className="flex gap-2">
                  <span className="bg-zinc-50 border border-zinc-200 text-zinc-400 text-xs py-2 px-2.5 rounded font-mono select-none">https://</span>
                  <input 
                    type="text"
                    placeholder="zenith.com"
                    value={newAppDomain}
                    onChange={(e) => setNewAppDomain(e.target.value)}
                    className="w-full bg-white border border-zinc-200 focus:border-zinc-800 rounded px-3 py-2 text-xs focus:outline-hidden font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-700 block">Initial DB Target</label>
                  <select
                    value={newAppDb}
                    onChange={(e) => setNewAppDb(e.target.value as any)}
                    className="w-full bg-white border border-zinc-200 rounded px-2.5 py-2 text-xs focus:outline-hidden focus:border-zinc-800 font-mono"
                  >
                    <option value="PostgreSQL">PostgreSQL</option>
                    <option value="MongoDB">MongoDB</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-700 block">Target Hosting SLA</label>
                  <select
                    value={newAppPlan}
                    onChange={(e) => setNewAppPlan(e.target.value as any)}
                    className="w-full bg-white border border-zinc-200 rounded px-2.5 py-2 text-xs focus:outline-hidden focus:border-zinc-800 font-mono"
                  >
                    <option value="Hobby">Hobby SLA</option>
                    <option value="Scale">Scale SLA</option>
                    <option value="Enterprise">Enterprise Elite</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-100 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded text-xs font-sans"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-zinc-950 hover:bg-zinc-900 text-white rounded text-xs font-heading font-medium"
                >
                  Deploy Container Shard
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Configure Granular Tenant Privileges Modal */}
      {selectedPrivilegeTenant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/40 backdrop-blur-xs">
          <div className="bg-white border border-zinc-200 rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-slide-up">
            <div className="px-6 py-4 border-b border-zinc-150 flex justify-between items-center bg-zinc-50">
              <div className="space-y-0.5">
                <h3 className="font-heading font-semibold text-zinc-900 flex items-center gap-1.5 text-sm uppercase tracking-wider">
                  <Sliders className="w-4 h-4 text-amber-500 animate-pulse" />
                  Upgrade Shard Privileges
                </h3>
                <span className="text-[10px] font-mono text-zinc-450 block">TARGET APP: {selectedPrivilegeTenant.name}</span>
              </div>
              <button 
                onClick={() => setSelectedPrivilegeTenant(null)}
                className="text-zinc-400 hover:text-zinc-600 font-mono text-lg"
              >
                ✕
              </button>
            </div>

            <form 
              onSubmit={(e) => {
                e.preventDefault();
                onUpdatePrivileges(selectedPrivilegeTenant.id, {
                  allowCustomDomains: privAllowDomain,
                  enableHA: privEnableHA,
                  maxTables: privMaxTables,
                  maxApiRoutes: privMaxRoutes,
                  allowBetaGateways: privBetaGateway
                });
                setSelectedPrivilegeTenant(null);
              }}
              className="p-6 space-y-5"
            >
              {/* Boolean Switches / Checkboxes */}
              <div className="space-y-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block font-mono">Custom Feature Gateways</span>
                
                <label className="flex items-start gap-3 p-3 rounded-xl border border-zinc-150 hover:bg-zinc-50/50 transition-colors cursor-pointer select-none">
                  <input 
                    type="checkbox"
                    checked={privAllowDomain}
                    onChange={(e) => setPrivAllowDomain(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded border-zinc-300 text-zinc-950 focus:ring-zinc-805 accent-zinc-950 cursor-pointer"
                  />
                  <div className="space-y-0.5 text-xs">
                    <span className="font-semibold text-zinc-800 block">Custom Domain Router Propagation</span>
                    <p className="text-[10px] text-zinc-500 font-medium leading-relaxed">Bypasses default no-code.app root; propagates TLS bindings globally to primary IP addresses.</p>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-3 rounded-xl border border-zinc-150 hover:bg-zinc-50/50 transition-colors cursor-pointer select-none">
                  <input 
                    type="checkbox"
                    checked={privEnableHA}
                    onChange={(e) => setPrivEnableHA(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded border-zinc-300 text-zinc-955 focus:ring-zinc-805 accent-zinc-955 cursor-pointer"
                  />
                  <div className="space-y-0.5 text-xs">
                    <span className="font-semibold text-zinc-800 block">High Availability Backup Dual-Region</span>
                    <p className="text-[10px] text-zinc-500 font-medium leading-relaxed">Spins up secondary synchronized DB replicas in AP-Southeast and US-East in hot real-time failover mode.</p>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-3 rounded-xl border border-zinc-150 hover:bg-zinc-50/50 transition-colors cursor-pointer select-none">
                  <input 
                    type="checkbox"
                    checked={privBetaGateway}
                    onChange={(e) => setPrivBetaGateway(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded border-zinc-300 text-zinc-955 focus:ring-zinc-850 accent-zinc-955 cursor-pointer"
                  />
                  <div className="space-y-0.5 text-xs">
                    <span className="font-semibold text-zinc-800 block">Access Beta GraphQL & Edge Gateways</span>
                    <p className="text-[10px] text-zinc-500 font-medium leading-relaxed">Enables high-access gateway playground access, Apollo graph integration and secure custom metrics endpoints.</p>
                  </div>
                </label>
              </div>

              {/* Numerical Boundaries & Scale overrides */}
              <div className="space-y-3.5 border-t border-zinc-100 pt-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block font-mono">Resource Cluster Allocations</span>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-zinc-700 block">Max Database Tables</label>
                    <input 
                      type="number"
                      required
                      min={1}
                      max={100}
                      value={privMaxTables}
                      onChange={(e) => setPrivMaxTables(Number(e.target.value))}
                      className="w-full bg-white border border-zinc-200 focus:border-zinc-800 rounded px-2.5 py-1.5 text-xs font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-zinc-700 block">Max Serverless API Routes</label>
                    <input 
                      type="number"
                      required
                      min={1}
                      max={100}
                      value={privMaxRoutes}
                      onChange={(e) => setPrivMaxRoutes(Number(e.target.value))}
                      className="w-full bg-white border border-zinc-200 focus:border-zinc-800 rounded px-2.5 py-1.5 text-xs font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-150 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedPrivilegeTenant(null)}
                  className="px-4 py-2 bg-zinc-150 hover:bg-zinc-200 text-zinc-700 rounded text-xs transition-colors"
                >
                  Discard Overrides
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-zinc-950 hover:bg-zinc-900 text-white rounded text-xs font-semibold hover:shadow-xs transition-all"
                >
                  Authorize & Upgrade Shard
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
