import { Boot } from './boot/boot.js';
import { VendorProfile } from './boot/vendorProfile.js';

// Expose vendor profile for System Info pane
if (typeof window !== 'undefined') {
  window.VendorProfile = VendorProfile;
}

Boot.init();
