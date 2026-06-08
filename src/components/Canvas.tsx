import { useState } from 'react';
import { UIElement, ElementType, Workflow, DbTable } from '../types';
import { 
  Type, 
  Square, 
  Table, 
  FileText, 
  BarChart4, 
  Image as ImageIcon, 
  MousePointer, 
  Trash2, 
  Plus, 
  Settings, 
  ExternalLink,
  Smartphone,
  Tablet,
  Monitor,
  MoveUp,
  MoveDown,
  Info
} from 'lucide-react';

interface CanvasProps {
  elements: UIElement[];
  workflows: Workflow[];
  tables: DbTable[];
  onAddElement: (type: ElementType) => void;
  onUpdateElement: (id: string, updates: Partial<UIElement>) => void;
  onDeleteElement: (id: string) => void;
  onReorderElements: (index: number, direction: 'up' | 'down') => void;
}

export default function Canvas({
  elements,
  workflows,
  tables,
  onAddElement,
  onUpdateElement,
  onDeleteElement,
  onReorderElements,
}: CanvasProps) {
  const [selectedElementId, setSelectedElementId] = useState<string | null>(elements[0]?.id || null);
  const [previewDevice, setPreviewDevice] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');

  const selectedElement = elements.find(el => el.id === selectedElementId);

  // Helper values to style colors inside the builder
  const textSizes = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
    xl: 'text-lg',
    '2xl': 'text-xl',
    '3xl': 'text-2xl',
  };

  const buttonStyleClasses = {
    primary: 'bg-zinc-950 hover:bg-zinc-800 text-white',
    secondary: 'bg-zinc-100 hover:bg-zinc-200 text-zinc-800 border border-zinc-350',
    danger: 'bg-rose-600 hover:bg-rose-700 text-white',
    success: 'bg-emerald-600 hover:bg-emerald-700 text-white',
  };

  const getDeviceWidth = () => {
    if (previewDevice === 'mobile') return 'max-w-[370px]';
    if (previewDevice === 'tablet') return 'max-w-[640px]';
    return 'max-w-full';
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-5 gap-6 animate-fade-in" id="workspace-canvas">
      {/* 1. Elements Toolbox Palette */}
      <div className="xl:col-span-1 bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-sm h-max space-y-4">
        <div>
          <h3 className="text-sm font-semibold font-heading text-zinc-900 tracking-tight flex items-center gap-1.5">
            <MousePointer className="w-4 h-4 text-zinc-650" />
            UI Elements Pallet
          </h3>
          <p className="text-[11px] text-zinc-500 mt-0.5">Click element nodes below to append pages to your dynamic canvas stream.</p>
        </div>

        <div className="grid grid-cols-1 gap-2">
          <button
            onClick={() => onAddElement(ElementType.HEADER)}
            className="group flex items-center gap-2.5 px-3.5 py-2.5 bg-zinc-50/30 hover:bg-zinc-50 text-zinc-700 hover:text-zinc-950 text-xs text-left font-semibold border border-zinc-200 hover:border-zinc-300 rounded-xl transition-all shadow-2xs select-none"
          >
            <Type className="w-4 h-4 text-zinc-450 group-hover:text-zinc-700 transition-colors" />
            <div className="leading-tight">
              <span className="block font-semibold">Heading Banner</span>
              <span className="text-[9px] text-zinc-400 font-mono">Typography title block</span>
            </div>
          </button>

          <button
            onClick={() => onAddElement(ElementType.TEXT)}
            className="group flex items-center gap-2.5 px-3.5 py-2.5 bg-zinc-50/30 hover:bg-zinc-50 text-zinc-700 hover:text-zinc-950 text-xs text-left font-semibold border border-zinc-200 hover:border-zinc-300 rounded-xl transition-all shadow-2xs select-none"
          >
            <FileText className="w-4 h-4 text-zinc-455 group-hover:text-zinc-700 transition-colors" />
            <div className="leading-tight">
              <span className="block font-semibold">Paragraph Block</span>
              <span className="text-[9px] text-zinc-400 font-mono">Static and dynamic templates</span>
            </div>
          </button>

          <button
            onClick={() => onAddElement(ElementType.BUTTON)}
            className="group flex items-center gap-2.5 px-3.5 py-2.5 bg-zinc-50/30 hover:bg-zinc-50 text-zinc-700 hover:text-zinc-950 text-xs text-left font-semibold border border-zinc-200 hover:border-zinc-300 rounded-xl transition-all shadow-2xs select-none"
          >
            <Square className="w-4 h-4 text-zinc-450 group-hover:text-zinc-700 transition-colors" />
            <div className="leading-tight">
              <span className="block font-semibold">Action Trigger Button</span>
              <span className="text-[9px] text-zinc-400 font-mono">Wired visual automations</span>
            </div>
          </button>

          <button
            onClick={() => onAddElement(ElementType.INPUT)}
            className="group flex items-center gap-2.5 px-3.5 py-2.5 bg-zinc-50/30 hover:bg-zinc-50 text-zinc-700 hover:text-zinc-950 text-xs text-left font-semibold border border-zinc-200 hover:border-zinc-300 rounded-xl transition-all shadow-2xs select-none"
          >
            <FileText className="w-4 h-4 text-zinc-455 group-hover:text-zinc-700 transition-colors" />
            <div className="leading-tight">
              <span className="block font-semibold">Form Input Interface</span>
              <span className="text-[9px] text-zinc-400 font-mono">Dynamic text inputs capturing</span>
            </div>
          </button>

          <button
            onClick={() => onAddElement(ElementType.TABLE)}
            className="group flex items-center gap-2.5 px-3.5 py-2.5 bg-zinc-50/30 hover:bg-zinc-50 text-zinc-700 hover:text-zinc-950 text-xs text-left font-semibold border border-zinc-200 hover:border-zinc-300 rounded-xl transition-all shadow-2xs select-none"
          >
            <Table className="w-4 h-4 text-zinc-450 group-hover:text-zinc-700 transition-colors" />
            <div className="leading-tight">
              <span className="block font-semibold">Data Table Grid</span>
              <span className="text-[9px] text-zinc-400 font-mono">Spreadsheet rows visual binder</span>
            </div>
          </button>

          <button
            onClick={() => onAddElement(ElementType.METRIC)}
            className="group flex items-center gap-2.5 px-3.5 py-2.5 bg-zinc-50/30 hover:bg-zinc-50 text-zinc-700 hover:text-zinc-950 text-xs text-left font-semibold border border-zinc-200 hover:border-zinc-300 rounded-xl transition-all shadow-2xs select-none"
          >
            <BarChart4 className="w-4 h-4 text-zinc-450 group-hover:text-zinc-700 transition-colors" />
            <div className="leading-tight">
              <span className="block font-semibold">High-Grade KPI Indicator</span>
              <span className="text-[9px] text-zinc-400 font-mono">Dynamically computes totals</span>
            </div>
          </button>

          <button
            onClick={() => onAddElement(ElementType.IMAGE)}
            className="group flex items-center gap-2.5 px-3.5 py-2.5 bg-zinc-50/30 hover:bg-zinc-50 text-zinc-700 hover:text-zinc-950 text-xs text-left font-semibold border border-zinc-200 hover:border-zinc-300 rounded-xl transition-all shadow-2xs select-none"
          >
            <ImageIcon className="w-4 h-4 text-zinc-450 group-hover:text-zinc-700 transition-colors" />
            <div className="leading-tight">
              <span className="block font-semibold">Image Banner Media</span>
              <span className="text-[9px] text-zinc-400 font-mono">Rich URL media frames</span>
            </div>
          </button>

          <button
            onClick={() => onAddElement(ElementType.FORM)}
            className="group flex items-center gap-2.5 px-3.5 py-2.5 bg-zinc-50/30 hover:bg-zinc-50 text-zinc-700 hover:text-zinc-950 text-xs text-left font-semibold border border-zinc-200 hover:border-zinc-300 rounded-xl transition-all shadow-2xs select-none"
          >
            <FileText className="w-4 h-4 text-zinc-455 group-hover:text-zinc-700 transition-colors" />
            <div className="leading-tight">
              <span className="block font-semibold">Structured Data Form</span>
              <span className="text-[9px] text-zinc-400 font-mono">Submit blocks to database</span>
            </div>
          </button>
        </div>
      </div>

      {/* 2. Interactive Canvas Board Area */}
      <div className="xl:col-span-3 space-y-4">
        {/* Device preview toolbar */}
        <div className="flex justify-between items-center bg-white border border-zinc-200/85 px-5 py-3 rounded-2xl shadow-xs">
          <div className="flex gap-2 text-zinc-500 font-semibold select-none text-xs items-center">
            <Settings className="w-4 text-zinc-400" />
            <span>Interactive Platform Simulation Frame</span>
          </div>

          <div className="flex gap-1.5 border border-zinc-200 rounded-lg p-0.5 bg-zinc-50">
            <button 
              onClick={() => setPreviewDevice('mobile')}
              className={`p-1.5 rounded transition-all ${previewDevice === 'mobile' ? 'bg-white text-zinc-950 shadow-xs' : 'text-zinc-400 hover:text-zinc-700'}`}
              title="Mobile Mock Preview"
            >
              <Smartphone className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setPreviewDevice('tablet')}
              className={`p-1.5 rounded transition-all ${previewDevice === 'tablet' ? 'bg-white text-zinc-950 shadow-xs' : 'text-zinc-400 hover:text-zinc-700'}`}
              title="Tablet Mock Preview"
            >
              <Tablet className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setPreviewDevice('desktop')}
              className={`p-1.5 rounded transition-all ${previewDevice === 'desktop' ? 'bg-white text-zinc-950 shadow-xs' : 'text-zinc-400 hover:text-zinc-700'}`}
              title="Desktop Mock Preview"
            >
              <Monitor className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* The Viewport Container representing browser/device frame */}
        <div className="bg-zinc-100/60 border border-zinc-200/80 rounded-3xl p-6 min-h-[500px] flex items-start justify-center transition-all">
          <div className={`w-full bg-white border border-zinc-200/90 shadow-xl rounded-2xl overflow-hidden min-h-[440px] transition-all flex flex-col ${getDeviceWidth()}`}>
            
            {/* Safari/Browser Headbar decoration */}
            <div className="px-4 py-3 bg-zinc-50/80 backdrop-blur-xs border-b border-zinc-200 flex items-center justify-between pointer-events-none select-none shrink-0 animate-fade-in">
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-zinc-250" />
                <div className="w-2.5 h-2.5 rounded-full bg-zinc-250" />
                <div className="w-2.5 h-2.5 rounded-full bg-zinc-250" />
              </div>
              <div className="text-[10px] font-mono text-zinc-450 bg-white border border-zinc-200 rounded px-5 py-0.5 truncate max-w-sm">
                https://my-no-code-app.no-code.page/preview
              </div>
              <div className="w-8" />
            </div>

            {/* Canvas dynamic elements listing drop-zone */}
            <div className="flex-1 p-6 space-y-5 overflow-y-auto">
              {elements.length === 0 ? (
                <div className="h-full border-2 border-dashed border-zinc-200 rounded-xl flex flex-col items-center justify-center text-center p-8 text-zinc-400 font-sans mt-10">
                  <Plus className="w-8 h-8 text-zinc-300 mb-2 animate-bounce" />
                  <span className="font-semibold text-xs text-zinc-500">Workspace page canvas is empty</span>
                  <span className="text-[10px] text-zinc-400 max-w-[200px] mt-1">Pick and append styled elements from the Palette Toolbox to design interfaces.</span>
                </div>
              ) : (
                elements.map((el, index) => {
                  const isSelected = selectedElementId === el.id;
                  
                  return (
                    <div
                      key={el.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedElementId(el.id);
                      }}
                      className={`relative group border p-4.5 rounded-2xl transition-all duration-200 cursor-pointer ${
                        isSelected 
                          ? 'border-zinc-900 bg-zinc-50/30 shadow-md ring-1 ring-zinc-950/2' 
                          : 'border-zinc-200/80 hover:border-zinc-300 hover:bg-zinc-50/20'
                      }`}
                    >
                      {/* Active controller badge bar */}
                      <div className="absolute -top-3.5 right-4 hidden group-hover:flex items-center gap-1.5 bg-zinc-900 text-white text-[10px] border border-zinc-800 px-2.5 py-1 rounded-full shadow-md z-10 transition-all font-mono select-none">
                        <span className="font-semibold text-zinc-300">[{el.type}] Node</span>
                        
                        {/* Selector Controls for layout shifting */}
                        <div className="flex border-l border-zinc-700 pl-1.5 ml-1.5 gap-0.5">
                          <button 
                            disabled={index === 0} 
                            onClick={(e) => { e.stopPropagation(); onReorderElements(index, 'up'); }}
                            className="hover:text-emerald-400 p-0.5 z-20"
                            title="Shift Node Up"
                          >
                            <MoveUp className="w-3" />
                          </button>
                          <button 
                            disabled={index === elements.length - 1} 
                            onClick={(e) => { e.stopPropagation(); onReorderElements(index, 'down'); }}
                            className="hover:text-emerald-400 p-0.5 z-20"
                            title="Shift Node Down"
                          >
                            <MoveDown className="w-3" />
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); onDeleteElement(el.id); if (selectedElementId === el.id) setSelectedElementId(null); }}
                            className="text-rose-400 hover:text-rose-600 p-0.5 z-20"
                            title="Dismantle element"
                          >
                            <Trash2 className="w-3" />
                          </button>
                        </div>
                      </div>

                      {/* Canvas Elements actual renderer */}
                      {el.type === ElementType.HEADER && (
                        <h2 className={`font-heading font-bold text-zinc-900 tracking-tight leading-snug w-full text-${el.properties.align || 'left'} text-${el.properties.fontSize || '2xl'}`} style={{ color: el.properties.textColor }}>
                          {el.properties.content || 'Untitled Header Title'}
                        </h2>
                      )}

                      {el.type === ElementType.TEXT && (
                        <p className={`font-sans text-zinc-650 leading-relaxed font-normal text-${el.properties.align || 'left'} text-${el.properties.fontSize || 'md'}`} style={{ color: el.properties.textColor }}>
                          {el.properties.content || 'Your paragraph description contents printed here...'}
                        </p>
                      )}

                      {el.type === ElementType.BUTTON && (
                        <div className={`w-full text-${el.properties.align || 'left'}`}>
                          <button className={`px-4.5 py-2 rounded-xl text-xs font-semibold leading-none text-center shadow-2xs font-heading tracking-wide cursor-not-allowed ${buttonStyleClasses[el.properties.buttonStyle || 'primary']}`}>
                            {el.label || 'Submit Trigger'}
                          </button>
                          {el.workflowId && (
                            <span className="block mt-1.5 font-mono text-[9px] text-amber-600">⚡ Workflow attached</span>
                          )}
                        </div>
                      )}

                      {el.type === ElementType.INPUT && (
                        <div className="space-y-1 w-full font-sans">
                          <label className="text-[11px] font-semibold text-zinc-650 block">{el.label || 'Input Field Label'}</label>
                          <input 
                            type="text"
                            disabled
                            placeholder={el.properties.placeholder || 'Enter coordinates...'}
                            className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs focus:outline-hidden"
                          />
                        </div>
                      )}

                      {el.type === ElementType.TABLE && (
                        <div className="space-y-2 border border-zinc-150 rounded-2xl p-4 bg-zinc-50/50 w-full font-sans overflow-hidden">
                          <div className="flex justify-between items-center font-heading">
                            <span className="text-xs font-bold text-zinc-900 flex items-center gap-1.5">
                              <Table className="w-3.5 h-3.5 text-zinc-400" />
                              Synced View: <code className="bg-zinc-100 px-1 py-0.5 rounded text-[10px] font-mono">{tables.find(t => t.id === el.properties.tableSource)?.name || 'Users'}</code>
                            </span>
                            <span className="text-[10px] text-zinc-400 font-mono">Live dynamic bind</span>
                          </div>

                          <div className="bg-white border rounded-xl overflow-hidden shadow-2xs">
                            <table className="w-full border-collapse text-left text-[11px]">
                              <thead className="bg-zinc-50 border-b text-zinc-400 uppercase font-mono tracking-wider text-[9px]">
                                <tr>
                                  <th className="px-3 py-2">ID</th>
                                  <th className="px-3 py-2">Details</th>
                                  <th className="px-3 py-2">Value</th>
                                </tr>
                              </thead>
                              <tbody>
                                <tr>
                                  <td className="px-3 py-2 font-mono text-zinc-400">#901</td>
                                  <td className="px-3 py-2 font-semibold">Row Record Placeholder A</td>
                                  <td className="px-3 py-2 text-zinc-500">Mock entry</td>
                                </tr>
                                <tr className="border-t">
                                  <td className="px-3 py-2 font-mono text-zinc-400">#902</td>
                                  <td className="px-3 py-2 font-semibold">Row Record Placeholder B</td>
                                  <td className="px-3 py-2 text-zinc-500">Mock entry</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}

                      {el.type === ElementType.METRIC && (
                        <div className="bg-zinc-50 border border-zinc-250 rounded-2xl p-4 shadow-2xs flex items-center justify-between w-full font-sans">
                          <div className="space-y-0.5">
                            <span className="text-[10px] font-mono text-zinc-450 uppercase tracking-widest">{el.properties.metricLabel || 'Active Metrics Factor'}</span>
                            <h3 className="text-2xl font-bold font-heading text-zinc-900">{el.properties.metricValue || '1,248'}</h3>
                          </div>
                          <div className="text-[10px] bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded border border-emerald-100 font-mono font-semibold select-none">
                            STATIC VALUE
                          </div>
                        </div>
                      )}

                      {el.type === ElementType.IMAGE && (
                        <div className="w-full overflow-hidden rounded-2xl border bg-zinc-50 justify-center flex select-none">
                          <img 
                            src={el.properties.imageUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=60'} 
                            alt="No-Code Media placeholder"
                            referrerPolicy="no-referrer"
                            className="w-full max-h-[180px] object-cover hover:scale-[1.02] transition-transform duration-500"
                          />
                        </div>
                      )}

                      {el.type === ElementType.FORM && (
                        <div className="border border-zinc-200 rounded-2xl p-4 w-full bg-zinc-50/50 space-y-3 font-sans">
                          <span className="text-[10px] font-mono uppercase text-zinc-400 block font-semibold mb-1">
                            Binded Submission Form → {tables.find(t => t.id === el.properties.bindTable)?.name || 'Users'}
                          </span>
                          
                          <div className="space-y-2">
                            <div className="space-y-1">
                              <label className="text-[10px] text-zinc-500 block font-mono">Field #1 Input</label>
                              <input type="text" disabled placeholder="Text value..." className="w-full bg-white border border-zinc-200 p-1.5 text-xs rounded-lg" />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] text-zinc-500 block font-mono">Field #2 Input</label>
                              <input type="text" disabled placeholder="Value..." className="w-full bg-white border border-zinc-200 p-1.5 text-xs rounded-lg" />
                            </div>
                          </div>
                          <button className="px-3.5 py-1.5 bg-zinc-950 text-white font-medium text-xs rounded-lg w-full cursor-not-allowed">
                            Submit Form
                          </button>
                        </div>
                      )}

                    </div>
                  );
                })
              )}
            </div>

          </div>
        </div>
      </div>

      {/* 3. Style Properties Editor Panel */}
      <div className="xl:col-span-1 bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-sm h-max">
        {selectedElement ? (
          <div className="space-y-5 animate-fade-in">
            <div className="border-b border-zinc-150 pb-3">
              <span className="text-[10px] font-mono uppercase text-zinc-400 font-extrabold tracking-wider">Element Properties</span>
              <h4 className="text-sm font-heading font-bold text-zinc-900 mt-0.5">Style & Automation</h4>
            </div>

            {/* Content Field attributes if text is there */}
            {(selectedElement.type === ElementType.HEADER || selectedElement.type === ElementType.TEXT) && (
              <div className="space-y-1 font-sans">
                <label className="text-xs text-zinc-650 block font-semibold hover:text-zinc-855 transition-colors">Text Content Value</label>
                <textarea
                  rows={4}
                  value={selectedElement.properties.content || ''}
                  onChange={(e) => onUpdateElement(selectedElement.id, {
                    properties: { ...selectedElement.properties, content: e.target.value }
                  })}
                  className="w-full bg-zinc-50/50 hover:bg-zinc-50 focus:bg-white border border-zinc-200 focus:border-zinc-900 rounded-xl px-3 py-2 text-xs focus:outline-hidden leading-relaxed transition-all"
                />
              </div>
            )}

            {/* Typography scale config */}
            {(selectedElement.type === ElementType.HEADER || selectedElement.type === ElementType.TEXT) && (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-zinc-650 block font-medium">Text Scale</label>
                  <select
                    value={selectedElement.properties.fontSize || 'md'}
                    onChange={(e) => onUpdateElement(selectedElement.id, {
                      properties: { ...selectedElement.properties, fontSize: e.target.value as any }
                    })}
                    className="w-full bg-white border border-zinc-200 rounded p-1.5 text-xs focus:outline-hidden"
                  >
                    <option value="sm">Small</option>
                    <option value="md">Base</option>
                    <option value="lg">Heading Lg</option>
                    <option value="xl">Display Xl</option>
                    <option value="2xl">Hero 2Xl</option>
                    <option value="3xl">Hero 3Xl</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-zinc-650 block font-medium">Alignment</label>
                  <select
                    value={selectedElement.properties.align || 'left'}
                    onChange={(e) => onUpdateElement(selectedElement.id, {
                      properties: { ...selectedElement.properties, align: e.target.value as any }
                    })}
                    className="w-full bg-white border border-zinc-200 rounded p-1.5 text-xs focus:outline-hidden"
                  >
                    <option value="left">Left</option>
                    <option value="center">Centered</option>
                    <option value="right">Right</option>
                  </select>
                </div>
              </div>
            )}

            {/* Label properties for Inputs & Buttons */}
            {(selectedElement.type === ElementType.BUTTON || selectedElement.type === ElementType.INPUT) && (
              <div className="space-y-1">
                <label className="text-xs text-zinc-650 block font-medium">Display Title/Label</label>
                <input 
                  type="text"
                  value={selectedElement.label || ''}
                  onChange={(e) => onUpdateElement(selectedElement.id, { label: e.target.value })}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded px-2.5 py-1.5 text-xs focus:outline-hidden"
                />
              </div>
            )}

            {/* Specific placeholder configuration */}
            {selectedElement.type === ElementType.INPUT && (
              <div className="space-y-1">
                <label className="text-xs text-zinc-650 block font-medium">Placeholder Text</label>
                <input 
                  type="text"
                  value={selectedElement.properties.placeholder || ''}
                  onChange={(e) => onUpdateElement(selectedElement.id, {
                    properties: { ...selectedElement.properties, placeholder: e.target.value }
                  })}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded px-2.5 py-1.5 text-xs focus:outline-hidden"
                />
              </div>
            )}

            {/* Button Theme customization */}
            {selectedElement.type === ElementType.BUTTON && (
              <div className="space-y-1">
                <label className="text-xs text-zinc-650 block font-medium">Button Color Style</label>
                <select
                  value={selectedElement.properties.buttonStyle || 'primary'}
                  onChange={(e) => onUpdateElement(selectedElement.id, {
                    properties: { ...selectedElement.properties, buttonStyle: e.target.value as any }
                  })}
                  className="w-full bg-white border border-zinc-200 rounded p-1.5 text-xs focus:outline-hidden"
                >
                  <option value="primary">Slate Obsidian (Dark)</option>
                  <option value="secondary">Soft Ash (Light)</option>
                  <option value="danger">Crimson Blast (Danger)</option>
                  <option value="success">Verdant Field (Success)</option>
                </select>
              </div>
            )}

            {/* Workflow connector selector on click of buttons */}
            {selectedElement.type === ElementType.BUTTON && (
              <div className="space-y-1.5 bg-amber-50 border border-amber-200/60 rounded-xl p-3">
                <label className="text-xs text-amber-800 block font-semibold">Workflow trigger mapping</label>
                <select
                  value={selectedElement.workflowId || ''}
                  onChange={(e) => onUpdateElement(selectedElement.id, { workflowId: e.target.value || undefined })}
                  className="w-full bg-white border border-zinc-200 rounded p-1.5 text-xs focus:outline-hidden text-zinc-800 font-mono font-medium"
                >
                  <option value="">No workflow linked</option>
                  {workflows.map(wf => (
                    <option key={wf.id} value={wf.id}>
                      ⚡ {wf.name}
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-amber-700/80 leading-relaxed font-sans">
                  Wiring a visual workbook here allows serverless logic to ignite immediately on client click.
                </p>
              </div>
            )}

            {/* Database Table view data binder trigger for custom Table elements */}
            {selectedElement.type === ElementType.TABLE && (
              <div className="space-y-1.5 bg-indigo-50 border border-indigo-200/60 rounded-xl p-3">
                <label className="text-xs text-indigo-800 block font-semibold">Wired spreadsheet source</label>
                <select
                  value={selectedElement.properties.tableSource || ''}
                  onChange={(e) => onUpdateElement(selectedElement.id, {
                    properties: { ...selectedElement.properties, tableSource: e.target.value }
                  })}
                  className="w-full bg-white border border-zinc-200 rounded p-1.5 text-xs focus:outline-hidden text-zinc-800 font-mono font-medium"
                >
                  <option value="">Choose DB Table...</option>
                  {tables.map(table => (
                    <option key={table.id} value={table.id}>
                      🗄️ {table.name} ({table.rows.length} rows)
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-indigo-700/80 leading-relaxed font-sans">
                  The client data table automatically synchronizes its visual layout whenever database records increase inside selected schemas.
                </p>
              </div>
            )}

            {/* Bind Submission Form target Database */}
            {selectedElement.type === ElementType.FORM && (
              <div className="space-y-1.5 bg-indigo-50 border border-indigo-200/60 rounded-xl p-3">
                <label className="text-xs text-indigo-800 block font-semibold">Submit target Database</label>
                <select
                  value={selectedElement.properties.bindTable || ''}
                  onChange={(e) => onUpdateElement(selectedElement.id, {
                    properties: { ...selectedElement.properties, bindTable: e.target.value }
                  })}
                  className="w-full bg-white border border-zinc-200 rounded p-1.5 text-xs focus:outline-hidden text-zinc-800 font-mono font-medium"
                >
                  <option value="">Choose DB Table Target...</option>
                  {tables.map(table => (
                    <option key={table.id} value={table.id}>
                      🗄️ {table.name}
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-indigo-700/80 leading-relaxed font-sans">
                  The form container maps values from inputs and posts them to selected tables inside live tenant databases.
                </p>
              </div>
            )}

            {/* Custom KPI indicators metric customization */}
            {selectedElement.type === ElementType.METRIC && (
              <div className="space-y-3.5 bg-zinc-50 border border-zinc-200 rounded-xl p-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-700 block">Metric Title Label</label>
                  <input 
                    type="text"
                    value={selectedElement.properties.metricLabel || ''}
                    onChange={(e) => onUpdateElement(selectedElement.id, {
                      properties: { ...selectedElement.properties, metricLabel: e.target.value }
                    })}
                    className="w-full bg-white border border-zinc-200 rounded px-2 py-1 text-xs focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-700 block">Metric Display Value</label>
                  <input 
                    type="text"
                    value={selectedElement.properties.metricValue || ''}
                    onChange={(e) => onUpdateElement(selectedElement.id, {
                      properties: { ...selectedElement.properties, metricValue: e.target.value }
                    })}
                    className="w-full bg-white border border-zinc-200 rounded px-2 py-1 text-xs focus:outline-hidden"
                  />
                </div>
              </div>
            )}

            {/* Custom image URL values */}
            {selectedElement.type === ElementType.IMAGE && (
              <div className="space-y-1.5 bg-zinc-50 border border-zinc-200 rounded-xl p-3 font-sans">
                <label className="text-xs text-zinc-650 block font-medium">Image Banner URL link</label>
                <input 
                  type="text"
                  value={selectedElement.properties.imageUrl || ''}
                  onChange={(e) => onUpdateElement(selectedElement.id, {
                    properties: { ...selectedElement.properties, imageUrl: e.target.value }
                  })}
                  className="w-full bg-white border border-zinc-200 rounded px-2 py-1 text-xs focus:outline-hidden font-mono"
                />
                <p className="text-[9px] text-zinc-400">Provide an image asset web destination.</p>
              </div>
            )}

            {/* Node identifier tag details */}
            <div className="pt-2 border-t border-zinc-100 flex justify-between text-[10px] font-mono text-zinc-400 select-all">
              <span>Node ID Code:</span>
              <span className="font-semibold">{selectedElement.id}</span>
            </div>

          </div>
        ) : (
          <div className="text-center p-5 text-zinc-400 font-sans text-xs">
            <Info className="w-5 h-5 text-zinc-300 mx-auto mb-1" />
            <p>Select any canvas element to customize alignments, content bindings, and actions.</p>
          </div>
        )}
      </div>
    </div>
  );
}
