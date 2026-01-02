import React, { useState, useEffect } from 'react';
import { Bot, Gamepad2, Settings2, Cable, PlusCircle, X, ChevronDown, ChevronRight, Play, CheckCircle2, Save } from 'lucide-react';
import ControllerVisualizer from './components/ControllerVisualizer';
import HardwareMapper from './components/HardwareMapper';
import { ButtonMapping, ControllerButton, PRESET_ACTIONS, LightroomAction, ControllerLayout, HardwareMap, PhysicalInput } from './types';
import { useGamepad } from './hooks/useGamepad';

// Define the Electron API type
declare global {
  interface Window {
    electronAPI?: {
      saveConfig: (config: { mappings: ButtonMapping[], hardwareMap: HardwareMap }) => Promise<{ success: boolean, error?: string }>;
      onStatusUpdate: (callback: (msg: string) => void) => void;
    };
  }
}

// Standard layout defaults
const STANDARD_XBOX_MAP: Record<string, ControllerButton> = {
  'b0': ControllerButton.A,
  'b1': ControllerButton.B,
  'b2': ControllerButton.X,
  'b3': ControllerButton.Y,
  'b4': ControllerButton.LB,
  'b5': ControllerButton.RB,
  'b6': ControllerButton.LT,
  'b7': ControllerButton.RT,
  'b8': ControllerButton.SELECT,
  'b9': ControllerButton.START,
  'b10': ControllerButton.LEFT_STICK,
  'b11': ControllerButton.RIGHT_STICK,
  'b12': ControllerButton.DPAD_UP,
  'b13': ControllerButton.DPAD_DOWN,
  'b14': ControllerButton.DPAD_LEFT,
  'b15': ControllerButton.DPAD_RIGHT,
  // Axes
  'a0-': ControllerButton.LEFT_STICK_LEFT,
  'a0+': ControllerButton.LEFT_STICK_RIGHT,
  'a1-': ControllerButton.LEFT_STICK_UP,
  'a1+': ControllerButton.LEFT_STICK_DOWN,
  'a2+': ControllerButton.LT, // Analog Trigger
  'a3-': ControllerButton.RIGHT_STICK_LEFT,
  'a3+': ControllerButton.RIGHT_STICK_RIGHT,
  'a4-': ControllerButton.RIGHT_STICK_UP,
  'a4+': ControllerButton.RIGHT_STICK_DOWN,
  'a5+': ControllerButton.RT, // Analog Trigger
};

