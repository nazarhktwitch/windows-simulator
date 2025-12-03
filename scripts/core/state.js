const defaultNotifications = [
  {
    id: 'windows-update',
    title: 'Windows Update',
    message: 'Restart required to install cumulative update KB5034123.',
    time: 'Just now'
  },
  {
    id: 'defender-scan',
    title: 'Microsoft Defender',
    message: 'Quick scan completed. No threats found.',
    time: '5 minutes ago'
  }
];

export const CoreState = {
  config: {
    fastBoot: true,
    soundOnBoot: true,
    animations: true,
    splashDurationMs: 2200,
    bootDelayMs: 9000,
    bootDurationMs: 7000,
    useWinKeyHotkeys: false,
    theme: 'dark',
    accentColor: '#2563eb',
    wallpaper: null,
    hotkeys: {
      explorer: 'e',
      settings: 'i',
      quick: 'a',
      notifications: 'n',
      taskManager: 't',
      calculator: 'c',
      notepad: 'n',
      photos: 'p',
      edge: 'b'
    }
  },
  quickSettings: {
    wifi: true,
    bluetooth: false,
    nightLight: false,
    focusAssist: false,
    brightness: 0.9
  },
  notifications: {
    unread: defaultNotifications.length,
    items: structuredClone(defaultNotifications)
  },
  explorer: {
    currentPath: ['This PC'],
    selectedEntry: null
  },
  desktop: {
    layoutKey: 'win11.desktop.layout',
    positions: {}
  },
  boot: {
    // simple mock boot order: first entry is primary
    order: [
      { id: 'Windows Boot Manager', label: 'Windows Boot Manager (C:)' },
      { id: 'DataDisk', label: 'Data (D:)' }
    ]
  },
  bios: {
    fastBoot: true,
    bootLogoStyle: 'Windows 11',
    bootDelay: 'Fast',
    secureBoot: true,
    tpmEnabled: true,
    virtualization: true,
    usbLegacy: false,
    networkBoot: false,
    csmSupport: false,
    bootMode: 'UEFI',
    cpuFeatures: {
      virtualization: true,
      hyperthreading: true,
      turboBoost: true
    },
    memoryFeatures: {
      xmp: 'Profile 1',
      memoryRemap: true
    },
    powerFeatures: {
      erpReady: false,
      wakeOnLan: true,
      fastBoot: true
    }
  },
  systemLogs: {
    events: [] // filled at runtime
  },
  bitlocker: {
    enabled: false,
    lastPromptResult: null
  },
  defender: {
    lastScan: null,
    lastScanType: null,
    lastScanStatus: 'Idle'
  },
  power: {
    scheme: 'Balanced',
    recentEvents: []
  },
  taskManager: {
    processes: [] // Will be populated with 70-100 processes
  }
};

export function pushSystemEvent(category, level, id, message) {
  const entry = {
    timestamp: new Date().toISOString(),
    category,
    level,
    id,
    message
  };
  CoreState.systemLogs.events.unshift(entry);
  if (CoreState.systemLogs.events.length > 200) {
    CoreState.systemLogs.events.length = 200;
  }
}

export const WallpaperCatalog = [
  {
    id: 'wallpaper1',
    name: 'Wallpaper 1',
    url: 'wallpapers/wallpaper1.png'
  },
  {
    id: 'wallpaper2',
    name: 'Wallpaper 2',
    url: 'wallpapers/wallpaper2.png'
  },
  {
    id: 'wallpaper3',
    name: 'Wallpaper 3',
    url: 'wallpapers/wallpaper3.png'
  },
  {
    id: 'wallpaper4',
    name: 'Wallpaper 4',
    url: 'wallpapers/wallpaper4.png'
  }
];

