# OS-Excelsior

OS Excelsior was a general-purpose, single-user operating system developed in the Soviet Union by the Kronos Research Group (KRG) at the Siberian branch of the USSR Academy of Sciences in Novosibirsk.

This is OS Excelsior as it can be imagined on a hypothetical **Kronos 3.0 64-bit Workstation** - a cross-platform Electron desktop application with PowerShell Core backend integration.

## Features

### Authentic Soviet Computing Experience
- **Cyrillic Command Interface**: Native support for Cyrillic commands with automatic translation to PowerShell
- **Custom Boot Sequence**: Authentic splash screen showing system initialization
- **Soviet Aesthetic**: Custom color scheme and terminal styling matching historical Soviet computing

### PowerShell Core Backend Integration
- **Full PowerShell Functionality**: All PowerShell commands work natively
- **Dual Language Support**: Use both Cyrillic and English commands interchangeably
- **Direct Command Pass-through**: Advanced users have full PowerShell access
- **Custom OS Excelsior Commands**: Special commands like `справка`, `система`, `версия`

### Modern Terminal Experience
- **Xterm.js Terminal**: Professional terminal emulation
- **Responsive UI**: Automatic window resizing and scaling
- **Custom Prompt**: Soviet-style prompt with username, location, and time

## Installation

### Prerequisites
- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **PowerShell Core** (v7.0 or higher) - [Download](https://github.com/PowerShell/PowerShell)
- **npm** (comes with Node.js)

### Setup

1. Clone the repository:
```bash
git clone https://github.com/jamesellette/OS-Excelsior.git
cd OS-Excelsior
```

2. Install dependencies:
```bash
npm install
```

3. Compile TypeScript:
```bash
npm run compile
```

4. Run the application:
```bash
npm start
```

## Development

### Scripts
- `npm run dev` - Compile TypeScript and run in development mode
- `npm run compile` - Compile TypeScript only
- `npm start` - Run the Electron app
- `npm run build` - Build distributable packages for current platform
- `npm run build:win` - Build for Windows
- `npm run build:mac` - Build for macOS
- `npm run build:linux` - Build for Linux

### Project Structure
```
OS-Excelsior/
├── src/
│   ├── main/
│   │   ├── main.ts                 # Electron main process
│   │   ├── ptyManager.ts           # PowerShell process management
│   │   └── commandTranslator.ts    # Cyrillic to PowerShell translation
│   └── renderer/
│       ├── index.html              # Main UI
│       ├── renderer.ts             # Renderer process logic
│       ├── preload.ts              # IPC bridge
│       └── styles.css              # Styling
├── scripts/
│   └── os-excelsior-profile.ps1    # Custom PowerShell functions
├── dist/                           # Compiled JavaScript (generated)
├── package.json
├── tsconfig.json
└── electron-builder.yml
```

## Command Reference

### Cyrillic Commands (Кириллические команды)

#### File System Operations
- `список` / `лс` - List directory contents (Get-ChildItem)
- `каталог <path>` / `кд` - Change directory (Set-Location)
- `копировать <source> <dest>` - Copy file/directory
- `переместить <source> <dest>` - Move file/directory
- `удалить <file>` - Delete file/directory
- `создпапку <name>` - Create new directory
- `создфайл <name>` - Create new file
- `читать <file>` - Read file contents
- `писать <file>` - Write to file
- `найти <text> <file>` - Search text in file
- `поиск <pattern>` - Search files recursively

#### System Commands
- `процессы` - Show running processes
- `память` - Show memory information
- `диски` - Show mounted drives
- `система` - Show system information
- `время` - Show current time
- `сеть` - Show network adapters

#### Special OS Excelsior Commands
- `справка` - Show help (справочная система)
- `версия` - Show OS Excelsior version
- `очистить` - Clear screen
- `выход` - Exit

### English Commands

All standard PowerShell commands work directly:
- `Get-ChildItem` / `ls` / `dir`
- `Set-Location` / `cd`
- `Get-Process` / `ps`
- `Get-Help`
- And all other PowerShell cmdlets...

## Building for Distribution

To create distributable packages:

```bash
# Build for current platform
npm run build

# Or build for specific platform
npm run build:win    # Creates .exe installer and portable
npm run build:mac    # Creates .dmg and .zip
npm run build:linux  # Creates .AppImage and .deb
```

Built applications will be in the `release/` directory.

## Technical Details

- **Frontend**: Electron + Xterm.js
- **Backend**: PowerShell Core via node-pty
- **UI Framework**: HTML/CSS/TypeScript
- **Build System**: electron-builder
- **Terminal**: Xterm.js with custom theme

## Documentation

For detailed implementation information, see:
- [Implementation Guide](implementation_guide.md) - Step-by-step implementation details
- [Build Sheet](build_sheet.md) - Additional build information

## License

MIT License - See LICENSE file for details

## Credits

**OS Excelsior** - Imagined as developed by:
- Kronos Research Group (KRG)
- Siberian Branch, USSR Academy of Sciences
- Novosibirsk, 1985

**Modern Implementation**:
- Built with Electron, Xterm.js, and PowerShell Core
- Maintains authentic Soviet computing aesthetic

---

**Слава Кронос!** 🚀

