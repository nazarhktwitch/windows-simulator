import {
  CoreState,
  WallpaperCatalog,
  ExplorerStructure,
  loadDesktopLayout,
  saveDesktopLayout,
  pushSystemEvent,
  generateProcessList
} from '../core/state.js';
import { readDirByExplorerPath } from '../core/fs.js';
import { AppRegistry, findApp } from '../apps/apps.js';
function playSound(src, volume = 0.5) {
  if (!CoreState.config.soundOnBoot) return;
  try {
    const audio = new Audio(src);
    audio.volume = volume;
    audio.play().catch(() => {});
  } catch {}
}

const WALLPAPER_PAGE_SIZE = 4;
const openOrder = [];
let zIndexCounter = 50;
let contextTarget = null;
let wallpaperPage = 0;
let winKeyActive = false;
let winKeyUsed = false;
let robloxIntroPlayed = false;

const DOM = {};

export const Shell = {
  init() {
    this.bindDom();
    this.renderStartMenu();
    this.bindTaskbar();
    this.bindContextMenu();
    this.bindWindowControls();
    this.bindWallpaperControls();
    this.bindEdgeControls();
    this.bindSettingsToggles();
    this.bindCalculator();
    this.bindNotepad();
    this.bindPanelDismiss();
    this.makeWindowsDraggable();
    this.setupDesktopIcons();
    this.loadWallpapers();
    this.initExplorer();
    this.initPhotoViewer();
    this.initWeatherWidget();
    this.initQuickSettings();
    this.initNotifications(true);
    this.initHotkeys();
    this.initSystemUtilities();
    this.initGameLaunchers();
    this.updateClock();
    setInterval(() => this.updateClock(), 1000);
  },

  bindDom() {
    DOM.desktop = document.getElementById('windows-desktop');
    DOM.startMenu = document.getElementById('start-menu');
    DOM.startButton = document.getElementById('start-button');
    DOM.quickSettingsPanel = document.getElementById('quick-settings-panel');
    DOM.quickSettingsButton = document.getElementById('quick-settings-button');
    DOM.notificationCenter = document.getElementById('notification-center');
    DOM.notificationButton = document.getElementById('notification-button');
    DOM.notificationBadge = document.getElementById('notification-badge');
    DOM.startGrid = document.getElementById('start-grid');
    DOM.startSearch = document.getElementById('start-search-input');
    DOM.clock = document.getElementById('clock');
    DOM.taskbarCenter = document.getElementById('taskbar-center');
    DOM.wallpaperPreview = document.getElementById('wallpaper-preview');
    DOM.explorerList = document.getElementById('explorer-list');
    DOM.explorerSidebar = document.getElementById('explorer-sidebar');
    DOM.explorerPath = document.getElementById('explorer-path');
    DOM.contextMenu = document.getElementById('context-menu');
    DOM.edgeUrl = document.getElementById('edge-url');
    DOM.edgeIframe = document.getElementById('edge-iframe');
    DOM.edgeStatus = document.getElementById('edge-status');
    DOM.startFooter = document.querySelector('.start-footer');
    DOM.shutdownOverlay = document.getElementById('shutdown-overlay');
    DOM.powerOnButton = document.getElementById('power-on-button');
    DOM.photoGrid = document.getElementById('photo-grid');
    DOM.photoPreview = document.getElementById('photo-preview');
    DOM.weatherForecast = document.getElementById('weather-forecast');
    DOM.weatherStatus = document.getElementById('weather-status');
    DOM.weatherTemp = document.getElementById('weather-temp');
    DOM.weatherCity = document.getElementById('weather-city');
    DOM.taskManagerList = document.getElementById('taskmgr-process-list');
    DOM.taskManagerCount = document.getElementById('taskmgr-process-count');
    DOM.powerEvents = document.getElementById('power-events');
    DOM.defenderStatus = document.getElementById('defender-status');
    DOM.defenderProgress = document.getElementById('defender-progress');
    DOM.sysinfoDetails = document.getElementById('sysinfo-details');
    DOM.robloxStatus = document.getElementById('roblox-status');
    DOM.robloxLog = document.getElementById('roblox-log');
    DOM.tlauncherStatus = document.getElementById('tlauncher-status');
    DOM.tlauncherLog = document.getElementById('tlauncher-log');
    DOM.geometryStatus = document.getElementById('geometrydash-status');
    DOM.geometryLog = document.getElementById('geometrydash-log');
    if (DOM.powerOnButton) {
      DOM.powerOnButton.addEventListener('click', () => this.powerOn());
    }
    const restartButton = document.getElementById('restart-button');
    if (restartButton) {
      restartButton.addEventListener('click', () => this.restartSystem());
    }
  },

  startRobloxIntro() {
    const loadingScreen = document.getElementById('roblox-loading-screen');
    const mainContent = document.getElementById('roblox-main-content');
    const robloxWindow = document.getElementById('roblox-window');
    if (!loadingScreen || !mainContent || !robloxWindow) return;
    
    loadingScreen.style.display = 'flex';
    mainContent.style.display = 'none';
    robloxWindow.classList.add('roblox-loading');
    
    setTimeout(() => {
      loadingScreen.style.display = 'none';
      mainContent.style.display = 'flex';
      robloxWindow.classList.remove('roblox-loading');
      if (DOM.robloxStatus) {
        DOM.robloxStatus.textContent = 'Select a game to join.';
      }
    }, 4000);
  },

  renderStartMenu() {
    DOM.startGrid.innerHTML = '';
    AppRegistry.filter((app) => app.pinned).forEach((app) => {
      const button = document.createElement('button');
      button.className = 'start-app';
      button.dataset.app = app.name;
      button.innerHTML = `<img src="${app.icon}" alt="${app.name}"><span>${app.name}</span>`;
      DOM.startGrid.appendChild(button);
    });

    DOM.startGrid.addEventListener('click', (event) => {
      const target = event.target.closest('.start-app');
      if (!target) return;
      this.openApp(target.dataset.app);
    });

    DOM.startSearch.addEventListener('input', () => {
      const query = DOM.startSearch.value.toLowerCase();
      DOM.startGrid.querySelectorAll('.start-app').forEach((btn) => {
        btn.style.display = btn.dataset.app.toLowerCase().includes(query) ? 'flex' : 'none';
      });
    });

    if (DOM.startFooter) {
      DOM.startFooter.addEventListener('click', (event) => {
        const target = event.target.closest('button');
        if (!target) return;
        const action = target.dataset.startAction;
        if (action === 'settings') {
          this.openApp('Settings');
        } else if (action === 'power') {
          this.shutdownSystem();
        }
      });
    }
  },

  bindTaskbar() {
    DOM.startButton.addEventListener('click', () => this.toggleStartMenu());
    DOM.quickSettingsButton.addEventListener('click', () => this.toggleQuickSettings());
    DOM.notificationButton.addEventListener('click', () => this.toggleNotificationCenter());
  },

  bindContextMenu() {
    document.addEventListener('contextmenu', (event) => {
      event.preventDefault();
      this.hidePanels();
      contextTarget = event.target.closest('.desktop-icon');
      DOM.contextMenu.style.display = 'flex';
      DOM.contextMenu.style.left = `${event.pageX}px`;
      DOM.contextMenu.style.top = `${event.pageY}px`;
    });

    document.addEventListener('click', (event) => {
      if (!DOM.contextMenu.contains(event.target)) {
        DOM.contextMenu.style.display = 'none';
      }
    });

    DOM.contextMenu.addEventListener('click', (event) => {
      const btn = event.target.closest('button');
      if (!btn) return;
      const action = btn.dataset.contextAction;
      if (action === 'wallpaper') {
        this.openApp('Wallpaper Changer');
      } else if (action === 'personalize') {
        this.openApp('Settings');
      } else if (action === 'delete') {
        this.deleteDesktopItem();
      }
      DOM.contextMenu.style.display = 'none';
    });
  },

  bindWindowControls() {
    document.body.addEventListener('click', (event) => {
      const actionBtn = event.target.closest('.window-control-btn');
      if (!actionBtn) return;
      const windowId = actionBtn.dataset.window;
      if (actionBtn.dataset.action === 'minimize') {
        this.minimizeWindow(windowId);
      } else if (actionBtn.dataset.action === 'close') {
        this.closeWindow(windowId);
      }
    });
  },

  bindWallpaperControls() {
  },

  bindEdgeControls() {
    const goBtn = document.getElementById('edge-go');
    const realBtn = document.getElementById('edge-open-real');
    goBtn.addEventListener('click', () => this.navigateEdge());
    realBtn.addEventListener('click', () => this.openInRealBrowser());
    DOM.edgeUrl.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        this.navigateEdge();
      }
    });
    DOM.edgeIframe.addEventListener('load', () => {
      this.setBrowserStatus('Page loaded');
    });

    this.setBrowserStatus('Ready');
  },

  bindSettingsToggles() {
    ['settings-toggle-sound', 'settings-toggle-animations', 'settings-toggle-win-hotkeys'].forEach((id) => {
      const toggle = document.getElementById(id);
      if (!toggle) return;
      toggle.addEventListener('click', () => {
        const current = toggle.getAttribute('data-on') === 'true';
        toggle.setAttribute('data-on', String(!current));
        if (id === 'settings-toggle-sound') {
          CoreState.config.soundOnBoot = !current;
        } else if (id === 'settings-toggle-animations') {
          CoreState.config.animations = !current;
          document.body.style.scrollBehavior = CoreState.config.animations ? 'smooth' : 'auto';
        } else if (id === 'settings-toggle-win-hotkeys') {
          CoreState.config.useWinKeyHotkeys = !current;
        }
      });
    });

    const wallpaperButton = document.getElementById('settings-wallpaper-btn');
    if (wallpaperButton) {
      wallpaperButton.addEventListener('click', () => this.openApp('Wallpaper Changer'));
    }

    const fields = [
      { id: 'hotkey-explorer', key: 'explorer' },
      { id: 'hotkey-settings', key: 'settings' },
      { id: 'hotkey-quick', key: 'quick' },
      { id: 'hotkey-notifications', key: 'notifications' },
      { id: 'hotkey-taskmanager', key: 'taskManager' },
      { id: 'hotkey-calculator', key: 'calculator' },
      { id: 'hotkey-notepad', key: 'notepad' },
      { id: 'hotkey-photos', key: 'photos' },
      { id: 'hotkey-edge', key: 'edge' }
    ];
    fields.forEach(({ id, key }) => {
      const input = document.getElementById(id);
      if (!input) return;
      const current = CoreState.config.hotkeys[key];
      if (current) input.value = current.toUpperCase();
      input.addEventListener('input', () => {
        const value = input.value.trim().charAt(0) || '';
        input.value = value.toUpperCase();
        CoreState.config.hotkeys[key] = value.toLowerCase();
      });
      input.addEventListener('keydown', (e) => {
        if (e.key.length === 1) {
          e.preventDefault();
          input.value = e.key.toUpperCase();
          CoreState.config.hotkeys[key] = e.key.toLowerCase();
        }
      });
    });
  },

  setupDesktopIcons() {
    const icons = Array.from(document.querySelectorAll('.desktop-icon'));
    const savedLayout = loadDesktopLayout();
    if (savedLayout) {
      CoreState.desktop.positions = savedLayout;
    } else {
      const startX = 40;
      const startY = 30;
      const iconWidth = 80;
      const iconHeight = 100;
      const spacingX = 20;
      const spacingY = 20;
      const iconsPerRow = Math.floor((window.innerWidth - startX * 2) / (iconWidth + spacingX));
      
      icons.forEach((icon, index) => {
        const row = Math.floor(index / iconsPerRow);
        const col = index % iconsPerRow;
        CoreState.desktop.positions[icon.dataset.app] = {
          x: startX + col * (iconWidth + spacingX),
          y: startY + row * (iconHeight + spacingY)
        };
      });
    }

    icons.forEach((icon) => {
      const position = CoreState.desktop.positions[icon.dataset.app];
      if (position) {
        icon.style.left = `${position.x}px`;
        icon.style.top = `${position.y}px`;
      }
      icon.addEventListener('dblclick', () => this.openApp(icon.dataset.app));
      this.makeDesktopIconDraggable(icon);
    });
  },

  bindCalculator() {
    const grid = document.getElementById('calculator-grid');
    const display = document.getElementById('calc-display');
    const historyEl = document.getElementById('calc-history');
    if (!grid || !display) return;
    if (!window.calcMemory) window.calcMemory = 0;
    if (!window.calcHistory) window.calcHistory = [];
    grid.addEventListener('click', (event) => {
      const btn = event.target.closest('button');
      if (!btn) return;
      const value = btn.dataset.calc;
      if (value === 'clear') {
        display.value = '';
        return;
      }
      if (value === 'm+') {
        try {
          const num = parseFloat(display.value) || 0;
          window.calcMemory += num;
        } catch {}
        return;
      }
      if (value === 'm-') {
        try {
          const num = parseFloat(display.value) || 0;
          window.calcMemory -= num;
        } catch {}
        return;
      }
      if (value === 'mr') {
        display.value = window.calcMemory.toString();
        return;
      }
      if (value === 'equals') {
        try {
          if (!display.value.trim()) return;
          const expression = display.value;
          const result = Function(`"use strict"; return (${expression})`)();
          if (Number.isFinite(result)) {
            window.calcHistory.unshift(`${expression} = ${result}`);
            if (window.calcHistory.length > 5) window.calcHistory.pop();
            if (historyEl) {
              historyEl.innerHTML = window.calcHistory.map(h => `<div>${h}</div>`).join('');
            }
            display.value = result;
          } else {
            display.value = 'Error';
          }
        } catch {
          display.value = 'Error';
        }
        return;
      }
      display.value += value;
    });
  },

  initTLauncher() {
    const loginBtn = document.getElementById('tlauncher-login-btn');
    const mainScreen = document.getElementById('tlauncher-main');
    const minecraftMenu = document.getElementById('tlauncher-minecraft-menu');
    if (!loginBtn || !mainScreen || !minecraftMenu) return;
    if (loginBtn.dataset.bound) return;
    loginBtn.dataset.bound = 'true';
    loginBtn.addEventListener('click', () => {
      mainScreen.style.display = 'none';
      minecraftMenu.style.display = 'flex';
    });
  },

  startGeometryDashIntro() {
    const loadingScreen = document.getElementById('geometrydash-loading-screen');
    const menu = document.getElementById('geometrydash-menu');
    const geometrydashWindow = document.getElementById('geometrydash-window');
    if (!loadingScreen || !menu || !geometrydashWindow) return;
    
    loadingScreen.style.display = 'flex';
    menu.style.display = 'none';
    geometrydashWindow.classList.add('geometrydash-loading');
    
    const delay = 2000 + Math.random() * 1000;
    setTimeout(() => {
      loadingScreen.style.display = 'none';
      menu.style.display = 'flex';
      geometrydashWindow.classList.remove('geometrydash-loading');
    }, delay);
  },

  bindNotepad() {
    const saveBtn = document.getElementById('notepad-save');
    const openBtn = document.getElementById('notepad-open');
    const newBtn = document.getElementById('notepad-new');
    const textarea = document.getElementById('notepad-textarea');
    if (!saveBtn || !openBtn || !newBtn || !textarea) return;
    if (saveBtn.dataset.bound) return;
    saveBtn.dataset.bound = 'true';
    saveBtn.addEventListener('click', () => {
      const text = textarea.value;
      const filename = prompt('Enter filename:', 'note.txt');
      if (filename) {
        localStorage.setItem(`notepad_${filename}`, text);
        pushSystemEvent('Notepad', 'Information', 2001, `File "${filename}" saved.`);
      }
    });
    openBtn.addEventListener('click', () => {
      const filename = prompt('Enter filename to open:', 'note.txt');
      if (filename) {
        const text = localStorage.getItem(`notepad_${filename}`);
        if (text !== null) {
          textarea.value = text;
          pushSystemEvent('Notepad', 'Information', 2002, `File "${filename}" opened.`);
        } else {
          pushSystemEvent('Notepad', 'Error', 2003, `File "${filename}" not found.`);
        }
      }
    });
    newBtn.addEventListener('click', () => {
      if (textarea.value && !confirm('Create new file? Current content will be lost.')) return;
      textarea.value = '';
    });
  },

  bindPanelDismiss() {
    document.addEventListener('click', (event) => {
      if (
        DOM.quickSettingsPanel.style.display === 'flex' &&
        !DOM.quickSettingsPanel.contains(event.target) &&
        !DOM.quickSettingsButton.contains(event.target)
      ) {
        this.hideQuickSettings();
      }
      if (
        DOM.notificationCenter.style.display === 'flex' &&
        !DOM.notificationCenter.contains(event.target) &&
        !DOM.notificationButton.contains(event.target)
      ) {
        this.hideNotificationCenter();
      }
    });
  },

  makeWindowsDraggable() {
    const windows = document.querySelectorAll('.window');
    windows.forEach((win) => this.attachDragHandlers(win));
  },

  attachDragHandlers(win) {
    if (win.classList.contains('roblox-loading') || win.classList.contains('geometrydash-loading')) return;
    const header = win.querySelector('.window-header');
    if (!header) return;
    let isDragging = false;
    let offsetX = 0;
    let offsetY = 0;

    const onMouseMove = (event) => {
      if (!isDragging) return;
      const desktopRect = DOM.desktop.getBoundingClientRect();
      const width = win.offsetWidth;
      const height = win.offsetHeight;
      let nextX = event.clientX - offsetX;
      let nextY = event.clientY - offsetY;
      nextX = Math.min(Math.max(nextX, desktopRect.left + 4), desktopRect.right - width - 4);
      nextY = Math.min(Math.max(nextY, desktopRect.top + 4), desktopRect.bottom - height - 60);
      win.style.left = `${nextX - desktopRect.left}px`;
      win.style.top = `${nextY - desktopRect.top}px`;
    };

    const onMouseUp = () => {
      if (!isDragging) return;
      isDragging = false;
      win.classList.remove('dragging');
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    header.addEventListener('mousedown', (event) => {
      if (event.target.closest('.window-control-btn')) return;
      isDragging = true;
      offsetX = event.clientX - win.getBoundingClientRect().left;
      offsetY = event.clientY - win.getBoundingClientRect().top;
      win.classList.add('dragging');
      this.focusWindow(win.id);
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
    });
  },

  makeDesktopIconDraggable(icon) {
    let isDragging = false;
    let offsetX = 0;
    let offsetY = 0;

    icon.addEventListener('mousedown', (event) => {
      isDragging = true;
      icon.classList.add('dragging');
      offsetX = event.clientX - icon.offsetLeft;
      offsetY = event.clientY - icon.offsetTop;
    });

    document.addEventListener('mousemove', (event) => {
      if (!isDragging) return;
      const bounds = DOM.desktop.getBoundingClientRect();
      const x = Math.min(Math.max(event.clientX - offsetX, 20), bounds.width - 80);
      const y = Math.min(Math.max(event.clientY - offsetY, 20), bounds.height - 160);
      icon.style.left = `${x}px`;
      icon.style.top = `${y}px`;
    });

    document.addEventListener('mouseup', () => {
      if (!isDragging) return;
      isDragging = false;
      icon.classList.remove('dragging');
      CoreState.desktop.positions[icon.dataset.app] = {
        x: parseInt(icon.style.left, 10),
        y: parseInt(icon.style.top, 10)
      };
      saveDesktopLayout(CoreState.desktop.positions);
    });
  },

  loadWallpapers() {
    DOM.wallpaperPreview.innerHTML = '';
    const currentWallpaper = DOM.desktop.style.backgroundImage?.match(/url\(['"]?([^'"]+)['"]?\)/)?.[1];
    
    WallpaperCatalog.forEach((wallpaper) => {
      const img = document.createElement('img');
      img.src = wallpaper.url;
      img.alt = wallpaper.name;
      img.title = wallpaper.name;
      img.dataset.wallpaperId = wallpaper.id;
      
      if (currentWallpaper && currentWallpaper.includes(wallpaper.url.replace(/^.*\//, ''))) {
        img.classList.add('selected');
      }
      
      img.addEventListener('click', () => {
        document.querySelectorAll('.wallpaper-preview img').forEach(i => i.classList.remove('selected'));
        img.classList.add('selected');
        this.changeWallpaper(wallpaper.url, wallpaper.name);
      });
      
      DOM.wallpaperPreview.appendChild(img);
    });
  },

  changeWallpaperPage(delta) {
    this.loadWallpapers();
  },

  changeWallpaper(url, wallpaperName = null) {
    DOM.desktop.style.backgroundImage = `url('${url}')`;
    this.pushNotification({
      title: 'Personalization',
      message: 'Wallpaper updated successfully.',
      time: 'Now'
    });
  },

  initExplorer() {
    this.renderExplorerSidebar(ExplorerStructure);
    this.renderExplorerList(CoreState.explorer.currentPath);
    document.getElementById('explorer-btn-docs').addEventListener('click', () => {
      CoreState.explorer.currentPath = ['This PC', 'Local Disk (C:)', 'Users', 'NazarHK', 'Documents'];
      this.renderExplorerList(CoreState.explorer.currentPath);
    });
  },

  renderExplorerSidebar(node, depth = 0) {
    if (depth === 0) DOM.explorerSidebar.innerHTML = '';
    if (node.type === 'drive' || node.type === 'root') {
      const btn = document.createElement('button');
      btn.textContent = `${' '.repeat(depth * 2)}${node.name}`;
      btn.classList.toggle('active', CoreState.explorer.currentPath[1] === node.name);
      btn.addEventListener('click', () => {
        CoreState.explorer.currentPath = node.path.slice();
        this.renderExplorerList(CoreState.explorer.currentPath);
      });
      DOM.explorerSidebar.appendChild(btn);
    }
    (node.children || []).forEach((child) => this.renderExplorerSidebar(child, depth + 1));
  },

  renderExplorerList(path) {
    const { folders, files } = readDirByExplorerPath(path);
    DOM.explorerPath.textContent = path.join(' \\ ');
    DOM.explorerList.innerHTML = '';
    if (!folders.length && !files.length) {
      const empty = document.createElement('div');
      empty.className = 'explorer-empty';
      empty.textContent = 'This folder is empty.';
      DOM.explorerList.appendChild(empty);
      return;
    }

    const createEntry = (entry, type) => {
      const li = document.createElement('li');
      li.className = 'explorer-entry';
      li.dataset.entryType = type;
      li.dataset.entryName = entry.name;
      li.innerHTML = `<span>📁</span><span class="entry-name">${entry.name}</span><span class="entry-meta">${entry.type || entry.size || ''}</span>`;
      li.addEventListener('dblclick', () => {
        if (type === 'folder') {
          CoreState.explorer.currentPath = entry.path.slice();
          this.renderExplorerList(CoreState.explorer.currentPath);
        } else {
          const name = entry.name || '';
          if (name.toLowerCase().endsWith('.txt')) {
            this.openApp('Notepad');
            const area = document.querySelector('#notepad-window .notepad-textarea');
            if (area) {
              area.value = `Opened file: ${name}\n\n(This is simulated content.)`;
            }
          } else if (name.toLowerCase().match(/\.(jpg|jpeg|png)$/)) {
            this.openApp('Photos');
            if (DOM.photoPreview) {
              DOM.photoPreview.src = WallpaperCatalog[0]?.url || DOM.photoPreview.src;
            }
          }
          this.pushNotification({
            title: 'File Explorer',
            message: `${entry.name} opened (simulated).`,
            time: 'Now'
          });
        }
      });
      DOM.explorerList.appendChild(li);
    };

    folders.forEach((folder) => createEntry(folder, 'folder'));
    files.forEach((file) => createEntry(file, 'file'));
  },

  initQuickSettings() {
    document.querySelectorAll('.quick-settings-toggle').forEach((toggle) => {
      const key = toggle.dataset.setting;
      toggle.addEventListener('click', () => this.toggleQuickSetting(key));
    });
    const slider = document.getElementById('qs-brightness');
    slider.value = Math.round(CoreState.quickSettings.brightness * 100);
    slider.addEventListener('input', (event) => {
      CoreState.quickSettings.brightness = Number(event.target.value) / 100;
      this.applyDisplayEffects();
    });
    this.renderQuickSettings();
    this.applyDisplayEffects();
  },

  toggleQuickSetting(key) {
    if (!(key in CoreState.quickSettings)) return;
    CoreState.quickSettings[key] = !CoreState.quickSettings[key];
    this.renderQuickSettings();
    if (key === 'nightLight' || key === 'brightness') {
      this.applyDisplayEffects();
    }
    this.pushNotification({
      title: 'Quick Settings',
      message: `${key.replace(/([A-Z])/g, ' $1')} ${CoreState.quickSettings[key] ? 'enabled' : 'disabled'}.`,
      time: 'Now'
    });
  },

  renderQuickSettings() {
    document.querySelectorAll('.quick-settings-toggle').forEach((toggle) => {
      const key = toggle.dataset.setting;
      toggle.classList.toggle('active', Boolean(CoreState.quickSettings[key]));
      const status = document.getElementById(`qs-status-${key}`);
      if (!status) return;
      const active = CoreState.quickSettings[key];
      const labels = {
        wifi: active ? 'Connected' : 'Disconnected',
        bluetooth: active ? 'Discoverable' : 'Off',
        nightLight: active ? 'On' : 'Off',
        focusAssist: active ? 'Priority only' : 'Off'
      };
      status.textContent = labels[key] || '';
    });
  },

  applyDisplayEffects() {
    const brightness = Math.max(CoreState.quickSettings.brightness, 0.1);
    const filter = CoreState.quickSettings.nightLight ? `sepia(0.3) hue-rotate(10deg)` : '';
    DOM.desktop.style.filter = `brightness(${brightness}) ${filter}`;
  },

  initNotifications(initial = false) {
    this.renderNotifications();
    this.updateNotificationBadge();
    if (!initial) return;
    this.pushNotification({
      title: 'Welcome',
      message: 'Desktop environment initialized successfully.',
      time: 'Now'
    });
  },

  initSystemUtilities() {
    if (!CoreState.systemLogs.events.length) {
      pushSystemEvent('System', 'Information', 1000, 'Simulator boot sequence completed.');
      pushSystemEvent('Application', 'Information', 2001, 'Windows Defender is running with real-time protection (simulated).');
      pushSystemEvent('Security', 'Warning', 3004, 'BitLocker is not configured for all drives.');
    }

    if (!CoreState.taskManager.processes.length) {
      generateProcessList();
    }
    this.renderTaskManager();
    this.renderPowerEvents();
    this.renderSysInfoSection('Summary');

    const tmRefresh = document.getElementById('taskmgr-refresh-btn');
    if (tmRefresh) {
      tmRefresh.addEventListener('click', () => {
        generateProcessList();
        this.renderTaskManager();
      });
    }
    const tmEndTask = document.getElementById('taskmgr-end-task-btn');
    if (tmEndTask) {
      tmEndTask.addEventListener('click', () => {
        this.pushNotification({
          title: 'Task Manager',
          message: 'End task functionality is simulated.',
          time: 'Now'
        });
      });
    }

    const quick = document.getElementById('defender-quick-btn');
    const full = document.getElementById('defender-full-btn');
    if (quick) quick.addEventListener('click', () => this.runDefenderScan('Quick'));
    if (full) full.addEventListener('click', () => this.runDefenderScan('Full'));

    document.querySelectorAll('[data-power-scheme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const scheme = btn.dataset.powerScheme;
        CoreState.power.scheme = scheme;
        const msg = `Power scheme changed to "${scheme}".`;
        CoreState.power.recentEvents.unshift({ time: new Date().toLocaleTimeString(), message: msg });
        if (CoreState.power.recentEvents.length > 20) CoreState.power.recentEvents.length = 20;
        this.renderPowerEvents();
        pushSystemEvent('System', 'Information', 1010, msg);
        this.pushNotification({ title: 'Power & Battery', message: msg, time: 'Now' });
      });
    });

    document.querySelectorAll('[data-sysinfo-section]').forEach((item) => {
      item.addEventListener('click', () => {
        this.renderSysInfoSection(item.dataset.sysinfoSection);
      });
    });

    // BitLocker window actions
    const bitUnlock = document.getElementById('bitlocker-unlock-btn');
    const bitMore = document.getElementById('bitlocker-more-btn');
    const bitSkip = document.getElementById('bitlocker-skip-btn');
    const bitInput = document.getElementById('bitlocker-key-input');
    const bitStatus = document.getElementById('bitlocker-status');
    if (bitUnlock && bitMore && bitSkip && bitInput && bitStatus) {
      bitUnlock.addEventListener('click', () => {
        const value = bitInput.value.trim();
        if (value.length < 10) {
          bitStatus.textContent = 'The recovery key looks incomplete. Check the 48-digit key and try again.';
          return;
        }
        CoreState.bitlocker.enabled = true;
        CoreState.bitlocker.lastPromptResult = 'unlocked';
        bitStatus.textContent = 'Drive unlocked (simulated). You can now access encrypted data.';
        pushSystemEvent('Security', 'Information', 3100, 'BitLocker recovery key accepted (simulated).');
        this.pushNotification({
          title: 'BitLocker',
          message: 'Drive unlocked successfully (simulated).',
          time: 'Now'
        });
      });
      bitMore.addEventListener('click', () => {
        bitStatus.textContent =
          'Look for your recovery key in your Microsoft account, a USB stick, printed document, or with your administrator.';
      });
      bitSkip.addEventListener('click', () => {
        CoreState.bitlocker.lastPromptResult = 'skipped';
        bitStatus.textContent = 'You chose to skip BitLocker recovery (simulated). Some drives may remain locked.';
        pushSystemEvent('Security', 'Warning', 3101, 'User skipped BitLocker recovery (simulated).');
      });
    }

  },

  initGameLaunchers() {
    // Roblox
    const robloxJoin = document.getElementById('roblox-join-btn');
    const robloxGames = document.getElementById('roblox-games-list');
    if (robloxJoin && robloxGames && DOM.robloxStatus && DOM.robloxLog) {
      let selectedGame = null;
      robloxGames.querySelectorAll('[data-roblox-game]').forEach((item) => {
        item.addEventListener('click', () => {
          robloxGames.querySelectorAll('[data-roblox-game]').forEach((n) => {
            n.style.background = 'transparent';
          });
          item.style.background = 'rgba(37,99,235,0.28)';
          selectedGame = item.dataset.robloxGame;
          DOM.robloxStatus.textContent = `Ready to join "${selectedGame}".`;
        });
      });
      robloxJoin.addEventListener('click', () => {
        if (!selectedGame) {
          DOM.robloxStatus.textContent = 'Select a game first.';
          return;
        }
        const now = new Date().toLocaleTimeString();
        const lines = [
          `[${now}] Connecting to ROBLOX...`,
          `[${now}] Joining: ${selectedGame}`,
          `[${now}] Downloading map and assets...`
        ];
        DOM.robloxLog.innerHTML = lines.map((l) => `<div>${l}</div>`).join('');
        DOM.robloxStatus.textContent = 'Connecting...';
        pushSystemEvent('Application', 'Information', 4100, `Roblox joining game "${selectedGame}".`);
        this.pushNotification({
          title: 'Roblox Player',
          message: `Joining ${selectedGame} (simulated).`,
          time: 'Now'
        });
        setTimeout(() => {
          DOM.robloxStatus.textContent = 'In game (simulated).';
          DOM.robloxLog.innerHTML += `<div>[${new Date().toLocaleTimeString()}] Joined successfully.</div>`;
        }, 2500);
      });
    }

    // TLauncher / Minecraft
    const tlauncherPlay = document.getElementById('tlauncher-play-btn');
    if (tlauncherPlay && DOM.tlauncherStatus && DOM.tlauncherLog) {
      tlauncherPlay.addEventListener('click', () => {
        DOM.tlauncherStatus.textContent = 'Downloading Minecraft 1.21.1...';
        DOM.tlauncherLog.innerHTML = '';
        const stamp = () => new Date().toLocaleTimeString();
        const append = (msg) => {
          DOM.tlauncherLog.innerHTML += `<div>[${stamp()}] ${msg}</div>`;
          DOM.tlauncherLog.scrollTop = DOM.tlauncherLog.scrollHeight;
        };
        append('Resolving libraries and assets...');
        pushSystemEvent('Application', 'Information', 4200, 'TLauncher started installing Minecraft 1.21.1.');
        this.pushNotification({
          title: 'TLauncher',
          message: 'Starting Minecraft (simulated).',
          time: 'Now'
        });
        setTimeout(() => {
          append('Downloading client JAR...');
          DOM.tlauncherStatus.textContent = 'Preparing game directory...';
          setTimeout(() => {
            append('Patching game files...');
            setTimeout(() => {
              append('Launching Minecraft window...');
              DOM.tlauncherStatus.textContent = 'Minecraft main menu loaded (simulated).';
            }, 1600);
          }, 1600);
        }, 1400);
      });
    }

    // Geometry Dash
    const gdPlay = document.getElementById('geometrydash-play-btn');
    if (gdPlay && DOM.geometryStatus && DOM.geometryLog) {
      gdPlay.addEventListener('click', () => {
        DOM.geometryStatus.textContent = 'Starting game...';
        DOM.geometryLog.innerHTML = '';
        const stamp = () => new Date().toLocaleTimeString();
        const addLog = (msg) => {
          DOM.geometryLog.innerHTML += `<div>[${stamp()}] ${msg}</div>`;
          DOM.geometryLog.scrollTop = DOM.geometryLog.scrollHeight;
        };
        addLog('Loading level data...');
        setTimeout(() => {
          addLog('Initializing graphics...');
          setTimeout(() => {
            DOM.geometryStatus.textContent = 'Game started (simulated).';
            addLog('Ready to play!');
          }, 1000);
        }, 1000);
      });
    }
    if (gdPlay && DOM.geometryStatus && DOM.geometryLog) {
      gdPlay.addEventListener('click', () => {
        DOM.geometryStatus.textContent = 'Loading Geometry Dash...';
        DOM.geometryLog.innerHTML = '';
        const stamp = () => new Date().toLocaleTimeString();
        const append = (msg) => {
          DOM.geometryLog.innerHTML += `<div>[${stamp()}] ${msg}</div>`;
          DOM.geometryLog.scrollTop = DOM.geometryLog.scrollHeight;
        };
        append('Initializing audio engine...');
        append('Loading textures and level data...');
        pushSystemEvent('Application', 'Information', 4300, 'Geometry Dash launch requested.');
        this.pushNotification({
          title: 'Geometry Dash',
          message: 'Loading main menu (simulated).',
          time: 'Now'
        });
        setTimeout(() => {
          append('Main menu ready.');
          DOM.geometryStatus.textContent = 'Main menu active (simulated).';
        }, 2000);
      });
    }
  },

  renderTaskManager() {
    if (!DOM.taskManagerList) return;
    DOM.taskManagerList.innerHTML = '';
    const processes = CoreState.taskManager.processes;
    if (DOM.taskManagerCount) {
      DOM.taskManagerCount.textContent = processes.length;
    }
    if (!processes.length) {
      DOM.taskManagerList.innerHTML =
        '<tr><td colspan="6" style="padding:4px 6px;color:var(--win11-text-muted);">No processes found.</td></tr>';
      return;
    }
    processes.forEach((proc) => {
      const tr = document.createElement('tr');
      tr.style.cursor = 'pointer';
      tr.innerHTML = `
        <td style="padding:3px 6px;border-bottom:1px solid rgba(30,64,175,0.25);">${proc.name}</td>
        <td style="padding:3px 6px;border-bottom:1px solid rgba(30,64,175,0.25);text-align:right;">${proc.cpu.toFixed(1)}%</td>
        <td style="padding:3px 6px;border-bottom:1px solid rgba(30,64,175,0.25);text-align:right;">${proc.memory} MB</td>
        <td style="padding:3px 6px;border-bottom:1px solid rgba(30,64,175,0.25);text-align:right;">${proc.disk.toFixed(1)} MB/s</td>
        <td style="padding:3px 6px;border-bottom:1px solid rgba(30,64,175,0.25);text-align:right;">${proc.network.toFixed(1)} Mbps</td>
        <td style="padding:3px 6px;border-bottom:1px solid rgba(30,64,175,0.25);">${proc.status}</td>`;
      tr.addEventListener('click', () => {
        // Highlight selected row
        DOM.taskManagerList.querySelectorAll('tr').forEach((row) => {
          row.style.background = '';
        });
        tr.style.background = 'rgba(37,99,235,0.28)';
      });
      DOM.taskManagerList.appendChild(tr);
    });
  },

  renderPowerEvents() {
    if (!DOM.powerEvents) return;
    if (!CoreState.power.recentEvents.length) {
      DOM.powerEvents.textContent = 'No recent power events.';
      return;
    }
    DOM.powerEvents.innerHTML = CoreState.power.recentEvents
      .map((e) => `<div>[${e.time}] ${e.message}</div>`)
      .join('');
  },

  runDefenderScan(type) {
    if (!DOM.defenderStatus || !DOM.defenderProgress) return;
    CoreState.defender.lastScanType = type;
    CoreState.defender.lastScanStatus = 'Running';
    DOM.defenderStatus.textContent = `${type} scan in progress...`;
    DOM.defenderProgress.textContent = 'Scanning system files and memory (simulated)...';
    pushSystemEvent('Application', 'Information', 2200, `${type} scan started.`);
    setTimeout(() => {
      CoreState.defender.lastScanStatus = 'Completed';
      CoreState.defender.lastScan = new Date().toISOString();
      DOM.defenderStatus.textContent = `${type} scan completed. No threats found.`;
      DOM.defenderProgress.textContent = `Last scan: ${new Date(CoreState.defender.lastScan).toLocaleString()}`;
      pushSystemEvent('Application', 'Information', 2201, `${type} scan completed. No threats found.`);
    }, type === 'Quick' ? 2000 : 4500);
  },

  renderSysInfoSection(section) {
    if (!DOM.sysinfoDetails) return;
    const p = CoreState;
    const v = window.VendorProfile || null; // fallback if wired later globally
    const lines = [];
    if (section === 'Summary') {
      lines.push('<strong>Windows 11 Virtual Experience</strong>');
      if (v) {
        lines.push(`${v.cpu.name} • ${(v.memory.sizeMb / 1024).toFixed(1)} GB RAM`);
        lines.push(`${v.board.vendor} ${v.board.model}`);
      }
    } else if (section === 'Motherboard' && v) {
      lines.push(`<strong>Motherboard</strong>`);
      lines.push(`Vendor: ${v.board.vendor}`);
      lines.push(`Model: ${v.board.model}`);
      lines.push(`BIOS: ${v.board.biosVersion} (${v.board.biosDate})`);
    } else if (section === 'CPU' && v) {
      lines.push('<strong>CPU</strong>');
      lines.push(`Name: ${v.cpu.name}`);
      lines.push(`Cores/Threads: ${v.cpu.cores}/${v.cpu.threads}`);
      lines.push(`Base clock: ${v.cpu.baseClockGhz.toFixed(1)} GHz`);
    } else if (section === 'Memory' && v) {
      lines.push('<strong>Memory</strong>');
      lines.push(`Total: ${(v.memory.sizeMb / 1024).toFixed(1)} GB`);
      lines.push(`Type: ${v.memory.type}`);
      lines.push(`Frequency: ${v.memory.freqMhz} MHz`);
    } else if (section === 'Storage' && v) {
      lines.push('<strong>Storage</strong>');
      v.storage.forEach((s) => lines.push(`${s.id}: ${s.description}`));
    } else if (section === 'GPU') {
      lines.push('<strong>GPU</strong>');
      lines.push('Adapter: Virtual Graphics Adapter');
      lines.push('VRAM: 4 GB (simulated)');
    } else {
      lines.push(`No data for section "${section}".`);
    }
    DOM.sysinfoDetails.innerHTML = lines.map((l) => `<div>${l}</div>`).join('');
  },

  renderNotifications() {
    if (!DOM.notificationCenter) return;
    const list = document.getElementById('notification-list');
    if (!CoreState.notifications.items.length) {
      list.innerHTML = `
        <div class="notification-item">
          <div class="notification-item-title">All caught up</div>
          <div>Notification center is clear.</div>
        </div>`;
      return;
    }
    list.innerHTML = '';
    CoreState.notifications.items.forEach((item, index) => {
      const wrapper = document.createElement('div');
      wrapper.className = 'notification-item';
      wrapper.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:start;gap:8px;">
          <div style="flex:1;">
            <div class="notification-item-title">${item.title}</div>
            <div>${item.message}</div>
            <div class="notification-item-time">${item.time}</div>
          </div>
          <button class="notification-delete-btn" data-index="${index}" title="Delete" style="background:transparent;border:none;color:#e5e7eb;cursor:pointer;font-size:16px;padding:4px;opacity:0.7;transition:opacity 0.2s;">🗑️</button>
        </div>`;
      const deleteBtn = wrapper.querySelector('.notification-delete-btn');
      if (deleteBtn) {
        deleteBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          CoreState.notifications.items.splice(index, 1);
          if (CoreState.notifications.unread > 0) {
            CoreState.notifications.unread = Math.max(0, CoreState.notifications.unread - 1);
          }
          this.renderNotifications();
          this.updateNotificationBadge();
        });
        deleteBtn.addEventListener('mouseenter', () => {
          deleteBtn.style.opacity = '1';
        });
        deleteBtn.addEventListener('mouseleave', () => {
          deleteBtn.style.opacity = '0.7';
        });
      }
      list.appendChild(wrapper);
    });
  },

  updateNotificationBadge() {
    if (!DOM.notificationBadge) return;
    const unread = CoreState.notifications.unread;
    DOM.notificationBadge.style.display = unread > 0 ? 'inline-flex' : 'none';
    if (unread > 0) {
      DOM.notificationBadge.textContent = unread;
    }
  },

  pushNotification(item) {
    CoreState.notifications.items.unshift({
      ...item,
      time: item.time || 'Just now'
    });
    CoreState.notifications.unread += 1;
    this.renderNotifications();
    this.updateNotificationBadge();
  },

  clearNotifications() {
    CoreState.notifications.items = [];
    CoreState.notifications.unread = 0;
    this.renderNotifications();
    this.updateNotificationBadge();
  },

  initHotkeys() {
    document.addEventListener('keydown', (event) => {
      const key = event.key;

      if (CoreState.config.useWinKeyHotkeys) {
        if (key === 'Meta' && !winKeyActive) {
          winKeyActive = true;
          winKeyUsed = false;
        }
        if (winKeyActive && key !== 'Meta') {
          winKeyUsed = true;
        }
        if (event.metaKey && (key === 'e' || key === 'E')) {
          event.preventDefault();
          this.openApp('File Explorer');
        }
        if (event.metaKey && (key === 'i' || key === 'I')) {
          event.preventDefault();
          this.openApp('Settings');
        }
        if (event.metaKey && (key === 'a' || key === 'A')) {
          event.preventDefault();
          this.toggleQuickSettings(true);
        }
        if (event.metaKey && (key === 'n' || key === 'N')) {
          event.preventDefault();
          this.toggleNotificationCenter(true);
        }
      }

      const hk = CoreState.config.hotkeys || { explorer: 'e', settings: 'i', quick: 'a', notifications: 'n', taskManager: 't', calculator: 'c', notepad: 'n', photos: 'p', edge: 'b' };

      if (event.ctrlKey && event.altKey && (key.toLowerCase() === (hk.explorer || 'e'))) {
        event.preventDefault();
        this.openApp('File Explorer');
      }

      if (event.ctrlKey && event.altKey && (key.toLowerCase() === (hk.settings || 'i'))) {
        event.preventDefault();
        this.openApp('Settings');
      }

      if (event.ctrlKey && event.altKey && (key.toLowerCase() === (hk.quick || 'a'))) {
        event.preventDefault();
        this.toggleQuickSettings(true);
      }

      if (event.ctrlKey && event.altKey && (key.toLowerCase() === (hk.notifications || 'n'))) {
        event.preventDefault();
        this.toggleNotificationCenter(true);
      }

      if (event.ctrlKey && event.altKey && (key.toLowerCase() === (hk.taskManager || 't'))) {
        event.preventDefault();
        this.openApp('Task Manager');
      }

      if (event.ctrlKey && event.altKey && (key.toLowerCase() === (hk.calculator || 'c'))) {
        event.preventDefault();
        this.openApp('Calculator');
      }

      if (event.ctrlKey && event.altKey && (key.toLowerCase() === (hk.notepad || 'n'))) {
        event.preventDefault();
        this.openApp('Notepad');
      }

      if (event.ctrlKey && event.altKey && (key.toLowerCase() === (hk.photos || 'p'))) {
        event.preventDefault();
        this.openApp('Photos');
      }

      if (event.ctrlKey && event.altKey && (key.toLowerCase() === (hk.edge || 'b'))) {
        event.preventDefault();
        this.openApp('Microsoft Edge');
      }

      if (event.altKey && key === 'Tab') {
        event.preventDefault();
        this.cycleWindows();
      }

    });

    document.addEventListener('keyup', (event) => {
      if (event.key === 'Meta') {
        if (CoreState.config.useWinKeyHotkeys) {
          if (!winKeyUsed) {
            this.toggleStartMenu();
          }
          winKeyActive = false;
          winKeyUsed = false;
        }
      }
    });

    const clearBtn = document.getElementById('notifications-clear');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => this.clearNotifications());
    }
  },

  toggleStartMenu() {
    if (DOM.startMenu.style.display === 'flex') {
      this.hideStartMenu();
      return;
    }
    this.hideQuickSettings();
    this.hideNotificationCenter();
    DOM.startMenu.style.display = 'flex';
    DOM.startButton.classList.add('active');
    DOM.startSearch.value = '';
  },

  hideStartMenu() {
    DOM.startMenu.style.display = 'none';
    DOM.startButton.classList.remove('active');
  },

  toggleQuickSettings(FromHotkey = false) {
    if (DOM.quickSettingsPanel.style.display === 'flex') {
      this.hideQuickSettings();
      return;
    }
    this.hideStartMenu();
    if (!FromHotkey) this.hideNotificationCenter();
    DOM.quickSettingsPanel.style.display = 'flex';
    DOM.quickSettingsButton.classList.add('active');
  },

  hideQuickSettings() {
    DOM.quickSettingsPanel.style.display = 'none';
    DOM.quickSettingsButton.classList.remove('active');
  },

  toggleNotificationCenter() {
    if (DOM.notificationCenter.style.display === 'flex') {
      this.hideNotificationCenter();
      return;
    }
    this.hideStartMenu();
    this.hideQuickSettings();
    DOM.notificationCenter.style.display = 'flex';
    DOM.notificationButton.classList.add('active');
    CoreState.notifications.unread = 0;
    this.updateNotificationBadge();
  },

  hideNotificationCenter() {
    DOM.notificationCenter.style.display = 'none';
    DOM.notificationButton.classList.remove('active');
  },

  hidePanels() {
    this.hideStartMenu();
    this.hideQuickSettings();
    this.hideNotificationCenter();
  },

  openApp(appName) {
    const app = findApp(appName);
    if (!app) {
      console.warn(`App not found: ${appName}`);
      return;
    }
    const windowEl = document.getElementById(app.windowId);
    if (!windowEl) {
      console.warn(`Window not found: ${app.windowId}`);
      return;
    }
    windowEl.style.display = 'flex';
    windowEl.classList.remove('closing');
    windowEl.style.animation = 'window-in 130ms ease-out';
    this.focusWindow(app.windowId);
    this.addToTaskbar(app);
    if (app.windowId === 'edge-window' && DOM.edgeUrl && DOM.edgeUrl.value.trim() === '') {
      DOM.edgeUrl.value = 'https://www.bing.com/search?q=windows+11';
    }
    if (app.windowId === 'roblox-window' && !robloxIntroPlayed) {
      this.startRobloxIntro();
      robloxIntroPlayed = true;
    }
    if (app.windowId === 'tlauncher-window') {
      this.initTLauncher();
    }
    if (app.windowId === 'geometrydash-window') {
      this.startGeometryDashIntro();
    }
    if (app.windowId === 'defender-window') {
      // Ensure Defender UI is initialized
      if (DOM.defenderStatus) {
        if (CoreState.defender.lastScanStatus === 'Idle') {
          DOM.defenderStatus.textContent = 'No recent scans';
        }
      }
    }
    this.hidePanels();
  },

  focusWindow(windowId) {
    const windowEl = document.getElementById(windowId);
    if (!windowEl) return;
    zIndexCounter += 1;
    windowEl.style.zIndex = zIndexCounter;
    const index = openOrder.indexOf(windowId);
    if (index !== -1) {
      openOrder.splice(index, 1);
    }
    openOrder.push(windowId);
  },

  cycleWindows() {
    if (!openOrder.length) return;
    const next = openOrder.pop();
    openOrder.unshift(next);
    const windowEl = document.getElementById(next);
    if (windowEl && windowEl.style.display !== 'none') {
      this.focusWindow(next);
    }
  },

  addToTaskbar(app) {
    const existing = document.getElementById(`taskbar-icon-${app.windowId}`);
    if (existing) {
      existing.classList.add('active');
      return;
    }
    const button = document.createElement('button');
    button.className = 'taskbar-button active';
    button.id = `taskbar-icon-${app.windowId}`;
    button.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;gap:1px;">
        <img src="${app.icon}" alt="${app.name}">
        <div class="taskbar-indicator-dot"></div>
      </div>`;
    button.addEventListener('click', () => {
      const win = document.getElementById(app.windowId);
      if (!win) return;
      if (win.style.display === 'none') {
        win.style.display = 'flex';
        this.focusWindow(app.windowId);
      } else {
        win.style.display = 'none';
      }
    });
    DOM.taskbarCenter.appendChild(button);
  },

  removeFromTaskbar(windowId) {
    const button = document.getElementById(`taskbar-icon-${windowId}`);
    if (button) button.remove();
  },

  minimizeWindow(windowId) {
    const windowEl = document.getElementById(windowId);
    if (windowEl) {
      windowEl.style.display = 'none';
    }
  },

  closeWindow(windowId) {
    const windowEl = document.getElementById(windowId);
    if (windowEl) {
      windowEl.classList.add('closing');
      setTimeout(() => {
        if (windowEl) {
          windowEl.style.display = 'none';
          windowEl.classList.remove('closing');
        }
      }, 150);
    }
    this.removeFromTaskbar(windowId);
  },

  deleteDesktopItem() {
    if (!contextTarget) return;
    const appName = contextTarget.dataset.app;
    delete CoreState.desktop.positions[appName];
    contextTarget.remove();
    contextTarget = null;
    saveDesktopLayout(CoreState.desktop.positions);
    this.pushNotification({
      title: 'Desktop',
      message: `${appName} shortcut removed.`,
      time: 'Now'
    });
  },

  navigateEdge() {
    if (!DOM.edgeUrl.value.trim()) return;
    let query = DOM.edgeUrl.value.trim();
    if (!/^https?:\/\//i.test(query)) {
      if (query.includes('.')) {
        query = `https://${query}`;
      } else {
        query = `https://www.bing.com/search?q=${encodeURIComponent(query)}&form=QBRE`;
      }
    }
    DOM.edgeUrl.value = query;
    DOM.edgeIframe.src = query;
    this.setBrowserStatus('Loading...');
  },

  openInRealBrowser() {
    if (!DOM.edgeUrl.value.trim()) return;
    let url = DOM.edgeUrl.value.trim();
    if (!/^https?:\/\//i.test(url)) {
      url = `https://${url}`;
    }
    window.open(url, '_blank');
  },

  setBrowserStatus(message) {
    if (DOM.edgeStatus) {
      DOM.edgeStatus.textContent = message;
    }
  },

  initPhotoViewer() {
    if (!DOM.photoGrid || !DOM.photoPreview) return;
    DOM.photoGrid.innerHTML = '';
    WallpaperCatalog.forEach((wallpaper, index) => {
      const thumb = document.createElement('div');
      thumb.className = 'photo-thumb';
      if (index === 0) thumb.classList.add('active');
      thumb.innerHTML = `<img src="${wallpaper.url}" alt="${wallpaper.name}">`;
      thumb.title = wallpaper.name;
      thumb.addEventListener('click', () => {
        DOM.photoPreview.src = wallpaper.url;
        DOM.photoGrid.querySelectorAll('.photo-thumb').forEach((node) => node.classList.remove('active'));
        thumb.classList.add('active');
      });
      DOM.photoGrid.appendChild(thumb);
      if (index === 0) {
        DOM.photoPreview.src = wallpaper.url;
      }
    });
  },

  initWeatherWidget() {
    if (!DOM.weatherForecast || !DOM.weatherTemp) return;
    const now = new Date();
    const hours = now.getHours();
    const dataset = [
      { label: 'Now', temp: 22, status: 'Partly cloudy' },
      { label: '15:00', temp: 23, status: 'Breezy' },
      { label: '18:00', temp: 19, status: 'Light rain' },
      { label: '21:00', temp: 16, status: 'Clear' }
    ];
    DOM.weatherForecast.innerHTML = '';
    dataset.forEach((entry, index) => {
      if (index === 0) {
        DOM.weatherStatus.textContent = entry.status;
        DOM.weatherTemp.textContent = `${entry.temp}°`;
      }
      const card = document.createElement('div');
      card.className = 'weather-card';
      card.innerHTML = `
        <strong>${entry.label}</strong>
        <div>${entry.temp}°C</div>
        <div>${entry.status}</div>`;
      DOM.weatherForecast.appendChild(card);
    });
    DOM.weatherCity.textContent = 'Kyiv';
    DOM.weatherStatus.textContent = `${dataset[0].status} • Updated ${hours}:${String(now.getMinutes()).padStart(2, '0')}`;
  },

  updateClock() {
    const now = new Date();
    const time = now.toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
    const date = now.toLocaleDateString(undefined, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
    DOM.clock.innerHTML = `${time}<br>${date}`;
  },

  shutdownSystem() {
    this.hideStartMenu();
    if (!DOM.shutdownOverlay) return;
    // Apply blur to desktop background, but not to the overlay itself
    const desktopBg = document.querySelector('.windows-desktop-bg');
    if (desktopBg) {
      desktopBg.style.filter = 'grayscale(1) blur(4px)';
      desktopBg.style.opacity = '0.3';
    }
    DOM.shutdownOverlay.style.display = 'flex';
    DOM.shutdownOverlay.style.zIndex = '3000';
    this.pushNotification({
      title: 'Power',
      message: 'System is shutting down...',
      time: 'Now'
    });
  },

  powerOn() {
    if (!DOM.shutdownOverlay) return;
    DOM.shutdownOverlay.style.display = 'none';
    const desktopBg = document.querySelector('.windows-desktop-bg');
    if (desktopBg) {
      desktopBg.style.filter = '';
      desktopBg.style.opacity = '1';
    }
    this.applyDisplayEffects();
    this.pushNotification({
      title: 'Power',
      message: 'System resumed.',
      time: 'Now'
    });
  },

  restartSystem() {
    window.location.reload();
  },

};
