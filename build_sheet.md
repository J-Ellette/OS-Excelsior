# OS Excelsior
- This is an OS Excelsior (general-purpose, single-user operating system developed in the Soviet Union by the Kronos Research Group (KRG) at the Siberian branch of the USSR Academy of Sciences in Novosibirsk) emulator.
- It will not appear as a comical retro looking emulator, or state that it is an emulator. 
- It will use Cyrillic Alphabet, with english translations.
- This is OS Excelsior as it can be imagined on a hypothetical Kronos 3.0 64-bit Workstation.
- This is a special build because it will be tied to Powershell Core as its backend. Giving it the functions of Powershell, in the form of Kronos. It will use typical PS commands, but also accept thos commands in Cyrillic Alphabet. 

## Below is how this would be build in the form of PS scripts. I would like to build it as an Electron app, though.
```powershell
# OS Excelsior - Kronos 3.0 64-bit Workstation
# Операционная система Эксельсиор - Рабочая станция Кронос 3.0 64-бит
# PowerShell Core Backend Implementation

param(
    [switch]$Debug,
    [string]$UserName = $env:USERNAME
)

# System initialization
[Console]::Title = "OS Excelsior - Kronos 3.0"
[Console]::BackgroundColor = "Black"
[Console]::ForegroundColor = "Gray"
[Console]::Clear()

# Global system state
$script:SystemState = @{
    Version = "3.0.1985"
    Build = "КРГ.СО.64.1127"
    UserName = $UserName
    WorkingDirectory = $PWD
    SystemTime = Get-Date
    ProcessCount = 0
    MemoryUsage = 0
    NetworkStatus = "ОТКЛЮЧЕНО"
}

# Command translation dictionary
$script:CommandTranslations = @{
    # File system operations
    "список" = "Get-ChildItem"
    "лс" = "Get-ChildItem"
    "каталог" = "Set-Location"
    "кд" = "Set-Location"
    "копировать" = "Copy-Item"
    "переместить" = "Move-Item"
    "удалить" = "Remove-Item"
    "создать" = "New-Item"
    "создпапку" = "New-Item -ItemType Directory"
    "создфайл" = "New-Item -ItemType File"
    "читать" = "Get-Content"
    "писать" = "Set-Content"
    "добавить" = "Add-Content"
    "найти" = "Select-String"
    "поиск" = "Get-ChildItem -Recurse"
    
    # System operations
    "процессы" = "Get-Process"
    "службы" = "Get-Service"
    "память" = "Get-WmiObject Win32_PhysicalMemory"
    "диски" = "Get-PSDrive"
    "система" = "Get-ComputerInfo"
    "время" = "Get-Date"
    "пользователи" = "Get-LocalUser"
    "сеть" = "Get-NetAdapter"
    "история" = "Get-History"
    "переменные" = "Get-Variable"
    "модули" = "Get-Module"
    
    # Text processing
    "сортировать" = "Sort-Object"
    "фильтр" = "Where-Object"
    "выбрать" = "Select-Object"
    "группировать" = "Group-Object"
    "мера" = "Measure-Object"
    "формат" = "Format-Table"
    
    # Control operations
    "очистить" = "Clear-Host"
    "выход" = "exit"
    "остановить" = "Stop-Process"
    "запустить" = "Start-Process"
    "помощь" = "Get-Help"
    "справка" = "Get-Help"
    "команды" = "Get-Command"
}

function Initialize-OSExcelsior {
    Write-Host "
██████████████████████████████████████████████████████████████████████████████
█                                                                            █
█    ОПЕРАЦИОННАЯ СИСТЕМА ЭКСЕЛЬСИОР                                         █
█    РАБОЧАЯ СТАНЦИЯ КРОНОС 3.0                                              █
█                                                                            █
█    64-БИТНАЯ АРХИТЕКТУРА                                                   █
█    ГРУППА ИССЛЕДОВАНИЙ КРОНОС                                              █
█    СИБИРСКОЕ ОТДЕЛЕНИЕ АН СССР, НОВОСИБИРСК                                █
█                                                                            █
█    ВЕРСИЯ: $($script:SystemState.Version)                СБОРКА: $($script:SystemState.Build)              █
█                                                                            █
██████████████████████████████████████████████████████████████████████████████
" -ForegroundColor Cyan

    Start-Sleep -Milliseconds 800
    
    Write-Host "Инициализация подсистем..." -ForegroundColor Yellow
    $subsystems = @(
        "Ядро системы",
        "Файловая система КРОНОС-ФС",
        "Диспетчер процессов",
        "Сетевой стек",
        "Графическая подсистема",
        "Терминальный интерфейс"
    )
    
    foreach ($subsystem in $subsystems) {
        Write-Host "  [OK] $subsystem" -ForegroundColor Green
        Start-Sleep -Milliseconds 200
    }
    
    Write-Host "`nСистема готова к работе." -ForegroundColor Green
    Write-Host "Пользователь: $($script:SystemState.UserName)" -ForegroundColor Gray
    Write-Host "Рабочий каталог: $(Get-Location)" -ForegroundColor Gray
    Write-Host "Введите 'справка' для получения списка команд.`n" -ForegroundColor Cyan
}

