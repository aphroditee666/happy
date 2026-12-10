import * as React from 'react';
import { TextInput, View, Platform, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Item } from '@/components/Item';
import { ItemGroup } from '@/components/ItemGroup';
import { ItemList } from '@/components/ItemList';
import { Text } from '@/components/StyledText';
import { useUnistyles } from 'react-native-unistyles';
import { useLocalSettingMutable } from '@/sync/storage';
import { t } from '@/text';
import { StyleSheet } from 'react-native-unistyles';

/**
 * Custom Provider settings.
 *
 * Lets the user point agent sessions at their own API endpoint instead of
 * logging in with a Claude account. Two compatibility modes are supported:
 *
 *  - "openai"    → OPENAI_BASE_URL / OPENAI_API_KEY / OPENAI_MODEL
 *  - "anthropic" → ANTHROPIC_BASE_URL / ANTHROPIC_AUTH_TOKEN / ANTHROPIC_MODEL
 *
 * Values are stored in device-local settings and injected into new sessions
 * at spawn time (see useStartSessionFromDraft).
 */
export default function CustomProviderSettingsScreen() {
    const { theme } = useUnistyles();
    const [provider, setProvider] = useLocalSettingMutable('customProvider');
    const configured = Boolean(
        provider
        && provider.baseUrl.trim()
        && provider.apiKey.trim()
        && provider.model.trim()
    );

    const update = (patch: Partial<{ compatibility: 'openai' | 'anthropic'; baseUrl: string; apiKey: string; model: string }>) => {
        setProvider({
            compatibility: patch.compatibility ?? provider?.compatibility ?? 'openai',
            baseUrl: patch.baseUrl ?? provider?.baseUrl ?? '',
            apiKey: patch.apiKey ?? provider?.apiKey ?? '',
            model: patch.model ?? provider?.model ?? '',
        });
    };

    const compatibility = provider?.compatibility ?? 'openai';
    const isOpenAI = compatibility === 'openai';

    return (
        <ItemList style={{ paddingTop: 0 }}>
            <ItemGroup
                title={t('settingsCustomProvider.title')}
                footer={t('settingsCustomProvider.description')}
            >
                <Item
                    title={t('settingsCustomProvider.status')}
                    subtitle={configured && provider
                        ? t('settingsCustomProvider.statusEnabled', { model: provider.model.trim() })
                        : t('settingsCustomProvider.statusDisabled')}
                    icon={
                        <Ionicons
                            name={configured ? 'checkmark-circle' : 'ellipse-outline'}
                            size={29}
                            color={configured ? theme.colors.status.connected : theme.colors.textSecondary}
                        />
                    }
                    showChevron={false}
                />
            </ItemGroup>

            <ItemGroup title={t('settingsCustomProvider.compatibility')}>
                <View style={styles.modeRow}>
                    <Pressable
                        style={[styles.modeOption, isOpenAI && styles.modeOptionActive]}
                        onPress={() => update({ compatibility: 'openai' })}
                    >
                        <Ionicons
                            name={isOpenAI ? 'radio-button-on' : 'radio-button-off'}
                            size={20}
                            color={isOpenAI ? theme.colors.status.connected : theme.colors.textSecondary}
                        />
                        <Text style={[styles.modeLabel, isOpenAI && { color: theme.colors.text }]}>
                            {t('settingsCustomProvider.compatibilityOpenAI')}
                        </Text>
                    </Pressable>
                    <Pressable
                        style={[styles.modeOption, !isOpenAI && styles.modeOptionActive]}
                        onPress={() => update({ compatibility: 'anthropic' })}
                    >
                        <Ionicons
                            name={!isOpenAI ? 'radio-button-on' : 'radio-button-off'}
                            size={20}
                            color={!isOpenAI ? theme.colors.status.connected : theme.colors.textSecondary}
                        />
                        <Text style={[styles.modeLabel, !isOpenAI && { color: theme.colors.text }]}>
                            {t('settingsCustomProvider.compatibilityAnthropic')}
                        </Text>
                    </Pressable>
                </View>
                <Text style={styles.modeHint}>
                    {isOpenAI
                        ? t('settingsCustomProvider.compatibilityHintOpenAI')
                        : t('settingsCustomProvider.compatibilityHintAnthropic')}
                </Text>
            </ItemGroup>

            <ItemGroup title={t('settingsCustomProvider.configuration')}>
                <View style={styles.fieldContainer}>
                    <Text style={styles.fieldLabel}>{t('settingsCustomProvider.baseUrl')}</Text>
                    <TextInput
                        style={[styles.input, { color: theme.colors.text }]}
                        value={provider?.baseUrl ?? ''}
                        onChangeText={(value) => update({ baseUrl: value })}
                        placeholder="https://api.example.com/v1"
                        placeholderTextColor={theme.colors.textSecondary}
                        autoCapitalize="none"
                        autoCorrect={false}
                        keyboardType="url"
                    />
                </View>
                <View style={styles.fieldContainer}>
                    <Text style={styles.fieldLabel}>{t('settingsCustomProvider.apiKey')}</Text>
                    <TextInput
                        style={[styles.input, { color: theme.colors.text }]}
                        value={provider?.apiKey ?? ''}
                        onChangeText={(value) => update({ apiKey: value })}
                        placeholder="sk-..."
                        placeholderTextColor={theme.colors.textSecondary}
                        autoCapitalize="none"
                        autoCorrect={false}
                        secureTextEntry
                    />
                </View>
                <View style={styles.fieldContainer}>
                    <Text style={styles.fieldLabel}>{t('settingsCustomProvider.model')}</Text>
                    <TextInput
                        style={[styles.input, { color: theme.colors.text }]}
                        value={provider?.model ?? ''}
                        onChangeText={(value) => update({ model: value })}
                        placeholder="claude-sonnet-4-5"
                        placeholderTextColor={theme.colors.textSecondary}
                        autoCapitalize="none"
                        autoCorrect={false}
                    />
                </View>
            </ItemGroup>

            <ItemGroup footer={t('settingsCustomProvider.howItWorks')}>
                <Item
                    title={t('settingsCustomProvider.usageTitle')}
                    subtitle={t('settingsCustomProvider.usageDescription')}
                    icon={<Ionicons name="information-circle-outline" size={29} color={theme.colors.textSecondary} />}
                    showChevron={false}
                />
            </ItemGroup>
        </ItemList>
    );
}

