import React, { useState } from 'react';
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
import { THEME } from '../config';
import { useAuth } from '../context/AuthContext';

export default function ForgotPasswordModal({
  visible,
  onClose,
  onOpenLogin,
}) {
  const { requestPasswordOtp, verifyPasswordOtp, resetPassword } = useAuth();

  // Steps: 1: Request OTP -> 2: Verify OTP -> 3: Set New Password
  const [step, setStep] = useState(1);
  const [identifier, setIdentifier] = useState('');
  const [otp, setOtp] = useState('');
  const [demoOtp, setDemoOtp] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Step 1: Send OTP
  const handleSendOtp = async () => {
    if (!identifier.trim()) {
      Alert.alert('ভুল তথ্য', 'অনুগ্রহ করে মোবাইল নম্বর বা ইমেইল লিখুন।');
      return;
    }

    try {
      setLoading(true);
      const res = await requestPasswordOtp(identifier.trim());
      setDemoOtp(res.otpDemo || null);
      Alert.alert(
        'OTP পাঠানো হয়েছে!',
        `${res.message || 'আপনার মোবাইল/ইমেইলে ৬ ডিজিটের কোড পাঠানো হয়েছে।'}\n(টেস্টিং OTP কোড: ${res.otpDemo})`
      );
      setStep(2);
    } catch (err) {
      Alert.alert('ব্যর্থ', err.message || 'OTP পাঠাতে সমস্যা হয়েছে। নম্বর/ইমেইল সঠিক কিনা পরীক্ষা করুন।');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = async () => {
    if (!otp.trim() || otp.trim().length !== 6) {
      Alert.alert('ভুল OTP', 'দয়া করে ৬ ডিজিটের সম্পূর্ণ OTP কোড দিন।');
      return;
    }

    try {
      setLoading(true);
      await verifyPasswordOtp(identifier.trim(), otp.trim());
      Alert.alert('OTP সঠিক!', 'এবার আপনার নতুন পাসওয়ার্ড লিখুন।');
      setStep(3);
    } catch (err) {
      Alert.alert('যাচাই ব্যর্থ', err.message || 'ভুল বা মেয়াদোত্তীর্ণ OTP কোড।');
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Reset Password
  const handleResetPassword = async () => {
    if (!newPassword || newPassword.length < 6) {
      Alert.alert('দুর্বল পাসওয়ার্ড', 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('অমিল', 'উভয় পাসওয়ার্ড হুবহু একই হতে হবে।');
      return;
    }

    try {
      setLoading(true);
      const res = await resetPassword(identifier.trim(), otp.trim(), newPassword);
      Alert.alert(
        'পাসওয়ার্ড পরিবর্তিত হয়েছে!',
        res.message || 'সফলভাবে পাসওয়ার্ড পরিবর্তন করা হয়েছে। নতুন পাসওয়ার্ড দিয়ে লগইন করুন।'
      );
      onClose();
      if (onOpenLogin) onOpenLogin();
    } catch (err) {
      Alert.alert('ব্যর্থ', err.message || 'পাসওয়ার্ড পরিবর্তন করা যায়নি।');
    } finally {
      setLoading(false);
    }
  };

  const handleResetModal = () => {
    setStep(1);
    setIdentifier('');
    setOtp('');
    setDemoOtp(null);
    setNewPassword('');
    setConfirmPassword('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={handleResetModal}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <View style={styles.sheet}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <View>
              <Text style={styles.title}>পাসওয়ার্ড রিসেট</Text>
              <Text style={styles.subtitle}>মোবাইল OTP ভেরিফিকেশনের মাধ্যমে পাসওয়ার্ড উদ্ধার করুন</Text>
            </View>
            <TouchableOpacity onPress={handleResetModal} style={styles.closeBtn}>
              <AppIcon name="close" size={20} color="#64748b" />
            </TouchableOpacity>
          </View>

          {/* Stepper Indicator */}
          <View style={styles.stepperRow}>
            <View style={[styles.stepDot, step >= 1 && styles.activeStepDot]}>
              <Text style={[styles.stepNum, step >= 1 && styles.activeStepNum]}>১</Text>
            </View>
            <View style={[styles.stepLine, step >= 2 && styles.activeStepLine]} />
            <View style={[styles.stepDot, step >= 2 && styles.activeStepDot]}>
              <Text style={[styles.stepNum, step >= 2 && styles.activeStepNum]}>২</Text>
            </View>
            <View style={[styles.stepLine, step >= 3 && styles.activeStepLine]} />
            <View style={[styles.stepDot, step >= 3 && styles.activeStepDot]}>
              <Text style={[styles.stepNum, step >= 3 && styles.activeStepNum]}>৩</Text>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {/* Step 1: Input Identifier */}
          {step === 1 && (
            <View>
              <Text style={styles.label}>রেজিস্টার্ড মোবাইল নম্বর অথবা ইমেইল</Text>
              <TextInput
                style={styles.input}
                placeholder="০১XXXXXXXXX বা email@example.com"
                placeholderTextColor="#94a3b8"
                value={identifier}
                onChangeText={setIdentifier}
                autoCapitalize="none"
              />

              <TouchableOpacity
                style={styles.actionBtn}
                onPress={handleSendOtp}
                disabled={loading}
                activeOpacity={0.8}
              >
                {loading ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <>
                    <AppIcon name="paper-plane" size={16} color="#ffffff" />
                    <Text style={styles.actionBtnText}>OTP কোড পাঠান</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}

          {/* Step 2: Input OTP */}
          {step === 2 && (
            <View>
              <Text style={styles.label}>৬ ডিজিটের OTP কোড লিখুন</Text>
              <TextInput
                style={[styles.input, styles.otpInput]}
                placeholder="XXXXXX"
                placeholderTextColor="#94a3b8"
                value={otp}
                onChangeText={setOtp}
                keyboardType="numeric"
                maxLength={6}
              />

              {demoOtp && (
                <View style={styles.demoOtpBox}>
                  <AppIcon name="information-circle" size={16} color={THEME.primaryDark} />
                  <Text style={styles.demoOtpText}>
                    টেস্ট OTP কোড: <Text style={{ fontWeight: '800' }}>{demoOtp}</Text>
                  </Text>
                  <TouchableOpacity onPress={() => setOtp(demoOtp)}>
                    <Text style={styles.autoFillText}>অটো-ফিল করুন</Text>
                  </TouchableOpacity>
                </View>
              )}

              <TouchableOpacity
                style={styles.actionBtn}
                onPress={handleVerifyOtp}
                disabled={loading}
                activeOpacity={0.8}
              >
                {loading ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <>
                    <AppIcon name="shield-checkmark" size={16} color="#ffffff" />
                    <Text style={styles.actionBtnText}>OTP যাচাই করুন</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}

          {/* Step 3: Set New Password */}
          {step === 3 && (
            <View>
              <Text style={styles.label}>নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)</Text>
              <TextInput
                style={styles.input}
                placeholder="নতুন পাসওয়ার্ড দিন"
                placeholderTextColor="#94a3b8"
                secureTextEntry
                value={newPassword}
                onChangeText={setNewPassword}
              />

              <Text style={styles.label}>নতুন পাসওয়ার্ড নিশ্চিত করুন</Text>
              <TextInput
                style={styles.input}
                placeholder="পুনরায় পাসওয়ার্ড লিখুন"
                placeholderTextColor="#94a3b8"
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />

              <TouchableOpacity
                style={styles.actionBtn}
                onPress={handleResetPassword}
                disabled={loading}
                activeOpacity={0.8}
              >
                {loading ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <>
                    <AppIcon name="key" size={16} color="#ffffff" />
                    <Text style={styles.actionBtnText}>পাসওয়ার্ড পরিবর্তন করুন</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}
          </ScrollView>

          <TouchableOpacity
            style={styles.backToLoginBtn}
            onPress={() => {
              handleResetModal();
              if (onOpenLogin) onOpenLogin();
            }}
          >
            <Text style={styles.backToLoginText}>লগইন স্ক্রিনে ফিরে যান</Text>
          </TouchableOpacity>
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
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  stepDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeStepDot: {
    backgroundColor: THEME.primary,
  },
  stepNum: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748b',
  },
  activeStepNum: {
    color: '#ffffff',
  },
  stepLine: {
    width: 50,
    height: 2,
    backgroundColor: '#e2e8f0',
  },
  activeStepLine: {
    backgroundColor: THEME.primary,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 6,
    marginTop: 8,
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
  otpInput: {
    fontSize: 20,
    letterSpacing: 8,
    textAlign: 'center',
    fontWeight: '800',
  },
  demoOtpBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.primaryLight,
    padding: 10,
    borderRadius: 10,
    marginTop: 10,
    gap: 6,
  },
  demoOtpText: {
    fontSize: 12,
    color: THEME.primaryDark,
    flex: 1,
  },
  autoFillText: {
    fontSize: 12,
    fontWeight: '700',
    color: THEME.secondary,
    textDecorationLine: 'underline',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.primary,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 18,
    gap: 8,
  },
  actionBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
  backToLoginBtn: {
    alignSelf: 'center',
    marginTop: 16,
  },
  backToLoginText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748b',
  },
});