function Get-KronosPrompt {
    $currentPath = (Get-Location).Path -replace [regex]::Escape($env:USERPROFILE), "~"
    $timeStr = (Get-Date).ToString("HH:mm:ss")
    
    Write-Host "[$($script:SystemState.UserName)@кронос $currentPath]" -NoNewline -ForegroundColor Green
    Write-Host " ($timeStr)" -NoNewline -ForegroundColor DarkGray
    Write-Host " % " -NoNewline -ForegroundColor Yellow
}

function Invoke-KronosCommand {
    param([string]$InputCommand)
    
    if ([string]::IsNullOrWhiteSpace($InputCommand)) {
        return
    }
    
    # Parse command and arguments
    $parts = $InputCommand.Trim() -split '\s+', 2
    $command = $parts[0].ToLower()
    $arguments = if ($parts.Length -gt 1) { $parts[1] } else { "" }
    
    # Handle special OS Excelsior commands
    switch ($command) {
        "справка" { Show-KronosHelp; return }
        "система" { Show-SystemInfo; return }
        "статус" { Show-SystemStatus; return }
        "инфо" { Show-SystemInfo; return }
        "версия" { Show-VersionInfo; return }
        "очистить" { Clear-Host; return }
        "выход" { 
            Write-Host "Завершение сеанса работы..." -ForegroundColor Yellow
            Write-Host "До свидания!" -ForegroundColor Green
            exit 
        }
    }
    
    # Translate Cyrillic commands to PowerShell
    if ($script:CommandTranslations.ContainsKey($command)) {
        $psCommand = $script:CommandTranslations[$command]
        if ($arguments) {
            $fullCommand = "$psCommand $arguments"
        } else {
            $fullCommand = $psCommand
        }
        
        try {
            Invoke-Expression $fullCommand
        } catch {
            Write-Host "ОШИБКА: $($_.Exception.Message)" -ForegroundColor Red
        }
    }
    # Try as direct PowerShell command
    elseif (Get-Command $command -ErrorAction SilentlyContinue) {
        try {
            Invoke-Expression $InputCommand
        } catch {
            Write-Host "ОШИБКА: $($_.Exception.Message)" -ForegroundColor Red
        }
    }
    else {
        Write-Host "ОШИБКА: Неизвестная команда '$command'" -ForegroundColor Red
        Write-Host "Введите 'справка' для списка доступных команд или 'команды' для поиска." -ForegroundColor Yellow
    }
}