const styles = StyleSheet.create((theme) => ({
    modeRow: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        paddingTop: 10,
        gap: 12,
    },
    modeOption: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        borderWidth: 1,
        borderColor: theme.colors.divider,
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
    },
    modeOptionActive: {
        borderColor: theme.colors.status.connected,
        backgroundColor: Platform.select({ web: theme.colors.surfaceSelected, default: theme.colors.glass.backgroundSubtle }),
    },
    modeLabel: {
        fontSize: 15,
        color: theme.colors.textSecondary,
        fontWeight: '600',
    },
    modeHint: {
        fontSize: 13,
        color: theme.colors.textSecondary,
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: 6,
        lineHeight: 18,
    },
    fieldContainer: {
        paddingHorizontal: 16,
        paddingVertical: Platform.select({ ios: 11, default: 14 }),
    },
    fieldLabel: {
        fontSize: 13,
        color: theme.colors.textSecondary,
        marginBottom: 6,
        fontWeight: '600',
    },
    input: {
        borderWidth: Platform.select({ web: 1, default: StyleSheet.hairlineWidth }),
        borderColor: Platform.select({ web: theme.colors.divider, default: theme.colors.glass.border }),
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 15,
        backgroundColor: Platform.select({ web: theme.colors.surface, default: theme.colors.glass.backgroundSubtle }),
    },
}));