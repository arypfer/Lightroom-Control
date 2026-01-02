import React, { useState, useEffect } from 'react';
import { ControllerButton, HardwareMap, PhysicalInput } from '../types';
import { useGamepad } from '../hooks/useGamepad';
import { CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';

interface HardwareMapperProps {
  hardwareMap: HardwareMap;
  onUpdateMap: (map: HardwareMap) => void;
  layout: 'xbox' | 'playstation';
}

const ORDERED_BUTTONS = [
  ControllerButton.A, ControllerButton.B, ControllerButton.X, ControllerButton.Y,
  ControllerButton.LB, ControllerButton.RB, ControllerButton.LT, ControllerButton.RT,
  ControllerButton.START, ControllerButton.SELECT, ControllerButton.GUIDE,
  ControllerButton.LEFT_STICK, ControllerButton.RIGHT_STICK,
  ControllerButton.DPAD_UP, ControllerButton.DPAD_DOWN, ControllerButton.DPAD_LEFT, ControllerButton.DPAD_RIGHT,
  ControllerButton.LEFT_STICK_UP, ControllerButton.LEFT_STICK_DOWN, ControllerButton.LEFT_STICK_LEFT, ControllerButton.LEFT_STICK_RIGHT,
  ControllerButton.RIGHT_STICK_UP, ControllerButton.RIGHT_STICK_DOWN, ControllerButton.RIGHT_STICK_LEFT, ControllerButton.RIGHT_STICK_RIGHT,
];

const HardwareMapper: React.FC<HardwareMapperProps> = ({ hardwareMap, onUpdateMap, layout }) => {
  const gamepad = useGamepad();
  const [listeningFor, setListeningFor] = useState<ControllerButton | null>(null);
  const [initialState, setInitialState] = useState<{ buttons: readonly GamepadButton[], axes: readonly number[] } | null>(null);

  useEffect(() => {
    if (listeningFor && gamepad && initialState) {
      // Check for button presses
      gamepad.buttons.forEach((btn, index) => {
        if (btn.pressed && !initialState.buttons[index].pressed) {
          bindInput(listeningFor, { type: 'button', index });
        }
      });

      // Check for axis movements (threshold 0.5)
      gamepad.axes.forEach((val, index) => {
        const initialVal = initialState.axes[index] || 0;
        if (Math.abs(val - initialVal) > 0.5) {
           // Determine direction
           const sign = val > 0.3 ? 1 : -1;
           bindInput(listeningFor, { type: 'axis', index, value: sign });
        }
      });
    }
  }, [gamepad, listeningFor, initialState]);

  const startListening = (btn: ControllerButton) => {
    if (!gamepad) return;
    setInitialState({ buttons: [...gamepad.buttons], axes: [...gamepad.axes] });
    setListeningFor(btn);
  };

  const bindInput = (btn: ControllerButton, input: PhysicalInput) => {
    onUpdateMap({
      ...hardwareMap,
      [btn]: input
    });
    setListeningFor(null);
    setInitialState(null);
  };

  const getButtonLabel = (btn: ControllerButton) => {
    // Re-use logic or simplify for list view
    return btn.replace('DPAD_', 'D-Pad ').replace('LEFT_STICK_', 'L-Stick ').replace('RIGHT_STICK_', 'R-Stick ');
  };

  if (!gamepad) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-400 p-8 border-2 border-dashed border-slate-800 rounded-xl bg-slate-900/50">
        <AlertCircle className="w-12 h-12 mb-4 text-amber-500" />
        <h3 className="text-xl font-bold text-white mb-2">No Gamepad Detected</h3>
        <p className="text-center max-w-md">
          Please connect your USB controller and press a button to wake it up. 
          If connected, try refreshing the page or checking your browser permissions.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 shadow-xl h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
           <h3 className="text-lg font-bold text-white flex items-center gap-2">
             <RefreshCw className="w-5 h-5 text-blue-500" /> Hardware Calibration
           </h3>
           <p className="text-xs text-slate-400 mt-1">
             Detected: <span className="text-emerald-400 font-mono">{gamepad.id}</span>
           </p>
        </div>
        <div className="text-right">
             <button 
               onClick={() => onUpdateMap({})}
               className="text-xs text-red-400 hover:text-red-300 underline"
             >
               Reset All Bindings
             </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {ORDERED_BUTTONS.map(btn => {
            const isBound = !!hardwareMap[btn];
            const isListening = listeningFor === btn;
            const mapping = hardwareMap[btn];

            return (
              <div 
                key={btn}
                className={`flex items-center justify-between p-3 rounded-lg border transition-all
                  ${isListening ? 'bg-blue-600/20 border-blue-500 animate-pulse' : 'bg-slate-800 border-slate-700'}
                  ${isBound ? 'border-emerald-500/30' : ''}
                `}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded flex items-center justify-center text-xs font-bold
                     ${isBound ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-slate-400'}
                  `}>
                    {isBound ? <CheckCircle2 className="w-4 h-4"/> : btn.substring(0,2)}
                  </div>
                  <div>
                    <span className="text-sm font-medium text-slate-200">{getButtonLabel(btn)}</span>
                    <div className="text-xs text-slate-500 font-mono">
                      {isBound 
                        ? `${mapping?.type === 'axis' ? 'Axis' : 'Btn'} ${mapping?.index} ${mapping?.value ? (mapping.value > 0 ? '+' : '-') : ''}`
                        : 'Default (Auto)'}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => startListening(btn)}
                  disabled={!!listeningFor && !isListening}
                  className={`px-3 py-1.5 rounded text-xs font-bold transition-colors
                    ${isListening 
                       ? 'bg-blue-500 text-white' 
                       : isBound 
                         ? 'bg-slate-700 hover:bg-slate-600 text-emerald-400' 
                         : 'bg-slate-700 hover:bg-slate-600 text-slate-300'}
                  `}
                >
                  {isListening ? 'Press It...' : 'Bind'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
      
      {listeningFor && (
        <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/50 rounded-lg text-center text-blue-200 text-sm animate-pulse">
           Press the physical button/stick for <strong>{listeningFor}</strong> on your controller now...
        </div>
      )}
    </div>
  );
};

export default HardwareMapper;