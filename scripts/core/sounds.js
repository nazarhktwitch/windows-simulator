export const SoundManager = {
  sounds: {
    click: 'sounds/click.mp3',
    notification: 'sounds/notification.mp3',
    error: 'sounds/error.mp3',
    success: 'sounds/success.mp3',
    windowOpen: 'sounds/window-open.mp3',
    windowClose: 'sounds/window-close.mp3',
    shutdown: 'sounds/shutdown.mp3',
    startup: 'sounds/startup.mp3',
    biosBeep: 'sounds/bios-beep.mp3'
  },

  enabled: true,
  volume: 0.5,

  play(soundName, volume = null) {
    if (!this.enabled) return;
    const soundPath = this.sounds[soundName];
    if (!soundPath) {
      console.warn(`Sound not found: ${soundName}`);
      return;
    }
    try {
      const audio = new Audio(soundPath);
      audio.volume = volume !== null ? volume : this.volume;
      audio.play().catch(() => {
        // Autoplay restrictions - ignore
      });
    } catch (e) {
      // Ignore sound errors
    }
  },

  setEnabled(enabled) {
    this.enabled = enabled;
  },

  setVolume(volume) {
    this.volume = Math.max(0, Math.min(1, volume));
  }
};
