export enum ControllerButton {
  A = 'A',
  B = 'B',
  X = 'X',
  Y = 'Y',
  DPAD_UP = 'DPAD_UP',
  DPAD_DOWN = 'DPAD_DOWN',
  DPAD_LEFT = 'DPAD_LEFT',
  DPAD_RIGHT = 'DPAD_RIGHT',
  LB = 'LB',
  RB = 'RB',
  LT = 'LT',
  RT = 'RT',
  START = 'START',
  SELECT = 'SELECT',
  // Sticks (Click)
  LEFT_STICK = 'LEFT_STICK', 
  RIGHT_STICK = 'RIGHT_STICK',
  // Sticks (Directions)
  LEFT_STICK_UP = 'LEFT_STICK_UP',
  LEFT_STICK_DOWN = 'LEFT_STICK_DOWN',
  LEFT_STICK_LEFT = 'LEFT_STICK_LEFT',
  LEFT_STICK_RIGHT = 'LEFT_STICK_RIGHT',
  RIGHT_STICK_UP = 'RIGHT_STICK_UP',
  RIGHT_STICK_DOWN = 'RIGHT_STICK_DOWN',
  RIGHT_STICK_LEFT = 'RIGHT_STICK_LEFT',
  RIGHT_STICK_RIGHT = 'RIGHT_STICK_RIGHT',
  
  GUIDE = 'GUIDE'
}

export type ControllerLayout = 'xbox' | 'playstation';

export interface LightroomAction {
  id: string;
  label: string;
  description: string;
  shortcutType: 'key' | 'mouse' | 'complex';
  value: string; // The actual key to press or description for complex
  category: 'Navigation' | 'Culling' | 'Editing' | 'View' | 'Tools';
}

export interface ButtonMapping {
  button: ControllerButton;
  action: LightroomAction | null;
}

export interface PhysicalInput {
  type: 'button' | 'axis';
  index: number;
  value?: number; // For axis: 1 for positive, -1 for negative. For button: usually undefined (implied 1)
}

export type HardwareMap = Partial<Record<ControllerButton, PhysicalInput>>;