export const ExplorerStructure = {
  name: 'This PC',
  type: 'root',
  path: ['This PC'],
  children: [
    {
      name: 'Local Disk (C:)',
      type: 'drive',
      path: ['This PC', 'Local Disk (C:)'],
      children: [
        {
          name: 'Users',
          type: 'folder',
          path: ['This PC', 'Local Disk (C:)', 'Users'],
          children: [
            {
              name: 'NazarHK',
              type: 'folder',
              path: ['This PC', 'Local Disk (C:)', 'Users', 'NazarHK'],
              children: [
                {
                  name: 'Documents',
                  type: 'folder',
                  path: ['This PC', 'Local Disk (C:)', 'Users', 'NazarHK', 'Documents'],
                  files: [
                    { name: 'Roadmap.docx', size: '120 KB' },
                    { name: 'Budget.xlsx', size: '88 KB' },
                    { name: 'Pitch deck.pptx', size: '2.1 MB' },
                    { name: 'Notes.txt', size: '2 KB' },
                    { name: 'Readme.txt', size: '1 KB' }
                  ]
                },
                {
                  name: 'Downloads',
                  type: 'folder',
                  path: ['This PC', 'Local Disk (C:)', 'Users', 'NazarHK', 'Downloads'],
                  files: [
                    { name: 'EdgeSetup.exe', size: '1.4 MB' },
                    { name: 'Wallpaper.zip', size: '45 MB' },
                    { name: 'Drivers.cab', size: '220 MB' }
                  ]
                },
                {
                  name: 'Pictures',
                  type: 'folder',
                  path: ['This PC', 'Local Disk (C:)', 'Users', 'NazarHK', 'Pictures'],
                  files: []
                }
              ],
              files: [
                { name: 'todo.txt', size: '4 KB' }
              ]
            }
          ],
          files: []
        },
        {
          name: 'Program Files',
          type: 'folder',
          path: ['This PC', 'Local Disk (C:)', 'Program Files'],
          children: [
            {
              name: 'WindowsApps',
              type: 'folder',
              path: ['This PC', 'Local Disk (C:)', 'Program Files', 'WindowsApps'],
              files: [
                { name: 'Microsoft Edge', size: '450 MB' },
                { name: 'Calculator', size: '12 MB' }
              ]
            },
            {
              name: 'SystemUtilities',
              type: 'folder',
              path: ['This PC', 'Local Disk (C:)', 'Program Files', 'SystemUtilities'],
              files: [
                { name: 'TaskManager.exe', size: '2.5 MB' },
                { name: 'Defender.exe', size: '15 MB' }
              ]
            }
          ],
          files: []
        }
      ],
      files: [{ name: 'bootmgr', size: '402 KB' }]
    },
    {
      name: 'Data (D:)',
      type: 'drive',
      path: ['This PC', 'Data (D:)'],
      children: [
        {
          name: 'Projects',
          type: 'folder',
          path: ['This PC', 'Data (D:)', 'Projects'],
          children: [
            {
              name: 'Simulator',
              type: 'folder',
              path: ['This PC', 'Data (D:)', 'Projects', 'Simulator'],
              files: [
                { name: 'main.js', size: '45 KB' },
                { name: 'config.txt', size: '2 KB' },
                { name: 'README.txt', size: '5 KB' }
              ]
            }
          ],
          files: [
            { name: 'Archive.zip', size: '1.2 GB' },
            { name: 'ProjectNotes.txt', size: '3 KB' }
          ]
        },
        {
          name: 'Media',
          type: 'folder',
          path: ['This PC', 'Data (D:)', 'Media'],
          children: [
            {
              name: 'Clips',
              type: 'folder',
              path: ['This PC', 'Data (D:)', 'Media', 'Clips'],
              files: [
                { name: 'Video1.mp4', size: '2.1 GB' },
                { name: 'Video2.mp4', size: '1.8 GB' }
              ]
            },
            {
              name: 'Screenshots',
              type: 'folder',
              path: ['This PC', 'Data (D:)', 'Media', 'Screenshots'],
              files: [
                { name: 'Screenshot1.png', size: '1.2 MB' },
                { name: 'Screenshot2.jpg', size: '980 KB' }
              ]
            }
          ],
          files: []
        }
      ],
      files: [{ name: 'backup.img', size: '12 GB' }]
    }
  ],
  files: []
};

const hasStorage = typeof window !== 'undefined' && Boolean(window.localStorage);

export function saveUserConfig() {
  if (!hasStorage) return;
  try {
    const payload = {
      config: CoreState.config,
      quickSettings: CoreState.quickSettings
    };
    window.localStorage.setItem('win11.user.config', JSON.stringify(payload));
  } catch {
    // ignore write errors
  }
}

