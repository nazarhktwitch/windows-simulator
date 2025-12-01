# Windows 11 Simulator

Interactive Windows 11 desktop simulator right in your browser

## Features

- **BIOS Boot Sequence**
- **Desktop**
- **Applications**
- **Games**
- **BIOS Configuration**

## Getting Started

### Requirements

- A modern web browser (*Chrome, Firefox, Edge, Safari*)

## Project Structure

```text
windows-simulator/
├── index.html          # Main HTML file
├── scripts/
│   ├── main.js         # Entry point
│   ├── boot/           # Boot sequence and BIOS
│   ├── shell/          # Desktop shell and window management
│   ├── apps/           # Application registry
│   └── core/           # Core state and utilities
├── images/             # Icons
├── sounds/             # Audio files
└── wallpapers/         # Desktop wallpapers
```

## Usage

1. **Boot**: Wait for the BIOS boot sequence to complete
2. **Enter BIOS**: Press F2 or Delete during boot to access BIOS setup
3. **Desktop**: After boot, interact with desktop icons and applications
4. **Applications**: Double click icons or use Start Menu to open applications
5. **Settings**: Customize OS

### Website

The website is fully available online at:  
[https://nazarhktwitch.github.io/windows-simulator](https://nazarhktwitch.github.io/windows-simulator)

### Note

- I recommend not to use extensions that modify *CSS* of websites (like *Dark Reader*)
- If you are using **Firefox** or your browser blocks video/audio autoplay, enable it to hear website sounds
- Icons on the desktop may sometimes overlap each other; simply drag them to rearrange

## Applications

- **Calculator**
- **Notepad**
- **File Explorer**
- **Microsoft Edge**
- **Roblox Player**
- **TLauncher (Minecraft)**
- **Geometry Dash**
- **Task Manager**
- **Windows Defender**

## Keyboard Shortcuts

- `F2` / `Delete`: Enter BIOS during boot
- `Ctrl+Alt+E`: File Explorer
- `Ctrl+Alt+I`: Settings
- `Ctrl+Alt+A`: Quick Settings
- `Ctrl+Alt+N`: Notifications
- `Ctrl+Alt+T`: Task Manager
- `Alt+Tab`: Switch between windows

## Contributing

Contributions are welcome! Feel free to submit a [Pull Request](https://github.com/nazarhktwitch/windows-simulator/pulls)

## Issues

If you have any issues or suggestions, please report them to me! Submit them on [issues page](https://github.com/nazarhktwitch/windows-simulator/issues)

## License

MIT License - see [LICENSE](LICENSE) file for details