export const PRESET_ACTIONS: LightroomAction[] = [
  // Navigation
  { id: 'next_photo', label: 'Next Photo', description: 'Go to next image (Right Arrow)', shortcutType: 'key', value: 'right', category: 'Navigation' },
  { id: 'prev_photo', label: 'Previous Photo', description: 'Go to previous image (Left Arrow)', shortcutType: 'key', value: 'left', category: 'Navigation' },
  { id: 'lib_module', label: 'Library Module', description: 'Switch to Library View (G)', shortcutType: 'key', value: 'g', category: 'Navigation' },
  { id: 'dev_module', label: 'Develop Module', description: 'Switch to Develop View (D)', shortcutType: 'key', value: 'd', category: 'Navigation' },
  
  // Culling
  { id: 'pick_flag', label: 'Pick Flag', description: 'Flag photo as Pick (P)', shortcutType: 'key', value: 'p', category: 'Culling' },
  { id: 'reject_flag', label: 'Reject Flag', description: 'Flag photo as Reject (X)', shortcutType: 'key', value: 'x', category: 'Culling' },
  { id: 'unflag', label: 'Unflag', description: 'Remove flag (U)', shortcutType: 'key', value: 'u', category: 'Culling' },
  { id: 'rating_1', label: '1 Star', description: 'Set rating to 1', shortcutType: 'key', value: '1', category: 'Culling' },
  { id: 'rating_2', label: '2 Stars', description: 'Set rating to 2', shortcutType: 'key', value: '2', category: 'Culling' },
  { id: 'rating_3', label: '3 Stars', description: 'Set rating to 3', shortcutType: 'key', value: '3', category: 'Culling' },
  { id: 'rating_4', label: '4 Stars', description: 'Set rating to 4', shortcutType: 'key', value: '4', category: 'Culling' },
  { id: 'rating_5', label: '5 Stars', description: 'Set rating to 5', shortcutType: 'key', value: '5', category: 'Culling' },
  { id: 'rating_0', label: '0 Stars', description: 'Clear rating', shortcutType: 'key', value: '0', category: 'Culling' },
  { id: 'label_red', label: 'Red Label', description: 'Set Red color label (6)', shortcutType: 'key', value: '6', category: 'Culling' },
  { id: 'label_yellow', label: 'Yellow Label', description: 'Set Yellow color label (7)', shortcutType: 'key', value: '7', category: 'Culling' },
  { id: 'label_green', label: 'Green Label', description: 'Set Green color label (8)', shortcutType: 'key', value: '8', category: 'Culling' },
  { id: 'label_blue', label: 'Blue Label', description: 'Set Blue color label (9)', shortcutType: 'key', value: '9', category: 'Culling' },

  // Editing
  { id: 'auto_tone', label: 'Auto Tone', description: 'Apply Auto Tone settings (Ctrl+U)', shortcutType: 'key', value: 'ctrl+u', category: 'Editing' },
  { id: 'auto_wb', label: 'Auto WB', description: 'Apply Auto White Balance (Ctrl+Shift+U)', shortcutType: 'key', value: 'ctrl+shift+u', category: 'Editing' },
  { id: 'bw_toggle', label: 'Black & White', description: 'Toggle Black & White (V)', shortcutType: 'key', value: 'v', category: 'Editing' },
  { id: 'undo', label: 'Undo', description: 'Undo last action (Ctrl+Z)', shortcutType: 'key', value: 'ctrl+z', category: 'Editing' },
  { id: 'redo', label: 'Redo', description: 'Redo last action (Ctrl+Shift+Z)', shortcutType: 'key', value: 'ctrl+shift+z', category: 'Editing' },
  { id: 'copy_settings', label: 'Copy Settings', description: 'Copy develop settings (Ctrl+Shift+C)', shortcutType: 'key', value: 'ctrl+shift+c', category: 'Editing' },
  { id: 'paste_settings', label: 'Paste Settings', description: 'Paste develop settings (Ctrl+Shift+V)', shortcutType: 'key', value: 'ctrl+shift+v', category: 'Editing' },
  { id: 'paste_previous', label: 'Paste Previous', description: 'Paste from previous photo (Ctrl+Alt+V)', shortcutType: 'key', value: 'ctrl+alt+v', category: 'Editing' },
  { id: 'rotate_left', label: 'Rotate Left', description: 'Rotate CCW ([)', shortcutType: 'key', value: '[', category: 'Editing' },
  { id: 'rotate_right', label: 'Rotate Right', description: 'Rotate CW (])', shortcutType: 'key', value: ']', category: 'Editing' },

  // View
  { id: 'zoom_toggle', label: 'Zoom Toggle', description: 'Toggle between fit/fill/1:1 (Space)', shortcutType: 'key', value: 'space', category: 'View' },
  { id: 'zoom_in', label: 'Zoom In', description: 'Increase magnification (Ctrl +)', shortcutType: 'key', value: 'ctrl+=', category: 'View' },
  { id: 'zoom_out', label: 'Zoom Out', description: 'Decrease magnification (Ctrl -)', shortcutType: 'key', value: 'ctrl+-', category: 'View' },
  { id: 'lights_out', label: 'Lights Out', description: 'Dim interface (L)', shortcutType: 'key', value: 'l', category: 'View' },
  { id: 'fullscreen', label: 'Full Screen', description: 'Toggle Full Screen (F)', shortcutType: 'key', value: 'f', category: 'View' },
  { id: 'info_overlay', label: 'Info Overlay', description: 'Cycle Info (I)', shortcutType: 'key', value: 'i', category: 'View' },
  { id: 'compare_view', label: 'Compare View', description: 'Compare two photos (C)', shortcutType: 'key', value: 'c', category: 'View' },
  { id: 'survey_view', label: 'Survey View', description: 'Survey multiple photos (N)', shortcutType: 'key', value: 'n', category: 'View' },
  { id: 'grid_view', label: 'Grid View', description: 'Grid View (G)', shortcutType: 'key', value: 'g', category: 'View' },
  { id: 'loupe_view', label: 'Loupe View', description: 'Loupe View (E)', shortcutType: 'key', value: 'e', category: 'View' },
  { id: 'before_after', label: 'Before/After', description: 'Toggle Before/After view (\\)', shortcutType: 'key', value: '\\', category: 'View' },

  // Tools
  { id: 'crop_tool', label: 'Crop Tool', description: 'Open Crop Overlay (R)', shortcutType: 'key', value: 'r', category: 'Tools' },
  { id: 'spot_removal', label: 'Spot Removal', description: 'Open Spot Removal (Q)', shortcutType: 'key', value: 'q', category: 'Tools' },
  { id: 'masking', label: 'Masking', description: 'Open Masking Panel (Shift+W)', shortcutType: 'key', value: 'shift+w', category: 'Tools' },
];