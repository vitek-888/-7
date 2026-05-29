import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { authAPI } from '../services/api';
import useStore from '../store/useStore';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../utils/theme';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('demo@trader.com');
  const [password, setPassword] = useState('demo123');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const setAuth = useStore(s => s.setAuth);

  async function handleLogin() {
    if (!email || !password) return Alert.alert('Error', 'Enter email and password');
    setLoading(true);
    try {
      const res = await authAPI.login(email, password);
      await AsyncStorage.setItem('auth_token', res.token);
      setAuth(res.user, res.token);
    } catch (e) {
      Alert.alert('Login Failed', e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <LinearGradient colors={['#0A0E1A', '#111827', '#0A0E1A']} style={styles.gradient}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.logoSection}>
            <LinearGradient colors={[COLORS.primary, COLORS.primaryDark]} style={styles.logoCircle}>
              <Ionicons name="trending-up" size={40} color="#fff" />
            </LinearGradient>
            <Text style={styles.appName}>TraderAnalytics</Text>
            <Text style={styles.tagline}>Follow the smartest traders. Not the noise.</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Welcome Back</Text>
            <Text style={styles.cardSub}>Sign in to your account</Text>

            <View style={styles.inputWrap}>
              <Ionicons name="mail" size={18} color={COLORS.textSecondary} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Email address"
                placeholderTextColor={COLORS.textMuted}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            <View style={styles.inputWrap}>
              <Ionicons name="lock-closed" size={18} color={COLORS.textSecondary} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Password"
                placeholderTextColor={COLORS.textMuted}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPass}
              />
              <TouchableOpacity onPress={() => setShowPass(!showPass)} style={styles.eyeBtn}>
                <Ionicons name={showPass ? 'eye-off' : 'eye'} size={18} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.loginBtn} onPress={handleLogin} disabled={loading} activeOpacity={0.85}>
              <LinearGradient colors={[COLORS.primary, COLORS.primaryDark]} style={styles.loginGradient}>
                <Text style={styles.loginText}>{loading ? 'Signing in...' : 'Sign In'}</Text>
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.demoHint}>
              <Ionicons name="information-circle" size={16} color={COLORS.textSecondary} />
              <Text style={styles.demoText}>Demo: demo@trader.com / demo123</Text>
            </View>

            <TouchableOpacity onPress={() => navigation?.navigate('Register')}>
              <Text style={styles.registerLink}>Don't have an account? <Text style={{ color: COLORS.primary }}>Register</Text></Text>
            </TouchableOpacity>
          </View>

          <View style={styles.features}>
            <FeatureRow icon="analytics" text="Track 50+ top traders in real-time" />
            <FeatureRow icon="flash" text="Instant BUY/SELL signals with confidence scores" />
            <FeatureRow icon="shield-checkmark" text="Automatic stop-losses based on trader exits" />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

function FeatureRow({ icon, text }) {
  return (
    <View style={styles.featureRow}>
      <Ionicons name={icon} size={18} color={COLORS.primary} />
      <Text style={styles.featureText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gradient: { flex: 1 },
  container: { padding: SPACING.xl, paddingTop: 60 },
  logoSection: { alignItems: 'center', marginBottom: SPACING.xxxl },
  logoCircle: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.lg, ...SHADOWS.lg },
  appName: { color: COLORS.text, fontSize: 32, fontWeight: '900', letterSpacing: -0.5 },
  tagline: { color: COLORS.textSecondary, fontSize: 14, marginTop: 4, textAlign: 'center' },
  card: { backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, padding: SPACING.xl, borderWidth: 1, borderColor: COLORS.surfaceBorder, marginBottom: SPACING.xl, ...SHADOWS.lg },
  cardTitle: { color: COLORS.text, fontSize: 24, fontWeight: '800', marginBottom: 4 },
  cardSub: { color: COLORS.textSecondary, fontSize: 14, marginBottom: SPACING.xl },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surfaceLight, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.surfaceBorder, marginBottom: SPACING.md, paddingHorizontal: SPACING.md },
  inputIcon: { marginRight: SPACING.sm },
  input: { flex: 1, color: COLORS.text, fontSize: 15, paddingVertical: 14 },
  eyeBtn: { padding: SPACING.xs },
  loginBtn: { borderRadius: RADIUS.md, overflow: 'hidden', marginTop: SPACING.sm },
  loginGradient: { padding: 15, alignItems: 'center' },
  loginText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  demoHint: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs, marginTop: SPACING.md, justifyContent: 'center' },
  demoText: { color: COLORS.textSecondary, fontSize: 12 },
  registerLink: { color: COLORS.textSecondary, fontSize: 14, textAlign: 'center', marginTop: SPACING.md },
  features: { gap: SPACING.sm },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  featureText: { color: COLORS.textSecondary, fontSize: 14 }
});
