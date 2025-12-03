function getCurrentBiosDate() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const year = now.getFullYear();
  return `${month}/${day}/${year}`;
}

export const VendorProfile = {
  board: {
    vendor: 'Virtual Gaming Inc.',
    model: 'VG-ROG X570-E',
    biosVersion: '3402',
    get biosDate() {
      return getCurrentBiosDate();
    }
  },
  cpu: {
    name: 'AMD Ryzen 7 5800X',
    cores: 8,
    threads: 16,
    baseClockGhz: 3.8
  },
  memory: {
    sizeMb: 16384,
    type: 'DDR4',
    freqMhz: 3200
  },
  storage: [
    { id: 'NVMe0', description: '512 GB NVMe SSD' },
    { id: 'SATA1', description: 'Not Present' },
    { id: 'SATA2', description: 'Not Present' }
  ],
  security: {
    secureBoot: true,
    tpm: 'TPM 2.0 (Firmware TPM)'
  },
  sensors: {
    cpuTempC: 32,
    mbTempC: 29,
    vcoreV: 1.25,
    fanRpm: {
      cpu: 950,
      chassis1: 720
    }
  }
};