function Show-KronosHelp {
    Write-Host "
СПРАВОЧНАЯ СИСТЕМА КРОНОС 3.0" -ForegroundColor Cyan
    Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
    
    Write-Host "`nОСНОВНЫЕ КОМАНДЫ ФАЙЛОВОЙ СИСТЕМЫ:" -ForegroundColor Yellow
    $fileCommands = @{
        "список, лс" = "показать содержимое каталога (Get-ChildItem)"
        "каталог <путь>, кд" = "изменить текущий каталог (Set-Location)"
        "копировать <из> <в>" = "копировать файл или каталог"
        "переместить <из> <в>" = "переместить файл или каталог"
        "удалить <файл>" = "удалить файл или каталог"
        "создпапку <имя>" = "создать новый каталог"
        "создфайл <имя>" = "создать новый файл"
        "читать <файл>" = "прочитать содержимое файла"
        "писать <файл>" = "записать в файл"
        "найти <текст> <файл>" = "найти текст в файле"
        "поиск <шаблон>" = "поиск файлов по шаблону"
    }
    
    foreach ($cmd in $fileCommands.GetEnumerator()) {
        Write-Host ("  {0,-25} - {1}" -f $cmd.Key, $cmd.Value) -ForegroundColor Green
    }
    
    Write-Host "`nСИСТЕМНЫЕ КОМАНДЫ:" -ForegroundColor Yellow
    $systemCommands = @{
        "процессы" = "показать запущенные процессы"
        "память" = "показать информацию о памяти"
        "диски" = "показать подключенные диски"
        "система" = "показать информацию о системе"
        "время" = "показать текущее время"
        "сеть" = "показать сетевые адаптеры"
        "статус" = "показать состояние системы"
        "версия" = "показать версию ОС Эксельсиор"
    }
    
    foreach ($cmd in $systemCommands.GetEnumerator()) {
        Write-Host ("  {0,-15} - {1}" -f $cmd.Key, $cmd.Value) -ForegroundColor Green
    }
    
    Write-Host "`nУПРАВЛЕНИЕ:" -ForegroundColor Yellow
    Write-Host "  очистить        - очистить экран" -ForegroundColor Green
    Write-Host "  выход           - завершить сеанс" -ForegroundColor Green
    Write-Host "  справка         - показать эту справку" -ForegroundColor Green
    
    Write-Host "`nПРИМЕЧАНИЕ: Также поддерживаются прямые команды PowerShell." -ForegroundColor DarkCyan
}

function Show-SystemInfo {
    Write-Host "`nИНФОРМАЦИЯ О СИСТЕМЕ КРОНОС 3.0" -ForegroundColor Cyan
    Write-Host "═══════════════════════════════════════" -ForegroundColor Cyan
    
    $computerInfo = Get-ComputerInfo
    $os = Get-CimInstance Win32_OperatingSystem
    
    Write-Host "Операционная система: ОС Эксельсиор $($script:SystemState.Version)" -ForegroundColor Green
    Write-Host "Сборка: $($script:SystemState.Build)" -ForegroundColor Green
    Write-Host "Архитектура: 64-бит" -ForegroundColor Green
    Write-Host "Ядро: Кронос-NT" -ForegroundColor Green
    Write-Host ""
    Write-Host "Базовая платформа: $($computerInfo.WindowsProductName)" -ForegroundColor DarkGray
    Write-Host "Процессор: $($computerInfo.CsProcessors[0].Name)" -ForegroundColor White
    Write-Host "Память: $([math]::Round($computerInfo.TotalPhysicalMemory / 1GB, 2)) ГБ" -ForegroundColor White
    Write-Host "Имя компьютера: $($computerInfo.CsName)" -ForegroundColor White
    Write-Host "Пользователь: $($script:SystemState.UserName)" -ForegroundColor White
    Write-Host "Время работы: $([math]::Round((Get-Date) - $os.LastBootUpTime).TotalHours, 1) часов" -ForegroundColor White
}

