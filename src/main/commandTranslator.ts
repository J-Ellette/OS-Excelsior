export class CommandTranslator {
  private translations: Map<string, string> = new Map();

  constructor() {
    this.initializeTranslations();
  }

  private initializeTranslations(): void {
    // File system operations
    this.translations.set('список', 'Get-ChildItem');
    this.translations.set('лс', 'Get-ChildItem');
    this.translations.set('каталог', 'Set-Location');
    this.translations.set('кд', 'Set-Location');
    this.translations.set('копировать', 'Copy-Item');
    this.translations.set('переместить', 'Move-Item');
    this.translations.set('удалить', 'Remove-Item');
    this.translations.set('создать', 'New-Item');
    this.translations.set('создпапку', 'New-Item -ItemType Directory');
    this.translations.set('создфайл', 'New-Item -ItemType File');
    this.translations.set('читать', 'Get-Content');
    this.translations.set('писать', 'Set-Content');
    this.translations.set('добавить', 'Add-Content');
    this.translations.set('найти', 'Select-String');
    this.translations.set('поиск', 'Get-ChildItem -Recurse');

    // System operations
    this.translations.set('процессы', 'Get-Process');
    this.translations.set('службы', 'Get-Service');
    this.translations.set('память', 'Get-WmiObject Win32_PhysicalMemory');
    this.translations.set('диски', 'Get-PSDrive');
    this.translations.set('система', 'Get-ComputerInfo');
    this.translations.set('время', 'Get-Date');
    this.translations.set('пользователи', 'Get-LocalUser');
    this.translations.set('сеть', 'Get-NetAdapter');
    this.translations.set('история', 'Get-History');
    this.translations.set('переменные', 'Get-Variable');
    this.translations.set('модули', 'Get-Module');

    // Text processing
    this.translations.set('сортировать', 'Sort-Object');
    this.translations.set('фильтр', 'Where-Object');
    this.translations.set('выбрать', 'Select-Object');
    this.translations.set('группировать', 'Group-Object');
    this.translations.set('мера', 'Measure-Object');
    this.translations.set('формат', 'Format-Table');

    // Control operations
    this.translations.set('очистить', 'Clear-Host');
    this.translations.set('выход', 'exit');
    this.translations.set('остановить', 'Stop-Process');
    this.translations.set('запустить', 'Start-Process');
    this.translations.set('помощь', 'Get-Help');
    this.translations.set('справка', 'Get-Help');
    this.translations.set('команды', 'Get-Command');
  }

  translate(input: string): string {
    const trimmed = input.trim();
    const parts = trimmed.split(/\s+/);
    
    if (parts.length === 0) {
      return input;
    }

    const command = parts[0].toLowerCase();
    const args = parts.slice(1).join(' ');

    // Check if it's a Cyrillic command
    if (this.translations.has(command)) {
      const translatedCommand = this.translations.get(command)!;
      return args ? `${translatedCommand} ${args}` : translatedCommand;
    }

    // Check for special OS Excelsior commands
    if (this.isSpecialCommand(command)) {
      return this.handleSpecialCommand(command, args);
    }

    // Return original if not translated
    return input;
  }

  private isSpecialCommand(command: string): boolean {
    const specialCommands = ['справка', 'система', 'статус', 'инфо', 'версия'];
    return specialCommands.includes(command);
  }

  private handleSpecialCommand(command: string, args: string): string {
    // These will be handled by custom PowerShell functions
    // For now, just return the command
    return command + (args ? ' ' + args : '');
  }
}
