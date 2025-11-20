# OS Excelsior PowerShell Profile
# This script is loaded when PowerShell starts in the Electron app

$global:OSExcelsiorState = @{
    Version = "3.0.1985"
    Build = "КРГ.СО.64.1127"
    UserName = $env:USERNAME
    SystemTime = Get-Date
}

function Show-OSExcelsiorBanner {
    Write-Host ""
    Write-Host "ОПЕРАЦИОННАЯ СИСТЕМА ЭКСЕЛЬСИОР" -ForegroundColor Cyan
    Write-Host "Версия $($global:OSExcelsiorState.Version) | Сборка $($global:OSExcelsiorState.Build)" -ForegroundColor Green
    Write-Host "Пользователь: $($global:OSExcelsiorState.UserName)" -ForegroundColor Gray
    Write-Host "Рабочий каталог: $(Get-Location)" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Введите 'справка' для получения списка команд." -ForegroundColor Cyan
    Write-Host ""
}

function справка {
    Write-Host ""
    Write-Host "СПРАВОЧНАЯ СИСТЕМА КРОНОС 3.0" -ForegroundColor Cyan
    Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "ОСНОВНЫЕ КОМАНДЫ ФАЙЛОВОЙ СИСТЕМЫ:" -ForegroundColor Yellow
    Write-Host "  список, лс               - показать содержимое каталога" -ForegroundColor Green
    Write-Host "  каталог <путь>, кд       - изменить текущий каталог" -ForegroundColor Green
    Write-Host "  копировать <из> <в>      - копировать файл или каталог" -ForegroundColor Green
    Write-Host "  удалить <файл>           - удалить файл или каталог" -ForegroundColor Green
    Write-Host "  создпапку <имя>          - создать новый каталог" -ForegroundColor Green
    Write-Host "  читать <файл>            - прочитать содержимое файла" -ForegroundColor Green
    Write-Host ""
    Write-Host "СИСТЕМНЫЕ КОМАНДЫ:" -ForegroundColor Yellow
    Write-Host "  процессы                 - показать запущенные процессы" -ForegroundColor Green
    Write-Host "  память                   - показать информацию о памяти" -ForegroundColor Green
    Write-Host "  диски                    - показать подключенные диски" -ForegroundColor Green
    Write-Host "  система                  - показать информацию о системе" -ForegroundColor Green
    Write-Host "  время                    - показать текущее время" -ForegroundColor Green
    Write-Host ""
    Write-Host "УПРАВЛЕНИЕ:" -ForegroundColor Yellow
    Write-Host "  очистить                 - очистить экран" -ForegroundColor Green
    Write-Host "  выход                    - завершить сеанс" -ForegroundColor Green
    Write-Host "  справка                  - показать эту справку" -ForegroundColor Green
    Write-Host ""
    Write-Host "ПРИМЕЧАНИЕ: Также поддерживаются прямые команды PowerShell." -ForegroundColor DarkCyan
    Write-Host ""
}

function система {
    Write-Host ""
    Write-Host "ИНФОРМАЦИЯ О СИСТЕМЕ КРОНОС 3.0" -ForegroundColor Cyan
    Write-Host "═══════════════════════════════════════" -ForegroundColor Cyan
    Write-Host ""
    
    try {
        $computerInfo = Get-ComputerInfo -ErrorAction SilentlyContinue
        
        Write-Host "Операционная система: ОС Эксельсиор $($global:OSExcelsiorState.Version)" -ForegroundColor Green
        Write-Host "Сборка: $($global:OSExcelsiorState.Build)" -ForegroundColor Green
        Write-Host "Архитектура: 64-бит" -ForegroundColor Green
        Write-Host "Ядро: Кронос-NT" -ForegroundColor Green
        Write-Host ""
        
        if ($computerInfo) {
            Write-Host "Базовая платформа: $($computerInfo.OsName)" -ForegroundColor DarkGray
            Write-Host "Процессор: $($computerInfo.CsProcessors[0].Name)" -ForegroundColor White
            Write-Host "Память: $([math]::Round($computerInfo.CsTotalPhysicalMemory / 1GB, 2)) ГБ" -ForegroundColor White
            Write-Host "Имя компьютера: $($computerInfo.CsName)" -ForegroundColor White
        } else {
            Write-Host "Имя компьютера: $env:COMPUTERNAME" -ForegroundColor White
        }
    } catch {
        Write-Host "Операционная система: ОС Эксельсиор $($global:OSExcelsiorState.Version)" -ForegroundColor Green
        Write-Host "Сборка: $($global:OSExcelsiorState.Build)" -ForegroundColor Green
        Write-Host "Имя компьютера: $env:COMPUTERNAME" -ForegroundColor White
    }
    Write-Host ""
}

function версия {
    Write-Host ""
    Write-Host "ОПЕРАЦИОННАЯ СИСТЕМА ЭКСЕЛЬСИОР" -ForegroundColor Cyan
    Write-Host "Версия $($global:OSExcelsiorState.Version)" -ForegroundColor Green
    Write-Host "Сборка $($global:OSExcelsiorState.Build)" -ForegroundColor Green
    Write-Host "Архитектура: x64" -ForegroundColor Green
    Write-Host ""
    Write-Host "Разработано: Группа исследований Кронос" -ForegroundColor White
    Write-Host "Организация: Сибирское отделение АН СССР" -ForegroundColor White
    Write-Host "Местоположение: Новосибирск" -ForegroundColor White
    Write-Host "Год: 1985" -ForegroundColor White
    Write-Host ""
}

# Custom prompt function
function prompt {
    $currentPath = (Get-Location).Path -replace [regex]::Escape($env:USERPROFILE), "~"
    $timeStr = (Get-Date).ToString("HH:mm:ss")
    
    Write-Host "[$($env:USERNAME)@кронос $currentPath]" -NoNewline -ForegroundColor Green
    Write-Host " ($timeStr)" -NoNewline -ForegroundColor DarkGray
    Write-Host " % " -NoNewline -ForegroundColor Yellow
    return " "
}

# Show banner on startup
Show-OSExcelsiorBanner