function Show-SystemStatus {
    Update-SystemState
    
    Write-Host "`nСТАТУС СИСТЕМЫ КРОНОС" -ForegroundColor Cyan
    Write-Host "═══════════════════════" -ForegroundColor Cyan
    
    Write-Host "Время системы: $(Get-Date -Format 'dd.MM.yyyy HH:mm:ss')" -ForegroundColor Green
    Write-Host "Активных процессов: $($script:SystemState.ProcessCount)" -ForegroundColor Green
    Write-Host "Использование памяти: $($script:SystemState.MemoryUsage)%" -ForegroundColor Green
    Write-Host "Сеть: $($script:SystemState.NetworkStatus)" -ForegroundColor Green
    Write-Host "Рабочий каталог: $(Get-Location)" -ForegroundColor Green
    
    $drives = Get-PSDrive -PSProvider FileSystem
    Write-Host "`nДИСКОВОЕ ПРОСТРАНСТВО:" -ForegroundColor Yellow
    foreach ($drive in $drives) {
        if ($drive.Used -and $drive.Free) {
            $totalGB = [math]::Round(($drive.Used + $drive.Free) / 1GB, 2)
            $freeGB = [math]::Round($drive.Free / 1GB, 2)
            $usedPercent = [math]::Round(($drive.Used / ($drive.Used + $drive.Free)) * 100, 1)
            Write-Host "  $($drive.Name): $freeGB ГБ свободно из $totalGB ГБ (занято $usedPercent%)" -ForegroundColor White
        }
    }
}

function Show-VersionInfo {
    Write-Host "`nОПЕРАЦИОННАЯ СИСТЕМА ЭКСЕЛЬСИОР" -ForegroundColor Cyan
    Write-Host "Версия $($script:SystemState.Version)" -ForegroundColor Green
    Write-Host "Сборка $($script:SystemState.Build)" -ForegroundColor Green
    Write-Host "Архитектура: x64" -ForegroundColor Green
    Write-Host ""
    Write-Host "Разработано: Группа исследований Кронос" -ForegroundColor White
    Write-Host "Организация: Сибирское отделение АН СССР" -ForegroundColor White
    Write-Host "Местоположение: Новосибирск" -ForegroundColor White
    Write-Host "Год: 1985" -ForegroundColor White
    Write-Host ""
    Write-Host "Backend: PowerShell Core $($PSVersionTable.PSVersion)" -ForegroundColor DarkGray
}

function Update-SystemState {
    $processes = Get-Process
    $script:SystemState.ProcessCount = $processes.Count
    
    $os = Get-CimInstance Win32_OperatingSystem
    $script:SystemState.MemoryUsage = [math]::Round((($os.TotalVisibleMemorySize - $os.FreePhysicalMemory) / $os.TotalVisibleMemorySize) * 100, 1)
    
    $networkAdapters = Get-NetAdapter | Where-Object { $_.Status -eq "Up" }
    $script:SystemState.NetworkStatus = if ($networkAdapters) { "АКТИВНО" } else { "ОТКЛЮЧЕНО" }
}

# Main execution loop
function Start-OSExcelsior {
    Initialize-OSExcelsior
    
    while ($true) {
        Get-KronosPrompt
        $input = Read-Host
        
        if ($input) {
            Invoke-KronosCommand $input
        }
    }
}

