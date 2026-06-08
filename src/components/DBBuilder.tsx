import React, { useState } from 'react';
import { DbTable, DbField, DbFieldType } from '../types';
import { 
  Plus, 
  Trash2, 
  Table2, 
  Key, 
  Database, 
  Settings2, 
  Code,
  Sparkles,
  LayoutGrid,
  TrendingDown,
  Info
} from 'lucide-react';

interface DBBuilderProps {
  tables: DbTable[];
  onAddTable: (name: string) => void;
  onDeleteTable: (id: string) => void;
  onAddField: (tableId: string, name: string, type: DbFieldType) => void;
  onDeleteField: (tableId: string, fieldId: string) => void;
  onAddRow: (tableId: string, rowData: Record<string, any>) => void;
  onDeleteRow: (tableId: string, rowIndex: number) => void;
}

export default function DBBuilder({
  tables,
  onAddTable,
  onDeleteTable,
  onAddField,
  onDeleteField,
  onAddRow,
  onDeleteRow,
}: DBBuilderProps) {
  const [selectedTableId, setSelectedTableId] = useState<string>(tables[0]?.id || '');
  const [newTableName, setNewTableName] = useState('');
  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldType, setNewFieldType] = useState<DbFieldType>('text');
  
  // Dynamic single-row insertion state
  const [newRowValues, setNewRowValues] = useState<Record<string, any>>({});
  const [showAddRowForm, setShowAddRowForm] = useState(false);

  const selectedTable = tables.find(t => t.id === selectedTableId) || tables[0];

  const handleCreateTable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTableName) return;
    const cleanName = newTableName.trim().replace(/[^a-zA-Z0-9_]/g, '_');
    onAddTable(cleanName);
    setNewTableName('');
  };

  const handleAddField = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTable || !newFieldName) return;
    const cleanFieldName = newFieldName.trim().replace(/[^a-zA-Z0-9_]/g, '_');
    onAddField(selectedTable.id, cleanFieldName, newFieldType);
    setNewFieldName('');
  };

  const handleInsertRow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTable) return;
    
    // Map default schema values for unspecified fields
    const formatted: Record<string, any> = {};
    selectedTable.fields.forEach(f => {
      const val = newRowValues[f.name];
      if (val === undefined) {
        if (f.type === 'number') formatted[f.name] = 0;
        else if (f.type === 'boolean') formatted[f.name] = false;
        else formatted[f.name] = '';
      } else {
        if (f.type === 'number') formatted[f.name] = Number(val);
        else if (f.type === 'boolean') formatted[f.name] = val === 'true' || val === true;
        else formatted[f.name] = val;
      }
    });
    
    // Auto populate id if not there or random sequence
    formatted['id'] = `row-${Date.now().toString().slice(-4)}`;
    
    onAddRow(selectedTable.id, formatted);
    setNewRowValues({});
    setShowAddRowForm(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 animate-fade-in" id="db-builder">
      {/* Sidebar: Table Selection & Creation */}
      <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-sm flex flex-col h-[calc(100vh-14rem)] lg:h-auto min-h-[460px]">
        <div className="border-b border-zinc-150 pb-4 mb-4">
          <h2 className="text-sm font-semibold text-zinc-950 font-heading tracking-tight flex items-center gap-2">
            <Database className="w-4 h-4 text-zinc-500" />
            Database Schema Builder
          </h2>
          <p className="text-[11px] text-zinc-500 mt-0.5">Define structured entities, fields, and tables directly inside your tenant sandbox.</p>
        </div>

        {/* Create Table Form */}
        <form onSubmit={handleCreateTable} className="space-y-2 mb-5">
          <label className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 block font-semibold">New Entity Name</label>
          <div className="flex gap-1.5">
            <input 
              type="text"
              required
              placeholder="e.g. Orders"
              value={newTableName}
              onChange={(e) => setNewTableName(e.target.value)}
              className="flex-1 bg-zinc-50 hover:bg-zinc-100/30 focus:bg-white border border-zinc-200 focus:border-zinc-950 focus:ring-1 focus:ring-zinc-950/5 rounded-xl px-2.5 py-1.5 text-xs focus:outline-hidden font-mono transition-all"
            />
            <button 
              type="submit" 
              className="bg-zinc-900 text-white hover:bg-zinc-800 p-2 rounded-lg transition-colors flex items-center justify-center shadow-xs"
              title="Add Database Table Entity"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </form>

        {/* Existing Tables List */}
        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
          <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 block font-semibold mb-2">Tables ({tables.length})</span>
          {tables.map(table => (
            <div 
              key={table.id}
              onClick={() => {
                setSelectedTableId(table.id);
                setShowAddRowForm(false);
              }}
              className={`flex items-center justify-between px-3 py-2.5 rounded-lg border text-xs font-mono font-medium cursor-pointer transition-all select-none ${
                selectedTableId === table.id 
                  ? 'bg-zinc-900 border-zinc-900 text-white shadow-xs' 
                  : 'bg-white border-zinc-200 text-zinc-650 hover:bg-zinc-50 hover:border-zinc-300'
              }`}
            >
              <div className="flex items-center gap-2 overflow-hidden">
                <Table2 className={`w-4 h-4 shrink-0 ${selectedTableId === table.id ? 'text-zinc-300' : 'text-zinc-400'}`} />
                <span className="truncate">{table.name}</span>
              </div>
              
              <div className="flex items-center gap-1.5">
                <span className={`text-[10px] rounded px-1 ${selectedTableId === table.id ? 'bg-zinc-850 text-zinc-300' : 'bg-zinc-100 text-zinc-500'}`}>
                  {table.rows.length}r
                </span>
                {tables.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`Drop database table "${table.name}" permanently?`)) {
                        onDeleteTable(table.id);
                        if (selectedTableId === table.id) {
                          const next = tables.find(t => t.id !== table.id);
                          setSelectedTableId(next?.id || '');
                        }
                      }
                    }}
                    className={`p-1 rounded text-rose-500 hover:bg-rose-50 ${selectedTableId === table.id ? 'hover:bg-zinc-800 hover:text-white' : ''}`}
                    title="Drop database entity"
                  >
                    <Trash2 className="w-3" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Database state diagnostic box */}
        <div className="mt-5 pt-3 border-t border-zinc-100 font-mono text-[10px] text-zinc-450 space-y-1">
          <div className="flex justify-between">
            <span>Adapter Status:</span>
            <span className="text-emerald-700 font-semibold uppercase">Synced</span>
          </div>
          <div className="flex justify-between">
            <span>Postgre DB Sync:</span>
            <span className="text-emerald-700 font-semibold uppercase">Active - 0ms</span>
          </div>
          <div className="flex justify-between">
            <span>Drizzle Migrations:</span>
            <span>Applied ✓</span>
          </div>
        </div>
      </div>

      {/* Main Focus: Schema Fields Design & Spreadsheet grid */}
      <div className="lg:col-span-3 space-y-6">
        {selectedTable ? (
          <>
            {/* Fields Editor Card */}
            <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-zinc-150 pb-4 mb-4 gap-3">
                <div>
                  <div className="flex items-center gap-2 text-zinc-850 font-semibold text-lg font-heading">
                    <Table2 className="text-zinc-500 w-5" />
                    <span>Schema Modeling: <code className="bg-zinc-100 px-1.5 py-0.5 rounded text-sm font-mono text-zinc-800">{selectedTable.name}</code></span>
                  </div>
                  <p className="text-xs text-zinc-500 mt-1">Configure attributes, schema bindings, and relational interfaces dynamically.</p>
                </div>

                {/* Database Adapter Indicator */}
                <div className="flex gap-2 text-[10px] font-mono leading-none border border-zinc-200 rounded-lg p-2 bg-zinc-50 w-max">
                  <div className="flex items-center gap-1.5 text-zinc-650">
                    <Key className="w-3 text-zinc-400" />
                    <span>Primary Key: <strong className="text-zinc-800 font-semibold">id (text)</strong></span>
                  </div>
                </div>
              </div>

              {/* Add field inline form builder */}
              <form onSubmit={handleAddField} className="flex flex-wrap items-end gap-3 bg-zinc-50 border border-zinc-200 rounded-xl p-4 mb-4">
                <div className="space-y-1 flex-1 min-w-[140px]">
                  <label className="text-[10px] font-mono font-semibold text-zinc-450 uppercase block">New field key name</label>
                  <input 
                    type="text"
                    required
                    placeholder="e.g. price"
                    value={newFieldName}
                    onChange={(e) => setNewFieldName(e.target.value)}
                    className="w-full bg-white border border-zinc-200 focus:border-zinc-850 rounded px-2.5 py-1.5 text-xs focus:outline-hidden font-mono"
                  />
                </div>

                <div className="space-y-1 min-w-[110px]">
                  <label className="text-[10px] font-mono font-semibold text-zinc-450 uppercase block">Data type</label>
                  <select
                    value={newFieldType}
                    onChange={(e) => setNewFieldType(e.target.value as DbFieldType)}
                    className="w-full bg-white border border-zinc-200 focus:border-zinc-850 rounded px-2 py-1.5 text-xs focus:outline-hidden font-mono"
                  >
                    <option value="text">text (string)</option>
                    <option value="number">number (float)</option>
                    <option value="boolean">boolean</option>
                    <option value="date">timestamp</option>
                  </select>
                </div>

                <button 
                  type="submit"
                  className="bg-zinc-900 text-white hover:bg-zinc-800 text-xs font-semibold px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5 shrink-0 shadow-xs h-[32px]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Append Field</span>
                </button>
              </form>

              {/* Display existing fields as pills */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 block font-semibold mb-2">Entity Properties</span>
                <div className="flex flex-wrap gap-2">
                  <div className="flex items-center gap-1.5 bg-zinc-100 text-zinc-700 px-3 py-1.5 rounded-lg border border-zinc-200 text-xs font-mono font-semibold select-none">
                    <Key className="w-3 text-zinc-500" />
                    <span>id</span>
                    <span className="text-[10px] bg-white border border-zinc-200 rounded px-1 text-zinc-500">primary key</span>
                  </div>

                  {selectedTable.fields.map(field => (
                    <div 
                      key={field.id}
                      className="flex items-center gap-2 bg-white text-zinc-750 px-3 py-1.5 rounded-lg border border-zinc-200 text-xs font-mono group"
                    >
                      <span className="font-semibold">{field.name}</span>
                      <span className="text-[9px] bg-zinc-100 text-zinc-500 px-1 py-0.5 rounded font-medium uppercase font-mono tracking-tight">{field.type}</span>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Remove the field "${field.name}"? This deletes the column and its data.`)) {
                            onDeleteField(selectedTable.id, field.id);
                          }
                        }}
                        className="text-zinc-400 hover:text-rose-500 transition-colors p-0.5 rounded hover:bg-zinc-100"
                        title="Remove Column Attribute"
                      >
                        <Trash2 className="w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Structured Table Rows Viewer - Spreadsheet Grid */}
            <div className="bg-white border border-zinc-200/85 rounded-2xl shadow-sm overflow-hidden flex flex-col">
              <div className="px-5 py-4 border-b border-zinc-200 bg-zinc-50/50 flex justify-between items-center">
                <div className="space-y-0.5">
                  <h3 className="font-heading font-medium text-zinc-900 text-sm flex items-center gap-2">
                    <LayoutGrid className="w-4 h-4 text-zinc-400" />
                    Spreadsheet Records Engine
                  </h3>
                  <p className="text-[11px] text-zinc-500">Real database records active in tenant workspace. Modifiable via custom visual workflows.</p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAddRowForm(!showAddRowForm)}
                  className="flex items-center gap-1.5 px-3 py-1.5 border border-zinc-200 hover:border-zinc-300 bg-white text-zinc-700 hover:text-zinc-900 text-xs font-medium rounded-lg transition-all shadow-2xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{showAddRowForm ? 'Close Entry Form' : 'Insert Row'}</span>
                </button>
              </div>

              {/* Spreadsheet add row dropdown panel */}
              {showAddRowForm && (
                <div className="border-b border-zinc-200 p-5 bg-zinc-50/40">
                  <div className="max-w-xl">
                    <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold block mb-1">Row Column Inputs</span>
                    <form onSubmit={handleInsertRow} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {selectedTable.fields.map(field => (
                          <div key={field.id} className="space-y-1">
                            <label className="text-xs text-zinc-600 block flex items-center gap-1.5 font-mono">
                              <span>{field.name}</span>
                              <span className="text-[9px] text-zinc-455">({field.type})</span>
                            </label>
                            
                            {field.type === 'boolean' ? (
                              <select
                                value={newRowValues[field.name] || 'false'}
                                onChange={(e) => setNewRowValues({ ...newRowValues, [field.name]: e.target.value === 'true' })}
                                className="w-full bg-white border border-zinc-200 rounded px-2.5 py-1.5 text-xs focus:outline-hidden"
                              >
                                <option value="true">true</option>
                                <option value="false">false</option>
                              </select>
                            ) : field.type === 'number' ? (
                              <input 
                                type="number"
                                required={field.required}
                                step="any"
                                placeholder="0.00"
                                value={newRowValues[field.name] || ''}
                                onChange={(e) => setNewRowValues({ ...newRowValues, [field.name]: e.target.value })}
                                className="w-full bg-white border border-zinc-200 rounded px-2.5 py-1.5 text-xs focus:outline-hidden font-mono"
                              />
                            ) : field.type === 'date' ? (
                              <input 
                                type="datetime-local"
                                required={field.required}
                                value={newRowValues[field.name] || ''}
                                onChange={(e) => setNewRowValues({ ...newRowValues, [field.name]: e.target.value })}
                                className="w-full bg-white border border-zinc-200 rounded px-2.5 py-1.5 text-xs focus:outline-hidden font-mono"
                              />
                            ) : (
                              <input 
                                type="text"
                                required={field.required}
                                placeholder="Value..."
                                value={newRowValues[field.name] || ''}
                                onChange={(e) => setNewRowValues({ ...newRowValues, [field.name]: e.target.value })}
                                className="w-full bg-white border border-zinc-200 rounded px-2.5 py-1.5 text-xs focus:outline-hidden"
                              />
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="flex justify-end gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => setShowAddRowForm(false)}
                          className="px-3.5 py-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-650 rounded"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white font-medium rounded shadow-xs"
                        >
                          Submit Record
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {/* Main rows spreadsheet view */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-zinc-600">
                  <thead className="bg-zinc-50 border-b border-zinc-200 uppercase font-mono tracking-wider text-[10px] text-zinc-450 select-none">
                    <tr>
                      <th className="px-5 py-3 border-r border-zinc-200 w-24">ROW ID</th>
                      {selectedTable.fields.map(field => (
                        <th key={field.id} className="px-5 py-3 border-r border-zinc-200 font-mono">
                          <span className="font-semibold text-zinc-700 block">{field.name}</span>
                          <span className="text-[8px] font-normal text-zinc-400 font-mono">{field.type}</span>
                        </th>
                      ))}
                      <th className="px-5 py-3 text-right">Delete Action</th>
                    </tr>
                  </thead>
                  
                  <tbody className="divide-y divide-zinc-200 font-sans">
                    {selectedTable.rows.length === 0 ? (
                      <tr>
                        <td colSpan={selectedTable.fields.length + 2} className="px-5 py-10 text-center text-zinc-400">
                          <div className="max-w-xs mx-auto space-y-2">
                            <Info className="w-6 h-6 text-zinc-300 mx-auto" />
                            <p className="font-medium text-xs text-zinc-400 font-mono">Table contains no records</p>
                            <p className="text-[10px] text-zinc-400">Insert custom records above or click "Form Submit" elements on canvas to populate data.</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      selectedTable.rows.map((row, rIdx) => (
                        <tr key={row.id || rIdx} className="hover:bg-zinc-50/40 transition-colors">
                          <td className="px-5 py-3 font-mono font-semibold text-zinc-400 border-r border-zinc-100">{row.id || `row-${rIdx}`}</td>
                          {selectedTable.fields.map(field => (
                            <td key={field.name} className="px-5 py-3 font-mono text-zinc-750 border-r border-zinc-100">
                              {field.type === 'boolean' ? (
                                <span className={`font-mono font-medium ${row[field.name] ? 'text-emerald-700 bg-emerald-50 border border-emerald-100 rounded px-1.5' : 'text-zinc-500 bg-zinc-50 border border-zinc-150 rounded px-1.5'}`}>
                                  {String(row[field.name])}
                                </span>
                              ) : field.type === 'number' ? (
                                <span className="font-semibold text-zinc-900">{row[field.name]}</span>
                              ) : (
                                <span>{String(row[field.name] !== undefined ? row[field.name] : '')}</span>
                              )}
                            </td>
                          ))}
                          <td className="px-5 py-3 text-right align-middle">
                            <button
                              type="button"
                              onClick={() => onDeleteRow(selectedTable.id, rIdx)}
                              className="text-zinc-400 hover:text-rose-600 transition-colors p-1 rounded hover:bg-zinc-50"
                              title="Delete row record"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          <div className="bg-white border border-zinc-200 rounded-2xl p-10 text-center text-zinc-400 font-mono text-xs">
            No active tables found. Create a table entity in the sidebar schema.
          </div>
        )}
      </div>
    </div>
  );
}
