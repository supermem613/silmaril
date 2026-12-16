import { App, PluginSettingTab, Setting, type Plugin } from 'obsidian';

export type ThemeSetting = 'deck' | 'dark' | 'light';

export interface SilmarilSettings {
  defaultTheme: ThemeSetting;
  debounceMs: number;
  autoSaveBeforePreview: boolean;
  autoEmbedPastedImages: boolean;
  assetDirs: string;
}

export const DEFAULT_SETTINGS: SilmarilSettings = {
  defaultTheme: 'deck',
  debounceMs: 250,
  autoSaveBeforePreview: false,
  autoEmbedPastedImages: false,
  assetDirs: '',
};

export function normalizeSettings(raw: Partial<SilmarilSettings> | null | undefined): SilmarilSettings {
  const defaultTheme: ThemeSetting =
    raw?.defaultTheme === 'dark' || raw?.defaultTheme === 'light' || raw?.defaultTheme === 'deck'
      ? raw.defaultTheme
      : DEFAULT_SETTINGS.defaultTheme;
  const rawDebounce = typeof raw?.debounceMs === 'number' && Number.isFinite(raw.debounceMs)
    ? Math.round(raw.debounceMs)
    : DEFAULT_SETTINGS.debounceMs;
  const debounceMs = Math.min(2000, Math.max(100, rawDebounce));

  return {
    defaultTheme,
    debounceMs,
    autoSaveBeforePreview: Boolean(raw?.autoSaveBeforePreview ?? DEFAULT_SETTINGS.autoSaveBeforePreview),
    autoEmbedPastedImages: Boolean(raw?.autoEmbedPastedImages ?? DEFAULT_SETTINGS.autoEmbedPastedImages),
    assetDirs: typeof raw?.assetDirs === 'string' ? raw.assetDirs.trim() : DEFAULT_SETTINGS.assetDirs,
  };
}

export function parseAssetDirList(raw: string): string[] {
  return raw
    .split(',')
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);
}

export interface SettingsHost extends Plugin {
  settings: SilmarilSettings;
  saveSettings(): Promise<void>;
}

export class SilmarilSettingTab extends PluginSettingTab {
  private readonly plugin: SettingsHost;

  constructor(app: App, plugin: SettingsHost) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    new Setting(containerEl)
      .setName('Default theme')
      .setDesc('Choose the preview and publish theme. "Use deck frontmatter" respects theme: in YAML frontmatter.')
      .addDropdown((dropdown) =>
        dropdown
          .addOption('deck', 'Use deck frontmatter')
          .addOption('dark', 'Dark')
          .addOption('light', 'Light')
          .setValue(this.plugin.settings.defaultTheme)
          .onChange(async (value) => {
            this.plugin.settings.defaultTheme =
              value === 'dark' || value === 'light' ? value : 'deck';
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName('Live preview debounce (ms)')
      .setDesc('Wait time after typing before refreshing the live preview (100-2000 ms).')
      .addText((text) =>
        text
          .setPlaceholder('250')
          .setValue(String(this.plugin.settings.debounceMs))
          .onChange(async (value) => {
            const parsed = Number.parseInt(value, 10);
            if (!Number.isNaN(parsed)) {
              this.plugin.settings.debounceMs = Math.min(2000, Math.max(100, parsed));
              await this.plugin.saveSettings();
            }
          }),
      );

    new Setting(containerEl)
      .setName('Auto-save note before preview render')
      .setDesc('Off by default so live preview does not trigger disk writes or sync churn on every keystroke.')
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.autoSaveBeforePreview)
          .onChange(async (value) => {
            this.plugin.settings.autoSaveBeforePreview = value;
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName('Auto-embed pasted images')
      .setDesc('When pasting an image from the clipboard, store it as a bottom-of-file reference data URI.')
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.autoEmbedPastedImages)
          .onChange(async (value) => {
            this.plugin.settings.autoEmbedPastedImages = value;
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName('Extra asset directories')
      .setDesc('Comma-separated paths (relative to vault root or absolute) searched for local images and wikilinks.')
      .addText((text) =>
        text
          .setPlaceholder('assets, images')
          .setValue(this.plugin.settings.assetDirs)
          .onChange(async (value) => {
            this.plugin.settings.assetDirs = value.trim();
            await this.plugin.saveSettings();
          }),
      );
  }
}
