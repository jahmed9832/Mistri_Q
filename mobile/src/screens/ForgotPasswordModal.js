import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Platform,
  ScrollView,
  Keyboard,
  KeyboardAvoidingView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AppIcon from '../components/AppIcon';
import { THEME } from '../config';
import { useAuth } from '../context/AuthContext';
import { FIREBASE_CONFIG } from '../config/firebase';

const toBengaliNumber = (num) => {
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num).replace(/\d/g, (d) => bnDigits[d]);
};

const formatCountdown = (seconds) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  const mStr = m < 10 ? `0${m}` : `${m}`;
  const sStr = s < 10 ? `0${s}` : `${s}`;
  return `${toBengaliNumber(mStr)}:${toBengaliNumber(sStr)}`;
};

export default function ForgotPasswordModal({
  visible,
  onClose,
  onOpenLogin,
}) {
  const insets = useSafeAreaInsets();
  const { requestPasswordOtp, verifyPasswordOtp, resetPassword } = useAuth();

  // Steps: 1: Request OTP -> 2: Verify OTP -> 3: Set New Password
  const [step, setStep] = useState(1);
  const [identifier, setIdentifier] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, (e) => {
      setKeyboardHeight(e.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // 120s Countdown timer state
  const [countdown, setCountdown] = useState(120);
  const [canResend, setCanResend] = useState(false);
  const timerRef = useRef(null);

  // Manage 120s countdown when on Step 2
  useEffect(() => {
    if (step === 2) {
      setCountdown(120);
      setCanResend(false);
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [step]);

  // Step 1: Send OTP
  const handleSendOtp = async () => {
    const cleanId = identifier.trim();
    if (!cleanId) {
      Alert.alert('ভুল তথ্য', 'অনুগ্রহ করে আপনার রেজিস্টার্ড মোবাইল নম্বরটি লিখুন।');
      return;
    }

    try {
      setLoading(true);
      const res = await requestPasswordOtp(cleanId);
      Alert.alert(
        'OTP পাঠানো হয়েছে!',
        `${res.message || 'আপনার মোবাইল নম্বরে ৬ ডিজিটের SMS ভেরিফিকেশন কোড পাঠানো হয়েছে।'}\n(কোডটি ১২০ সেকেন্ডের মধ্যে লিখুন)`
      );
      setStep(2);
    } catch (err) {
      Alert.alert('ব্যর্থ', err.message || 'OTP পাঠাতে সমস্যা হয়েছে। নম্বর সঠিক কিনা পরীক্ষা করুন।');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = async () => {
    if (!otp.trim() || otp.trim().length !== 6) {
      Alert.alert('ভুল OTP', 'দয়া করে মোবাইলে প্রাপ্ত ৬ ডিজিটের সম্পূর্ণ OTP কোড দিন।');
      return;
    }

    try {
      setLoading(true);
      await verifyPasswordOtp(identifier.trim(), otp.trim());
      Alert.alert('OTP যাচাই সফল!', 'আপনার মোবাইল নম্বর সফলভাবে নিশ্চিত হয়েছে। এবার নতুন পাসওয়ার্ড সেট করুন।');
      setStep(3);
    } catch (err) {
      Alert.alert('যাচাই ব্যর্থ', err.message || 'ভুল বা মেয়াদোত্তীর্ণ OTP কোড।');
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Reset Password & Prompt Login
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
        'আপনার অ্যাকাউন্টের পাসওয়ার্ড সফলভাবে আপডেট করা হয়েছে। অনুগ্রহ করে নতুন পাসওয়ার্ড দিয়ে লগইন করুন।',
        [
          {
            text: 'লগইন করুন',
            onPress: () => {
              handleResetModal();
              if (onOpenLogin) onOpenLogin();
            },
          },
        ]
      );
    } catch (err) {
      Alert.alert('ব্যর্থ', err.message || 'পাসওয়ার্ড পরিবর্তন করা যায়নি।');
    } finally {
      setLoading(false);
    }
  };

  const handleResetModal = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setStep(1);
    setIdentifier('');
    setOtp('');
    setCountdown(120);
    setCanResend(false);
    setNewPassword('');
    setConfirmPassword('');
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleResetModal}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={() => {
            Keyboard.dismiss();
            handleResetModal();
          }}
        />

        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom + 8, Platform.OS === 'android' ? 32 : 20) }]}>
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

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            style={{ maxHeight: 480, flexShrink: 1 }}
            contentContainerStyle={{ paddingBottom: 24 }}
          >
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
                placeholder="• • • • • •"
                placeholderTextColor="#cbd5e1"
                value={otp}
                onChangeText={setOtp}
                keyboardType="number-pad"
                textContentType="oneTimeCode"
                autoComplete="sms-otp"
                importantForAutofill="yes"
                maxLength={6}
                autoFocus={true}
              />

              {/* 120s Live Countdown Timer */}
              <View style={[styles.timerBadge, countdown === 0 && styles.timerBadgeExpired]}>
                <AppIcon
                  name="time-outline"
                  size={15}
                  color={countdown > 0 ? '#059669' : '#dc2626'}
                />
                <Text style={[styles.timerText, countdown === 0 && styles.timerTextExpired]}>
                  {countdown > 0 ? (
                    <>
                      কোড আসার সময় বাকি:{' '}
                      <Text style={styles.timerBold}>{formatCountdown(countdown)} মিনিট</Text>
                    </>
                  ) : (
                    'OTP কোডের মেয়াদ শেষ হয়েছে। পুনরায় কোড পাঠান।'
                  )}
                </Text>
              </View>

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

              {/* Resend OTP Button */}
              <TouchableOpacity
                style={[styles.resendBtn, (!canResend || loading) && styles.resendBtnDisabled]}
                onPress={handleSendOtp}
                disabled={!canResend || loading}
                activeOpacity={0.8}
              >
                <AppIcon name="refresh" size={14} color={canResend ? THEME.primary : '#94a3b8'} />
                <Text style={[styles.resendBtnText, !canResend && { color: '#94a3b8' }]}>
                  {canResend
                    ? 'কোড পাননি? পুনরায় OTP কোড পাঠান'
                    : `পুনরায় পাঠাতে অপেক্ষা করুন (${formatCountdown(countdown)})`}
                </Text>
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
    fontSize: 22,
    letterSpacing: 10,
    textAlign: 'center',
    fontWeight: '800',
    backgroundColor: '#ffffff',
    borderColor: '#cbd5e1',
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
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ecfdf5',
    borderWidth: 1,
    borderColor: '#a7f3d0',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginTop: 10,
    gap: 6,
  },
  timerBadgeExpired: {
    backgroundColor: '#fef2f2',
    borderColor: '#fecaca',
  },
  timerText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#065f46',
  },
  timerTextExpired: {
    color: '#dc2626',
  },
  timerBold: {
    fontWeight: '800',
    color: '#047857',
  },
  resendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    marginTop: 12,
    gap: 6,
  },
  resendBtnDisabled: {
    opacity: 0.6,
  },
  resendBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: THEME.primary,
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
