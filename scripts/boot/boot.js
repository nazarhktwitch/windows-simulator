import { CoreState } from '../core/state.js';
import { VendorProfile } from './vendorProfile.js';
import { pushSystemEvent } from '../core/state.js';
import { Shell } from '../shell/shell.js';

function playSound(src, volume = 0.5) {
  if (!CoreState.config.soundOnBoot) return;
  try {
    const audio = new Audio(src);
    audio.volume = volume;
    audio.play().catch(() => {});
  } catch {}
}

const BootPhases = [
  'Preparing Windows 11...',
  'Loading virtual desktop shell...',
  'Starting system services...',
  'Almost there...'
];

function buildBiosLines(profile) {
  const cpu = profile.cpu;
  const mem = profile.memory;
  const storage = profile.storage;
  const sec = profile.security;
  const sensors = profile.sensors;

  const primaryDrive = CoreState.boot.order[0]?.id === 'DataDisk' ? storage[1] || storage[0] : storage[0];
  const sata1 = storage[1];
  const sata2 = storage[2];

  return [
    `Initializing ${profile.board.vendor} UEFI firmware...`,
    `Motherboard................ ${profile.board.model}`,
    `BIOS Version............... ${profile.board.biosVersion}  (${profile.board.biosDate})`,
    '',
    `Detecting CPU.............. OK (${cpu.name} @ ${cpu.baseClockGhz.toFixed(1)} GHz, ${cpu.cores}C/${cpu.threads}T)`,
    `Detecting Memory........... OK (${mem.sizeMb.toLocaleString('en-US')} MB ${mem.type} @ ${mem.freqMhz} MHz)`,
    `Detecting Storage.......... OK (${primaryDrive.id}: ${primaryDrive.description})`,
    `Detecting SATA Port 1...... ${sata1.description.toUpperCase()}`,
    `Detecting SATA Port 2...... ${sata2.description.toUpperCase()}`,
    'Initializing USB controllers OK',
    `Checking Secure Boot....... ${sec.secureBoot ? 'ENABLED' : 'DISABLED'}`,
    `Checking ${sec.tpm}........ PRESENT`,
    '',
    `CPU Temperature............ ${sensors.cpuTempC}°C`,
    `Motherboard Temp........... ${sensors.mbTempC}°C`,
    `CPU Core Voltage........... ${sensors.vcoreV.toFixed(2)} V`,
    `CPU Fan Speed.............. ${sensors.fanRpm.cpu} RPM`,
    `Chassis Fan 1.............. ${sensors.fanRpm.chassis1} RPM`,
    '',
    'Verifying DMI Pool Data... OK',
    'Initializing USB devices... OK',
    'Detecting USB devices...... 3 devices found',
    '',
    'Loading boot manager...',
    'Boot manager initialized successfully',
    '',
    'Operating System Information:',
    '  OS Name: Microsoft Windows 11 Pro',
    '  OS Version: 10.0.22631 (Build 22631.4112)',
    '  OS Architecture: x64',
    '  System Type: 64-bit operating system',
    '  Processor Architecture: AMD64',
    `  Installed Memory: ${(mem.sizeMb / 1024).toFixed(1)} GB`,
    `  Available Memory: ${((mem.sizeMb - 512) / 1024).toFixed(1)} GB`,
    '  Boot Mode: UEFI',
    `  Secure Boot: ${sec.secureBoot ? 'Enabled' : 'Disabled'}`,
    `  TPM Version: ${sec.tpm}`,
    '',
    'Press <Del> or <F2> to enter setup',
    '',
    'Booting from Windows Boot Manager (C:)...'
  ];
}

const BiosLines = buildBiosLines(VendorProfile);

