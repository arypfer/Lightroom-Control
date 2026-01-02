import React from 'react';
import { ControllerButton, ControllerLayout } from '../types';

interface ControllerVisualizerProps {
  selectedButton: ControllerButton | null;
  onSelectButton: (btn: ControllerButton) => void;
  mappedButtons: ControllerButton[];
  layout: ControllerLayout;
}

const ControllerVisualizer: React.FC<ControllerVisualizerProps> = ({ selectedButton, onSelectButton, mappedButtons, layout }) => {
  
  const getButtonColor = (btn: ControllerButton) => {
    if (selectedButton === btn) return "#3b82f6"; // Blue-500
    if (mappedButtons.includes(btn)) return "#10b981"; // Emerald-500
    return "#334155"; // Slate-700
  };

  const getButtonLabel = (btn: ControllerButton) => {
    if (layout === 'playstation') {
        switch(btn) {
            case ControllerButton.A: return "×";
            case ControllerButton.B: return "○";
            case ControllerButton.X: return "□";
            case ControllerButton.Y: return "△";
            case ControllerButton.LB: return "L1";
            case ControllerButton.RB: return "R1";
            case ControllerButton.LT: return "L2";
            case ControllerButton.RT: return "R2";
            case ControllerButton.SELECT: return "SHARE";
            case ControllerButton.START: return "OPTS";
            case ControllerButton.GUIDE: return "PS";
            case ControllerButton.LEFT_STICK: return "L3";
            case ControllerButton.RIGHT_STICK: return "R3";
            default: return "";
        }
    } else {
        // Xbox defaults
        switch(btn) {
            case ControllerButton.A: return "A";
            case ControllerButton.B: return "B";
            case ControllerButton.X: return "X";
            case ControllerButton.Y: return "Y";
            case ControllerButton.LB: return "LB";
            case ControllerButton.RB: return "RB";
            case ControllerButton.LT: return "LT";
            case ControllerButton.RT: return "RT";
            case ControllerButton.SELECT: return "VIEW";
            case ControllerButton.START: return "MENU";
            case ControllerButton.GUIDE: return "GUIDE";
            case ControllerButton.LEFT_STICK: return "LS";
            case ControllerButton.RIGHT_STICK: return "RS";
            default: return "";
        }
    }
  };

  const ButtonCircle = ({ cx, cy, btn, color }: { cx: number, cy: number, btn: ControllerButton, color?: string }) => {
    const label = getButtonLabel(btn);
    // PS Colors
    let labelColor = "white";
    if (layout === 'playstation') {
        if (btn === ControllerButton.A) labelColor = "#a0aec0"; // Cross
        if (btn === ControllerButton.B) labelColor = "#f87171"; // Circle Red
        if (btn === ControllerButton.X) labelColor = "#f472b6"; // Square Pink
        if (btn === ControllerButton.Y) labelColor = "#4ade80"; // Triangle Green
    }
    // Xbox Colors
    if (layout === 'xbox') {
         if (btn === ControllerButton.A) labelColor = "#4ade80"; // A Green
         if (btn === ControllerButton.B) labelColor = "#f87171"; // B Red
         if (btn === ControllerButton.X) labelColor = "#60a5fa"; // X Blue
         if (btn === ControllerButton.Y) labelColor = "#facc15"; // Y Yellow
    }

    if (selectedButton === btn || mappedButtons.includes(btn)) {
        labelColor = "white";
    }

    return (
        <g onClick={() => onSelectButton(btn)} className="cursor-pointer hover:opacity-80 transition-opacity">
        <circle cx={cx} cy={cy} r="18" fill={getButtonColor(btn)} stroke="#1e293b" strokeWidth="2" />
        <text x={cx} y={cy} dy="5" textAnchor="middle" fill={labelColor} fontSize="14" fontWeight="bold" pointerEvents="none" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>{label}</text>
        </g>
    );
  };

  const DPadPath = ({ d, btn }: { d: string, btn: ControllerButton }) => (
    <path 
      d={d} 
      fill={getButtonColor(btn)} 
      stroke="#1e293b" 
      strokeWidth="2" 
      onClick={() => onSelectButton(btn)}
      className="cursor-pointer hover:opacity-80 transition-opacity"
    />
  );

  const StickGroup = ({ cx, cy, btnCenter, btnUp, btnDown, btnLeft, btnRight }: { cx: number, cy: number, btnCenter: ControllerButton, btnUp: ControllerButton, btnDown: ControllerButton, btnLeft: ControllerButton, btnRight: ControllerButton }) => {
    return (
      <g transform={`translate(${cx}, ${cy})`}>
        {/* Base Circle */}
        <circle cx="0" cy="0" r="32" fill="#1e293b" stroke="#475569" strokeWidth="2" />
        
        {/* Direction Arrows */}
        {/* Up */}
        <path d="M -8 -36 L 8 -36 L 0 -48 Z" fill={getButtonColor(btnUp)} onClick={() => onSelectButton(btnUp)} className="cursor-pointer hover:opacity-80"/>
        
        {/* Down */}
        <path d="M -8 36 L 8 36 L 0 48 Z" fill={getButtonColor(btnDown)} onClick={() => onSelectButton(btnDown)} className="cursor-pointer hover:opacity-80"/>
        
        {/* Left */}
        <path d="M -36 -8 L -36 8 L -48 0 Z" fill={getButtonColor(btnLeft)} onClick={() => onSelectButton(btnLeft)} className="cursor-pointer hover:opacity-80"/>
        
        {/* Right */}
        <path d="M 36 -8 L 36 8 L 48 0 Z" fill={getButtonColor(btnRight)} onClick={() => onSelectButton(btnRight)} className="cursor-pointer hover:opacity-80"/>

        {/* Center Stick (Click) */}
        <g onClick={() => onSelectButton(btnCenter)} className="cursor-pointer hover:opacity-80 transition-opacity group">
           <circle cx="0" cy="0" r="20" fill={getButtonColor(btnCenter)} stroke="#334155" strokeWidth="2" />
           <text x="0" y="4" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold" pointerEvents="none">{getButtonLabel(btnCenter)}</text>
        </g>
      </g>
    );
  };

  const ShoulderRect = ({ x, y, width, height, btn }: { x: number, y: number, width: number, height: number, btn: ControllerButton }) => (
     <g onClick={() => onSelectButton(btn)} className="cursor-pointer hover:opacity-80 transition-opacity">
       <rect x={x} y={y} width={width} height={height} rx="5" fill={getButtonColor(btn)} stroke="#1e293b" strokeWidth="2"/>
       <text x={x + width/2} y={y + height/2 + 5} textAnchor="middle" fill="white" fontSize="10" fontWeight="bold" pointerEvents="none">{getButtonLabel(btn)}</text>
     </g>
  );

  const TriggerPath = ({ d, btn, labelX, labelY }: { d: string, btn: ControllerButton, labelX: number, labelY: number }) => (
    <g onClick={() => onSelectButton(btn)} className="cursor-pointer hover:opacity-80 transition-opacity">
        <path d={d} fill={getButtonColor(btn)} stroke="#1e293b" strokeWidth="2" />
        <text x={labelX} y={labelY} textAnchor="middle" fill="white" fontSize="10" fontWeight="bold" pointerEvents="none">{getButtonLabel(btn)}</text>
    </g>
  );

  return (
    <div className="relative w-full max-w-lg mx-auto aspect-[16/11] select-none">
      <svg viewBox="0 -20 500 340" className="w-full h-full drop-shadow-xl">
        
        {/* Triggers */}
        <TriggerPath 
            d="M 65 40 L 65 10 C 65 0, 135 0, 135 10 L 135 40 Z" 
            btn={ControllerButton.LT} 
            labelX={100} labelY={25}
        />
        <TriggerPath 
            d="M 365 40 L 365 10 C 365 0, 435 0, 435 10 L 435 40 Z" 
            btn={ControllerButton.RT}
            labelX={400} labelY={25}
        />

        {/* Main Body */}
        <path d="M110 80 C 110 30, 390 30, 390 80 C 430 80, 480 140, 480 200 C 480 280, 420 300, 380 300 C 340 300, 340 220, 310 220 L 190 220 C 160 220, 160 300, 120 300 C 80 300, 20 280, 20 200 C 20 140, 70 80, 110 80 Z" 
              fill="#0f172a" stroke="#334155" strokeWidth="4" />
        
        {/* Shoulder Buttons */}
        <ShoulderRect x={60} y={40} width={80} height={30} btn={ControllerButton.LB} />
        <ShoulderRect x={360} y={40} width={80} height={30} btn={ControllerButton.RB} />

        {/* D-Pad */}
        <g transform="translate(100, 140)">
            <DPadPath d="M-15,-45 L15,-45 L15,-15 L45,-15 L45,15 L15,15 L15,45 L-15,45 L-15,15 L-45,15 L-45,-15 L-15,-15 Z" btn={ControllerButton.DPAD_UP} />
            <path d="M-15,-45 L15,-45 L15,-15 L-15,-15 Z" fill={getButtonColor(ControllerButton.DPAD_UP)} onClick={() => onSelectButton(ControllerButton.DPAD_UP)} className="cursor-pointer hover:opacity-80"/>
            <path d="M15,-15 L45,-15 L45,15 L15,15 Z" fill={getButtonColor(ControllerButton.DPAD_RIGHT)} onClick={() => onSelectButton(ControllerButton.DPAD_RIGHT)} className="cursor-pointer hover:opacity-80"/>
            <path d="M-15,15 L15,15 L15,45 L-15,45 Z" fill={getButtonColor(ControllerButton.DPAD_DOWN)} onClick={() => onSelectButton(ControllerButton.DPAD_DOWN)} className="cursor-pointer hover:opacity-80"/>
            <path d="M-45,-15 L-15,-15 L-15,15 L-45,15 Z" fill={getButtonColor(ControllerButton.DPAD_LEFT)} onClick={() => onSelectButton(ControllerButton.DPAD_LEFT)} className="cursor-pointer hover:opacity-80"/>
        </g>

        {/* Action Buttons */}
        <g transform="translate(380, 140)">
          <ButtonCircle cx={0} cy={35} btn={ControllerButton.A} />
          <ButtonCircle cx={35} cy={0} btn={ControllerButton.B} />
          <ButtonCircle cx={-35} cy={0} btn={ControllerButton.X} />
          <ButtonCircle cx={0} cy={-35} btn={ControllerButton.Y} />
        </g>

        {/* Joysticks with Directional Controls */}
        <StickGroup 
          cx={160} cy={200} 
          btnCenter={ControllerButton.LEFT_STICK} 
          btnUp={ControllerButton.LEFT_STICK_UP}
          btnDown={ControllerButton.LEFT_STICK_DOWN}
          btnLeft={ControllerButton.LEFT_STICK_LEFT}
          btnRight={ControllerButton.LEFT_STICK_RIGHT}
        />
        <StickGroup 
          cx={340} cy={200} 
          btnCenter={ControllerButton.RIGHT_STICK} 
          btnUp={ControllerButton.RIGHT_STICK_UP}
          btnDown={ControllerButton.RIGHT_STICK_DOWN}
          btnLeft={ControllerButton.RIGHT_STICK_LEFT}
          btnRight={ControllerButton.RIGHT_STICK_RIGHT}
        />

        {/* Start/Select/Guide Group */}
        <g transform="translate(250, 140)">
             {/* Select / Share */}
             <ellipse cx="-50" cy="0" rx="12" ry="8" fill={getButtonColor(ControllerButton.SELECT)} onClick={() => onSelectButton(ControllerButton.SELECT)} className="cursor-pointer hover:opacity-80" />
             <text x="-50" y="-12" textAnchor="middle" fill="#64748b" fontSize="9">{getButtonLabel(ControllerButton.SELECT)}</text>
             
             {/* Start / Options */}
             <ellipse cx="50" cy="0" rx="12" ry="8" fill={getButtonColor(ControllerButton.START)} onClick={() => onSelectButton(ControllerButton.START)} className="cursor-pointer hover:opacity-80" />
             <text x="50" y="-12" textAnchor="middle" fill="#64748b" fontSize="9">{getButtonLabel(ControllerButton.START)}</text>

             {/* Guide / PS / Home */}
             <circle cx="0" cy="-20" r="10" fill={getButtonColor(ControllerButton.GUIDE)} onClick={() => onSelectButton(ControllerButton.GUIDE)} className="cursor-pointer hover:opacity-80" stroke="#334155" strokeWidth="1"/>
        </g>

      </svg>
      <div className="absolute bottom-0 w-full text-center text-slate-500 text-xs italic">
        Click a button, stick direction, or trigger to assign an action
      </div>
    </div>
  );
};

export default ControllerVisualizer;