const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

let mainWindow;
let pythonProcess = null;

// Paths
const isDev = !app.isPackaged;
const configPath = path.join(app.getPath('userData'), 'config.json');

function getPythonPath() {
  if (isDev) {
    // In development, run python from source
    return process.platform === 'win32' ? 'python' : 'python3';
  } else {
    // In production, run the bundled executable
    // 'resources' is where electron-builder puts extraResources
    const exeName = process.platform === 'win32' ? 'engine.exe' : 'engine';
    return path.join(process.resourcesPath, 'bin', exeName);
  }
}

function getPythonArgs() {
  if (isDev) {
    return [path.join(__dirname, '..', 'engine.py')];
  }
  return []; // The executable runs itself
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    titleBarStyle: 'hidden',
    titleBarOverlay: {
        color: '#0f172a',
        symbolColor: '#e2e8f0'
    },
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  // Load the app
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173'); // Vite default port
    // mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }
}

function startPythonEngine() {
  if (pythonProcess) {
    console.log("Stopping existing Python process...");
    pythonProcess.kill();
    pythonProcess = null;
  }

  // Ensure config exists
  if (!fs.existsSync(configPath)) {
      console.log("Creating default config at", configPath);
      fs.writeFileSync(configPath, JSON.stringify({ mappings: [], hardwareMap: {} }));
  }

  const pythonCmd = getPythonPath();
  const args = getPythonArgs();
  
  console.log(`Starting Python Engine: ${pythonCmd} ${args.join(' ')}`);
  console.log(`Config Path: ${configPath}`);

  try {
    // We set the CWD to userData so engine.py looks for config.json there
    pythonProcess = spawn(pythonCmd, args, {
        cwd: app.getPath('userData'),
        windowsHide: true // Hide console window on Windows
    });

    pythonProcess.stdout.on('data', (data) => {
      const msg = data.toString().trim();
      console.log(`[Py]: ${msg}`);
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('python-status', msg);
      }
    });

    pythonProcess.stderr.on('data', (data) => {
      console.error(`[Py Err]: ${data}`);
    });

    pythonProcess.on('close', (code) => {
      console.log(`Python process exited with code ${code}`);
    });

  } catch (e) {
    console.error("Failed to start python process:", e);
  }
}

app.whenReady().then(() => {
  createWindow();
  startPythonEngine();
});

app.on('window-all-closed', () => {
  if (pythonProcess) pythonProcess.kill();
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

ipcMain.handle('save-config', async (event, config) => {
  try {
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
    startPythonEngine(); // Restart to reload config
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, error: error.message };
  }
});