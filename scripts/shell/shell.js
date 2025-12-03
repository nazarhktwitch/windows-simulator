import {
  CoreState,
  WallpaperCatalog,
  ExplorerStructure,
  loadDesktopLayout,
  saveDesktopLayout,
  pushSystemEvent,
  generateProcessList,
  saveUserConfig
} from '../core/state.js';
import { readDirByExplorerPath, writeFileToFolder, readFileMeta, syncPhotosFolder } from '../core/fs.js';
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
    this.initPhotoViewer().catch(() => {});
    this.initWeatherWidget();
    this.initQuickSettings();
    this.initNotifications(true);
    this.initHotkeys();
    this.initSystemUtilities();
    this.initGameLaunchers();
    this.initEaglerCraft();
    this.loadTheme();
    this.loadWallpaper();
    this.updateClock();
    setInterval(() => this.updateClock(), 1000);
  },
  
  loadWallpaper() {
    if (CoreState.config.wallpaper) {
      DOM.desktop.style.backgroundImage = `url('${CoreState.config.wallpaper}')`;
    } else {
      DOM.desktop.style.backgroundImage = `url('wallpapers/wallpaper2.png')`;
      CoreState.config.wallpaper = 'wallpapers/wallpaper2.png';
    }
  },

  loadTheme() {
    const theme = CoreState.config.theme || 'dark';
    this.applyTheme(theme);
    const themeSelect = document.getElementById('settings-theme');
    if (themeSelect) themeSelect.value = theme;
    const accentColor = CoreState.config.accentColor || '#2563eb';
    document.documentElement.style.setProperty('--win11-accent', accentColor);
    document.documentElement.style.setProperty('--win11-accent-soft', `${accentColor}59`);
    const accentInput = document.getElementById('settings-accent');
    if (accentInput) accentInput.value = accentColor;
  },

  applyTheme(theme) {
    theme = 'dark';
    CoreState.config.theme = 'dark';
    document.body.setAttribute('data-theme', theme);
    const root = document.documentElement;
    const accentColor = CoreState.config.accentColor || '#2563eb';
    
    root.style.setProperty('--win11-accent', accentColor);
    root.style.setProperty('--win11-accent-soft', `${accentColor}59`);
    
    if (!CoreState.config.animations) {
      root.style.setProperty('--window-animation', 'none');
    } else {
      root.style.setProperty('--window-animation', 'window-in 130ms ease-out');
    }
    
    root.style.setProperty('--win11-bg', '#020617');
    root.style.setProperty('--win11-taskbar', 'rgba(15, 23, 42, 0.85)');
    root.style.setProperty('--win11-glass', 'rgba(15, 23, 42, 0.75)');
    root.style.setProperty('--win11-border', 'rgba(148, 163, 184, 0.4)');
    root.style.setProperty('--win11-text', '#e5e7eb');
    root.style.setProperty('--win11-text-muted', '#9ca3af');
    root.style.setProperty('--win11-window-bg', 'rgba(15, 23, 42, 0.98)');
    root.style.setProperty('--win11-text-inverse', '#000000');
    
    document.querySelectorAll('.window').forEach(win => {
      win.style.background = `var(--win11-window-bg, linear-gradient(135deg, rgba(15, 23, 42, 0.98), rgba(15, 23, 42, 0.94)))`;
      win.style.color = 'var(--win11-text)';
    });

    document.querySelectorAll('.window-header').forEach(header => {
      header.style.background = `radial-gradient(circle at top left, ${accentColor}4d, var(--win11-glass))`;
      header.style.color = 'var(--win11-text)';
    });
    
    if (DOM.startMenu) {
      DOM.startMenu.style.color = 'var(--win11-text)';
    }
    
    if (DOM.notificationCenter) {
      DOM.notificationCenter.style.color = 'var(--win11-text)';
    }
    
    if (DOM.quickSettingsPanel) {
      DOM.quickSettingsPanel.style.color = 'var(--win11-text)';
    }
    
    if (DOM.desktop) {
      DOM.desktop.style.color = 'var(--win11-text)';
    }
    
    if (DOM.explorerSidebar) {
      DOM.explorerSidebar.style.color = 'var(--win11-text)';
    }
    if (DOM.explorerList) {
      DOM.explorerList.style.color = 'var(--win11-text)';
    }
    
    setTimeout(() => {
      const textColor = '#e5e7eb';
      const textSelectors = [
        'div', 'span', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
        'button', 'input', 'textarea', 'select', 'option',
        'label', 'td', 'th', 'li', 'a',
        '.start-app', '.taskbar-button', '.window-control-btn',
        '.notification-item-title', '.notification-item-time',
        '.quick-settings-toggle',
        '.explorer-entry', '.entry-name', '.entry-meta',
        '.photo-thumb', '.weather-card', '.calc-display',
        '.notepad-textarea', '#edge-url',
        '.settings-section-title', '.settings-option-label',
        '.window-content', '.window-header', '.start-menu',
        '.notification-center', '.quick-settings-panel',
        '.explorer-sidebar', '.explorer-list', '.explorer-toolbar',
        '.explorer-path', '.desktop-icon', '.context-menu'
      ];
      
      textSelectors.forEach(selector => {
        document.querySelectorAll(selector).forEach(el => {
          if (el.closest('.bios-screen, .bios-setup, .bios-content')) {
            return;
          }
          if (!el.style.color || el.style.color.includes('var(') || el.style.color === '') {
            el.style.color = textColor;
          }
        });
      });

      document.querySelectorAll('input[type="text"], input[type="search"], textarea').forEach(el => {
        if (el.closest('.bios-screen, .bios-setup')) {
          return;
        }
        el.style.color = textColor;
        el.style.backgroundColor = 'rgba(15, 23, 42, 0.9)';
      });
    }, 100);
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
    DOM.modalOverlay = document.getElementById('modal-overlay');
    DOM.modalDialog = document.getElementById('modal-dialog');
    DOM.modalMessage = document.getElementById('modal-message');
    DOM.modalPrimaryBtn = document.getElementById('modal-primary-btn');
    DOM.modalSecondaryBtn = document.getElementById('modal-secondary-btn');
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
      if (action === 'view') {
        this.pushNotification({ title: 'Desktop', message: 'View options', time: 'Now' });
      } else if (action === 'sort') {
        this.pushNotification({ title: 'Desktop', message: 'Sort options', time: 'Now' });
      } else if (action === 'refresh') {
        this.pushNotification({ title: 'Desktop', message: 'Desktop refreshed', time: 'Now' });
      } else if (action === 'paste' || action === 'paste-shortcut') {
        this.pushNotification({ title: 'Desktop', message: 'No items to paste', time: 'Now' });
      } else if (action === 'new') {
        this.pushNotification({ title: 'Desktop', message: 'New item options', time: 'Now' });
      } else       if (action === 'display-settings') {
        this.openApp('Settings');
        setTimeout(() => {
          const settingsContent = document.querySelector('#settings-window .window-content');
          if (settingsContent) {
            const allSections = settingsContent.querySelectorAll('.settings-section-title');
            if (allSections.length > 0) {
              allSections[0].scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }
        }, 200);
      } else if (action === 'personalize') {
        this.openApp('Settings');
        setTimeout(() => {
          const settingsContent = document.querySelector('#settings-window .window-content');
          if (settingsContent) {
            const personalizeSection = Array.from(settingsContent.querySelectorAll('.settings-section-title')).find(el => el.textContent.includes('Personalization'));
            if (personalizeSection) {
              personalizeSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }
        }, 200);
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
      } else if (actionBtn.dataset.action === 'maximize') {
        this.toggleMaximizeWindow(windowId);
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
      // Sync initial UI state from CoreState
      if (id === 'settings-toggle-sound') {
        toggle.setAttribute('data-on', String(CoreState.config.soundOnBoot));
      } else if (id === 'settings-toggle-animations') {
        toggle.setAttribute('data-on', String(CoreState.config.animations));
      } else if (id === 'settings-toggle-win-hotkeys') {
        toggle.setAttribute('data-on', String(CoreState.config.useWinKeyHotkeys));
      }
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
        saveUserConfig();
      });
    });

    const wallpaperButton = document.getElementById('settings-wallpaper-btn');
    if (wallpaperButton) {
      wallpaperButton.addEventListener('click', () => this.openApp('Wallpaper Changer'));
    }
    const themeSelect = document.getElementById('settings-theme');
    if (themeSelect) {
      themeSelect.value = 'dark';
      themeSelect.disabled = true;
      themeSelect.title = 'Dark theme only';
    }
    const accentInput = document.getElementById('settings-accent');
    if (accentInput) {
      accentInput.value = CoreState.config.accentColor || '#2563eb';
      accentInput.addEventListener('change', (e) => {
        CoreState.config.accentColor = e.target.value;
        document.documentElement.style.setProperty('--win11-accent', e.target.value);
        document.documentElement.style.setProperty('--win11-accent-soft', `${e.target.value}59`);
        this.applyTheme('dark');
        saveUserConfig();
        this.showRestartDialog('Accent color has been updated. Restart is recommended to apply changes to all windows.');
      });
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
        saveUserConfig();
      });
      input.addEventListener('keydown', (e) => {
        if (e.key.length === 1) {
          e.preventDefault();
          input.value = e.key.toUpperCase();
          CoreState.config.hotkeys[key] = e.key.toLowerCase();
          saveUserConfig();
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
        writeFileToFolder(
          ['This PC', 'Local Disk (C:)', 'Users', 'NazarHK', 'Documents'],
          {
            name: filename,
            size: `${Math.ceil(text.length / 1024)} KB`,
            content: text
          }
        );
        pushSystemEvent('Notepad', 'Information', 2001, `File "${filename}" saved.`);
      }
    });
    openBtn.addEventListener('click', () => {
      const filename = prompt('Enter filename to open:', 'note.txt');
      if (filename) {
        let text = localStorage.getItem(`notepad_${filename}`);
        if (text === null) {
          const docsPath = ['This PC', 'Local Disk (C:)', 'Users', 'NazarHK', 'Documents'];
          const fileMeta = readFileMeta(docsPath, filename);
          if (fileMeta && fileMeta.content) {
            text = fileMeta.content;
          }
        }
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
    CoreState.config.wallpaper = url;
    saveUserConfig();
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
              const fileContent = readFileMeta(path, name);
              if (fileContent && fileContent.content) {
                area.value = fileContent.content;
              } else {
                area.value = `Opened file: ${name}\n\nContent loaded from file system.`;
              }
            }
          } else if (name.toLowerCase().match(/\.(jpg|jpeg|png|gif)$/)) {
            this.openApp('Photos');
            if (DOM.photoPreview) {
              const photoUrl = `images/photos/${name}`;
              DOM.photoPreview.src = photoUrl;
              this.initPhotoViewer().catch(() => {});
            }
          }
          this.pushNotification({
            title: 'File Explorer',
            message: `${entry.name} opened.`,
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
      saveUserConfig();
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
      pushSystemEvent('System', 'Information', 1000, 'Windows boot completed successfully.');
      pushSystemEvent('Application', 'Information', 2001, 'Windows Defender is running with real-time protection.');
      pushSystemEvent('Security', 'Information', 3004, 'BitLocker Drive Encryption is available.');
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
        bitStatus.textContent = 'Drive unlocked. You can now access encrypted data.';
        pushSystemEvent('Security', 'Information', 3100, 'BitLocker recovery key accepted.');
        this.pushNotification({
          title: 'BitLocker',
          message: 'Drive unlocked successfully.',
          time: 'Now'
        });
      });
      bitMore.addEventListener('click', () => {
        bitStatus.textContent =
          'Look for your recovery key in your Microsoft account, a USB stick, printed document, or with your administrator.';
      });
      bitSkip.addEventListener('click', () => {
        CoreState.bitlocker.lastPromptResult = 'skipped';
        bitStatus.textContent = 'You chose to skip BitLocker recovery. Some drives may remain locked.';
        pushSystemEvent('Security', 'Warning', 3101, 'User skipped BitLocker recovery.');
      });
    }

  },

  initGameLaunchers() {
    const gdWindow = document.getElementById('geometrydash-window');
    if (gdWindow) {
      const loadingScreen = document.getElementById('geometrydash-loading-screen');
      const menu = document.getElementById('geometrydash-menu');
      if (loadingScreen && menu) {
        setTimeout(() => {
          loadingScreen.style.display = 'none';
          menu.style.display = 'flex';
        }, 2000);
      }
    }
  },

  initEaglerCraft() {
    const startBtn = document.getElementById('eaglercraft-start-btn');
    const iframe = document.getElementById('eaglercraft-iframe');
    const helpText = iframe?.parentElement?.querySelector('div[style*="bottom:20px"]');
    if (startBtn && iframe) {
      let iframeLoaded = false;
      
      iframe.addEventListener('load', () => {
        iframeLoaded = true;
        setTimeout(() => {
          try {
            if (iframe.contentWindow) {
              iframe.contentWindow.focus();
              const doc = iframe.contentWindow.document;
              if (doc && doc.body) {
                doc.body.focus();
                doc.body.click();
                if (doc.body.requestPointerLock) {
                  doc.body.requestPointerLock();
                }
              }
            }
          } catch (e) {
            console.warn('Cannot access iframe content:', e);
          }
        }, 500);
      });

      startBtn.addEventListener('click', () => {
        startBtn.style.display = 'none';
        if (helpText) helpText.style.display = 'none';
        iframe.style.display = 'block';
        
        setTimeout(() => {
          iframe.focus({ preventScroll: true });
          
          if (iframeLoaded) {
            try {
              if (iframe.contentWindow) {
                iframe.contentWindow.focus();
                const doc = iframe.contentWindow.document;
                if (doc && doc.body) {
                  doc.body.focus();
                  const clickEvent = new MouseEvent('click', {
                    view: iframe.contentWindow,
                    bubbles: true,
                    cancelable: true
                  });
                  doc.body.dispatchEvent(clickEvent);
                  
                  if (doc.body.requestPointerLock) {
                    doc.body.requestPointerLock();
                  }
                  
                  doc.addEventListener('click', () => {
                    iframe.contentWindow.focus();
                    doc.body.focus();
                    if (doc.body.requestPointerLock) {
                      doc.body.requestPointerLock();
                    }
                  }, { once: true });
                }
              }
            } catch (e) {
              console.warn('Cannot access iframe content:', e);
            }
          }
        }, 100);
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
    let selectedProcess = null;
    processes.forEach((proc, index) => {
      const tr = document.createElement('tr');
      tr.style.cursor = 'pointer';
      tr.dataset.processIndex = index;
      tr.innerHTML = `
        <td style="padding:3px 6px;border-bottom:1px solid rgba(30,64,175,0.25);">${proc.name}</td>
        <td style="padding:3px 6px;border-bottom:1px solid rgba(30,64,175,0.25);text-align:right;">${proc.cpu.toFixed(1)}%</td>
        <td style="padding:3px 6px;border-bottom:1px solid rgba(30,64,175,0.25);text-align:right;">${proc.memory} MB</td>
        <td style="padding:3px 6px;border-bottom:1px solid rgba(30,64,175,0.25);text-align:right;">${proc.disk.toFixed(1)} MB/s</td>
        <td style="padding:3px 6px;border-bottom:1px solid rgba(30,64,175,0.25);text-align:right;">${proc.network.toFixed(1)} Mbps</td>
        <td style="padding:3px 6px;border-bottom:1px solid rgba(30,64,175,0.25);">${proc.status}</td>`;
      tr.addEventListener('click', () => {
        DOM.taskManagerList.querySelectorAll('tr').forEach((row) => {
          row.style.background = '';
        });
        tr.style.background = 'rgba(37,99,235,0.28)';
        selectedProcess = index;
      });
      DOM.taskManagerList.appendChild(tr);
    });
    
    const tmEndTask = document.getElementById('taskmgr-end-task-btn');
    if (tmEndTask) {
      tmEndTask.addEventListener('click', () => {
        if (selectedProcess !== null && selectedProcess < processes.length) {
          const procName = processes[selectedProcess].name;
          if (procName === 'System' || procName === 'Registry' || procName === 'smss.exe' || procName === 'csrss.exe' || procName === 'winlogon.exe') {
            this.pushNotification({ title: 'Task Manager', message: 'Cannot end this process. Access is denied.', time: 'Now' });
            return;
          }
          processes.splice(selectedProcess, 1);
          selectedProcess = null;
          this.renderTaskManager();
          this.pushNotification({ title: 'Task Manager', message: `Process "${procName}" ended successfully.`, time: 'Now' });
        } else {
          this.pushNotification({ title: 'Task Manager', message: 'Please select a process to end.', time: 'Now' });
        }
      });
    }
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
    const duration = type === 'Quick' ? 2000 : 8000;
    DOM.defenderStatus.textContent = `${type} scan in progress...`;
    DOM.defenderProgress.innerHTML = '<div style="margin-top:8px;"><div style="width:100%;height:4px;background:rgba(148,163,184,0.2);border-radius:2px;overflow:hidden;"><div id="defender-progress-bar" style="height:100%;background:#2563eb;width:0%;transition:width 0.3s;"></div></div><div style="margin-top:4px;font-size:11px;" id="defender-progress-text">Scanning system files and memory...</div></div>';
    pushSystemEvent('Application', 'Information', 2200, `${type} scan started.`);
    let progress = 0;
    const interval = setInterval(() => {
      progress = Math.min(100, progress + Math.random() * 5 + 2);
      const progressBar = document.getElementById('defender-progress-bar');
      const progressText = document.getElementById('defender-progress-text');
      if (progressBar) progressBar.style.width = `${progress}%`;
      if (progressText) {
        const filesScanned = Math.floor(progress * 545.99);
        progressText.textContent = `Scanning... ${filesScanned} files scanned`;
      }
      if (progress >= 100) {
        clearInterval(interval);
        CoreState.defender.lastScanStatus = 'Completed';
        CoreState.defender.lastScan = new Date().toISOString();
        DOM.defenderStatus.textContent = `${type} scan completed. No threats found.`;
        DOM.defenderProgress.innerHTML = `<div style="margin-top:8px;"><div style="width:100%;height:4px;background:rgba(34,197,94,0.3);border-radius:2px;"><div style="height:100%;background:#22c55e;width:100%;"></div></div><div style="margin-top:4px;font-size:11px;">Last scan: ${new Date(CoreState.defender.lastScan).toLocaleString()}</div></div>`;
        pushSystemEvent('Application', 'Information', 2201, `${type} scan completed. No threats found.`);
      }
    }, duration / 100);
  },

  renderSysInfoSection(section) {
    if (!DOM.sysinfoDetails) return;
    const p = CoreState;
    const v = window.VendorProfile || null; // fallback if wired later globally
    const lines = [];
    if (section === 'Summary') {
      lines.push('<strong>Windows 11 Pro</strong>');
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
      lines.push('VRAM: 4 GB');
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
    const savedState = typeof window !== 'undefined' && window.localStorage ? window.localStorage.getItem(`win11.window.${app.windowId}`) : null;
    if (savedState) {
      try {
        const state = JSON.parse(savedState);
        if (state.left) windowEl.style.left = state.left;
        if (state.top) windowEl.style.top = state.top;
        if (state.width) windowEl.style.width = state.width;
        if (state.height) windowEl.style.height = state.height;
        if (state.maximized) windowEl.classList.add('maximized');
      } catch {}
    }
    windowEl.style.display = 'flex';
    windowEl.classList.remove('closing');
    if (CoreState.config.animations) {
      windowEl.style.animation = 'window-in 130ms ease-out';
    } else {
      windowEl.style.animation = 'none';
    }
    this.focusWindow(app.windowId);
    this.addToTaskbar(app);
    const taskbarBtn = document.getElementById(`taskbar-icon-${app.windowId}`);
    if (taskbarBtn) {
      taskbarBtn.classList.add('active');
    }
    if (app.windowId === 'eaglercraft-window') {
      const startBtn = document.getElementById('eaglercraft-start-btn');
      const iframe = document.getElementById('eaglercraft-iframe');
      const helpText = windowEl.querySelector('div[style*="bottom:20px"]');
      if (startBtn) startBtn.style.display = 'block';
      if (iframe) {
        iframe.style.display = 'none';
        iframe.src = iframe.src;
      }
      if (helpText) helpText.style.display = 'block';
    }
    if (app.windowId === 'photos-window') {
      this.initPhotoViewer().catch(() => {});
    }
    if (app.windowId === 'edge-window' && DOM.edgeUrl && DOM.edgeUrl.value.trim() === '') {
      DOM.edgeUrl.value = 'https://www.bing.com/search?q=windows+11';
    }
    if (app.windowId === 'geometrydash-window') {
      const loadingScreen = document.getElementById('geometrydash-loading-screen');
      const menu = document.getElementById('geometrydash-menu');
      if (loadingScreen && menu) {
        loadingScreen.style.display = 'flex';
        menu.style.display = 'none';
        setTimeout(() => {
          loadingScreen.style.display = 'none';
          menu.style.display = 'flex';
        }, 2000 + Math.random() * 1000);
      }
    }
    if (app.windowId === 'defender-window') {
      if (DOM.defenderStatus && CoreState.defender.lastScanStatus === 'Idle') {
        DOM.defenderStatus.textContent = 'No recent scans';
      }
    }
    if (app.windowId === 'roblox-window') {
      const loadingScreen = document.getElementById('roblox-loading-screen');
      const menu = document.getElementById('roblox-menu');
      if (loadingScreen && menu) {
        loadingScreen.style.display = 'flex';
        menu.style.display = 'none';
        setTimeout(() => {
          loadingScreen.style.display = 'none';
          menu.style.display = 'flex';
        }, 2500);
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
      const win = document.getElementById(app.windowId);
      if (win && win.style.display !== 'none') {
        existing.classList.add('active');
      } else {
        existing.classList.remove('active');
      }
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
        button.classList.add('active');
      } else {
        win.style.display = 'none';
        button.classList.remove('active');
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
      const taskbarBtn = document.getElementById(`taskbar-icon-${windowId}`);
      if (taskbarBtn) {
        taskbarBtn.classList.remove('active');
      }
    }
  },

  resetAppState(windowId) {
    const windowEl = document.getElementById(windowId);
    if (!windowEl) return;
    
    if (windowId === 'eaglercraft-window') {
      const startBtn = document.getElementById('eaglercraft-start-btn');
      const iframe = document.getElementById('eaglercraft-iframe');
      const helpText = windowEl.querySelector('div[style*="bottom:20px"]');
      if (startBtn) startBtn.style.display = 'block';
      if (iframe) {
        iframe.style.display = 'none';
        iframe.src = iframe.src;
      }
      if (helpText) helpText.style.display = 'block';
    } else if (windowId === 'edge-window') {
      if (DOM.edgeIframe) {
        DOM.edgeIframe.src = 'about:blank';
      }
    } else if (windowId === 'geometrydash-window') {
      const loadingScreen = document.getElementById('geometrydash-loading-screen');
      const menu = document.getElementById('geometrydash-menu');
      if (loadingScreen && menu) {
        loadingScreen.style.display = 'flex';
        menu.style.display = 'none';
      }
    } else if (windowId === 'roblox-window') {
      const loadingScreen = document.getElementById('roblox-loading-screen');
      const menu = document.getElementById('roblox-menu');
      if (loadingScreen && menu) {
        loadingScreen.style.display = 'flex';
        menu.style.display = 'none';
      }
    } else if (windowId === 'notepad-window') {
      const textarea = document.getElementById('notepad-textarea');
      if (textarea) {
        textarea.value = '';
      }
    }
  },

  closeWindow(windowId) {
    const windowEl = document.getElementById(windowId);
    if (windowEl) {
      this.resetAppState(windowId);
      const appState = {
        display: 'none',
        zIndex: windowEl.style.zIndex,
        left: windowEl.style.left,
        top: windowEl.style.top,
        width: windowEl.style.width,
        height: windowEl.style.height,
        maximized: windowEl.classList.contains('maximized')
      };
      if (typeof window !== 'undefined' && window.localStorage) {
        try {
          window.localStorage.setItem(`win11.window.${windowId}`, JSON.stringify(appState));
        } catch {}
      }
      windowEl.classList.add('closing');
      setTimeout(() => {
        if (windowEl) {
          windowEl.style.display = 'none';
          windowEl.classList.remove('closing');
        }
      }, 150);
    }
    this.removeFromTaskbar(windowId);
    this.deactivateTaskbarButton(windowId);
  },

  toggleMaximizeWindow(windowId) {
    const windowEl = document.getElementById(windowId);
    if (!windowEl) return;
    if (windowEl.classList.contains('maximized')) {
      windowEl.classList.remove('maximized');
    } else {
      windowEl.classList.add('maximized');
      this.focusWindow(windowId);
    }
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

  async initPhotoViewer() {
    if (!DOM.photoGrid || !DOM.photoPreview) return;
    const picturesPath = ['This PC', 'Local Disk (C:)', 'Users', 'NazarHK', 'Pictures'];
    await syncPhotosFolder();
    const { files } = readDirByExplorerPath(picturesPath);
    DOM.photoGrid.innerHTML = '';
    const photoFiles = files.filter(f => f.name && /\.(jpg|jpeg|png|gif)$/i.test(f.name));
    if (photoFiles.length === 0) {
      DOM.photoGrid.innerHTML = '<div style="padding:20px;text-align:center;color:var(--win11-text-muted);">No photos found</div>';
      return;
    }
    photoFiles.forEach((file, index) => {
      const thumb = document.createElement('div');
      thumb.className = 'photo-thumb';
      if (index === 0) thumb.classList.add('active');
      const photoUrl = `images/photos/${file.name}`;
      const img = document.createElement('img');
      img.src = photoUrl;
      img.alt = file.name;
      thumb.appendChild(img);
      thumb.title = file.name;
      thumb.addEventListener('click', () => {
        DOM.photoPreview.src = photoUrl;
        DOM.photoGrid.querySelectorAll('.photo-thumb').forEach((node) => node.classList.remove('active'));
        thumb.classList.add('active');
      });
      DOM.photoGrid.appendChild(thumb);
      if (index === 0) {
        DOM.photoPreview.src = photoUrl;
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

  renderCalendar() {
    const calendarWidget = document.getElementById('calendar-widget');
    const calendarDateDisplay = document.getElementById('calendar-date-display');
    if (!calendarWidget || !calendarDateDisplay) return;
    const now = new Date();
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const dayName = days[now.getDay()];
    const monthName = months[now.getMonth()];
    const day = now.getDate();
    calendarDateDisplay.textContent = `${dayName}, ${monthName} ${day}`;
    const year = now.getFullYear();
    const month = now.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    let html = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
      <button style="background:none;border:none;color:var(--win11-text);cursor:pointer;padding:4px;">‹</button>
      <div style="font-weight:600;">${monthName} ${year}</div>
      <button style="background:none;border:none;color:var(--win11-text);cursor:pointer;padding:4px;">›</button>
    </div>`;
    html += '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center;font-size:11px;margin-bottom:8px;">';
    ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].forEach(d => {
      html += `<div style="color:var(--win11-text-muted);padding:4px;">${d}</div>`;
    });
    html += '</div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center;">';
    for (let i = 0; i < firstDay; i++) {
      html += '<div style="padding:4px;"></div>';
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const isToday = d === day;
      html += `<div style="padding:6px;border-radius:6px;cursor:pointer;${isToday ? 'background:rgba(37,99,235,0.3);font-weight:600;' : ''}">${d}</div>`;
    }
    html += '</div>';
    calendarWidget.innerHTML = html;
  },

  shutdownSystem() {
    this.hideStartMenu();
    if (!DOM.shutdownOverlay) return;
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
      message: 'Shutdown canceled. Simulator is still running.',
      time: 'Now'
    });
  },

  restartSystem() {
    window.location.reload();
  },

  showRestartDialog(message) {
    if (!DOM.modalOverlay || !DOM.modalDialog || !DOM.modalMessage) return;
    DOM.modalMessage.textContent = message || 'Restart is recommended to apply changes.';
    DOM.modalPrimaryBtn.textContent = 'Restart now';
    DOM.modalSecondaryBtn.textContent = 'Later';
    DOM.modalOverlay.style.display = 'flex';
    
    DOM.modalPrimaryBtn.onclick = () => {
      DOM.modalOverlay.style.display = 'none';
      this.shutdownSystem();
    };
    
    DOM.modalSecondaryBtn.onclick = () => {
      DOM.modalOverlay.style.display = 'none';
    };
    
    DOM.modalOverlay.onclick = (e) => {
      if (e.target === DOM.modalOverlay) {
        DOM.modalOverlay.style.display = 'none';
      }
    };
  },

  showModalDialog(message, primaryText = 'OK', secondaryText = null, onPrimary = null, onSecondary = null) {
    if (!DOM.modalOverlay || !DOM.modalDialog || !DOM.modalMessage) return;
    DOM.modalMessage.textContent = message;
    DOM.modalPrimaryBtn.textContent = primaryText;
    if (secondaryText) {
      DOM.modalSecondaryBtn.textContent = secondaryText;
      DOM.modalSecondaryBtn.style.display = 'inline-block';
    } else {
      DOM.modalSecondaryBtn.style.display = 'none';
    }
    DOM.modalOverlay.style.display = 'flex';
    
    DOM.modalPrimaryBtn.onclick = () => {
      DOM.modalOverlay.style.display = 'none';
      if (onPrimary) onPrimary();
    };
    
    if (secondaryText) {
      DOM.modalSecondaryBtn.onclick = () => {
        DOM.modalOverlay.style.display = 'none';
        if (onSecondary) onSecondary();
      };
    }
    
    DOM.modalOverlay.onclick = (e) => {
      if (e.target === DOM.modalOverlay) {
        DOM.modalOverlay.style.display = 'none';
      }
    };
  },

};
