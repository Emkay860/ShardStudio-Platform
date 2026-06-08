export enum ElementType {
  HEADER = 'HEADER',
  TEXT = 'TEXT',
  BUTTON = 'BUTTON',
  INPUT = 'INPUT',
  TABLE = 'TABLE',
  METRIC = 'METRIC',
  IMAGE = 'IMAGE',
  FORM = 'FORM',
}

export interface UIElement {
  id: string;
  type: ElementType;
  label: string;
  x: number; // For representation
  y: number;
  properties: {
    textColor?: string;
    backgroundColor?: string;
    fontSize?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
    align?: 'left' | 'center' | 'right';
    content?: string;
    placeholder?: string;
    buttonStyle?: 'primary' | 'secondary' | 'danger' | 'success';
    tableSource?: string; // Links to DB table ID
    metricValue?: string; // Bindable field or static
    metricLabel?: string;
    imageUrl?: string;
    bindTable?: string; // Form submits to this table
    formInputs?: string[]; // input mapping names
    height?: number;
    padding?: string;
  };
  workflowId?: string; // Connected workflow
}

export type DbFieldType = 'text' | 'number' | 'boolean' | 'date' | 'relation';

export interface DbField {
  id: string;
  name: string;
  type: DbFieldType;
  required: boolean;
  relatedTableId?: string; // for relation type
}

export interface DbTable {
  id: string;
  name: string;
  fields: DbField[];
  rows: Record<string, any>[]; // real data row values
}

export type WorkflowActionType =
  | 'insert'
  | 'delete'
  | 'update'
  | 'api_trigger'
  | 'notify'
  | 'navigate';

export interface WorkflowAction {
  id: string;
  type: WorkflowActionType;
  parameters: {
    tableId?: string;
    payload?: string; // Json representation of key-values
    url?: string;
    method?: 'GET' | 'POST';
    notificationType?: 'success' | 'info' | 'warning' | 'error';
    messageText?: string;
    destinationPage?: string;
  };
}

export interface Workflow {
  id: string;
  name: string;
  triggerEvent: 'click' | 'submit' | 'page_load';
  triggerElementId: string; // ID of the button/form
  actions: WorkflowAction[];
}

export interface ApiRoute {
  id: string;
  path: string; // e.g. /api/v1/customers
  method: 'GET' | 'POST' | 'DELETE' | 'PUT';
  description: string;
  linkedTableId: string; // Operates on this DB table
  securityLevel: 'public' | 'private' | 'admin-only';
  rateLimit: number; // req/min
}

export interface TenantApp {
  id: string;
  name: string;
  ownerEmail: string;
  domain: string;
  status: 'active' | 'suspended';
  plan: 'Hobby' | 'Scale' | 'Enterprise';
  region: 'us-east-1' | 'eu-west-1' | 'ap-southeast-1';
  databaseType: 'PostgreSQL' | 'MongoDB';
  usagePercentage: number;
  workflowsCount: number;
  customPrivileges?: {
    allowCustomDomains: boolean;
    enableHA: boolean;
    maxTables: number;
    maxApiRoutes: number;
    allowBetaGateways: boolean;
  };
}

export interface RolePermission {
  role: string;
  permissions: {
    read: boolean;
    write: boolean;
    delete: boolean;
    publish: boolean;
    apiDeploy: boolean;
  };
}

export interface TelemetryLog {
  id: string;
  timestamp: string;
  tenantId: string;
  tenantName: string;
  level: 'info' | 'warn' | 'error';
  message: string;
  category: 'API' | 'DATABASE' | 'WORKFLOW' | 'HOSTING' | 'AUTH';
  responseTimeMs?: number;
}