export const Boot = {
  init() {
    document.addEventListener('DOMContentLoaded', () => {
      this.loadBiosSettings();
      this.cacheDom();
      this.bindSetupControls();
      this.beginSequence();
    });
  },

  cacheDom() {
    this.boardSplash = document.getElementById('board-splash');
    this.biosScreen = document.getElementById('bios-screen');
    this.biosSetup = document.getElementById('bios-setup');
    this.bootScreen = document.getElementById('windows-boot');
    this.desktop = document.getElementById('windows-desktop');
    this.bootStatus = document.getElementById('boot-status');
    this.bootMemoryStatus = document.getElementById('boot-memory-status');
    this.fastBootToggle = document.getElementById('bios-toggle-fast-boot');
    this.biosLog = document.getElementById('bios-log');
    this.biosLogReady = false;
    this.sensorUpdateInterval = null;
    this.splashTimeout = null;
    this.biosHeaderBoard = document.getElementById('bios-header-board');
    this.biosHeaderBios = document.getElementById('bios-header-bios');
    this.biosSummaryVendor = document.getElementById('bios-summary-vendor');
    this.biosSummaryVersion = document.getElementById('bios-summary-version');
    this.biosSummaryVm = document.getElementById('bios-summary-vm');
    this.biosSummarySecureBoot = document.getElementById('bios-summary-secureboot');
    this.biosSummaryTpm = document.getElementById('bios-summary-tpm');
    this.biosBootPriorityContainer = document.getElementById('bios-boot-priority');
    this.biosAdvBiosInfo = document.getElementById('bios-adv-bios-info');
    this.biosAdvCpu = document.getElementById('bios-adv-cpu');
    this.biosAdvMem = document.getElementById('bios-adv-mem');
    this.biosAdvBoot1 = document.getElementById('bios-adv-boot1');
    this.biosAdvBoot2 = document.getElementById('bios-adv-boot2');
    this.biosAdvFastBoot = document.getElementById('bios-adv-fastboot');

    this.applyVendorProfile();
  },

  bindSetupControls() {
    if (this.fastBootToggle) {
      const savedFastBoot = CoreState.config.fastBoot !== undefined ? CoreState.config.fastBoot : true;
      this.fastBootToggle.setAttribute('data-on', String(savedFastBoot));
      CoreState.config.fastBoot = savedFastBoot;
      const delayLabel = document.getElementById('bios-boot-delay');
      if (delayLabel) {
        delayLabel.textContent = savedFastBoot ? 'Fast' : 'Memory test';
      }
      if (this.biosAdvFastBoot) {
        this.biosAdvFastBoot.textContent = savedFastBoot ? 'Enabled' : 'Disabled';
      }
      this.fastBootToggle.addEventListener('click', () => {
        const current = this.fastBootToggle.getAttribute('data-on') === 'true';
        this.fastBootToggle.setAttribute('data-on', String(!current));
        CoreState.config.fastBoot = !current;
        if (CoreState.config.fastBoot) {
          CoreState.config.splashDurationMs = 2000;
          CoreState.config.bootDelayMs = 9000;
          CoreState.config.bootDurationMs = 7000;
          if (delayLabel) delayLabel.textContent = 'Fast';
        } else {
          CoreState.config.splashDurationMs = 2600;
          CoreState.config.bootDelayMs = 18000;
          CoreState.config.bootDurationMs = 11000;
          if (delayLabel) delayLabel.textContent = 'Memory test';
        }
        CoreState.bios.fastBoot = CoreState.config.fastBoot;
        CoreState.bios.powerFeatures.fastBoot = CoreState.config.fastBoot;
        this.saveBiosSettings();
      });
    }

    // Generic BIOS toggle handling so every BIOS toggle reacts reliably to clicks
    const biosSetupRoot = this.biosSetup;
    if (biosSetupRoot) {
      biosSetupRoot.addEventListener('click', (event) => {
        const toggle = event.target.closest('.bios-toggle');
        if (!toggle) return;
        const isFastBoot = toggle.id === 'bios-toggle-fast-boot';
        if (isFastBoot) return; // уже обработано выше
        const current = toggle.getAttribute('data-on') === 'true';
        toggle.setAttribute('data-on', String(!current));
      });
    }

    document.addEventListener('keydown', (event) => {
      const biosSetupOpen = this.biosSetup && this.biosSetup.style.display === 'flex';
      
      if (biosSetupOpen) {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          const tabs = Array.from(document.querySelectorAll('.bios-setup-tab'));
          const activeTab = tabs.find(t => t.classList.contains('active'));
          if (activeTab) {
            const currentIndex = tabs.indexOf(activeTab);
            let nextIndex;
            if (event.key === 'ArrowLeft') {
              nextIndex = currentIndex > 0 ? currentIndex - 1 : tabs.length - 1;
            } else {
              nextIndex = currentIndex < tabs.length - 1 ? currentIndex + 1 : 0;
            }
            tabs[nextIndex].click();
          }
        } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
          event.preventDefault();
          this.navigateBiosMenu(event.key === 'ArrowDown' ? 1 : -1);
        } else if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          const focused = document.querySelector('.bios-option-row.focused, .bios-setup-tab.active');
          if (focused) {
            focused.click();
          }
        } else if (event.key === 'F9') {
          event.preventDefault();
          this.loadDefaults();
        } else if (event.key === 'F10') {
          event.preventDefault();
          this.hideSetup(true);
        } else if (event.key === 'Escape') {
          event.preventDefault();
          this.hideSetup(false);
        } else if (event.key === 'F1') {
          event.preventDefault();
          const statusMsg = document.querySelector('.bios-status-message .status-text');
          if (statusMsg) {
            statusMsg.textContent = 'Help: Use arrow keys to navigate, Enter to select, F10 to save, Esc to cancel.';
            setTimeout(() => {
              if (statusMsg) statusMsg.textContent = 'Press F10 to save changes and restart the system';
            }, 3000);
          }
        }
      } else {
        if (event.key === 'F2' || event.key === 'Delete') {
          event.preventDefault();
          const boardSplashVisible = this.boardSplash && this.boardSplash.style.display === 'flex';
          const biosScreenVisible = this.biosScreen && this.biosScreen.style.display === 'flex';
          
          if (boardSplashVisible) {
            if (this.splashTimeout) {
              clearTimeout(this.splashTimeout);
              this.splashTimeout = null;
            }
            if (this.boardSplash) this.boardSplash.style.display = 'none';
            this.showSetup();
          } else if (biosScreenVisible) {
            if (this.logTimer) {
              clearInterval(this.logTimer);
              this.logTimer = null;
            }
            this.showSetup();
          }
        }
      }
    });

    const tabs = document.querySelectorAll('.bios-setup-tab');
    const tabPanels = document.querySelectorAll('[data-bios-tab-panel]');
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.biosTab;
        tabs.forEach((t) => t.classList.toggle('active', t === tab));
        tabPanels.forEach((panel) => {
          if (panel.dataset.biosTabPanel === target) {
            panel.style.display = 'block';
            panel.classList.add('active');
          } else {
            panel.style.display = 'none';
            panel.classList.remove('active');
          }
        });
      });
    });

    const subtabs = document.querySelectorAll('.bios-subtab');
    const subpanels = document.querySelectorAll('[data-bios-subpanel]');
    subtabs.forEach((subtab) => {
      subtab.addEventListener('click', () => {
        const target = subtab.dataset.biosSubtab;
        subtabs.forEach((st) => st.classList.remove('active'));
        subtab.classList.add('active');
        subtabs.forEach((st) => st.classList.toggle('active', st === subtab));
        subpanels.forEach((panel) => {
          panel.style.display = panel.dataset.biosSubpanel === target ? 'block' : 'none';
        });
      });
    });

    const exitSave = document.getElementById('bios-exit-save');
    if (exitSave) {
      exitSave.addEventListener('click', () => {
        this.hideSetup(true);
      });
    }
    const exitDiscard = document.getElementById('bios-exit-discard');
    if (exitDiscard) {
      exitDiscard.addEventListener('click', () => {
        this.hideSetup(false);
      });
    }
    const exitDefaults = document.getElementById('bios-exit-defaults');
    if (exitDefaults) {
      exitDefaults.addEventListener('click', () => {
        this.loadDefaults();
      });
    }
    const exitCancel = document.getElementById('bios-exit-cancel');
    if (exitCancel) {
      exitCancel.addEventListener('click', () => {
        this.hideSetup(false);
      });
    }

    const toolSaveProfile = document.getElementById('bios-tool-save-profile');
    if (toolSaveProfile) {
      toolSaveProfile.addEventListener('click', () => {
        this.saveBiosSettings();
        pushSystemEvent('System', 'Information', 5000, 'BIOS profile saved successfully.');
      });
    }
    const toolLoadProfile = document.getElementById('bios-tool-load-profile');
    if (toolLoadProfile) {
      toolLoadProfile.addEventListener('click', () => {
        this.loadBiosSettings();
        pushSystemEvent('System', 'Information', 5001, 'BIOS profile loaded successfully.');
      });
    }
    const toolClearCMOS = document.getElementById('bios-tool-clear-cmos');
    if (toolClearCMOS) {
      toolClearCMOS.addEventListener('click', () => {
        const statusMsg = document.querySelector('.bios-status-message .status-text');
        if (statusMsg) {
          statusMsg.textContent = 'Clear CMOS? Press Enter to confirm, Esc to cancel.';
          const confirmHandler = (e) => {
            if (e.key === 'Enter') {
              this.loadDefaults();
              if (statusMsg) statusMsg.textContent = 'CMOS cleared. Settings reset to defaults.';
              document.removeEventListener('keydown', confirmHandler);
            } else if (e.key === 'Escape') {
              if (statusMsg) statusMsg.textContent = 'Press F10 to save changes and restart the system';
              document.removeEventListener('keydown', confirmHandler);
            }
          };
          document.addEventListener('keydown', confirmHandler);
        }
      });
    }
    const toolUpdate = document.getElementById('bios-tool-update');
    if (toolUpdate) {
      toolUpdate.addEventListener('click', () => {
        const statusMsg = document.querySelector('.bios-status-message .status-text');
        if (statusMsg) {
          statusMsg.textContent = 'BIOS Update Utility: Current version 3402. No updates available.';
        }
      });
    }

    if (this.biosBootPriorityContainer) {
      this.biosBootPriorityContainer.addEventListener('click', (event) => {
        const row = event.target.closest('[data-boot-index]');
        if (!row) return;
        const index = Number(row.dataset.bootIndex);
        if (index === 0 && CoreState.boot.order.length > 1) {
          const tmp = CoreState.boot.order[0];
          CoreState.boot.order[0] = CoreState.boot.order[1];
          CoreState.boot.order[1] = tmp;
          this.renderBootPriority();
        } else if (index === 1) {
          const tmp = CoreState.boot.order[0];
          CoreState.boot.order[0] = CoreState.boot.order[1];
          CoreState.boot.order[1] = tmp;
          this.renderBootPriority();
        }
      });
    }
  },

  beginSequence() {
    playSound('sounds/pc-noise.mp3', 0.4);
    
    if (this.biosScreen) this.biosScreen.style.display = 'none';
    if (this.biosSetup) this.biosSetup.style.display = 'none';
    if (this.bootScreen) this.bootScreen.style.display = 'none';
    if (this.desktop) this.desktop.style.display = 'none';
    
    if (this.boardSplash) {
      this.boardSplash.style.display = 'flex';
      this.splashTimeout = setTimeout(() => {
        if (this.boardSplash && this.boardSplash.style.display === 'flex') {
          this.boardSplash.style.display = 'none';
          this.startPostSequence();
        }
      }, CoreState.config.splashDurationMs || 2200);
    } else {
      this.startPostSequence();
    }
  },

  startPostSequence() {
    if (!this.biosScreen) {
      return;
    }
    this.biosScreen.style.display = 'flex';
    this.biosScreen.classList.add('typing');
    this.runBiosLog();
    const postDuration = this.calculatePostDuration();
    setTimeout(() => {
      if (this.biosSetup && this.biosSetup.style.display === 'flex') return;
      this.transitionToBoot();
    }, postDuration);
  },

  calculatePostDuration() {
    // 100ms per line + random delay 500-2000ms after completion
    const typingDuration = BiosLines.length * 100; // 100ms per line
    const extraDelay = 1500; // 1.5 seconds after text completion
    return typingDuration + extraDelay;
  },

  showSetup() {
    if (this.biosScreen) this.biosScreen.style.display = 'none';
    if (this.boardSplash) this.boardSplash.style.display = 'none';
    if (!this.biosSetup) {
      return;
    }
    this.biosSetup.style.display = 'flex';
    this.applyVendorProfile();
    this.startSensorUpdates();
  },

  hideSetup(applyChanges) {
    this.biosSetup.style.display = 'none';
    // Always show POST log screen after exiting BIOS
    this.biosScreen.style.display = 'flex';
    this.biosLog.textContent = '';
    this.runBiosLog();
    if (applyChanges) {
      // Save BIOS settings to localStorage
      this.saveBiosSettings();
      // Wait for POST to complete, then boot
      const postDuration = this.calculatePostDuration();
      setTimeout(() => {
        if (this.biosSetup.style.display === 'flex') return;
        this.transitionToBoot(true);
      }, postDuration);
    } else {
      // Just show POST log, don't boot automatically
      // User can press F2/Del again or wait for auto-boot
      const postDuration = this.calculatePostDuration();
      setTimeout(() => {
        if (this.biosSetup.style.display === 'flex') return;
        this.transitionToBoot(false);
      }, postDuration);
    }
  },

  transitionToBoot(fromSetup = false) {
    if (this.biosScreen) this.biosScreen.style.display = 'none';
    if (this.biosSetup) this.biosSetup.style.display = 'none';
    if (!this.bootScreen) {
      return;
    }
    this.bootScreen.style.display = 'flex';
    let phase = 0;
    if (this.bootStatus) {
      this.bootStatus.textContent = BootPhases[phase] || BootPhases[0];
    }
    if (this.bootMemoryStatus) {
      this.bootMemoryStatus.textContent = '';
    }
    this.bootTicker = setInterval(() => {
      phase = (phase + 1) % BootPhases.length;
      if (this.bootStatus) {
        this.bootStatus.textContent = BootPhases[phase] || BootPhases[0];
      }
    }, 1600);
    const duration = fromSetup ? CoreState.config.bootDurationMs * 0.7 : CoreState.config.bootDurationMs;

    // When Fast Boot is disabled, simulate a short extended memory test
    if (!CoreState.config.fastBoot && this.bootMemoryStatus) {
      let currentProgress = 0;
      const totalSteps = Math.floor(duration / 200);
      const targetProgress = 100;
      const timer = setInterval(() => {
        if (currentProgress >= targetProgress) {
          clearInterval(timer);
          this.bootMemoryStatus.textContent = 'Extended memory test completed successfully.';
          return;
        }
        const randomIncrement = Math.random() * (targetProgress / totalSteps * 2);
        currentProgress = Math.min(targetProgress, currentProgress + randomIncrement);
        const clamped = Math.round(currentProgress);
        this.bootMemoryStatus.textContent = `Performing extended memory test: ${clamped}%`;
      }, 200);
    }

    setTimeout(() => this.showDesktop(), duration);
  },

  applyVendorProfile() {
    if (this.biosHeaderBoard) {
      this.biosHeaderBoard.textContent = `${VendorProfile.board.vendor} ${VendorProfile.board.model}`;
    }
    if (this.biosHeaderBios) {
      this.biosHeaderBios.textContent = `UEFI BIOS ${VendorProfile.board.biosVersion}  (${VendorProfile.board.biosDate})`;
    }
    
    // Main tab fields
    const mainVendor = document.getElementById('bios-main-vendor');
    const mainVersion = document.getElementById('bios-main-version');
    const mainDate = document.getElementById('bios-main-date');
    const mainBoard = document.getElementById('bios-main-board');
    const mainCpu = document.getElementById('bios-main-cpu');
    const mainMemory = document.getElementById('bios-main-memory');
    const mainStorage = document.getElementById('bios-main-storage');
    const mainTpm = document.getElementById('bios-main-tpm');
    
    if (mainVendor) mainVendor.textContent = VendorProfile.board.vendor;
    if (mainVersion) mainVersion.textContent = VendorProfile.board.biosVersion;
    if (mainDate) mainDate.textContent = VendorProfile.board.biosDate;
    if (mainBoard) mainBoard.textContent = `${VendorProfile.board.vendor} ${VendorProfile.board.model}`;
    if (mainCpu) mainCpu.textContent = VendorProfile.cpu.name;
    if (mainMemory) mainMemory.textContent = `${(VendorProfile.memory.sizeMb / 1024).toFixed(0)} GB ${VendorProfile.memory.type} @ ${VendorProfile.memory.freqMhz} MHz`;
    if (mainStorage) mainStorage.textContent = VendorProfile.storage[0]?.description || '512 GB NVMe SSD';
    if (mainTpm) mainTpm.textContent = VendorProfile.security.tpm;

    // Monitor tab fields
    const monitorCpuTemp = document.getElementById('bios-monitor-cpu-temp');
    const monitorMbTemp = document.getElementById('bios-monitor-mb-temp');
    const monitorCpuFan = document.getElementById('bios-monitor-cpu-fan');
    const monitorChassisFan = document.getElementById('bios-monitor-chassis-fan');
    const monitorVcore = document.getElementById('bios-monitor-vcore');
    
    // Initial sensor values (dynamic updates start when BIOS setup is opened)
    if (monitorCpuTemp) monitorCpuTemp.textContent = `${VendorProfile.sensors.cpuTempC}°C`;
    if (monitorMbTemp) monitorMbTemp.textContent = `${VendorProfile.sensors.mbTempC}°C`;
    if (monitorCpuFan) monitorCpuFan.textContent = `${VendorProfile.sensors.fanRpm.cpu} RPM`;
    if (monitorChassisFan) monitorChassisFan.textContent = `${VendorProfile.sensors.fanRpm.chassis1} RPM`;
    if (monitorVcore) monitorVcore.textContent = `${VendorProfile.sensors.vcoreV.toFixed(2)}V`;

    // AI Tweaker tab fields
    const aiTemp = document.getElementById('bios-ai-temp');
    const aiVoltage = document.getElementById('bios-ai-voltage');
    const aiClock = document.getElementById('bios-ai-clock');
    
    if (aiTemp) aiTemp.textContent = `${VendorProfile.sensors.cpuTempC}°C`;
    if (aiVoltage) aiVoltage.textContent = `${VendorProfile.sensors.vcoreV.toFixed(2)}V`;
    if (aiClock) aiClock.textContent = `${(VendorProfile.cpu.baseClockGhz * 1000).toFixed(0)} MHz`;

    if (this.biosSummaryVendor) {
      this.biosSummaryVendor.textContent = VendorProfile.board.vendor;
    }
    if (this.biosSummaryVersion) {
      this.biosSummaryVersion.textContent = VendorProfile.board.biosVersion;
    }
    if (this.biosSummaryVm) {
      this.biosSummaryVm.textContent = `${VendorProfile.cpu.name} • ${(
        VendorProfile.memory.sizeMb / 1024
      ).toFixed(1)} GB RAM`;
    }
    if (this.biosSummarySecureBoot) {
      this.biosSummarySecureBoot.textContent = VendorProfile.security.secureBoot ? 'Enabled' : 'Disabled';
    }
    if (this.biosSummaryTpm) {
      this.biosSummaryTpm.textContent = VendorProfile.security.tpm;
    }

    if (this.biosAdvBiosInfo) {
      this.biosAdvBiosInfo.textContent = `${VendorProfile.board.vendor} ${VendorProfile.board.model} • BIOS ${
        VendorProfile.board.biosVersion
      }`;
    }
    if (this.biosAdvCpu) {
      this.biosAdvCpu.textContent = `${VendorProfile.cpu.name} (${VendorProfile.cpu.cores}C/${VendorProfile.cpu.threads}T)`;
    }
    if (this.biosAdvMem) {
      this.biosAdvMem.textContent = `${(VendorProfile.memory.sizeMb / 1024).toFixed(1)} GB ${VendorProfile.memory.type} @ ${
        VendorProfile.memory.freqMhz
      } MHz`;
    }

    this.renderBootPriority();
  },

  renderBootPriority() {
    if (!this.biosBootPriorityContainer) return;
    this.biosBootPriorityContainer.innerHTML = '';
    CoreState.boot.order.forEach((entry, index) => {
      const row = document.createElement('div');
      row.className = 'bios-option-row';
      row.dataset.bootIndex = String(index);
      row.style.cursor = 'pointer';
      row.style.padding = '6px 8px';
      row.style.marginBottom = '4px';
      row.style.border = '1px solid rgba(179, 0, 0, 0.3)';
      row.style.borderRadius = '0';
      row.innerHTML = `<span class="bios-option-label">Boot Option #${index + 1}</span>
        <span class="bios-option-value">${entry.label} <span style="opacity:0.6;font-size:11px;">(click to move)</span></span>`;
      row.addEventListener('mouseenter', () => {
        row.style.background = 'rgba(51, 0, 0, 0.5)';
      });
      row.addEventListener('mouseleave', () => {
        row.style.background = '';
      });
      this.biosBootPriorityContainer.appendChild(row);
    });
    if (this.biosAdvBoot1 && CoreState.boot.order[0]) {
      this.biosAdvBoot1.textContent = CoreState.boot.order[0].label;
    }
    if (this.biosAdvBoot2 && CoreState.boot.order[1]) {
      this.biosAdvBoot2.textContent = CoreState.boot.order[1].label;
    }
    if (this.biosAdvFastBoot) {
      this.biosAdvFastBoot.textContent = CoreState.config.fastBoot ? 'Enabled' : 'Disabled';
    }
  },

  startSensorUpdates() {
    if (this.sensorUpdateInterval) clearInterval(this.sensorUpdateInterval);
    
    this.sensorUpdateInterval = setInterval(() => {
      // Update CPU temp (28-45°C range)
      const cpuTemp = 28 + Math.random() * 17;
      const mbTemp = 26 + Math.random() * 8;
      const vcore = 1.20 + Math.random() * 0.15;
      const cpuFan = 800 + Math.random() * 400;
      const chassisFan = 600 + Math.random() * 300;
      const cpuClock = VendorProfile.cpu.baseClockGhz * 1000 + Math.random() * 200;

      const monitorCpuTemp = document.getElementById('bios-monitor-cpu-temp');
      const monitorMbTemp = document.getElementById('bios-monitor-mb-temp');
      const monitorCpuFan = document.getElementById('bios-monitor-cpu-fan');
      const monitorChassisFan = document.getElementById('bios-monitor-chassis-fan');
      const monitorVcore = document.getElementById('bios-monitor-vcore');
      const aiTemp = document.getElementById('bios-ai-temp');
      const aiVoltage = document.getElementById('bios-ai-voltage');
      const aiClock = document.getElementById('bios-ai-clock');

      if (monitorCpuTemp) {
        monitorCpuTemp.textContent = `${cpuTemp.toFixed(0)}°C`;
        const gaugeFill = monitorCpuTemp.closest('.gauge-container')?.querySelector('.gauge-fill');
        if (gaugeFill) gaugeFill.style.width = `${(cpuTemp / 80 * 100).toFixed(0)}%`;
      }
      if (monitorMbTemp) {
        monitorMbTemp.textContent = `${mbTemp.toFixed(0)}°C`;
        const gaugeFill = monitorMbTemp.closest('.gauge-container')?.querySelector('.gauge-fill');
        if (gaugeFill) gaugeFill.style.width = `${(mbTemp / 80 * 100).toFixed(0)}%`;
      }
      if (monitorCpuFan) {
        monitorCpuFan.textContent = `${cpuFan.toFixed(0)} RPM`;
        const gaugeFill = monitorCpuFan.closest('.gauge-container')?.querySelector('.gauge-fill');
        if (gaugeFill) gaugeFill.style.width = `${((cpuFan - 600) / 800 * 100).toFixed(0)}%`;
      }
      if (monitorChassisFan) {
        monitorChassisFan.textContent = `${chassisFan.toFixed(0)} RPM`;
        const gaugeFill = monitorChassisFan.closest('.gauge-container')?.querySelector('.gauge-fill');
        if (gaugeFill) gaugeFill.style.width = `${((chassisFan - 400) / 600 * 100).toFixed(0)}%`;
      }
      if (monitorVcore) monitorVcore.textContent = `${vcore.toFixed(2)}V`;
      if (aiTemp) aiTemp.textContent = `${cpuTemp.toFixed(0)}°C`;
      if (aiVoltage) aiVoltage.textContent = `${vcore.toFixed(2)}V`;
      if (aiClock) aiClock.textContent = `${cpuClock.toFixed(0)} MHz`;
    }, 800);
  },

  showDesktop() {
    if (this.bootTicker) clearInterval(this.bootTicker);
    if (this.sensorUpdateInterval) clearInterval(this.sensorUpdateInterval);
    if (this.bootScreen) this.bootScreen.style.display = 'none';
    if (this.biosScreen) this.biosScreen.style.display = 'none';
    if (this.biosSetup) this.biosSetup.style.display = 'none';
    if (this.boardSplash) this.boardSplash.style.display = 'none';
    if (!this.desktop) {
      return;
    }
    this.desktop.style.display = 'block';
    playSound('sounds/login.mp3', 0.5);
    pushSystemEvent('System', 'Information', 1001, 'User desktop session started.');
    Shell.init();
  },

  runBiosLog() {
    if (!this.biosLog) return;
    this.biosLog.textContent = '';
    let lineIndex = 0;
    clearInterval(this.logTimer);
    this.logTimer = setInterval(() => {
      if (lineIndex < BiosLines.length) {
        const line = BiosLines[lineIndex];
        this.biosLog.textContent += line + '\n';
        lineIndex += 1;
      } else {
        clearInterval(this.logTimer);
        // Remove typing animation class after completion
        if (this.biosScreen) {
          this.biosScreen.classList.remove('typing');
        }
        // Wait 500-2000ms before allowing F2/Del
        const delay = 500 + Math.random() * 1500;
        setTimeout(() => {
          this.biosLogReady = true;
        }, delay);
      }
    }, 100);
  },

  saveBiosSettings() {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        // Update CoreState.bios with current settings
        CoreState.bios.fastBoot = CoreState.config.fastBoot;
        CoreState.bios.powerFeatures.fastBoot = CoreState.config.fastBoot;
        CoreState.bios.bootDelay = CoreState.config.fastBoot ? 'Fast' : 'Normal';
        CoreState.bios.secureBoot = VendorProfile.security.secureBoot;
        CoreState.bios.tpmEnabled = true;
        
        const biosSettings = {
          fastBoot: CoreState.config.fastBoot,
          bootOrder: CoreState.boot.order,
          splashDurationMs: CoreState.config.splashDurationMs,
          bootDelayMs: CoreState.config.bootDelayMs,
          bootDurationMs: CoreState.config.bootDurationMs,
          bios: CoreState.bios
        };
        window.localStorage.setItem('win11.bios.settings', JSON.stringify(biosSettings));
      } catch (e) {
        console.warn('Failed to save BIOS settings:', e);
      }
    }
  },

  loadBiosSettings() {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const raw = window.localStorage.getItem('win11.bios.settings');
        if (raw) {
          const settings = JSON.parse(raw);
          if (settings.fastBoot !== undefined) {
            CoreState.config.fastBoot = settings.fastBoot;
            CoreState.bios.fastBoot = settings.fastBoot;
            CoreState.bios.powerFeatures.fastBoot = settings.fastBoot;
          }
          if (settings.bootOrder) CoreState.boot.order = settings.bootOrder;
          if (settings.splashDurationMs) CoreState.config.splashDurationMs = settings.splashDurationMs;
          if (settings.bootDelayMs) CoreState.config.bootDelayMs = settings.bootDelayMs;
          if (settings.bootDurationMs) CoreState.config.bootDurationMs = settings.bootDurationMs;
          if (settings.bios) Object.assign(CoreState.bios, settings.bios);
        }
      } catch (e) {
        // ignore
      }
    }
  },

  navigateBiosMenu(direction) {
    const activePanel = document.querySelector('[data-bios-tab-panel].active, [data-bios-tab-panel]:not([style*="display: none"])');
    if (!activePanel) return;
    
    const navigableElements = Array.from(activePanel.querySelectorAll(
      '.bios-option-row, .bios-toggle, .bios-tool-button, .bios-exit-button, .bios-subtab, [data-boot-index]'
    ));
    
    if (navigableElements.length === 0) return;
    
    const currentFocused = activePanel.querySelector('.bios-option-row.focused, .bios-toggle.focused, .bios-tool-button.focused, .bios-exit-button.focused, .bios-subtab.focused');
    let currentIndex = currentFocused ? navigableElements.indexOf(currentFocused) : -1;
    
    // Remove focus from all
    navigableElements.forEach(el => {
      el.classList.remove('focused');
      el.classList.remove('selected');
      if (el.style) {
        el.style.background = '';
        el.style.borderColor = '';
      }
    });
    
    // Calculate next index
    currentIndex += direction;
    if (currentIndex < 0) currentIndex = navigableElements.length - 1;
    if (currentIndex >= navigableElements.length) currentIndex = 0;
    
    // Add focus to new element
    const nextElement = navigableElements[currentIndex];
    if (nextElement) {
      nextElement.classList.add('focused');
      nextElement.classList.add('selected');
      if (nextElement.style) {
        nextElement.style.background = 'rgba(51, 0, 0, 0.7)';
        nextElement.style.borderColor = 'rgba(255, 50, 50, 0.8)';
      }
      nextElement.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  },

  loadDefaults() {
    CoreState.config.fastBoot = true;
    CoreState.config.splashDurationMs = 2000;
    CoreState.config.bootDelayMs = 9000;
    CoreState.config.bootDurationMs = 7000;
    CoreState.boot.order = [
      { id: 'Windows Boot Manager', label: 'Windows Boot Manager (C:)' },
      { id: 'DataDisk', label: 'Data (D:)' }
    ];
    if (this.fastBootToggle) {
      this.fastBootToggle.setAttribute('data-on', 'true');
      const delayLabel = document.getElementById('bios-boot-delay');
      if (delayLabel) delayLabel.textContent = 'Fast';
    }
    this.renderBootPriority();
  }
};
