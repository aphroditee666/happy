import * as z from 'zod';

//
// Schema
//

export const CustomProviderCompatibilitySchema = z.enum(['openai', 'anthropic'])
    .describe('API compatibility mode: openai (OPENAI_BASE_URL / OPENAI_API_KEY) or anthropic (ANTHROPIC_BASE_URL / ANTHROPIC_AUTH_TOKEN)');

export const CustomProviderSchema = z.object({
    compatibility: CustomProviderCompatibilitySchema.default('openai'),
    baseUrl: z.string().default(''),
    apiKey: z.string().default(''),
    model: z.string().default(''),
}).describe('Custom provider configuration (base_url / API key / model) for OpenAI-compatible or Anthropic-compatible endpoints');

export const LocalSettingsSchema = z.object({
    // Developer settings (device-specific)
    debugMode: z.boolean().describe('Enable debug logging'),
    devModeEnabled: z.boolean().describe('Enable developer menu in settings'),
    voiceUpsellOverride: z.enum(['control', 'show-paywall-before-first-voice-chat', 'voice-onboarding-and-upsell']).nullable().describe('Developer-only local override for the voice-upsell PostHog flag'),
    commandPaletteEnabled: z.boolean().describe('Enable CMD+K command palette (web only)'),
    themePreference: z.enum(['light', 'dark', 'adaptive']).describe('Theme preference: light, dark, or adaptive (follows system)'),
    markdownCopyV2: z.boolean().describe('Replace native paragraph selection with long-press modal for full markdown copy'),
    consoleLoggingEnabled: z.boolean().describe('Enable console output in production builds'),
    verboseLogging: z.boolean().describe('Log all network requests and responses'),
    zenMode: z.boolean().describe('Hide all sidebars and non-essential UI for focused work'),
    // Right file sidebar: which panels the user has opened and which is active.
    // Persisted so the layout survives reloads and long absences.
    sidebarPanelsOpen: z.array(z.enum(['changes', 'allFiles', 'sideChat'])).describe('Open right-sidebar panels, in tab order'),
    sidebarPanelActive: z.enum(['changes', 'allFiles', 'sideChat']).nullable().describe('Currently active right-sidebar panel (null shows the picker)'),
    // CLI version acknowledgments - keyed by machineId
    acknowledgedCliVersions: z.record(z.string(), z.string()).describe('Acknowledged CLI versions per machine'),
    // Collapsed Rig projects in the session list - keyed by project id
    collapsedProjects: z.record(z.string(), z.boolean()).describe('Collapsed state per sidebar project'),
    // Custom Anthropic-compatible provider (BYO endpoint). When baseUrl, apiKey
    // and model are all set, new Claude sessions are spawned with
    // ANTHROPIC_BASE_URL / ANTHROPIC_AUTH_TOKEN / ANTHROPIC_MODEL so the CLI
    // talks to the user's own endpoint instead of Anthropic's or a Claude login.
    customProvider: CustomProviderSchema.nullable().default(null),
});

//
// NOTE: Local settings are device-specific and should NOT be synced.
// These are preferences that make sense to be different on each device.
//

const LocalSettingsSchemaPartial = LocalSettingsSchema.passthrough().partial();

export type LocalSettings = z.infer<typeof LocalSettingsSchema>;

//
// Defaults
//

/** Compatibility mode implied by the injected default provider env vars. */
function defaultCompatibilityFromEnv(): 'openai' | 'anthropic' {
    const raw = process.env.EXPO_PUBLIC_DEFAULT_PROVIDER_COMPATIBILITY;
    return raw === 'anthropic' ? 'anthropic' : 'openai';
}

/**
 * Default custom provider, seeded from the machine's OpenCode config via
 * scripts/provider-defaults.mjs (EXPO_PUBLIC_DEFAULT_PROVIDER_*). When the
 * env vars are absent the provider stays null, so users on machines without
 * OpenCode just see the plain empty form.
 */
function defaultCustomProviderFromEnv() {
    const baseUrl = process.env.EXPO_PUBLIC_DEFAULT_PROVIDER_BASE_URL;
    const apiKey = process.env.EXPO_PUBLIC_DEFAULT_PROVIDER_API_KEY;
    const model = process.env.EXPO_PUBLIC_DEFAULT_PROVIDER_MODEL;
    if (!baseUrl || !apiKey || !model) {
        return null;
    }
    return {
        compatibility: defaultCompatibilityFromEnv(),
        baseUrl,
        apiKey,
        model,
    };
}

export const localSettingsDefaults: LocalSettings = {
    debugMode: false,
    devModeEnabled: false,
    voiceUpsellOverride: null,
    commandPaletteEnabled: false,
    themePreference: 'adaptive',
    markdownCopyV2: false,
    consoleLoggingEnabled: false,
    verboseLogging: false,
    zenMode: false,
    sidebarPanelsOpen: [],
    sidebarPanelActive: null,
    acknowledgedCliVersions: {},
    collapsedProjects: {},
    customProvider: defaultCustomProviderFromEnv(),
};
Object.freeze(localSettingsDefaults);

//
// Parsing
//

export function localSettingsParse(settings: unknown): LocalSettings {
    const parsed = LocalSettingsSchemaPartial.safeParse(settings);
    if (!parsed.success) {
        return { ...localSettingsDefaults };
    }
    return { ...localSettingsDefaults, ...parsed.data };
}

//
// Applying changes
//

export function applyLocalSettings(settings: LocalSettings, delta: Partial<LocalSettings>): LocalSettings {
    return { ...localSettingsDefaults, ...settings, ...delta };
}