// Priority list for assigning unknown inputs
const LOGICAL_SLOT_PRIORITY = [
  ControllerButton.A, ControllerButton.B, ControllerButton.X, ControllerButton.Y,
  ControllerButton.LB, ControllerButton.RB, ControllerButton.LT, ControllerButton.RT,
  ControllerButton.DPAD_UP, ControllerButton.DPAD_DOWN, ControllerButton.DPAD_LEFT, ControllerButton.DPAD_RIGHT,
  ControllerButton.START, ControllerButton.SELECT,
  ControllerButton.LEFT_STICK_UP, ControllerButton.LEFT_STICK_DOWN, ControllerButton.LEFT_STICK_LEFT, ControllerButton.LEFT_STICK_RIGHT
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'configure' | 'calibration'>('configure');
  const [mappings, setMappings] = useState<ButtonMapping[]>([]);
  const [hardwareMap, setHardwareMap] = useState<HardwareMap>({});
  const [controllerLayout, setControllerLayout] = useState<ControllerLayout>('xbox');
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>('Ready');
  
  // New State for "Action First" workflow
  const [listeningForActionId, setListeningForActionId] = useState<string | null>(null);
  const gamepad = useGamepad();
  const [initialState, setInitialState] = useState<{ buttons: readonly GamepadButton[], axes: readonly number[] } | null>(null);

  // Grouping state
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({
      'Navigation': true,
      'Culling': true,
      'Editing': true,
      'View': true,
      'Tools': true
  });

  const toggleCategory = (cat: string) => {
      setExpandedCategories(prev => ({...prev, [cat]: !prev[cat]}));
  };

  useEffect(() => {
    if (window.electronAPI) {
      window.electronAPI.onStatusUpdate((msg) => {
        // Simple log for now, could be a console in UI
        console.log("Engine:", msg);
      });
    }
  }, []);

  // --- Input Detection Logic ---
  useEffect(() => {
    if (listeningForActionId && gamepad && initialState) {
      let detectedInput: PhysicalInput | null = null;

      // Check Buttons
      gamepad.buttons.forEach((btn, index) => {
        if (btn.pressed && !initialState.buttons[index].pressed) {
          detectedInput = { type: 'button', index };
        }
      });

      // Check Axes
      if (!detectedInput) {
        gamepad.axes.forEach((val, index) => {
          const initialVal = initialState.axes[index] || 0;
          if (Math.abs(val - initialVal) > 0.5) {
             const sign = val > 0.3 ? 1 : -1;
             detectedInput = { type: 'axis', index, value: sign };
          }
        });
      }

      if (detectedInput) {
        handleBindInput(listeningForActionId, detectedInput);
      }
    }
  }, [gamepad, listeningForActionId, initialState]);

  const startListening = (actionId: string) => {
    if (!gamepad) {
        alert("Please connect a gamepad and press a button to wake it up first.");
        return;
    }
    setInitialState({ buttons: [...gamepad.buttons], axes: [...gamepad.axes] });
    setListeningForActionId(actionId);
  };

  const cancelListening = () => {
    setListeningForActionId(null);
    setInitialState(null);
  };

  const handleBindInput = (actionId: string, input: PhysicalInput) => {
    let assignedButton: ControllerButton | null = null;

    const existingHwEntry = Object.entries(hardwareMap).find(([_, val]) => {
      const hw = val as PhysicalInput;
      return hw?.type === input.type && hw?.index === input.index && (input.type === 'button' || hw?.value === input.value);
    });

    if (existingHwEntry) {
      assignedButton = existingHwEntry[0] as ControllerButton;
    } else {
      const key = input.type === 'button' ? `b${input.index}` : `a${input.index}${input.value && input.value > 0 ? '+' : '-'}`;
      const standardMatch = STANDARD_XBOX_MAP[key];

      if (standardMatch && !hardwareMap[standardMatch]) {
        assignedButton = standardMatch;
      } else {
        assignedButton = LOGICAL_SLOT_PRIORITY.find(btn => !hardwareMap[btn]) || null;
      }

      if (assignedButton) {
        setHardwareMap(prev => ({
          ...prev,
          [assignedButton!]: input
        }));
      }
    }

    if (assignedButton) {
      const action = PRESET_ACTIONS.find(a => a.id === actionId);
      if (action) {
        setMappings(prev => {
          const clean = prev.filter(m => m.button !== assignedButton); 
          return [...clean, { button: assignedButton!, action }];
        });
      }
    } else {
      alert("No available controller slots!");
    }

    setListeningForActionId(null);
    setInitialState(null);
  };

  const handleUnbind = (actionId: string) => {
    setMappings(prev => prev.filter(m => m.action?.id !== actionId));
  };

  const handleApplyConfig = async () => {
    if (!window.electronAPI) {
      alert("This feature only works in the desktop application.");
      return;
    }

    setIsSaving(true);
    setStatusMessage("Saving & Restarting Engine...");
    
    try {
      const result = await window.electronAPI.saveConfig({ mappings, hardwareMap });
      if (result.success) {
        setStatusMessage("Active & Running");
        setTimeout(() => setStatusMessage("Ready"), 3000);
      } else {
        setStatusMessage("Error Saving");
        alert("Failed to save config: " + result.error);
      }
    } catch (e) {
      setStatusMessage("Error");
    } finally {
      setIsSaving(false);
    }
  };

  // Group actions
  const groupedActions = PRESET_ACTIONS.reduce((acc, action) => {
      if (!acc[action.category]) acc[action.category] = [];
      acc[action.category].push(action);
      return acc;
  }, {} as Record<string, LightroomAction[]>);

  const categoryOrder = ['Navigation', 'Culling', 'Editing', 'View', 'Tools'];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col md:flex-row font-sans relative">
      
      {/* Listening Modal Overlay */}
      {listeningForActionId && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-700 p-8 rounded-2xl shadow-2xl max-w-md w-full text-center animate-in fade-in zoom-in duration-200">
                <Gamepad2 className="w-16 h-16 mx-auto mb-6 text-blue-500 animate-pulse" />
                <h3 className="text-2xl font-bold text-white mb-2">Press a Button</h3>
                <p className="text-slate-400 mb-8">
                    Press any button or move any stick on your controller to bind it to:
                    <br />
                    <span className="text-emerald-400 font-bold mt-2 block text-lg">
                        {PRESET_ACTIONS.find(a => a.id === listeningForActionId)?.label}
                    </span>
                </p>
                <button 
                    onClick={cancelListening}
                    className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-medium transition-colors"
                >
                    Cancel
                </button>
            </div>
        </div>
      )}

      {/* Sidebar / Navigation */}
      <aside className="w-full md:w-64 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0">
        <div className="p-6 border-b border-slate-800 flex items-center gap-3 pt-10 md:pt-6">
          <div className="p-2 bg-blue-600 rounded-lg">
            <Gamepad2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-white leading-tight">LR Control</h1>
            <span className="text-xs text-blue-400 font-medium">Pro Edition</span>
          </div>
        </div>
        
        <nav className="p-4 space-y-2 flex-1">
          <button 
            onClick={() => setActiveTab('configure')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'configure' ? 'bg-blue-600/10 text-blue-400' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}
          >
            <Settings2 className="w-5 h-5" />
            <span className="font-medium">Configuration</span>
          </button>

          <button 
            onClick={() => setActiveTab('calibration')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'calibration' ? 'bg-blue-600/10 text-blue-400' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}
          >
            <Cable className="w-5 h-5" />
            <span className="font-medium">Calibration</span>
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800">
           <div className={`bg-slate-800/50 p-3 rounded-lg text-xs mb-4 flex items-center gap-2 ${statusMessage === 'Active & Running' ? 'text-emerald-400' : 'text-slate-500'}`}>
              <div className={`w-2 h-2 rounded-full ${statusMessage === 'Active & Running' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-600'}`}></div>
              {statusMessage}
           </div>
           
           <button 
             onClick={handleApplyConfig}
             disabled={isSaving}
             className={`w-full py-3 px-4 rounded-xl flex items-center justify-center gap-2 font-bold transition-all shadow-lg shadow-blue-900/20
               ${isSaving 
                 ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                 : 'bg-emerald-600 hover:bg-emerald-500 text-white transform hover:-translate-y-0.5'}`}
           >
             {isSaving ? (
               <Settings2 className="w-5 h-5 animate-spin" />
             ) : (
               <Play className="w-5 h-5 fill-current" />
             )}
             {isSaving ? 'Applying...' : 'Apply & Start'}
           </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden pt-8 md:pt-0">
        
        {/* Header (Contextual) */}
        <header className="h-16 border-b border-slate-800 flex items-center justify-between px-6 bg-slate-950/50 backdrop-blur-sm z-10 drag-region">
          <h2 className="text-xl font-semibold text-white">
            {activeTab === 'configure' ? 'Button Mapping' : 'Input Calibration'}
          </h2>
          <div className="flex items-center gap-4 text-sm no-drag">
             <div className="flex items-center gap-2 text-slate-400">
               <span className={`w-2 h-2 rounded-full ${mappings.length > 0 ? 'bg-emerald-500' : 'bg-slate-600'}`}></span>
               {mappings.length} actions mapped
             </div>
          </div>
        </header>

        {/* Content Scrollable */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-900/30">
          
          {activeTab === 'calibration' && (
             <div className="max-w-4xl mx-auto h-full">
                <div className="mb-6">
                   <h3 className="text-2xl font-bold text-white mb-2">Calibrate Controller</h3>
                   <p className="text-slate-400">
                      If your buttons are triggering the wrong lights on the visualizer, correct them here.
                   </p>
                </div>
                <div className="h-[600px]">
                   <HardwareMapper 
                      hardwareMap={hardwareMap} 
                      onUpdateMap={setHardwareMap} 
                      layout={controllerLayout} 
                   />
                </div>
             </div>
          )}

          {activeTab === 'configure' && (
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start h-full">
              
              {/* Left Column: Visualizer */}
              <div className="lg:col-span-5 flex flex-col gap-6 sticky top-0">
                 <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 pointer-events-none"></div>
                    
                     {/* Controller Type Toggle */}
                    <div className="flex justify-center mb-6 z-10 relative">
                        <div className="bg-slate-950 p-1 rounded-lg border border-slate-800 flex">
                            <button 
                                onClick={() => setControllerLayout('xbox')}
                                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${controllerLayout === 'xbox' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-500 hover:text-white'}`}
                            >
                                Xbox
                            </button>
                            <button 
                                onClick={() => setControllerLayout('playstation')}
                                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${controllerLayout === 'playstation' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-500 hover:text-white'}`}
                            >
                                PS
                            </button>
                        </div>
                    </div>

                    <ControllerVisualizer 
                      selectedButton={null} 
                      onSelectButton={() => {}} // Read only
                      mappedButtons={mappings.map(m => m.button)}
                      layout={controllerLayout}
                    />
                 </div>
              </div>

              {/* Right Column: Actions List */}
              <div className="lg:col-span-7 flex flex-col gap-4 h-full">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col h-full min-h-[600px]">
                  <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-3">
                    {categoryOrder.map(category => {
                        const actions = groupedActions[category];
                        if (!actions) return null;
                        const isExpanded = expandedCategories[category];

                        return (
                          <div key={category} className="mb-4">
                              <button 
                                onClick={() => toggleCategory(category)}
                                className="w-full flex items-center gap-2 text-sm font-bold text-slate-400 uppercase tracking-wider mb-2 hover:text-white transition-colors"
                              >
                                  {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                                  {category}
                              </button>
                              
                              {isExpanded && (
                                  <div className="space-y-3 pl-2">
                                    {actions.map(action => {
                                        const mappedEntry = mappings.find(m => m.action?.id === action.id);
                                        const isMapped = !!mappedEntry;
                                        
                                        let boundLabel = "---";
                                        if (isMapped) {
                                            boundLabel = mappedEntry.button;
                                            const hw = hardwareMap[mappedEntry.button];
                                            if (hw) {
                                                boundLabel += ` (${hw.type === 'button' ? 'Btn' : 'Axis'} ${hw.index})`;
                                            }
                                        }

                                        return (
                                            <div 
                                                key={action.id}
                                                className={`flex items-center justify-between p-4 rounded-xl border transition-all
                                                    ${isMapped ? 'bg-slate-800/50 border-emerald-500/30' : 'bg-slate-800/20 border-slate-800 hover:bg-slate-800/40'}
                                                `}
                                            >
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className="font-semibold text-slate-200">{action.label}</span>
                                                        {action.shortcutType === 'key' && (
                                                            <span className="text-[10px] px-1.5 py-0.5 bg-slate-900 text-slate-500 rounded border border-slate-800 font-mono">
                                                                {action.value.toUpperCase()}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-slate-500">{action.description}</p>
                                                </div>

                                                <div className="flex items-center gap-3">
                                                    {isMapped ? (
                                                        <div className="flex items-center gap-2">
                                                            <div className="px-3 py-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg text-xs font-bold border border-emerald-500/20 font-mono">
                                                                {boundLabel}
                                                            </div>
                                                            <button 
                                                                onClick={() => handleUnbind(action.id)}
                                                                className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                                                                title="Unbind"
                                                            >
                                                                <X className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <button
                                                            onClick={() => startListening(action.id)}
                                                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg transition-all shadow-lg shadow-blue-900/20 hover:scale-105 active:scale-95"
                                                        >
                                                            <PlusCircle className="w-3.5 h-3.5" /> Bind
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                  </div>
                              )}
                          </div>
                        );
                    })}
                  </div>
                </div>
              </div>

            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;