# Launch OS Excelsior
Start-OSExcelsior
```
```json
{
    "profiles": {
        "list": [
            {
                "guid": "{12345678-1234-5678-9012-123456789012}",
                "name": "OS Excelsior - Kronos 3.0",
                "commandline": "pwsh.exe -NoExit -ExecutionPolicy Bypass -File \"C:\\OSExcelsior\\OSExcelsior.ps1\"",
                "icon": "⚡",
                "hidden": false,
                "colorScheme": "Kronos",
                "font": {
                    "face": "Consolas",
                    "size": 11,
                    "weight": "normal"
                },
                "cursorShape": "filledBox",
                "cursorColor": "#00FF41",
                "backgroundImage": null,
                "backgroundImageOpacity": 0.3,
                "useAcrylic": false,
                "acrylicOpacity": 0.8,
                "startingDirectory": "%USERPROFILE%",
                "tabTitle": "Кронос 3.0",
                "suppressApplicationTitle": true,
                "antialiasingMode": "cleartype"
            }
        ]
    },
    "schemes": [
        {
            "name": "Kronos",
            "background": "#0C0C0C",
            "foreground": "#CCCCCC",
            "selectionBackground": "#264F78",
            "cursorColor": "#00FF41",
            "black": "#0C0C0C",
            "red": "#C50F1F",
            "green": "#13A10E",
            "yellow": "#C19C00",
            "blue": "#0037DA",
            "purple": "#881798",
            "cyan": "#3A96DD",
            "white": "#CCCCCC",
            "brightBlack": "#767676",
            "brightRed": "#E74856",
            "brightGreen": "#16C60C",
            "brightYellow": "#F9F1A5",
            "brightBlue": "#3B78FF",
            "brightPurple": "#B4009E",
            "brightCyan": "#61D6D6",
            "brightWhite": "#F2F2F2"
        }
    ]
}
```
```powershel
# OS Excelsior Installation and Setup Script
# Run this script as Administrator to set up OS Excelsior properly

param(
    [string]$InstallPath = "C:\OSExcelsior",
    [switch]$CreateDesktopShortcut,
    [switch]$AddToStartMenu
)

Write-Host "Установка ОС Эксельсиор - Кронос 3.0" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan

# Create installation directory
if (!(Test-Path $InstallPath)) {
    Write-Host "Создание каталога установки: $InstallPath" -ForegroundColor Yellow
    New-Item -ItemType Directory -Path $InstallPath -Force | Out-Null
}

# Copy main script
$scriptSource = $PSCommandPath -replace "Setup.ps1", "OSExcelsior.ps1"
$scriptDest = Join-Path $InstallPath "OSExcelsior.ps1"

Write-Host "Копирование файлов системы..." -ForegroundColor Yellow
if (Test-Path $scriptSource) {
    Copy-Item $scriptSource $scriptDest -Force
    Write-Host "  [OK] OSExcelsior.ps1" -ForegroundColor Green
} else {
    Write-Host "  [ОШИБКА] Не найден файл OSExcelsior.ps1" -ForegroundColor Red
    return
}

# Create launcher script
$launcherContent = @"
# OS Excelsior Launcher
# Запуск ОС Эксельсиор

`$Host.UI.RawUI.WindowTitle = "OS Excelsior - Kronos 3.0"
Set-Location "$InstallPath"
& "$InstallPath\OSExcelsior.ps1"
"@

$launcherPath = Join-Path $InstallPath "Launch.ps1"
$launcherContent | Out-File -FilePath $launcherPath -Encoding UTF8
Write-Host "  [OK] Launch.ps1" -ForegroundColor Green

# Create desktop shortcut
if ($CreateDesktopShortcut) {
    Write-Host "Создание ярлыка на рабочем столе..." -ForegroundColor Yellow
    
    $WshShell = New-Object -comObject WScript.Shell
    $Shortcut = $WshShell.CreateShortcut("$env:USERPROFILE\Desktop\OS Excelsior.lnk")
    $Shortcut.TargetPath = "pwsh.exe"
    $Shortcut.Arguments = "-ExecutionPolicy Bypass -File `"$launcherPath`""
    $Shortcut.WorkingDirectory = $InstallPath
    $Shortcut.IconLocation = "powershell.exe,0"
    $Shortcut.Description = "OS Excelsior - Kronos 3.0 Workstation"
    $Shortcut.Save()
    
    Write-Host "  [OK] Ярлык создан на рабочем столе" -ForegroundColor Green
}

