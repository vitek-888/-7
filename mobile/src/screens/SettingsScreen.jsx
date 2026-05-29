import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Switch, TextInput, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import useStore from '../store/useStore';
import { COLORS, SPACING, RADIUS } from '../utils/theme';

const RISK_LEVELS = ['low', 'medium', 'high'];
const RISK_COLORS = { low: COLORS.buy, medium: COLORS.warning, high: COLORS.sell };

export default function SettingsScreen({ navigation }) {
  const { settings, updateSettings, logout } = useStore();
  const [apiKeys, setApiKeys] = useState(settings.apiKeys || {});
  const [showKeys, setShowKeys] = useState({});

  function handleLogout() {
    Alert.alert('Sign Out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: async () => {
        await AsyncStorage.removeItem('auth_token');
        logout();
      }}
    ]);
  }

  function saveApiKey(key, value) {
    const updated = { ...apiKeys, [key]: value };
    setApiKeys(updated);
    updateSettings({ apiKeys: updated });
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>Configure your trading preferences</Text>
      </View>

      {/* Risk Management */}
      <SettingsSection title="Risk Management" icon="shield">
        <View style={styles.riskRow}>
          <Text style={styles.itemLabel}>Risk Level</Text>
          <View style={styles.riskOptions}>
            {RISK_LEVELS.map(level => (
              <TouchableOpacity
                key={level}
                style={[styles.riskChip, settings.riskLevel === level && { backgroundColor: RISK_COLORS[level], borderColor: RISK_COLORS[level] }]}
                onPress={() => updateSettings({ riskLevel: level })}
              >
                <Text style={[styles.riskChipText, settings.riskLevel === level && { color: '#fff' }]}>
                  {level.charAt(0).toUpperCase() + level.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <SettingsSlider
          label="Max Position Size ($)"
          value={settings.maxPositionSize}
          options={[500, 1000, 2500, 5000, 10000]}
          onSelect={v => updateSettings({ maxPositionSize: v })}
        />
        <SettingsSlider
          label="Default Stop Loss (%)"
          value={settings.stopLossPct}
          options={[3, 5, 7, 10, 15]}
          onSelect={v => updateSettings({ stopLossPct: v })}
          suffix="%"
        />
        <SettingsSlider
          label="Default Take Profit (%)"
          value={settings.takeProfitPct}
          options={[10, 15, 20, 30, 50]}
          onSelect={v => updateSettings({ takeProfitPct: v })}
          suffix="%"
        />
      </SettingsSection>

      {/* Notifications */}
      <SettingsSection title="Notifications" icon="notifications">
        <ToggleRow
          label="Push Notifications"
          value={settings.notifications}
          onToggle={v => updateSettings({ notifications: v })}
        />
        <ToggleRow
          label="Auto-follow Signals"
          value={settings.autoFollowSignals}
          onToggle={v => updateSettings({ autoFollowSignals: v })}
          subtitle="Automatically execute high-confidence signals"
        />
      </SettingsSection>

      {/* API Keys */}
      <SettingsSection title="API Keys" icon="key" subtitle="Optional — app works with mock data without keys">
        <ApiKeyInput label="Binance API Key" keyName="binance" value={apiKeys.binance || ''} onChange={saveApiKey} showKeys={showKeys} setShowKeys={setShowKeys} />
        <ApiKeyInput label="Alpha Vantage" keyName="alphaVantage" value={apiKeys.alphaVantage || ''} onChange={saveApiKey} showKeys={showKeys} setShowKeys={setShowKeys} />
        <ApiKeyInput label="Twitter Bearer Token" keyName="twitter" value={apiKeys.twitter || ''} onChange={saveApiKey} showKeys={showKeys} setShowKeys={setShowKeys} />
        <ApiKeyInput label="Whale Alert API Key" keyName="whaleAlert" value={apiKeys.whaleAlert || ''} onChange={saveApiKey} showKeys={showKeys} setShowKeys={setShowKeys} />
      </SettingsSection>

      {/* Watched Traders */}
      <SettingsSection title="Tracked Twitter Accounts" icon="logo-twitter">
        {['@Pentosh1', '@CrashSmithcrypto', '@InvestingHunn', '@CryptoCapo_', '@WhaleAlert'].map(handle => (
          <View key={handle} style={styles.accountRow}>
            <Text style={styles.accountHandle}>{handle}</Text>
            <View style={styles.activeBadge}>
              <Text style={styles.activeText}>Active</Text>
            </View>
          </View>
        ))}
        <Text style={styles.note}>More accounts can be added via the API configuration</Text>
      </SettingsSection>

      {/* App Info */}
      <SettingsSection title="About" icon="information-circle">
        <InfoRow label="Version" value="1.0.0" />
        <InfoRow label="Data Mode" value={settings.apiKeys?.binance ? 'Live' : 'Mock'} />
        <InfoRow label="Backend" value="http://localhost:3000" />
      </SettingsSection>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out" size={18} color={COLORS.sell} />
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>

      <View style={{ height: 80 }} />
    </ScrollView>
  );
}

function SettingsSection({ title, icon, subtitle, children }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Ionicons name={icon} size={18} color={COLORS.primary} />
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {subtitle && <Text style={styles.sectionSub}>{subtitle}</Text>}
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

function ToggleRow({ label, value, onToggle, subtitle }) {
  return (
    <View style={styles.toggleRow}>
      <View style={styles.toggleLeft}>
        <Text style={styles.itemLabel}>{label}</Text>
        {subtitle && <Text style={styles.itemSub}>{subtitle}</Text>}
      </View>
      <Switch value={value} onValueChange={onToggle} trackColor={{ true: COLORS.primary }} thumbColor="#fff" />
    </View>
  );
}

function SettingsSlider({ label, value, options, onSelect, suffix = '' }) {
  return (
    <View style={styles.sliderRow}>
      <Text style={styles.itemLabel}>{label}: <Text style={{ color: COLORS.primary }}>{value}{suffix}</Text></Text>
      <View style={styles.optionRow}>
        {options.map(opt => (
          <TouchableOpacity
            key={opt}
            style={[styles.optionChip, value === opt && { backgroundColor: COLORS.primary, borderColor: COLORS.primary }]}
            onPress={() => onSelect(opt)}
          >
            <Text style={[styles.optionText, value === opt && { color: '#fff' }]}>{opt}{suffix}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

function ApiKeyInput({ label, keyName, value, onChange, showKeys, setShowKeys }) {
  return (
    <View style={styles.apiKeyWrap}>
      <Text style={styles.itemLabel}>{label}</Text>
      <View style={styles.apiInputRow}>
        <TextInput
          style={styles.apiInput}
          placeholder="Enter API key..."
          placeholderTextColor={COLORS.textMuted}
          value={value}
          onChangeText={v => onChange(keyName, v)}
          secureTextEntry={!showKeys[keyName]}
          autoCapitalize="none"
        />
        <TouchableOpacity onPress={() => setShowKeys(s => ({ ...s, [keyName]: !s[keyName] }))}>
          <Ionicons name={showKeys[keyName] ? 'eye-off' : 'eye'} size={18} color={COLORS.textMuted} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

function InfoRow({ label, value }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingTop: 50, padding: SPACING.xl, borderBottomWidth: 1, borderBottomColor: COLORS.surfaceBorder },
  title: { color: COLORS.text, fontSize: 24, fontWeight: '800' },
  subtitle: { color: COLORS.textSecondary, fontSize: 13, marginTop: 4 },
  section: { padding: SPACING.lg, borderBottomWidth: 1, borderBottomColor: COLORS.surfaceBorder },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.xs },
  sectionTitle: { color: COLORS.text, fontSize: 16, fontWeight: '700' },
  sectionSub: { color: COLORS.textSecondary, fontSize: 12, marginBottom: SPACING.md },
  sectionBody: { gap: SPACING.md, marginTop: SPACING.md },
  itemLabel: { color: COLORS.text, fontSize: 14, marginBottom: 4 },
  itemSub: { color: COLORS.textSecondary, fontSize: 12 },
  riskRow: { gap: SPACING.sm },
  riskOptions: { flexDirection: 'row', gap: SPACING.sm },
  riskChip: { flex: 1, paddingVertical: 8, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.surfaceBorder, alignItems: 'center' },
  riskChipText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '600' },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  toggleLeft: { flex: 1 },
  sliderRow: { gap: SPACING.sm },
  optionRow: { flexDirection: 'row', gap: SPACING.xs },
  optionChip: { flex: 1, paddingVertical: 6, borderRadius: RADIUS.sm, borderWidth: 1, borderColor: COLORS.surfaceBorder, alignItems: 'center' },
  optionText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '600' },
  apiKeyWrap: {},
  apiInputRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.surfaceBorder, paddingHorizontal: SPACING.md },
  apiInput: { flex: 1, color: COLORS.text, fontSize: 13, paddingVertical: 10 },
  accountRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: SPACING.sm, borderBottomWidth: 1, borderBottomColor: COLORS.surfaceBorder },
  accountHandle: { color: COLORS.text, fontSize: 14, fontWeight: '600' },
  activeBadge: { backgroundColor: COLORS.buy + '22', borderRadius: RADIUS.sm, paddingHorizontal: SPACING.sm, paddingVertical: 3 },
  activeText: { color: COLORS.buy, fontSize: 12, fontWeight: '600' },
  note: { color: COLORS.textMuted, fontSize: 12, marginTop: SPACING.sm },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: SPACING.xs },
  infoLabel: { color: COLORS.textSecondary, fontSize: 14 },
  infoValue: { color: COLORS.text, fontSize: 14, fontWeight: '600' },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, padding: SPACING.xl, margin: SPACING.lg, borderWidth: 1, borderColor: COLORS.sell + '55', borderRadius: RADIUS.lg },
  logoutText: { color: COLORS.sell, fontSize: 16, fontWeight: '600' }
});
