import { useState, useEffect, useRef } from 'react';

interface GamepadState {
  buttons: readonly GamepadButton[];
  axes: readonly number[];
  id: string;
  mapping: GamepadMappingType;
}

export const useGamepad = () => {
  const [gamepad, setGamepad] = useState<GamepadState | null>(null);
  const requestRef = useRef<number>(0);

  useEffect(() => {
    const scanGamepad = () => {
      const gamepads = navigator.getGamepads();
      // Find the first connected gamepad
      const gp = gamepads.find(g => g !== null);
      
      if (gp) {
        setGamepad({
          buttons: gp.buttons,
          axes: gp.axes,
          id: gp.id,
          mapping: gp.mapping
        });
      } else {
        setGamepad(null);
      }
      requestRef.current = requestAnimationFrame(scanGamepad);
    };

    requestRef.current = requestAnimationFrame(scanGamepad);
    return () => cancelAnimationFrame(requestRef.current);
  }, []);

  return gamepad;
};