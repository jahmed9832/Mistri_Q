import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import AppIcon from '../components/AppIcon';
import { THEME, PRODUCTION_API_URL, LOCAL_DEV_API_URL } from '../config';
import { useAuth } from '../context/AuthContext';
import { getBaseUrl, setBaseUrl, resetToProductionUrl } from '../services/api';

export default function LoginModal({
  visible,
  onClose,
  onOpenRegister,
  onOpenForgotPassword,
}) {
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverUrl, setServerUrl] = useState('');
  const [editingServer, setEditingServer] = useState(false);

  useEffect(() => {
    getBaseUrl().then(setServerUrl);
  }, [visible]);

  const handleLogin = async () => {
    if (!identifier.trim() || !password) {
      Alert.alert('ভুল তথ্য', 'অনুগ্রহ করে মোবাইল নম্বর/ইমেইল এবং পাসওয়ার্ড দিন।');
      return;
    }

    try {
      setLoading(true);
      await login(identifier.trim(), password);
      Alert.alert('স্বাগতম!', 'আপনার লগইন সফল হয়েছে।');
      onClose();
    } catch (err) {
      Alert.alert('লগইন ব্যর্থ', err.message || 'ভুল মোবাইল নম্বর বা পাসওয়ার্ড।');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = (role) => {
    if (role === 'customer') {
      setIdentifier('01811223344');
      setPassword('MistriQ@2026');
    } else if (role === 'mistri') {
      setIdentifier('01712345678');
      setPassword('MistriQ@2026');
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <View style={styles.sheet}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <View>
              <Text style={styles.title}>লগইন করুন</Text>
              <Text style={styles.subtitle}>Mistri_Q প্ল্যাটফর্মে আপনাকে স্বাগতম</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <AppIcon name="close" size={20} color="#64748b" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.label}>মোবাইল নম্বর অথবা ইমেইল</Text>
            <TextInput
              style={styles.input}
              placeholder="০১XXXXXXXXX বা email@example.com"
              placeholderTextColor="#94a3b8"
              value={identifier}
              onChangeText={setIdentifier}
              autoCapitalize="none"
            />

            <Text style={styles.label}>পাসওয়ার্ড</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="আপনার পাসওয়ার্ড"
                placeholderTextColor="#94a3b8"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                <AppIcon
                  name={showPassword ? 'eye-off' : 'eye'}
                  size={20}
                  color="#64748b"
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.forgotBtn}
              onPress={() => {
                onClose();
                if (onOpenForgotPassword) onOpenForgotPassword();
              }}
            >
              <Text style={styles.forgotText}>পাসওয়ার্ড ভুলে গেছেন? (OTP দিয়ে রিসেট)</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.loginBtn}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.loginBtnText}>লগইন করুন</Text>
              )}
            </TouchableOpacity>

            {/* Quick Demo Fill Buttons */}
            <View style={styles.demoSection}>
              <Text style={styles.demoTitle}>দ্রুত টেস্ট লগইন বাটন (রিয়েল ডাটা):</Text>
              <View style={styles.demoBtnRow}>
                <TouchableOpacity
                  style={styles.demoBtn}
                  onPress={() => handleQuickDemo('customer')}
                >
                  <Text style={styles.demoBtnText}>👤 গ্রাহক (Customer)</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.demoBtn}
                  onPress={() => handleQuickDemo('mistri')}
                >
                  <Text style={styles.demoBtnText}>🔨 কারিগর (Mistri)</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Server Connection URL Info */}
            <View style={styles.serverInfoBox}>
              <View style={styles.serverInfoRow}>
                <AppIcon name="server" size={13} color="#10b981" />
                <Text style={styles.serverInfoText} numberOfLines={1}>
                  ডাটাবেস: {serverUrl.includes('vercel.app') ? '🌐 লাইভ ক্লাউড (mistriq.vercel.app)' : `💻 লোকাল (${serverUrl})`}
                </Text>
                <TouchableOpacity onPress={() => setEditingServer(!editingServer)}>
                  <Text style={styles.serverChangeLink}>
                    {editingServer ? 'সংরক্ষণ' : 'পরিবর্তন'}
                  </Text>
                </TouchableOpacity>
              </View>
              {editingServer && (
                <View style={{ marginTop: 8 }}>
                  <View style={{ flexDirection: 'row', gap: 6, marginBottom: 8 }}>
                    <TouchableOpacity
                      style={[
                        styles.quickServerBtn,
                        serverUrl === PRODUCTION_API_URL && styles.activeQuickServerBtn,
                      ]}
                      onPress={async () => {
                        await setBaseUrl(PRODUCTION_API_URL);
                        setServerUrl(PRODUCTION_API_URL);
                      }}
                    >
                      <Text
                        style={[
                          styles.quickServerBtnText,
                          serverUrl === PRODUCTION_API_URL && styles.activeQuickServerBtnText,
                        ]}
                      >
                        🌐 লাইভ ওয়েবসাইট
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.quickServerBtn,
                        serverUrl === LOCAL_DEV_API_URL && styles.activeQuickServerBtn,
                      ]}
                      onPress={async () => {
                        await setBaseUrl(LOCAL_DEV_API_URL);
                        setServerUrl(LOCAL_DEV_API_URL);
                      }}
                    >
                      <Text
                        style={[
                          styles.quickServerBtnText,
                          serverUrl === LOCAL_DEV_API_URL && styles.activeQuickServerBtnText,
                        ]}
                      >
                        💻 লোকাল পিসি
                      </Text>
                    </TouchableOpacity>
                  </View>
                  <View style={styles.serverEditRow}>
                    <TextInput
                      style={styles.serverInput}
                      value={serverUrl}
                      onChangeText={setServerUrl}
                      autoCapitalize="none"
                      placeholder="https://mistriq.vercel.app"
                    />
                    <TouchableOpacity
                      style={styles.serverSaveBtn}
                      onPress={async () => {
                        await setBaseUrl(serverUrl);
                        setEditingServer(false);
                        Alert.alert('আপডেট সম্পন্ন', `সার্ভার URL পরিবর্তন হয়েছে: ${serverUrl}`);
                      }}
                    >
                      <Text style={styles.serverSaveBtnText}>ঠিক আছে</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>নতুন অ্যাকাউন্ট খুলতে চান?</Text>
              <TouchableOpacity
                onPress={() => {
                  onClose();
                  if (onOpenRegister) onOpenRegister();
                }}
              >
                <Text style={styles.registerLink}>রেজিস্টার করুন</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 30,
    maxHeight: '90%',
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: '#cbd5e1',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0f172a',
  },
  subtitle: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  closeBtn: {
    padding: 6,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
    marginTop: 12,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#0f172a',
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 14,
  },
  passwordInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: '#0f172a',
  },
  eyeBtn: {
    padding: 4,
  },
  forgotBtn: {
    alignSelf: 'flex-end',
    marginTop: 10,
    marginBottom: 18,
  },
  forgotText: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.primaryDark,
  },
  loginBtn: {
    backgroundColor: THEME.primary,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  loginBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#ffffff',
  },
  demoSection: {
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 12,
    marginTop: 18,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  demoTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748b',
    marginBottom: 8,
  },
  demoBtnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  demoBtn: {
    flex: 1,
    backgroundColor: '#ffffff',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  demoBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  serverInfoBox: {
    backgroundColor: '#F0FDF4',
    padding: 10,
    borderRadius: 10,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  serverInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  serverInfoText: {
    fontSize: 11,
    color: '#065f46',
    flex: 1,
  },
  serverChangeLink: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.primary,
    textDecorationLine: 'underline',
  },
  serverEditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  serverInput: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
    fontSize: 12,
  },
  serverSaveBtn: {
    backgroundColor: THEME.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  quickServerBtn: {
    flex: 1,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 6,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    alignItems: 'center',
  },
  activeQuickServerBtn: {
    backgroundColor: THEME.primary,
    borderColor: THEME.primary,
  },
  quickServerBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  activeQuickServerBtnText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  serverSaveBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#ffffff',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: 20,
    marginBottom: 10,
  },
  footerText: {
    fontSize: 13,
    color: '#64748b',
  },
  registerLink: {
    fontSize: 13,
    fontWeight: '700',
    color: THEME.primaryDark,
  },
});