# Create Start Menu entry
if ($AddToStartMenu) {
    Write-Host "Создание пункта в меню Пуск..." -ForegroundColor Yellow
    
    $startMenuPath = "$env:APPDATA\Microsoft\Windows\Start Menu\Programs"
    $WshShell = New-Object -comObject WScript.Shell
    $Shortcut = $WshShell.CreateShortcut("$startMenuPath\OS Excelsior.lnk")
    $Shortcut.TargetPath = "pwsh.exe"
    $Shortcut.Arguments = "-ExecutionPolicy Bypass -File `"$launcherPath`""
    $Shortcut.WorkingDirectory = $InstallPath
    $Shortcut.IconLocation = "powershell.exe,0"
    $Shortcut.Description = "OS Excelsior - Kronos 3.0 Workstation"
    $Shortcut.Save()
    
    Write-Host "  [OK] Пункт добавлен в меню Пуск" -ForegroundColor Green
}

# Instructions for Windows Terminal integration
Write-Host "`nИНТЕГРАЦИЯ С WINDOWS TERMINAL:" -ForegroundColor Cyan
Write-Host "Для добавления профиля в Windows Terminal:" -ForegroundColor White
Write-Host "1. Откройте Windows Terminal" -ForegroundColor Gray
Write-Host "2. Откройте настройки (Ctrl+,)" -ForegroundColor Gray
Write-Host "3. Добавьте следующий профиль в раздел 'profiles.list':" -ForegroundColor Gray

$terminalProfile = @"
{
    "name": "OS Excelsior - Kronos 3.0",
    "commandline": "pwsh.exe -ExecutionPolicy Bypass -File `"$launcherPath`"",
    "icon": "⚡",
    "colorScheme": "Kronos",
    "font": {
        "face": "Consolas",
        "size": 11
    },
    "cursorShape": "filledBox",
    "cursorColor": "#00FF41",
    "startingDirectory": "$InstallPath",
    "tabTitle": "Кронос 3.0"
}
"@

Write-Host $terminalProfile -ForegroundColor Yellow

Write-Host "`nУСТАНОВКА ЗАВЕРШЕНА!" -ForegroundColor Green
Write-Host "Для запуска используйте:" -ForegroundColor White
Write-Host "  - Ярлык на рабочем столе (если создан)" -ForegroundColor Gray
Write-Host "  - Меню Пуск (если добавлено)" -ForegroundColor Gray
Write-Host "  - Прямой запуск: pwsh.exe -File `"$launcherPath`"" -ForegroundColor Gray
Write-Host "  - Windows Terminal (после добавления профиля)" -ForegroundColor Gray

Write-Host "`nДля получения справки в системе введите: справка" -ForegroundColor Cyan
```
## Implementation Features
### This OS Excelsior emulator provides:
- Authentic Soviet Interface
- Genuine Cyrillic command interface with English translations
- Historical accuracy to Soviet computing terminology
- No "retro" or "emulator" references in the interface
- Professional system presentation
- PowerShell Core Backend Integration
- Full PowerShell functionality through Cyrillic commands
- Direct command pass-through for advanced users
- System information and status reporting
- File system operations with Soviet-style naming

### Comprehensive Command Set
- File Operations: список, каталог, копировать, удалить, создать
- System Commands: процессы, память, диски, сеть, система
- Text Processing: сортировать, фильтр, выбрать, найти
- All PowerShell commands work directly alongside Cyrillic ones

### System Features
- Authentic boot sequence
- System status monitoring
- Memory and disk usage reporting
- Process management
- Network status
- Multi-language help system

### Installation Options
- Standalone Script: Run directly in PowerShell
- Windows Terminal Integration: Custom profile with Soviet theme
- Desktop Integration: Shortcuts and Start Menu entries
- Full Installation: Automated setup with launcher

### To Deploy:
- Save all scripts to your system
- Run Setup-OSExcelsior.ps1 as Administrator for full installation
- Add Windows Terminal profile for integrated experience
- Launch using any of the created shortcuts or directly

#### The system presents as an authentic OS Excelsior installation while providing full PowerShell functionality through both Cyrillic and English commands. It maintains the illusion of being a genuine Soviet operating system while giving you complete access to modern PowerShell capabilities.
