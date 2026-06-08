/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  TenantApp, 
  RolePermission, 
  DbTable, 
  UIElement, 
  ElementType, 
  Workflow, 
  ApiRoute, 
  TelemetryLog,
  WorkflowActionType
} from './types';
import SuperDashboard from './components/SuperDashboard';
import DBBuilder from './components/DBBuilder';
import WorkflowDesigner from './components/WorkflowDesigner';
import APIManager from './components/APIManager';
import Canvas from './components/Canvas';
import Exporter from './components/Exporter';
import LogsPanel from './components/LogsPanel';
import AuthScreen from './components/AuthScreen';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './lib/firebase';
import { signOut } from 'firebase/auth';
import { 
  collection, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  onSnapshot 
} from 'firebase/firestore';
import { 
  Shield, 
  Layers, 
  Database, 
  Zap, 
  Globe, 
  FileCode, 
  Terminal,
  Activity,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Play,
  Wrench,
  Plus,
  Trash2,
  ExternalLink,
  Server,
  TrendingUp,
  FolderOpen,
  ArrowLeft
} from 'lucide-react';

interface Toast {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  message: string;
}

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<'operator' | 'workspace'>('workspace');
  const [showAllTenantsInWorkspace, setShowAllTenantsInWorkspace] = useState<boolean>(false);
  const [workspaceTab, setWorkspaceTab] = useState<'canvas' | 'database' | 'workflows' | 'api' | 'exporter' | 'logs'>('canvas');

  // Authentication & Session States
  const [currentUser, setCurrentUser] = useState<{ email: string } | null>(() => {
    const saved = localStorage.getItem('station_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [impersonating, setImpersonating] = useState<boolean>(false);
  const [impersonatedTenantId, setImpersonatedTenantId] = useState<string | null>(null);
  const [dashboardView, setDashboardView] = useState<'portfolio' | 'editor'>('portfolio');

  // Quick State allocations for custom-made normal user shards
  const [newAppName, setNewAppName] = useState('');
  const [newAppDb, setNewAppDb] = useState<'PostgreSQL' | 'MongoDB'>('PostgreSQL');

  // Floating Toasts state
  const [toasts, setToasts] = useState<Toast[]>([]);

  const triggerToast = (message: string, type: Toast['type'] = 'success') => {
    const id = Date.now().toString() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  // --- Dynamic Centralized State Models ---
  const [elements, setElements] = useState<UIElement[]>([]);
  const [tables, setTables] = useState<DbTable[]>([]);
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [apiRoutes, setApiRoutes] = useState<ApiRoute[]>([]);
  const [logs, setLogs] = useState<TelemetryLog[]>([]);

  // Active Tenant Shard context selection state
  const [selectedTenantId, setSelectedTenantId] = useState<string>('t-1');

  // 1. Tenancy Apps Configuration with Upgraded Custom Account Privileges (loaded dynamically from database)
  const [tenants, setTenants] = useState<TenantApp[]>([]);

  const [loadingWorkspace, setLoadingWorkspace] = useState(false);

  // Seeding default sandbox layouts if the collections are totally empty
  const seedDBIfEmpty = async () => {
    try {
      const docSnap = await getDoc(doc(db, 'tenants', 't-1'));
      if (!docSnap.exists()) {
        console.log("Seeding initial database...");
        const originalTenants: TenantApp[] = [
          { id: 't-1', name: 'Zenith Global Store', ownerEmail: 'infra@zenithstore.com', domain: 'zenithstore.com', status: 'active', plan: 'Enterprise', region: 'us-east-1', databaseType: 'PostgreSQL', usagePercentage: 35, workflowsCount: 4, customPrivileges: { allowCustomDomains: true, enableHA: true, maxTables: 50, maxApiRoutes: 30, allowBetaGateways: true } },
          { id: 't-2', name: 'Vibe Mobile Hub', ownerEmail: 'support@vibemobile.net', domain: 'vibe-hub.net', status: 'active', plan: 'Scale', region: 'eu-west-1', databaseType: 'MongoDB', usagePercentage: 58, workflowsCount: 2, customPrivileges: { allowCustomDomains: false, enableHA: true, maxTables: 15, maxApiRoutes: 10, allowBetaGateways: false } },
          { id: 't-3', name: 'Delta Analytics', ownerEmail: 'security@delta.io', domain: 'delta.io', status: 'active', plan: 'Scale', region: 'ap-southeast-1', databaseType: 'PostgreSQL', usagePercentage: 88, workflowsCount: 3, customPrivileges: { allowCustomDomains: true, enableHA: false, maxTables: 15, maxApiRoutes: 10, allowBetaGateways: false } },
          { id: 't-4', name: 'Scratchpad App', ownerEmail: 'kareem@no-code-pro.com', domain: 'scratchpad.no-code.app', status: 'active', plan: 'Hobby', region: 'us-east-1', databaseType: 'PostgreSQL', usagePercentage: 8, workflowsCount: 1, customPrivileges: { allowCustomDomains: false, enableHA: false, maxTables: 5, maxApiRoutes: 3, allowBetaGateways: false } },
          { id: 't-5', name: 'Stealth Health Tracker', ownerEmail: 'medical@privacy.org', domain: 'health-track.co', status: 'suspended', plan: 'Hobby', region: 'eu-west-1', databaseType: 'MongoDB', usagePercentage: 94, workflowsCount: 0, customPrivileges: { allowCustomDomains: false, enableHA: false, maxTables: 5, maxApiRoutes: 3, allowBetaGateways: false } }
        ];

        for (const t of originalTenants) {
          await setDoc(doc(db, 'tenants', t.id), t);
        }

        const originalWorkspaces = {
          't-1': {
            tenantId: 't-1',
            elements: [
              { id: 'el-1', type: ElementType.HEADER, label: 'Header Title', x: 0, y: 0, properties: { fontSize: '3xl', content: 'Enterprise Portal Platform', align: 'center', textColor: '#18181b' } },
              { id: 'el-2', type: ElementType.TEXT, label: 'Intro Text', x: 0, y: 0, properties: { fontSize: 'md', content: 'Design interfaces, configure schemas, and map serverless gateway pipelines dynamically inside your multi-tenant workspace.', align: 'center', textColor: '#52525b' } },
              { id: 'el-3', type: ElementType.METRIC, label: 'Metrics Card', x: 0, y: 0, properties: { metricLabel: 'AGGREGATED API TRANSACTIONS STATS', metricValue: '8,419.24 / sec' } },
              { id: 'el-4', type: ElementType.BUTTON, label: 'Sync Shards Button', x: 0, y: 0, properties: { buttonStyle: 'primary' }, workflowId: 'wf-1' },
              { id: 'el-5', type: ElementType.FORM, label: 'Form submit integration', x: 0, y: 0, properties: { bindTable: 'dt-1' } },
              { id: 'el-6', type: ElementType.TABLE, label: 'Users Grid Display', x: 0, y: 0, properties: { tableSource: 'dt-1' } },
            ],
            tables: [
              { id: 'dt-1', name: 'Users', fields: [{ id: 'f1', name: 'name', type: 'text', required: true }, { id: 'f2', name: 'email', type: 'text', required: true }, { id: 'f3', name: 'verified', type: 'boolean', required: false }], rows: [{ id: 'row-10', name: 'Kareem Majid', email: 'kareemmajid86@gmail.com', verified: true }, { id: 'row-11', name: 'Sarah Connor', email: 'sconnor@cyberdyne.org', verified: false }, { id: 'row-12', name: 'Bruce Wayne', email: 'bwayne@gotham.net', verified: true }] },
              { id: 'dt-2', name: 'Products', fields: [{ id: 'f4', name: 'product_id', type: 'text', required: true }, { id: 'f5', name: 'price', type: 'number', required: true }, { id: 'f6', name: 'inventory', type: 'number', required: true }], rows: [{ id: 'row-20', product_id: 'PRD-OMNI-01', price: 1290, inventory: 45 }, { id: 'row-21', product_id: 'PRD-NEXUS-08', price: 340.5, inventory: 112 }] },
              { id: 'dt-3', name: 'Submissions', fields: [{ id: 'f7', name: 'fullname', type: 'text', required: true }, { id: 'f8', name: 'comment', type: 'text', required: true }], rows: [{ id: 'row-30', fullname: 'Jon Snow', comment: 'Loved your platform, drag and drop is incredibly fast.' }] }
            ],
            workflows: [
              { id: 'wf-1', name: 'Deploy System Alert', triggerElementId: 'el-4', triggerEvent: 'click', actions: [{ id: 'act-10', type: 'notify', parameters: { notificationType: 'success', messageText: 'Dry Run Automation Event: System logs synchronized' } }, { id: 'act-11', type: 'api_trigger', parameters: { url: '/api/v1/alert', method: 'POST' } }] },
              { id: 'wf-2', name: 'Save Survey feedback', triggerElementId: 'el-5', triggerEvent: 'submit', actions: [{ id: 'act-12', type: 'insert', parameters: { tableId: 'dt-3' } }, { id: 'act-13', type: 'notify', parameters: { notificationType: 'success', messageText: 'Feedback posted to Postgres DB table successfully.' } }] }
            ],
            apiRoutes: [
              { id: 'api-1', path: '/api/v1/users', method: 'GET', description: 'Auto-managed query serving User schema records.', linkedTableId: 'dt-1', securityLevel: 'public', rateLimit: 240 },
              { id: 'api-2', path: '/api/v1/products', method: 'POST', description: 'Pipes and validates client inputs directly to structural Postgres entities.', linkedTableId: 'dt-2', securityLevel: 'private', rateLimit: 80 }
            ],
            logs: [
              { id: 'l1', timestamp: '05:40:55', tenantId: 't-1', tenantName: 'Zenith Global Store', level: 'info', message: 'Core API Gateway Gateway Warm-up complete. Root sharding initialized.', category: 'API' },
              { id: 'l3', timestamp: '05:41:02', tenantId: 't-1', tenantName: 'Zenith Global Store', level: 'info', message: 'Routing rules matched configuration: serving index static bundle.', category: 'HOSTING' }
            ]
          },
          't-2': {
            tenantId: 't-2',
            elements: [
              { id: 'el-2-1', type: ElementType.HEADER, label: 'Hub Title', x: 0, y: 0, properties: { fontSize: '2xl', content: 'Vibe Mobile Hub', align: 'center', textColor: '#1e3a8a' } },
              { id: 'el-2-2', type: ElementType.TEXT, label: 'Hub Text', x: 0, y: 0, properties: { fontSize: 'md', content: 'Design interfaces for mobile devices and sellers catalog.', align: 'center', textColor: '#18181b' } },
              { id: 'el-2-3', type: ElementType.TABLE, label: 'Devices List UI', x: 0, y: 0, properties: { tableSource: 'dt-2-2' } }
            ],
            tables: [
              { id: 'dt-2-2', name: 'Devices', fields: [{ id: 'f2-1', name: 'brand', type: 'text', required: true }, { id: 'f2-2', name: 'model', type: 'text', required: true }, { id: 'f2-3', name: 'price', type: 'number', required: true }], rows: [{ id: 'row-20-1', brand: 'Apple', model: 'iPhone 15 Pro', price: 999 }, { id: 'row-20-2', brand: 'Google', model: 'Pixel 8 Pro', price: 899 }] }
            ],
            workflows: [],
            apiRoutes: [],
            logs: [{ id: 'l2', timestamp: '05:40:57', tenantId: 't-2', tenantName: 'Vibe Mobile Hub', level: 'info', message: 'Postgres Connection Pool verified. 3 connections primed.', category: 'DATABASE' }]
          },
          't-3': {
            tenantId: 't-3',
            elements: [
              { id: 'el-3-1', type: ElementType.HEADER, label: 'Analytics Screen', x: 0, y: 0, properties: { fontSize: '2xl', content: 'Delta Systems Control Panel', align: 'left', textColor: '#d97706' } },
              { id: 'el-3-2', type: ElementType.METRIC, label: 'Transactions Metric', x: 0, y: 0, properties: { metricLabel: 'Real-Time Database Queries Filtered', metricValue: '14,204 / min' } }
            ],
            tables: [
              { id: 'dt-3-1', name: 'TrafficLogs', fields: [{ id: 'f3-1', name: 'client_ip', type: 'text', required: true }, { id: 'f3-2', name: 'response_time', type: 'number', required: false }], rows: [{ id: 'row-30-1', client_ip: '192.168.1.1', response_time: 21 }] }
            ],
            workflows: [],
            apiRoutes: [],
            logs: []
          },
          't-4': {
            tenantId: 't-4',
            elements: [
              { id: 'el-4-1', type: ElementType.HEADER, label: 'Scratchpad Title', x: 0, y: 0, properties: { fontSize: '2xl', content: 'Kareem Scratchpad Workpad', align: 'center', textColor: '#27272a' } },
              { id: 'el-4-2', type: ElementType.TEXT, label: 'Instructions text', x: 0, y: 0, properties: { fontSize: 'sm', content: 'You are viewing your isolated developer sandbox partition.', align: 'center' } }
            ],
            tables: [],
            workflows: [],
            apiRoutes: [],
            logs: [{ id: 'l4', timestamp: '05:41:15', tenantId: 't-4', tenantName: 'Scratchpad App', level: 'error', message: 'API Gateway shielded. Outward HTTP transaction mapping yielded immediate 404.', category: 'API' }]
          },
          't-5': {
            tenantId: 't-5',
            elements: [
              { id: 'el-5-1', type: ElementType.HEADER, label: 'Privacy Title', x: 0, y: 0, properties: { fontSize: '3xl', content: 'Stealth Shield Tracker', align: 'center', textColor: '#dc2626' } },
              { id: 'el-5-2', type: ElementType.TEXT, label: 'Alert text', x: 0, y: 0, properties: { fontSize: 'md', content: 'WARNING: This tenant partition has been temporarily blocked.', align: 'center' } }
            ],
            tables: [],
            workflows: [],
            apiRoutes: [],
            logs: []
          }
        };

        for (const [id, ws] of Object.entries(originalWorkspaces)) {
          await setDoc(doc(db, 'workspaces', id), ws);
        }
      }
    } catch (e) {
      console.error("Failed to seed initial collections:", e);
    }
  };

  // 1. Firebase auth real-time state sync
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (user) {
        const userObj = { email: user.email || '' };
        localStorage.setItem('station_user', JSON.stringify(userObj));
        setCurrentUser(userObj);
        
        await seedDBIfEmpty();

        if (user.email === 'kareemmajid86@gmail.com') {
          setActiveTab('operator');
        } else {
          setActiveTab('workspace');
        }
      } else {
        localStorage.removeItem('station_user');
        setCurrentUser(null);
      }
    });

    return () => unsubscribe();
  }, []);

  // 2. Real-time collection observer for tenants matching auth scopes
  useEffect(() => {
    if (!currentUser) return;

    const collectionRef = collection(db, 'tenants');
    const q = currentUser.email === 'kareemmajid86@gmail.com'
      ? collectionRef
      : query(collectionRef, where('ownerEmail', '==', currentUser.email));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: TenantApp[] = [];
      snapshot.forEach((snapDoc) => {
        list.push({ id: snapDoc.id, ...snapDoc.data() } as TenantApp);
      });
      setTenants(list);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'tenants');
    });

    return () => unsubscribe();
  }, [currentUser]);

  // 3. Load Active Workspace configurations dynamically
  useEffect(() => {
    if (!selectedTenantId || !currentUser) return;

    const loadActiveConfig = async () => {
      setLoadingWorkspace(true);
      try {
        const docRef = doc(db, 'workspaces', selectedTenantId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setElements(data.elements || []);
          setTables(data.tables || []);
          setWorkflows(data.workflows || []);
          setApiRoutes(data.apiRoutes || []);
          setLogs(data.logs || []);
        } else {
          setElements([]);
          setTables([]);
          setWorkflows([]);
          setApiRoutes([]);
          setLogs([]);
        }
      } catch (err) {
        console.error("Error fetching workspace context:", err);
      } finally {
        setLoadingWorkspace(false);
      }
    };

    loadActiveConfig();
  }, [selectedTenantId, currentUser]);

  // 4. Double-buffered debounced save triggers for local mutations
  useEffect(() => {
    if (!selectedTenantId || !currentUser || loadingWorkspace) return;

    const timer = setTimeout(async () => {
      try {
        const docRef = doc(db, 'workspaces', selectedTenantId);
        await setDoc(docRef, {
          tenantId: selectedTenantId,
          elements,
          tables,
          workflows,
          apiRoutes,
          logs
        }, { merge: true });
        console.log(`Workspace state synced completely: ${selectedTenantId}`);
      } catch (error) {
        console.error("Error auto-saving system blueprints:", error);
      }
    }, 1200);

    return () => clearTimeout(timer);
  }, [elements, tables, workflows, apiRoutes, logs, selectedTenantId, currentUser, loadingWorkspace]);

  const handleToggleTenantStatus = async (id: string) => {
    const t = tenants.find(x => x.id === id);
    if (!t) return;
    const nextStatus = t.status === 'active' ? 'suspended' : 'active';
    try {
      await updateDoc(doc(db, 'tenants', id), { status: nextStatus });
      triggerToast(`${t.name} state changed to: ${nextStatus.toUpperCase()}`, nextStatus === 'active' ? 'success' : 'warning');
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpgradeTenantPlan = async (id: string, plan: 'Hobby' | 'Scale' | 'Enterprise') => {
    const t = tenants.find(x => x.id === id);
    if (!t) return;
    const nextPriv = {
      allowCustomDomains: plan === 'Enterprise',
      enableHA: plan === 'Enterprise',
      maxTables: plan === 'Enterprise' ? 50 : plan === 'Scale' ? 15 : 5,
      maxApiRoutes: plan === 'Enterprise' ? 30 : plan === 'Scale' ? 10 : 3,
      allowBetaGateways: plan === 'Enterprise'
    };
    try {
      await updateDoc(doc(db, 'tenants', id), {
        plan,
        customPrivileges: nextPriv,
        usagePercentage: plan === 'Enterprise' ? 15 : 45
      });
      triggerToast(`Upgraded ${t.name} plan tier to: ${plan.toUpperCase()}`, 'success');
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteTenant = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'tenants', id));
      await deleteDoc(doc(db, 'workspaces', id));
      
      const remaining = tenants.filter(t => t.id !== id);
      const activeFirst = remaining.find(t => t.status === 'active') || remaining[0];
      if (activeFirst) {
        setSelectedTenantId(activeFirst.id);
      }
      triggerToast(`Application container block successfully destroyed!`, 'error');
    } catch (e) {
      console.error(e);
    }
  };

  const handleImpersonateTenant = (id: string) => {
    setImpersonating(true);
    setImpersonatedTenantId(id);
    handleSwitchTenant(id);
    setActiveTab('workspace');
    triggerToast(`Impersonating sandbox space for: "${tenants.find(t => t.id === id)?.name}"`, 'success');
  };

  const handleAuthenticate = (email: string, isSignUp: boolean, initialAppName?: string) => {
    // Auth state fully synchronized via auth.onAuthStateChanged!
  };

  const handleLogOut = async () => {
    try {
      await signOut(auth);
      setImpersonating(false);
      setImpersonatedTenantId(null);
      triggerToast('Logged out of workspace terminal namespaces.', 'info');
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdatePrivileges = async (id: string, privs: NonNullable<TenantApp['customPrivileges']>) => {
    try {
      await updateDoc(doc(db, 'tenants', id), { customPrivileges: privs });
      triggerToast(`Successfully saved customized account privileges overrides!`, 'success');
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddTenant = async (newTenant: Omit<TenantApp, 'id' | 'usagePercentage' | 'workflowsCount'>) => {
    const newId = `t-${Date.now()}`;
    const t: TenantApp = {
      ...newTenant,
      id: newId,
      usagePercentage: 12,
      workflowsCount: 1,
      customPrivileges: {
        allowCustomDomains: newTenant.plan === 'Enterprise',
        enableHA: newTenant.plan === 'Enterprise',
        maxTables: newTenant.plan === 'Enterprise' ? 50 : newTenant.plan === 'Scale' ? 15 : 5,
        maxApiRoutes: newTenant.plan === 'Enterprise' ? 30 : newTenant.plan === 'Scale' ? 10 : 3,
        allowBetaGateways: newTenant.plan === 'Enterprise'
      }
    };
    
    try {
      await setDoc(doc(db, 'tenants', newId), t);
      
      const initialWorkspace = {
        tenantId: newId,
        elements: [
          { id: `el-${Date.now()}-1`, type: ElementType.HEADER, label: 'Header Title', x: 0, y: 0, properties: { fontSize: '2xl', content: `Sandbox of ${t.name}`, align: 'center', textColor: '#18181b' } },
          { id: `el-${Date.now()}-2`, type: ElementType.TEXT, label: 'Intro Text', x: 0, y: 0, properties: { fontSize: 'md', content: 'Design forms, map postgres schemas and trigger workflows.', align: 'center', textColor: '#52525b' } },
        ],
        tables: newTenant.databaseType === 'PostgreSQL' ? [
          {
            id: `dt-${Date.now()}-1`,
            name: 'Logs',
            fields: [{ id: 'f1', name: 'event', type: 'text', required: true }],
            rows: [{ id: 'row-1', event: 'Database initialized' }]
          }
        ] : [
          {
            id: `dt-${Date.now()}-2`,
            name: 'Documents',
            fields: [{ id: 'f1', name: 'payload', type: 'text', required: true }],
            rows: [{ id: 'row-1', payload: '{"status": "ok"}' }]
          }
        ],
        workflows: [],
        apiRoutes: [],
        logs: [
          { id: `l-${Date.now()}`, timestamp: '06:00:00', tenantId: newId, tenantName: t.name, level: 'info', message: 'Tenant container warm initialization complete.', category: 'AUTH' }
        ]
      };
      
      await setDoc(doc(db, 'workspaces', newId), initialWorkspace);
      triggerToast(`Tenant Application "${t.name}" successfully provisioned!`, 'success');
      setSelectedTenantId(newId);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeployNewApp = async (name: string, databaseType: 'PostgreSQL' | 'MongoDB') => {
    const domain = `${name.toLowerCase().replace(/[^a-z0-9]/g, '-')}.no-code.app`;
    await handleAddTenant({
      name,
      ownerEmail: currentUser?.email || '',
      domain,
      status: 'active',
      plan: 'Hobby',
      region: 'us-east-1',
      databaseType
    });
  };

  // 2. Role-Based Access Control State
  const [rbacPermissions, setRbacPermissions] = useState<RolePermission[]>([
    { role: 'Super Admin Operator', permissions: { read: true, write: true, delete: true, publish: true, apiDeploy: true } },
    { role: 'Tenant App Developer', permissions: { read: true, write: true, delete: false, publish: true, apiDeploy: true } },
    { role: 'Infrastructure Auditor', permissions: { read: true, write: false, delete: false, publish: false, apiDeploy: false } },
    { role: 'External REST Client', permissions: { read: true, write: false, delete: false, publish: false, apiDeploy: false } },
  ]);

  const handleTogglePermission = (roleIndex: number, permissionKey: string) => {
    setRbacPermissions(prev => prev.map((item, idx) => {
      if (idx === roleIndex) {
        const nextPerms = { ...item.permissions, [permissionKey]: !item.permissions[permissionKey as keyof typeof item.permissions] };
        triggerToast(`Updated system access token scope for ${item.role}.`, 'info');
        return { ...item, permissions: nextPerms };
      }
      return item;
    }));
  };

  // Cache of all tenant workspaces mapping Canvas elements, Postgres schemas, system processes, and custom API routes
  const [tenantWorkspaces, setTenantWorkspaces] = useState<Record<string, {
    elements: UIElement[];
    tables: DbTable[];
    workflows: Workflow[];
    apiRoutes: ApiRoute[];
    logs: TelemetryLog[];
  }>>({});

  const handleSwitchTenant = (targetId: string) => {
    if (targetId === selectedTenantId) return;

    // Save snapshot of current states
    setTenantWorkspaces(prev => ({
      ...prev,
      [selectedTenantId]: {
        elements,
        tables,
        workflows,
        apiRoutes,
        logs
      }
    }));

    // Find and apply target states
    const snapshot = tenantWorkspaces[targetId];
    if (snapshot) {
      setElements(snapshot.elements);
      setTables(snapshot.tables);
      setWorkflows(snapshot.workflows);
      setApiRoutes(snapshot.apiRoutes);
      setLogs(snapshot.logs);
      triggerToast(`Switched active tenant space to: ${tenants.find(t => t.id === targetId)?.name}`);
    } else {
      setElements([]);
      setTables([]);
      setWorkflows([]);
      setApiRoutes([]);
      setLogs([]);
    }
    setSelectedTenantId(targetId);
  };

  // 3. Database Schema Tables

  const handleAddTable = (name: string) => {
    const t: DbTable = {
      id: `dt-${Date.now()}`,
      name,
      fields: [],
      rows: [],
    };
    setTables(prev => [...prev, t]);
    triggerToast(`Database entity [${name}] initialized in active shard pool.`, 'success');
  };

  const handleDeleteTable = (id: string) => {
    setTables(prev => prev.filter(t => t.id !== id));
    triggerToast(`Database entity dropped.`, 'warning');
  };

  const handleAddField = (tableId: string, name: string, type: any) => {
    setTables(prev => prev.map(t => {
      if (t.id === tableId) {
        const nextFields = [...t.fields, { id: `f-${Date.now()}`, name, type, required: false }];
        return { ...t, fields: nextFields };
      }
      return t;
    }));
    triggerToast(`Appended field "${name}" (${type}) to table columns index.`, 'success');
  };

  const handleDeleteField = (tableId: string, fieldId: string) => {
    setTables(prev => prev.map(t => {
      if (t.id === tableId) {
        return { ...t, fields: t.fields.filter(f => f.id !== fieldId) };
      }
      return t;
    }));
    triggerToast(`Property attribute de-allocated.`, 'warning');
  };

  const handleAddRow = (tableId: string, rowData: any) => {
    setTables(prev => prev.map(t => {
      if (t.id === tableId) {
        return { ...t, rows: [...t.rows, rowData] };
      }
      return t;
    }));
    triggerToast(`Database transaction complete. Row injected.`, 'success');
  };

  const handleDeleteRow = (tableId: string, rowIndex: number) => {
    setTables(prev => prev.map(t => {
      if (t.id === tableId) {
        return { ...t, rows: t.rows.filter((_, idx) => idx !== rowIndex) };
      }
      return t;
    }));
    triggerToast(`Record deleted from database row space.`, 'warning');
  };

  // 4. UI Elements on Canvas

  const handleAddElement = (type: ElementType) => {
    const el: UIElement = {
      id: `el-${Date.now()}`,
      type,
      label: `New ${type.toLowerCase()}`,
      x: 0,
      y: 0,
      properties: {
        fontSize: 'md',
        align: 'left',
        content: type === ElementType.HEADER ? 'Title Banner Text' : 'Body description paragraph text.',
        placeholder: 'Enter parameters...',
        buttonStyle: 'primary',
        tableSource: 'dt-1',
        metricLabel: 'METRIC TITLE CARD',
        metricValue: '19,250',
        imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=60'
      }
    };
    setElements(prev => [...prev, el]);
    triggerToast(`Appended element block [${type}] to canvas viewport stream.`, 'success');
  };

  const handleDeleteElement = (id: string) => {
    setElements(prev => prev.filter(el => el.id !== id));
    triggerToast(`UI Element un-allocated.`, 'warning');
  };

  const handleUpdateElement = (id: string, updates: Partial<UIElement>) => {
    setElements(prev => prev.map(el => el.id === id ? { ...el, ...updates } : el));
  };

  const handleReorderElements = (index: number, direction: 'up' | 'down') => {
    setElements(prev => {
      const next = [...prev];
      if (direction === 'up' && index > 0) {
        [next[index], next[index - 1]] = [next[index - 1], next[index]];
      } else if (direction === 'down' && index < next.length - 1) {
        [next[index], next[index + 1]] = [next[index + 1], next[index]];
      }
      return next;
    });
  };

  // 5. Automation Workflows

  const handleAddWorkflow = (name: string, triggerElementId: string, triggerEvent: 'click' | 'submit') => {
    const wf: Workflow = {
      id: `wf-${Date.now()}`,
      name,
      triggerElementId,
      triggerEvent,
      actions: []
    };
    setWorkflows(prev => [...prev, wf]);
    triggerToast(`Logic workbook "${name}" connected to triggered UI event listener.`, 'success');
  };

  const handleDeleteWorkflow = (id: string) => {
    setWorkflows(prev => prev.filter(w => w.id !== id));
    triggerToast(`Workflow workbook de-allocated.`, 'warning');
  };

  const handleAddAction = (workflowId: string, actionType: WorkflowActionType, params: any) => {
    setWorkflows(prev => prev.map(w => {
      if (w.id === workflowId) {
        const act = { id: `act-${Date.now()}`, type: actionType, parameters: params };
        return { ...w, actions: [...w.actions, act] };
      }
      return w;
    }));
    triggerToast(`Stitched action [${actionType}] to logic pipeline.`, 'success');
  };

  const handleDeleteAction = (workflowId: string, actionId: string) => {
    setWorkflows(prev => prev.map(w => {
      if (w.id === workflowId) {
        return { ...w, actions: w.actions.filter(a => a.id !== actionId) };
      }
      return w;
    }));
    triggerToast(`Action block removed.`, 'warning');
  };

  const handleExecuteWorkflowLocally = (workflowId: string) => {
    const wf = workflows.find(w => w.id === workflowId);
    if (!wf) return;

    wf.actions.forEach(act => {
      if (act.type === 'notify') {
        const mapping = {
          success: 'success',
          info: 'info',
          warning: 'warning',
          error: 'error'
        };
        triggerToast(act.parameters.messageText || 'Action sequence triggered!', act.parameters.notificationType as any || 'success');
      } else if (act.type === 'insert') {
        // Trigger inserts standard mock record directly
        const table = tables.find(t => t.id === act.parameters.tableId);
        if (table) {
          const fakeData: any = {};
          table.fields.forEach(f => {
            if (f.type === 'number') fakeData[f.name] = Math.round(10 + Math.random() * 90);
            else if (f.type === 'boolean') fakeData[f.name] = Math.random() > 0.5;
            else fakeData[f.name] = 'Subscribed client';
          });
          fakeData['id'] = `wf-${Math.random().toString().slice(-3)}`;
          handleAddRow(table.id, fakeData);
        }
      }
    });

    handleAppendLog(
       `Workflow [${wf.name}] triggered by target node. Evaluated ${wf.actions.length} action blocks completely in sandbox.`,
       'info',
       'WORKFLOW'
    );
  };

  // 6. REST Deployed API Routes

  const handleAddApiRoute = (route: Omit<ApiRoute, 'id'>) => {
    const r: ApiRoute = {
      ...route,
      id: `api-${Date.now()}`
    };
    setApiRoutes(prev => [...prev, r]);
    triggerToast(`REST API endpoint deployed: ${r.method} ${r.path}`, 'success');
    handleAppendLog(`Deployed REST Endpoint: "${r.method} ${r.path}" serving DB entity references.`, 'info', 'API');
  };

  const handleDeleteApiRoute = (id: string) => {
    setApiRoutes(prev => prev.filter(r => r.id !== id));
    triggerToast(`API route deprovisioned.`, 'warning');
  };

  // 7. System Diagnostic Logs Console

  const handleClearLogs = () => {
    setLogs([]);
    triggerToast('Hardware logging buffer flushed.', 'info');
  };

  const handleAppendLog = (message: string, level: 'info' | 'warn' | 'error', category: TelemetryLog['category']) => {
    const time = new Date().toLocaleTimeString('en-US', { hour12: false });
    const log: TelemetryLog = {
      id: `l-${Date.now()}`,
      timestamp: time,
      tenantId: 'workspace',
      tenantName: 'Developer Tenant App',
      level,
      message,
      category
    };
    setLogs(prev => [...prev, log]);
  };

  const userTenants = (currentUser?.email === 'kareemmajid86@gmail.com' && showAllTenantsInWorkspace)
    ? tenants
    : tenants.filter(t => t.ownerEmail === currentUser?.email);

  // Auto-switch selectedTenantId if not found in the current userTenants list
  useEffect(() => {
    if (userTenants.length > 0) {
      const exists = userTenants.some(t => t.id === selectedTenantId);
      if (!exists) {
        setSelectedTenantId(userTenants[0].id);
      }
    }
  }, [userTenants, selectedTenantId]);

  // Block rendering of workspace controls if unauthorised
  if (!currentUser) {
    return (
      <div className="relative">
        <AuthScreen onAuthenticate={handleAuthenticate} />
        
        {/* Dynamic Floating Toast Alerts for auth errors */}
        <div className="fixed top-5 right-5 z-55 space-y-2 max-w-sm pointer-events-none select-none">
          {toasts.map(t => (
            <div 
              key={t.id} 
              className={`p-4 rounded-xl border shadow-lg flex items-start gap-3 pointer-events-auto transition-all duration-300 animate-slide-in bg-white ${
                t.type === 'success' ? 'border-emerald-200 text-emerald-950 bg-emerald-50/95 backdrop-blur-md' :
                t.type === 'info' ? 'border-indigo-200 text-indigo-950 bg-indigo-50/95 backdrop-blur-md' :
                t.type === 'warning' ? 'border-amber-200 text-amber-950 bg-amber-50/95 backdrop-blur-md' :
                'border-rose-200 text-rose-950 bg-rose-50/95 backdrop-blur-md'
              }`}
            >
              {t.type === 'success' && <CheckCircle2 className="w-5 text-emerald-600 shrink-0 mt-0.5" />}
              {t.type === 'info' && <CheckCircle2 className="w-5 text-indigo-600 shrink-0 mt-0.5" />}
              {t.type === 'warning' && <AlertTriangle className="w-5 text-amber-500 shrink-0 mt-0.5" />}
              {t.type === 'error' && <XCircle className="w-5 text-rose-500 shrink-0 mt-0.5" />}
              
              <div className="space-y-0.5 text-xs">
                <span className="font-semibold block uppercase tracking-wide text-[10px] opacity-75 font-mono">Platform Signal: {t.type}</span>
                <p className="leading-normal font-medium text-zinc-900">{t.message}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/70 font-sans antialiased text-zinc-800 flex flex-col justify-between">
      
      {/* Dynamic Floating Toast Alerts */}
      <div className="fixed top-5 right-5 z-55 space-y-2 max-w-sm pointer-events-none select-none">
        {toasts.map(t => (
          <div 
            key={t.id} 
            className={`p-4 rounded-xl border shadow-lg flex items-start gap-3 pointer-events-auto transition-all duration-300 animate-slide-in bg-white ${
              t.type === 'success' ? 'border-emerald-200 text-emerald-950 bg-emerald-50/90 backdrop-blur-md' :
              t.type === 'info' ? 'border-indigo-200 text-indigo-950 bg-indigo-50/90 backdrop-blur-md' :
              t.type === 'warning' ? 'border-amber-200 text-amber-950 bg-amber-50/90 backdrop-blur-md' :
              'border-rose-200 text-rose-950 bg-rose-50/90 backdrop-blur-md'
            }`}
          >
            {t.type === 'success' && <CheckCircle2 className="w-5 text-emerald-600 shrink-0 mt-0.5" />}
            {t.type === 'info' && <CheckCircle2 className="w-5 text-indigo-600 shrink-0 mt-0.5" />}
            {t.type === 'warning' && <AlertTriangle className="w-5 text-amber-500 shrink-0 mt-0.5" />}
            {t.type === 'error' && <XCircle className="w-5 text-rose-500 shrink-0 mt-0.5" />}
            
            <div className="space-y-0.5 text-xs">
              <span className="font-semibold block uppercase tracking-wide text-[10px] opacity-75 font-mono">Platform Signal: {t.type}</span>
              <p className="leading-normal font-medium">{t.message}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Primary Global Navigation Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-zinc-200 sticky top-0 z-40 transition-all shrink-0 select-none">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-zinc-950 flex items-center justify-center text-white font-heading font-extrabold text-base tracking-wider relative overflow-hidden group border border-zinc-800 shadow-sm">
              <span>S</span>
              <div className="absolute inset-0 bg-zinc-850 scale-0 group-hover:scale-100 transition-transform origin-bottom duration-300 -z-0" />
            </div>
            
            <div>
              <span className="font-heading font-extrabold text-zinc-900 tracking-tight text-sm uppercase block select-all">ShardStudio Platform</span>
              <span className="text-[10px] font-mono text-zinc-400 tracking-widest block font-semibold uppercase">Multi-Tenant Development</span>
            </div>
          </div>

          {/* Core Panel selection switch (Visible only for Super-Users) */}
          {currentUser && currentUser.email === 'kareemmajid86@gmail.com' ? (
            <div className="flex bg-zinc-100 border border-zinc-200 rounded-xl p-1 gap-1">
              <button
                onClick={() => {
                  setActiveTab('workspace');
                  triggerToast('Entered Tenant App Builder Sandbox.', 'info');
                }}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs leading-none font-medium transition-all ${
                  activeTab === 'workspace' 
                    ? 'bg-zinc-900 text-white shadow-xs' 
                    : 'text-zinc-500 hover:text-zinc-800'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Workspace Studio</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('operator');
                  triggerToast('Entered Super-User Operator Terminal.', 'info');
                }}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs leading-none font-medium transition-all ${
                  activeTab === 'operator' 
                    ? 'bg-zinc-950 text-white shadow-xs' 
                    : 'text-zinc-500 hover:text-zinc-800'
                }`}
              >
                <Shield className="w-3.5 h-3.5 text-amber-500" />
                <span>Operator Dashboard</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 bg-zinc-50 border border-zinc-150 px-3 py-1.5 rounded-xl">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-mono font-bold tracking-wider text-zinc-500 uppercase">SANDBOX DEVELOPMENT MODE ACTIVE</span>
            </div>
          )}

          {/* User profile area with Log Out */}
          {currentUser && (
            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-2.5 text-xs font-semibold font-mono text-zinc-650 border border-zinc-200 rounded-xl p-2 bg-white shadow-2xs">
                <div className="flex items-center gap-1.5 pr-2 border-r border-zinc-150">
                  <span className={`w-2 h-2 rounded-full ${currentUser.email === 'kareemmajid86@gmail.com' ? 'bg-amber-500' : 'bg-emerald-500'} animate-pulse`} />
                  <span className="text-[8px] font-bold text-zinc-500 uppercase tracking-widest leading-none pt-0.5">
                    {currentUser.email === 'kareemmajid86@gmail.com' ? 'SUPER' : 'TENANT'}
                  </span>
                </div>
                <span className="text-zinc-700 font-sans font-medium block max-w-[150px] truncate" title={currentUser.email}>
                  {currentUser.email}
                </span>
              </div>
              
              <button
                onClick={handleLogOut}
                className="bg-zinc-100 hover:bg-zinc-200 text-zinc-700 font-extrabold px-3 py-1.5 text-[10px] uppercase font-mono tracking-wider rounded-xl transition-all shadow-2xs cursor-pointer border border-zinc-250/50"
              >
                Sign Out
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Impersonation Warnings & Master Escape controls */}
      {impersonating && impersonatedTenantId && (
        <div className="bg-amber-500 text-zinc-950 px-6 py-3 text-xs font-semibold flex flex-col md:flex-row md:items-center md:justify-between gap-3 shadow-inner select-none animate-slide-up sticky top-16 z-35 border-b border-amber-600">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-zinc-950 shrink-0" />
            <span>
              IMPERSONATOR CONSOLE ACTIVE: Currently proxying operations for{" "}
              <strong className="underline text-zinc-950">
                {tenants.find(t => t.id === impersonatedTenantId)?.name || 'Unregistered Shard'}
              </strong>{" "}
              ({tenants.find(t => t.id === impersonatedTenantId)?.ownerEmail}). Action logs will register on this schema.
            </span>
          </div>
          <button
            onClick={() => {
              setImpersonating(false);
              setImpersonatedTenantId(null);
              // Safe default switch back to Zenith
              const defaultTenant = tenants.find(t => t.id === 't-1') || tenants[0];
              if (defaultTenant) {
                handleSwitchTenant(defaultTenant.id);
              }
              setActiveTab('operator');
              triggerToast('Exited Impersonation mode. Operator context restored.', 'info');
              handleAppendLog('Exited Impersonated Tenant workspace console session.', 'info', 'AUTH');
            }}
            className="self-start md:self-auto bg-zinc-950 hover:bg-zinc-900 text-white font-bold px-3 py-1.5 rounded-lg text-[10px] uppercase tracking-wider transition-all shadow-md cursor-pointer shrink-0"
          >
            Exit Impersonation Mode
          </button>
        </div>
      )}

      {/* Secondary App Workspace Navigation tab row (Visible only when workspace tab active) */}
      {activeTab === 'workspace' && (
        <div className="bg-white/95 backdrop-blur-md border-b border-zinc-200/80 sticky top-16 z-30 shadow-2xs shrink-0 select-none">
          <div className="max-w-7xl mx-auto px-6 py-1 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div className="flex overflow-x-auto text-xs font-medium font-sans gap-3">
              <button
                onClick={() => setWorkspaceTab('canvas')}
                className={`py-3 px-3.5 border-b-2 font-bold flex items-center gap-2 transition-all duration-200 ${
                  workspaceTab === 'canvas' 
                    ? 'border-zinc-900 text-zinc-950' 
                    : 'border-transparent text-zinc-400 hover:text-zinc-600'
                }`}
              >
                <Layers className="w-4 h-4 shrink-0 text-zinc-500" />
                <span>UI Page Designer</span>
              </button>

              <button
                onClick={() => setWorkspaceTab('database')}
                className={`py-3 px-3.5 border-b-2 font-bold flex items-center gap-2 transition-all duration-200 ${
                  workspaceTab === 'database' 
                    ? 'border-zinc-900 text-zinc-950' 
                    : 'border-transparent text-zinc-400 hover:text-zinc-600'
                }`}
              >
                <Database className="w-4 h-4 shrink-0 text-zinc-500" />
                <span>Database Hub</span>
              </button>

              <button
                onClick={() => setWorkspaceTab('workflows')}
                className={`py-3 px-3.5 border-b-2 font-bold flex items-center gap-2 transition-all duration-200 ${
                  workspaceTab === 'workflows' 
                    ? 'border-zinc-900 text-zinc-950' 
                    : 'border-transparent text-zinc-400 hover:text-zinc-600'
                }`}
              >
                <Zap className="w-4 h-4 shrink-0 text-amber-500 animate-pulse" />
                <span>Logic Workbooks</span>
              </button>

              <button
                onClick={() => setWorkspaceTab('api')}
                className={`py-3 px-3.5 border-b-2 font-bold flex items-center gap-2 transition-all duration-200 ${
                  workspaceTab === 'api' 
                    ? 'border-zinc-900 text-zinc-950' 
                    : 'border-transparent text-zinc-400 hover:text-zinc-600'
                }`}
              >
                <Globe className="w-4 h-4 shrink-0 text-zinc-500" />
                <span>API Gateway Hub</span>
              </button>

              <button
                onClick={() => setWorkspaceTab('exporter')}
                className={`py-3 px-3.5 border-b-2 font-bold flex items-center gap-2 transition-all duration-200 ${
                  workspaceTab === 'exporter' 
                    ? 'border-zinc-900 text-zinc-950' 
                    : 'border-transparent text-zinc-400 hover:text-zinc-600'
                }`}
              >
                <FileCode className="w-4 h-4 shrink-0 text-zinc-500" />
                <span>Code Compiler</span>
              </button>

              <button
                onClick={() => setWorkspaceTab('logs')}
                className={`py-3 px-3.5 border-b-2 font-bold flex items-center gap-2 transition-all duration-200 ${
                  workspaceTab === 'logs' 
                    ? 'border-zinc-900 text-zinc-950' 
                    : 'border-transparent text-zinc-400 hover:text-zinc-600'
                }`}
              >
                <Terminal className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>Telemetry Monitor</span>
              </button>
            </div>

            {/* Active Sandbox Tenant Dropdown Context */}
            <div className="flex items-center gap-2 bg-zinc-50 border border-zinc-200 rounded-xl px-2 py-1 text-xs shrink-0 select-none self-start md:self-auto shadow-2xs">
              {dashboardView === 'editor' && (
                <button
                  onClick={() => {
                    setDashboardView('portfolio');
                    triggerToast('Swapped to global app portfolio console.', 'info');
                  }}
                  className="flex items-center gap-1.5 bg-white hover:bg-zinc-100 text-zinc-700 hover:text-zinc-950 font-extrabold px-2.5 py-1 text-[10px] font-mono border border-zinc-200 rounded-lg transition-all shadow-3xs cursor-pointer mr-2 shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-zinc-500" />
                  <span>APPS PORTFOLIO</span>
                </button>
              )}

              <span className="font-mono text-[9px] uppercase font-black tracking-widest text-zinc-500 flex items-center gap-1 pt-0.5 whitespace-nowrap pl-2 border-l border-zinc-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                BUILDING SHARD:
              </span>
              <select
                value={selectedTenantId}
                onChange={(e) => handleSwitchTenant(e.target.value)}
                className="bg-white border border-zinc-200 rounded px-2.5 py-1 text-xs font-bold font-heading text-zinc-900 focus:outline-hidden hover:border-zinc-300"
              >
                {userTenants.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.status === 'active' ? 'Active' : 'Suspended 🚫'})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Main Container Core */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-8">
        
        {activeTab === 'operator' ? (
          <SuperDashboard 
            tenants={tenants}
            rbacPermissions={rbacPermissions}
            onToggleStatus={handleToggleTenantStatus}
            onUpgradePlan={handleUpgradeTenantPlan}
            onAddTenant={handleAddTenant}
            onTogglePermission={handleTogglePermission}
            onDeleteTenant={handleDeleteTenant}
            onImpersonateTenant={handleImpersonateTenant}
            onUpdatePrivileges={handleUpdatePrivileges}
          />
        ) : (
          dashboardView === 'portfolio' ? (
            <div className="space-y-8 animate-fade-in" id="apps-portfolio">
              {/* Header section with status pill */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-zinc-150 pb-5 gap-4">
                <div>
                  <h1 className="text-3xl font-heading font-bold text-zinc-900 tracking-tight">My Shards Directory</h1>
                  <p className="text-sm font-sans text-zinc-500 mt-1">
                    Deploy, design, and orchestrate custom application sandboxes hosted across the core cloud cluster node.
                  </p>

                  {currentUser?.email === 'kareemmajid86@gmail.com' && (
                    <div className="mt-4 flex bg-zinc-100 border border-zinc-200 rounded-xl p-1 gap-1 max-w-max">
                      <button
                        type="button"
                        onClick={() => {
                          setShowAllTenantsInWorkspace(false);
                          triggerToast('Toggled regular user mode: Showing only your personal shards.', 'success');
                        }}
                        className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold font-mono uppercase tracking-wider transition-all cursor-pointer ${
                          !showAllTenantsInWorkspace 
                            ? 'bg-zinc-900 text-white shadow-xs' 
                            : 'text-zinc-505 hover:text-zinc-805'
                        }`}
                      >
                        <Layers className="w-3.5 h-3.5" />
                        <span>My Personal Shards (Regular User)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setShowAllTenantsInWorkspace(true);
                          triggerToast('Toggled administrator mode: Showing all platform shards.', 'info');
                        }}
                        className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold font-mono uppercase tracking-wider transition-all cursor-pointer ${
                          showAllTenantsInWorkspace 
                            ? 'bg-zinc-900 text-white shadow-xs' 
                            : 'text-zinc-505 hover:text-zinc-805'
                        }`}
                      >
                        <Shield className="w-3.5 h-3.5 text-amber-500" />
                        <span>All System Shards (Administrator)</span>
                      </button>
                    </div>
                  )}
                </div>
                
                <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-full px-4 py-1.5 text-emerald-800 text-xs font-mono">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>PLATFORM REGISTRY: CONNECTED ({userTenants.length} SHARDS)</span>
                </div>
              </div>

              {/* Metrics Header Bento Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-3xs hover:shadow-2xs transition-all space-y-2 animate-slide-up" style={{ animationDelay: '0.05s' }}>
                  <span className="text-[10px] font-mono font-bold tracking-wider text-zinc-400 block uppercase">DEPLOYED PROJECTS</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-heading font-extrabold text-zinc-900">{userTenants.length}</span>
                    <span className="text-xs text-zinc-400 font-mono">Active Clusters</span>
                  </div>
                </div>

                <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-3xs hover:shadow-2xs transition-all space-y-2 animate-slide-up" style={{ animationDelay: '0.1s' }}>
                  <span className="text-[10px] font-mono font-bold tracking-wider text-zinc-400 block uppercase">GATEWAY ROUTING RULES</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-heading font-extrabold text-zinc-900">{userTenants.filter(t => t.status === 'active').length} / {userTenants.length}</span>
                    <span className="text-xs text-zinc-400 font-mono">Resolving TLS</span>
                  </div>
                </div>

                <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-3xs hover:shadow-2xs transition-all space-y-2 animate-slide-up" style={{ animationDelay: '0.15s' }}>
                  <span className="text-[10px] font-mono font-bold tracking-wider text-zinc-400 block uppercase">PRIMARY TENANT ACCOUNT</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-lg font-heading font-extrabold text-zinc-800 truncate block max-w-[200px]" title={currentUser.email}>
                      {currentUser.email.split('@')[0]}
                    </span>
                    <span className="text-xs font-mono text-zinc-450 uppercase tracking-widest font-bold bg-zinc-100 px-1.5 py-0.5 rounded">
                      {currentUser.email === 'kareemmajid86@gmail.com' ? 'Super' : 'Tenant'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Apps Grid Column (Col Span 2) */}
                <div className="lg:col-span-2 space-y-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold font-heading text-zinc-950 uppercase tracking-wider">PROJECTS INDEX</h2>
                    <span className="text-[10px] font-mono text-zinc-400 font-semibold">{userTenants.length} matching resources found</span>
                  </div>

                  {userTenants.length === 0 ? (
                    <div className="bg-white border border-zinc-200 rounded-2xl p-10 text-center space-y-4 shadow-3xs">
                      <div className="w-12 h-12 bg-zinc-50 rounded-full flex items-center justify-center mx-auto border border-zinc-100 text-zinc-400">
                        <FolderOpen className="w-6 h-6" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-xs font-bold text-zinc-800 uppercase tracking-wider">No application shards mapped</h4>
                        <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                          You haven't provisioned any sandbox projects yet. Use the deployment engine sidebar to spin up your first application stack in seconds.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {userTenants.map(app => (
                        <div 
                          key={app.id} 
                          className="bg-white border border-zinc-200 hover:border-zinc-350 rounded-2xl p-5 shadow-3xs hover:shadow-2xs transition-all flex flex-col justify-between group h-max space-y-4 relative overflow-hidden"
                        >
                          {/* Inner soft status ring */}
                          <div className={`absolute top-0 right-0 w-32 h-12 bg-radial opacity-10 -mr-6 -mt-6 pointer-events-none ${app.status === 'active' ? 'from-emerald-500' : 'from-rose-500'}`} />

                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="font-heading font-extrabold text-sm text-zinc-900 tracking-tight block max-w-[170px] truncate" title={app.name}>
                                {app.name}
                              </h3>
                              <span className={`text-[9px] font-mono font-bold tracking-wider px-2 py-0.5 rounded-full border uppercase ${
                                app.status === 'active' 
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-250/50 animate-pulse' 
                                  : 'bg-rose-50 text-rose-800 border-rose-250/50'
                              }`}>
                                {app.status === 'active' ? 'Active' : 'Suspended 🚫'}
                              </span>
                            </div>

                            <p className="font-mono text-[10px] text-zinc-400 flex items-center gap-1 leading-none select-all">
                              <Globe className="w-3 h-3 text-zinc-400 shrink-0" />
                              <span>{app.domain}</span>
                            </p>

                            <div className="border-t border-zinc-150 pt-3 grid grid-cols-2 gap-y-2 gap-x-1 font-mono text-[10px] text-zinc-500">
                              <div>
                                <span className="text-[8px] font-bold text-zinc-400 block uppercase tracking-wider">DATABASE PLATFORM</span>
                                <span className="font-semibold text-zinc-700 flex items-center gap-1 pt-0.5">
                                  <Database className="w-3 h-3 text-indigo-400 shrink-0" />
                                  {app.databaseType}
                                </span>
                              </div>
                              <div>
                                <span className="text-[8px] font-bold text-zinc-400 block uppercase tracking-wider">PLAN LEVEL</span>
                                <span className="font-semibold text-zinc-750 pt-0.5 block">{app.plan} ({app.region})</span>
                              </div>
                            </div>
                          </div>

                          <div className="border-t border-zinc-150 pt-3.5 flex items-center gap-2">
                            <button
                              onClick={() => {
                                handleSwitchTenant(app.id);
                                setDashboardView('editor');
                                triggerToast(`Opening Workspace Studio designer for: "${app.name}"`, 'success');
                              }}
                              className="flex-1 bg-zinc-950 hover:bg-zinc-800 text-white font-extrabold py-2 px-3 text-[10px] font-mono tracking-wider uppercase rounded-xl transition-all shadow-3xs flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Wrench className="w-3.5 h-3.5 text-amber-500" />
                              <span>Workspace Tooling</span>
                            </button>

                            <button
                              onClick={() => {
                                if (confirm(`Are you absolutely sure you want to destroy and delete "${app.name}"? This action is irreversible.`)) {
                                  handleDeleteTenant(app.id);
                                }
                              }}
                              className="bg-zinc-50 hover:bg-rose-50 hover:text-rose-700 text-zinc-400 border border-zinc-200 hover:border-rose-200 p-2 rounded-xl transition-all cursor-pointer shadow-3xs"
                              title="Delete Application Shard Container"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Create/Deploy Column (Col Span 1) */}
                <div className="lg:col-span-1">
                  <div className="bg-white border border-zinc-200 shadow-sm rounded-2xl p-5 space-y-4 select-none">
                    <div>
                      <h2 className="text-xs font-bold font-mono text-zinc-900 uppercase tracking-wider flex items-center gap-2">
                        <Zap className="w-4 h-4 text-emerald-500 animate-pulse" />
                        DEPLOY NEW CLUSTER SHARD
                      </h2>
                      <p className="text-[11px] text-zinc-500 mt-1">
                        Spin up lightweight server blocks instantly with custom client containers.
                      </p>
                    </div>

                    <form 
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (!newAppName.trim()) {
                          triggerToast('Please supply a valid naming schema for this sandbox container.', 'error');
                          return;
                        }
                        await handleDeployNewApp(newAppName.trim(), newAppDb);
                        setNewAppName('');
                      }}
                      className="space-y-4"
                    >
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono font-bold text-zinc-400 uppercase block">APPLICATION NAME DESIGNATION</label>
                        <input 
                          type="text" 
                          value={newAppName}
                          onChange={(e) => setNewAppName(e.target.value)}
                          placeholder="e.g. Orion Marketplace"
                          className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs font-medium text-zinc-900 focus:outline-hidden focus:bg-white focus:border-zinc-450 transition-all placeholder:text-zinc-400"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-mono font-bold text-zinc-400 uppercase block">DATABASE CLUSTERING PLATFORM</label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setNewAppDb('PostgreSQL')}
                            className={`px-3 py-2 text-xs font-mono font-bold rounded-xl border text-center transition-all cursor-pointer ${
                              newAppDb === 'PostgreSQL' 
                                ? 'bg-zinc-950 text-white border-zinc-950' 
                                : 'bg-zinc-50 text-zinc-650 border-zinc-200 hover:bg-zinc-100'
                            }`}
                          >
                            PostgreSQL
                          </button>
                          
                          <button
                            type="button"
                            onClick={() => setNewAppDb('MongoDB')}
                            className={`px-3 py-2 text-xs font-mono font-bold rounded-xl border text-center transition-all cursor-pointer ${
                              newAppDb === 'MongoDB' 
                                ? 'bg-zinc-950 text-white border-zinc-950' 
                                : 'bg-zinc-50 text-zinc-650 border-zinc-200 hover:bg-zinc-100'
                            }`}
                          >
                            MongoDB
                          </button>
                        </div>
                      </div>

                      <div className="bg-zinc-50 border border-zinc-150 rounded-xl p-3 text-[10px] font-mono text-zinc-500 leading-normal space-y-1 hover:bg-zinc-100/35 transition-colors">
                        <p className="font-bold text-zinc-700">PLATFORM SPECIFICATIONS:</p>
                        <ul className="list-disc pl-3.5 space-y-0.5">
                          <li>Plan Class: Hobby Sandbox Free-Tier</li>
                          <li>Region Pool: us-east-1 (N. Virginia)</li>
                          <li>Pre-configured with dynamic TLS routes</li>
                        </ul>
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-zinc-950 hover:bg-zinc-800 text-white font-extrabold py-2.5 px-3 text-[10px] font-mono tracking-wider uppercase rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer border border-zinc-800"
                      >
                        <Plus className="w-3.5 h-3.5 text-emerald-400" />
                        <span>INITIATE SHARD PROVISIONING</span>
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Render active builder screen with suspension fallback checks */
            tenants.find(t => t.id === selectedTenantId)?.status === 'suspended' ? (
              <div className="bg-white border border-rose-200 rounded-3xl p-12 text-center max-w-2xl mx-auto shadow-sm space-y-6 animate-slide-up mt-8">
                <div className="w-16 h-16 bg-rose-50 border border-rose-100 rounded-full flex items-center justify-center mx-auto">
                  <XCircle className="w-8 h-8 text-rose-600 shrink-0" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-lg font-heading font-extrabold text-zinc-900 tracking-tight uppercase">SHARD ROUTING INTERCEPTED</h2>
                  <p className="text-sm font-sans text-zinc-500 leading-relaxed max-w-md mx-auto">
                    The application shard <span className="font-bold text-zinc-950 font-mono text-xs">"{tenants.find(t => t.id === selectedTenantId)?.name}"</span> has been set to <span className="text-rose-700 font-bold uppercase text-[10px] font-mono tracking-wider bg-rose-50 px-1.5 py-0.5 rounded border border-rose-150">suspended</span> by a Super-User operator.
                  </p>
                </div>
                <div className="border-t border-zinc-150 pt-6">
                  <p className="text-xs text-zinc-400">
                    Please contact the Super-User administrator or toggle this shard container back to <span className="font-semibold text-zinc-650">"ACTIVE"</span> within the Operator Terminal to restore edge routing.
                  </p>
                  {currentUser.email === 'kareemmajid86@gmail.com' && (
                    <button 
                      onClick={() => {
                        setActiveTab('operator');
                        triggerToast('Swapped to Cluster Command Console.', 'info');
                      }}
                      className="mt-4 px-4 py-2 bg-zinc-950 hover:bg-zinc-900 text-white font-bold text-xs rounded-xl transition-all shadow-xs"
                    >
                      Go to Operator Terminal →
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {workspaceTab === 'canvas' && (
                  <Canvas 
                    elements={elements}
                    workflows={workflows}
                    tables={tables}
                    onAddElement={handleAddElement}
                    onUpdateElement={handleUpdateElement}
                    onDeleteElement={handleDeleteElement}
                    onReorderElements={handleReorderElements}
                  />
                )}

                {workspaceTab === 'database' && (
                  <DBBuilder 
                    tables={tables}
                    onAddTable={handleAddTable}
                    onDeleteTable={handleDeleteTable}
                    onAddField={handleAddField}
                    onDeleteField={handleDeleteField}
                    onAddRow={handleAddRow}
                    onDeleteRow={handleDeleteRow}
                  />
                )}

                {workspaceTab === 'workflows' && (
                  <WorkflowDesigner 
                    workflows={workflows}
                    tables={tables}
                    elements={elements}
                    onAddWorkflow={handleAddWorkflow}
                    onDeleteWorkflow={handleDeleteWorkflow}
                    onAddAction={handleAddAction}
                    onDeleteAction={handleDeleteAction}
                    onExecuteWorkflowLocally={handleExecuteWorkflowLocally}
                  />
                )}

                {workspaceTab === 'api' && (
                  <APIManager 
                    apiRoutes={apiRoutes}
                    tables={tables}
                    onAddApiRoute={handleAddApiRoute}
                    onDeleteApiRoute={handleDeleteApiRoute}
                  />
                )}

              {workspaceTab === 'exporter' && (
                <Exporter tables={tables} />
              )}

              {workspaceTab === 'logs' && (
                <LogsPanel 
                  logs={logs}
                  onClearLogs={handleClearLogs}
                  onAddLog={handleAppendLog}
                />
              )}
            </div>
          )
        )
      )}

      </main>

      {/* Pure, minimal Footer */}
      <footer className="border-t border-zinc-200 bg-white py-6 mt-12 shrink-0 select-none text-[11px] text-zinc-400">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-3">
          <span>Licensed under Apache License 2.0. Multitenancy Shard active.</span>
          <div className="flex gap-4 font-mono font-medium">
            <span>DATABASE TYPE: VERIFIED POSTGRES/MONGO</span>
            <span>VERCEL GATEWAY: SECURE</span>
          </div>
        </div>
      </footer>

    </div>
  );
}

