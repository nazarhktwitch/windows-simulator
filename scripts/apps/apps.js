export const AppRegistry = [
  { name: 'Roblox Player', windowId: 'roblox-window', icon: 'images/roblox-icon.png', pinned: true },
  { name: 'Microsoft Edge', windowId: 'edge-window', icon: 'images/edge-icon.png', pinned: true },
  { name: 'Calculator', windowId: 'calculator-window', icon: 'images/calculator-icon.png', pinned: true },
  { name: 'Notepad', windowId: 'notepad-window', icon: 'images/notepad-icon.png', pinned: true },
  { name: 'File Explorer', windowId: 'explorer-window', icon: 'images/explorer-icon.png', pinned: true },
  { name: 'Settings', windowId: 'settings-window', icon: 'images/settings-icon.png', pinned: true },
  { name: 'Photos', windowId: 'photos-window', icon: 'images/photos-icon.png', pinned: true },
  { name: 'Weather', windowId: 'weather-window', icon: 'images/weather-icon.png', pinned: true },
  { name: 'About System', windowId: 'about-window', icon: 'images/about-icon.svg', pinned: false },
  { name: 'Wallpaper Changer', windowId: 'wallpaper-changer', icon: 'images/settings-icon.png', pinned: false },
  { name: 'BitLocker', windowId: 'bitlocker-window', icon: 'images/bitlocker-icon.svg', pinned: false },
  { name: 'Task Manager', windowId: 'taskmgr-window', icon: 'images/taskmgr-icon.svg', pinned: true },
  { name: 'Windows Defender', windowId: 'defender-window', icon: 'images/defender-icon.svg', pinned: true },
  { name: 'Power & Battery', windowId: 'power-window', icon: 'images/power-icon.svg', pinned: false },
  { name: 'System Info', windowId: 'sysinfo-window', icon: 'images/about-icon.svg', pinned: false },
  { name: 'TLauncher', windowId: 'tlauncher-window', icon: 'images/tlauncher-icon.png', pinned: false },
  { name: 'Geometry Dash', windowId: 'geometrydash-window', icon: 'images/geometrydash-icon.svg', pinned: false }
];

export function findApp(name) {
  return AppRegistry.find((app) => app.name === name);
}