function loadUserConfig() {
  if (!hasStorage) return;
  try {
    const raw = window.localStorage.getItem('win11.user.config');
    if (!raw) return;
    const stored = JSON.parse(raw);
    if (stored.config) {
      CoreState.config = {
        ...CoreState.config,
        ...stored.config,
        hotkeys: {
          ...CoreState.config.hotkeys,
          ...(stored.config.hotkeys || {})
        }
      };
    }
    if (stored.quickSettings) {
      CoreState.quickSettings = {
        ...CoreState.quickSettings,
        ...stored.quickSettings
      };
    }
  } catch {
    // ignore invalid payload
  }
}

loadUserConfig();

export function loadDesktopLayout() {
  if (!hasStorage) return null;
  try {
    const raw = window.localStorage.getItem(CoreState.desktop.layoutKey);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveDesktopLayout(layout) {
  if (!hasStorage) return;
  try {
    window.localStorage.setItem(CoreState.desktop.layoutKey, JSON.stringify(layout));
  } catch {
    // ignore write errors
  }
}

export function findExplorerNode(pathSegments, node = ExplorerStructure) {
  if (pathSegments.length === 0) return node;
  if (!node.children) return node;
  const [next, ...rest] = pathSegments;
  const match = node.children.find((child) => child.name === next);
  if (!match) return node;
  return findExplorerNode(rest, match);
}

export function listExplorerEntries(node) {
  return {
    folders: node.children || [],
    files: node.files || []
  };
}

export function resetNotifications() {
  CoreState.notifications.items = structuredClone(defaultNotifications);
  CoreState.notifications.unread = CoreState.notifications.items.length;
}

export function generateProcessList() {
  const processTemplates = [
    { name: 'System', cpu: [0.1, 2.5], mem: [15, 120], disk: [0, 0.5], network: [0, 0], status: 'Running' },
    { name: 'Registry', cpu: [0, 0.5], mem: [8, 25], disk: [0, 0.1], network: [0, 0], status: 'Running' },
    { name: 'smss.exe', cpu: [0, 0.2], mem: [1, 3], disk: [0, 0], network: [0, 0], status: 'Running' },
    { name: 'csrss.exe', cpu: [0.1, 1.2], mem: [3, 8], disk: [0, 0.1], network: [0, 0], status: 'Running' },
    { name: 'winlogon.exe', cpu: [0, 0.8], mem: [2, 6], disk: [0, 0.1], network: [0, 0], status: 'Running' },
    { name: 'services.exe', cpu: [0.2, 1.5], mem: [5, 15], disk: [0, 0.2], network: [0, 0], status: 'Running' },
    { name: 'lsass.exe', cpu: [0.1, 0.8], mem: [8, 20], disk: [0, 0.1], network: [0, 0], status: 'Running' },
    { name: 'svchost.exe', cpu: [0.1, 3.0], mem: [10, 80], disk: [0, 1.0], network: [0, 0.5], status: 'Running' },
    { name: 'svchost.exe', cpu: [0.1, 2.0], mem: [5, 40], disk: [0, 0.5], network: [0, 0.3], status: 'Running' },
    { name: 'svchost.exe', cpu: [0, 1.5], mem: [3, 25], disk: [0, 0.3], network: [0, 0.2], status: 'Running' },
    { name: 'svchost.exe', cpu: [0, 1.0], mem: [2, 15], disk: [0, 0.2], network: [0, 0.1], status: 'Running' },
    { name: 'svchost.exe', cpu: [0, 0.8], mem: [1, 10], disk: [0, 0.1], network: [0, 0], status: 'Running' },
    { name: 'spoolsv.exe', cpu: [0, 0.5], mem: [3, 12], disk: [0, 0.2], network: [0, 0], status: 'Running' },
    { name: 'explorer.exe', cpu: [0.5, 5.0], mem: [50, 200], disk: [0, 2.0], network: [0, 0.5], status: 'Running' },
    { name: 'dwm.exe', cpu: [0.2, 4.0], mem: [30, 150], disk: [0, 0.5], network: [0, 0], status: 'Running' },
    { name: 'RuntimeBroker.exe', cpu: [0, 1.5], mem: [5, 30], disk: [0, 0.3], network: [0, 0.2], status: 'Running' },
    { name: 'RuntimeBroker.exe', cpu: [0, 1.0], mem: [3, 20], disk: [0, 0.2], network: [0, 0.1], status: 'Running' },
    { name: 'SearchIndexer.exe', cpu: [0, 2.5], mem: [15, 80], disk: [0.5, 5.0], network: [0, 0], status: 'Running' },
    { name: 'SearchApp.exe', cpu: [0, 1.5], mem: [10, 50], disk: [0, 0.5], network: [0, 0.3], status: 'Running' },
    { name: 'StartMenuExperienceHost.exe', cpu: [0, 1.0], mem: [8, 40], disk: [0, 0.3], network: [0, 0.2], status: 'Running' },
    { name: 'ShellExperienceHost.exe', cpu: [0, 1.2], mem: [6, 35], disk: [0, 0.3], network: [0, 0.2], status: 'Running' },
    { name: 'MicrosoftEdge.exe', cpu: [1.0, 15.0], mem: [150, 800], disk: [0, 3.0], network: [0.5, 10.0], status: 'Running' },
    { name: 'MicrosoftEdge.exe', cpu: [0.5, 8.0], mem: [80, 400], disk: [0, 1.5], network: [0.2, 5.0], status: 'Running' },
    { name: 'MicrosoftEdge.exe', cpu: [0.3, 5.0], mem: [50, 250], disk: [0, 1.0], network: [0.1, 3.0], status: 'Running' },
    { name: 'Calculator.exe', cpu: [0, 0.5], mem: [5, 20], disk: [0, 0.1], network: [0, 0], status: 'Running' },
    { name: 'Notepad.exe', cpu: [0, 0.3], mem: [3, 15], disk: [0, 0.1], network: [0, 0], status: 'Running' },
    { name: 'Settings.exe', cpu: [0, 1.0], mem: [20, 80], disk: [0, 0.5], network: [0, 0.3], status: 'Running' },
    { name: 'Photos.exe', cpu: [0, 2.0], mem: [30, 150], disk: [0, 1.0], network: [0, 0.5], status: 'Running' },
    { name: 'Weather.exe', cpu: [0, 0.8], mem: [10, 40], disk: [0, 0.2], network: [0, 0.5], status: 'Running' },
    { name: 'MsMpEng.exe', cpu: [0.5, 8.0], mem: [50, 200], disk: [0.5, 5.0], network: [0, 1.0], status: 'Running' },
    { name: 'SecurityHealthSystray.exe', cpu: [0, 0.5], mem: [5, 20], disk: [0, 0.1], network: [0, 0.2], status: 'Running' },
    { name: 'NisSrv.exe', cpu: [0, 1.5], mem: [8, 35], disk: [0, 0.3], network: [0, 0.5], status: 'Running' },
    { name: 'audiodg.exe', cpu: [0.1, 2.0], mem: [5, 25], disk: [0, 0.1], network: [0, 0], status: 'Running' },
    { name: 'WmiPrvSE.exe', cpu: [0, 1.0], mem: [3, 15], disk: [0, 0.2], network: [0, 0], status: 'Running' },
    { name: 'WmiPrvSE.exe', cpu: [0, 0.8], mem: [2, 12], disk: [0, 0.1], network: [0, 0], status: 'Running' },
    { name: 'dllhost.exe', cpu: [0, 0.5], mem: [3, 18], disk: [0, 0.2], network: [0, 0.1], status: 'Running' },
    { name: 'dllhost.exe', cpu: [0, 0.4], mem: [2, 15], disk: [0, 0.1], network: [0, 0], status: 'Running' },
    { name: 'taskhostw.exe', cpu: [0, 0.6], mem: [4, 20], disk: [0, 0.2], network: [0, 0.1], status: 'Running' },
    { name: 'taskhostw.exe', cpu: [0, 0.5], mem: [3, 18], disk: [0, 0.1], network: [0, 0], status: 'Running' },
    { name: 'conhost.exe', cpu: [0, 0.3], mem: [2, 10], disk: [0, 0.1], network: [0, 0], status: 'Running' },
    { name: 'conhost.exe', cpu: [0, 0.2], mem: [1, 8], disk: [0, 0], network: [0, 0], status: 'Running' },
    { name: 'fontdrvhost.exe', cpu: [0, 0.2], mem: [1, 5], disk: [0, 0], network: [0, 0], status: 'Running' },
    { name: 'fontdrvhost.exe', cpu: [0, 0.1], mem: [1, 4], disk: [0, 0], network: [0, 0], status: 'Running' },
    { name: 'sihost.exe', cpu: [0, 1.0], mem: [5, 25], disk: [0, 0.2], network: [0, 0.1], status: 'Running' },
    { name: 'ctfmon.exe', cpu: [0, 0.3], mem: [2, 10], disk: [0, 0.1], network: [0, 0], status: 'Running' },
    { name: 'ApplicationFrameHost.exe', cpu: [0, 0.8], mem: [4, 30], disk: [0, 0.2], network: [0, 0.1], status: 'Running' },
    { name: 'ApplicationFrameHost.exe', cpu: [0, 0.6], mem: [3, 25], disk: [0, 0.1], network: [0, 0], status: 'Running' },
    { name: 'WinStore.App.exe', cpu: [0, 1.5], mem: [15, 80], disk: [0, 0.8], network: [0, 2.0], status: 'Running' },
    { name: 'Widgets.exe', cpu: [0, 1.2], mem: [10, 60], disk: [0, 0.5], network: [0, 1.5], status: 'Running' },
    { name: 'Widgets.exe', cpu: [0, 0.8], mem: [5, 35], disk: [0, 0.3], network: [0, 0.8], status: 'Running' },
    { name: 'TextInputHost.exe', cpu: [0, 0.5], mem: [3, 20], disk: [0, 0.1], network: [0, 0], status: 'Running' },
    { name: 'LockApp.exe', cpu: [0, 0.3], mem: [2, 15], disk: [0, 0.1], network: [0, 0], status: 'Running' },
    { name: 'SecurityHealthService.exe', cpu: [0, 0.5], mem: [3, 18], disk: [0, 0.2], network: [0, 0.1], status: 'Running' },
    { name: 'WUDFHost.exe', cpu: [0, 0.3], mem: [2, 12], disk: [0, 0.1], network: [0, 0], status: 'Running' },
    { name: 'WUDFHost.exe', cpu: [0, 0.2], mem: [1, 10], disk: [0, 0], network: [0, 0], status: 'Running' },
    { name: 'WUDFHost.exe', cpu: [0, 0.2], mem: [1, 8], disk: [0, 0], network: [0, 0], status: 'Running' },
    { name: 'WmiPrvSE.exe', cpu: [0, 0.6], mem: [2, 12], disk: [0, 0.1], network: [0, 0], status: 'Running' },
    { name: 'CompatTelRunner.exe', cpu: [0, 0.5], mem: [2, 10], disk: [0, 0.2], network: [0, 0.1], status: 'Running' }
  ];
  
  const processes = [];
  const numProcesses = Math.floor(Math.random() * 30) + 50;
  const shuffledTemplates = [...processTemplates].sort(() => Math.random() - 0.5);
  const selectedTemplates = shuffledTemplates.slice(0, Math.min(numProcesses, processTemplates.length));
  
  selectedTemplates.forEach((template) => {
    const cpu = (Math.random() * (template.cpu[1] - template.cpu[0]) + template.cpu[0]).toFixed(1);
    const mem = Math.round(Math.random() * (template.mem[1] - template.mem[0]) + template.mem[0]);
    const disk = (Math.random() * (template.disk[1] - template.disk[0]) + template.disk[0]).toFixed(1);
    const network = (Math.random() * (template.network[1] - template.network[0]) + template.network[0]).toFixed(1);
    processes.push({
      name: template.name,
      cpu: parseFloat(cpu),
      memory: mem,
      disk: parseFloat(disk),
      network: parseFloat(network),
      status: template.status
    });
  });

  const additionalProcesses = [
    { name: 'chrome.exe', cpu: [0.5, 12.0], mem: [80, 500], disk: [0, 2.0], network: [0.3, 8.0], status: 'Running' },
    { name: 'chrome.exe', cpu: [0.3, 8.0], mem: [50, 300], disk: [0, 1.5], network: [0.2, 5.0], status: 'Running' },
    { name: 'chrome.exe', cpu: [0.2, 5.0], mem: [30, 200], disk: [0, 1.0], network: [0.1, 3.0], status: 'Running' },
    { name: 'steam.exe', cpu: [0, 2.0], mem: [40, 150], disk: [0, 1.0], network: [0, 2.0], status: 'Running' },
    { name: 'discord.exe', cpu: [0.5, 5.0], mem: [60, 250], disk: [0, 0.8], network: [0.2, 3.0], status: 'Running' },
    { name: 'spotify.exe', cpu: [0.3, 3.0], mem: [50, 180], disk: [0, 0.5], network: [0.1, 2.0], status: 'Running' },
    { name: 'code.exe', cpu: [0.5, 10.0], mem: [100, 600], disk: [0, 3.0], network: [0, 1.0], status: 'Running' },
    { name: 'code.exe', cpu: [0.3, 6.0], mem: [60, 350], disk: [0, 2.0], network: [0, 0.5], status: 'Running' },
    { name: 'code.exe', cpu: [0.2, 4.0], mem: [40, 250], disk: [0, 1.5], network: [0, 0.3], status: 'Running' },
    { name: 'node.exe', cpu: [0, 3.0], mem: [30, 200], disk: [0, 1.0], network: [0, 0.5], status: 'Running' },
    { name: 'node.exe', cpu: [0, 2.0], mem: [20, 150], disk: [0, 0.8], network: [0, 0.3], status: 'Running' },
    { name: 'git.exe', cpu: [0, 1.0], mem: [10, 50], disk: [0, 0.5], network: [0, 0.2], status: 'Running' },
    { name: 'python.exe', cpu: [0, 2.5], mem: [25, 120], disk: [0, 0.8], network: [0, 0.3], status: 'Running' },
    { name: 'python.exe', cpu: [0, 1.5], mem: [15, 80], disk: [0, 0.5], network: [0, 0.2], status: 'Running' },
    { name: 'java.exe', cpu: [0.5, 8.0], mem: [100, 500], disk: [0, 2.0], network: [0, 1.0], status: 'Running' },
    { name: 'javaw.exe', cpu: [0.3, 5.0], mem: [80, 400], disk: [0, 1.5], network: [0, 0.8], status: 'Running' },
    { name: 'javaw.exe', cpu: [0.2, 3.0], mem: [50, 250], disk: [0, 1.0], network: [0, 0.5], status: 'Running' },
    { name: 'roblox.exe', cpu: [2.0, 25.0], mem: [200, 1200], disk: [0, 5.0], network: [1.0, 15.0], status: 'Running' },
    { name: 'eaglercraft.exe', cpu: [1.5, 20.0], mem: [150, 1000], disk: [0, 4.0], network: [0.5, 10.0], status: 'Running' },
    { name: 'geometrydash.exe', cpu: [0.5, 8.0], mem: [80, 400], disk: [0, 2.0], network: [0, 1.0], status: 'Running' }
  ];
  
  const numAdditional = Math.floor(Math.random() * 10) + 5;
  const shuffledAdditional = [...additionalProcesses].sort(() => Math.random() - 0.5);
  const selectedAdditional = shuffledAdditional.slice(0, Math.min(numAdditional, additionalProcesses.length));
  
  selectedAdditional.forEach((template) => {
    const cpu = (Math.random() * (template.cpu[1] - template.cpu[0]) + template.cpu[0]).toFixed(1);
    const mem = Math.round(Math.random() * (template.mem[1] - template.mem[0]) + template.mem[0]);
    const disk = (Math.random() * (template.disk[1] - template.disk[0]) + template.disk[0]).toFixed(1);
    const network = (Math.random() * (template.network[1] - template.network[0]) + template.network[0]).toFixed(1);
    processes.push({
      name: template.name,
      cpu: parseFloat(cpu),
      memory: mem,
      disk: parseFloat(disk),
      network: parseFloat(network),
      status: template.status
    });
  });
  
  // Sort by CPU usage (descending)
  processes.sort((a, b) => b.cpu - a.cpu);
  
  CoreState.taskManager.processes = processes;
  return processes;
}
