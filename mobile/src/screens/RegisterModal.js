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
  Platform,
  ScrollView,
  Image,
  Keyboard,
  KeyboardAvoidingView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import AppIcon from '../components/AppIcon';
import { THEME, CATEGORIES, AREAS } from '../config';
import { useAuth } from '../context/AuthContext';
import { triggerLocalNotificationAsync } from '../services/notificationService';

export default function RegisterModal({
  visible,
  onClose,
  onOpenLogin,
  onRegisterSuccess,
}) {
  const insets = useSafeAreaInsets();
  const { register } = useAuth();
  const [role, setRole] = useState('customer'); // 'customer' | 'mistri' | 'agent'
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // NID fields (Optional for now)
  const [nidNumber, setNidNumber] = useState('');
  const [nidFrontImage, setNidFrontImage] = useState('');
  const [nidBackImage, setNidBackImage] = useState('');

  // Mistri & Sordar fields
  const [category, setCategory] = useState('Raj Mistri');
  const [dailyRate, setDailyRate] = useState('600');
  const [experienceYears, setExperienceYears] = useState('2');
  const [area, setArea] = useState('Mirpur');
  const [skills, setSkills] = useState('');
  const [teamSize, setTeamSize] = useState('15');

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

  // Pick Image for NID Front or Back
  const handlePickNidImage = async (side) => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('অনুমতি প্রয়োজন', 'NID ছবি নির্বাচন করতে গ্যালারির পারমিশন দিন।');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [16, 10],
        quality: 0.6,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const base64Uri = `data:image/jpeg;base64,${result.assets[0].base64}`;
        if (side === 'front') {
          setNidFrontImage(base64Uri);
        } else {
          setNidBackImage(base64Uri);
        }
      }
    } catch (err) {
      console.error('NID image picker error:', err);
      Alert.alert('ত্রুটি', 'ছবি নির্বাচন করতে সমস্যা হয়েছে।');
    }
  };

  const handleRegister = async () => {
    if (!name.trim() || !phone.trim() || !password) {
      Alert.alert('ভুল তথ্য', 'দয়া করে নাম, মোবাইল নম্বর এবং পাসওয়ার্ড পূরণ করুন।');
      return;
    }

    // Strict 11-digit BD Phone validation
    const cleanDigits = phone.replace(/\D/g, '');
    const normalizedPhone = cleanDigits.length === 13 && cleanDigits.startsWith('8801')
      ? cleanDigits.slice(2)
      : cleanDigits;

    if (!/^01[3-9]\d{8}$/.test(normalizedPhone)) {
      Alert.alert(
        'ভুল মোবাইল নম্বর',
        'অনুগ্রহ করে সঠিক ১১ ডিজিটের বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX বা 018XXXXXXXX)।'
      );
      return;
    }

    if (password.length < 6) {
      Alert.alert('দুর্বল পাসওয়ার্ড', 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
      return;
    }

    try {
      setLoading(true);
      await register({
        name: name.trim(),
        phone: normalizedPhone,
        email: email.trim() || undefined,
        password,
        role,
        nidNumber: nidNumber.trim() || undefined,
        nidFrontImage: nidFrontImage || undefined,
        nidBackImage: nidBackImage || undefined,
        category: role !== 'customer' ? category : undefined,
        dailyRate: role !== 'customer' ? Number(dailyRate) : undefined,
        experienceYears: role !== 'customer' ? Number(experienceYears) : undefined,
        area: role !== 'customer' ? area : undefined,
        skills: role !== 'customer' && skills ? skills.split(',').map((s) => s.trim()) : undefined,
        teamSize: role === 'agent' ? (Number(teamSize) || 15) : 0,
        isSordar: role === 'agent',
      });

      triggerLocalNotificationAsync(
        'নিবন্ধন সফল হয়েছে 🎉',
        'Mistri_Q প্ল্যাটফর্মে আপনাকে স্বাগতম!'
      ).catch(() => {});

      if (onClose) onClose();
      if (onRegisterSuccess) {
        onRegisterSuccess();
      }
      if (nidNumber.trim() || nidFrontImage) {
        setTimeout(() => {
          Alert.alert(
            'অভিনন্দন!',
            'আপনার অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে! অ্যাডমিন আপনার NID যাচাই করে ভেরিফাইড ব্যাজ অনুমোদন করবেন।'
          );
        }, 400);
      }
    } catch (err) {
      Alert.alert('রেজিস্ট্রেশন ব্যর্থ', err.message || 'অ্যাকাউন্ট তৈরি করা যায়নি।');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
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
            onClose();
          }}
        />

        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom + 8, Platform.OS === 'android' ? 32 : 20) }]}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <View>
              <Text style={styles.title}>নতুন অ্যাকাউন্ট তৈরি করুন</Text>
              <Text style={styles.subtitle}>Mistri_Q প্ল্যাটফর্মে যুক্ত হোন</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <AppIcon name="close" size={20} color="#64748b" />
            </TouchableOpacity>
          </View>

          {/* Role Selection Tabs */}
          <View style={styles.roleTabs}>
            <TouchableOpacity
              style={[styles.roleTab, role === 'customer' && styles.activeRoleTab]}
              onPress={() => setRole('customer')}
            >
              <AppIcon
                name="person"
                size={16}
                color={role === 'customer' ? '#ffffff' : '#64748b'}
              />
              <Text style={[styles.roleTabText, role === 'customer' && styles.activeRoleTabText]}>
                গ্রাহক
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.roleTab, role === 'mistri' && styles.activeRoleTab]}
              onPress={() => setRole('mistri')}
            >
              <AppIcon
                name="hammer"
                size={16}
                color={role === 'mistri' ? '#ffffff' : '#64748b'}
              />
              <Text style={[styles.roleTabText, role === 'mistri' && styles.activeRoleTabText]}>
                সাধারণ কারিগর
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.roleTab, role === 'agent' && styles.activeRoleTab]}
              onPress={() => setRole('agent')}
            >
              <AppIcon
                name="people"
                size={16}
                color={role === 'agent' ? '#ffffff' : '#64748b'}
              />
              <Text style={[styles.roleTabText, role === 'agent' && styles.activeRoleTabText]}>
                এরিয়া সর্দার
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: 36 }}
            style={{ maxHeight: 520, flexShrink: 1 }}
          >
            <Text style={styles.label}>পূর্ণ নাম *</Text>
            <TextInput
              style={styles.input}
              placeholder="যেমন: মোঃ রফিকুল ইসলাম"
              placeholderTextColor="#94a3b8"
              value={name}
              onChangeText={setName}
            />

            <Text style={styles.label}>মোবাইল নম্বর *</Text>
            <TextInput
              style={styles.input}
              placeholder="০১XXXXXXXXX"
              placeholderTextColor="#94a3b8"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />

            <Text style={styles.label}>ইমেইল (ঐচ্ছিক)</Text>
            <TextInput
              style={styles.input}
              placeholder="example@mail.com"
              placeholderTextColor="#94a3b8"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={styles.label}>পাসওয়ার্ড * (কমপক্ষে ৬ অক্ষর)</Text>
            <TextInput
              style={styles.input}
              placeholder="একটি গোপন পাসওয়ার্ড দিন"
              placeholderTextColor="#94a3b8"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            {/* Extra fields for Mistri or Agent */}
            {role !== 'customer' && (
              <View style={styles.mistriExtraBox}>
                <Text style={styles.extraHeader}>পেশাগত তথ্য</Text>

                <Text style={styles.label}>কাজের ধরণ / ট্রেড</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
                  {CATEGORIES.filter((c) => c.name !== 'All').map((cat) => (
                    <TouchableOpacity
                      key={cat.name}
                      style={[styles.catChip, category === cat.name && styles.selectedCatChip]}
                      onPress={() => setCategory(cat.name)}
                    >
                      <Text style={[styles.catChipText, category === cat.name && styles.selectedCatChipText]}>
                        {cat.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                <View style={styles.twoCol}>
                  <View style={styles.col}>
                    <Text style={styles.label}>দৈনিক মজুরি (৳)</Text>
                    <TextInput
                      style={styles.input}
                      value={dailyRate}
                      onChangeText={setDailyRate}
                      keyboardType="numeric"
                    />
                  </View>
                  <View style={styles.col}>
                    <Text style={styles.label}>অভিজ্ঞতা (বছর)</Text>
                    <TextInput
                      style={styles.input}
                      value={experienceYears}
                      onChangeText={setExperienceYears}
                      keyboardType="numeric"
                    />
                  </View>
                </View>

                <Text style={styles.label}>কাজের এলাকা, জেলা বা উপজেলা *</Text>
                <TextInput
                  style={styles.input}
                  value={area}
                  onChangeText={setArea}
                  placeholder="যেমন: চাঁদপুর সদর, খাগড়াছড়ি, মিরপুর বা আপনার যেকোনো এলাকা"
                  placeholderTextColor="#94a3b8"
                />
                <Text style={{ fontSize: 11, color: '#64748b', marginTop: -4, marginBottom: 8 }}>
                  তালিকায় না থাকলেও আপনি যেকোনো জেলা, উপজেলা বা ইউনিয়ন/গ্রামের নাম লিখতে পারেন।
                </Text>

                <Text style={styles.label}>দক্ষতাসমূহ (কমা দিয়ে আলাদা করুন)</Text>
                <TextInput
                  style={styles.input}
                  value={skills}
                  onChangeText={setSkills}
                  placeholder="যেমন: রাজ কাজ, প্লাস্টার, টাইলস ফিটিং"
                />

                {role === 'agent' && (
                  <View style={{ marginTop: 10 }}>
                    <Text style={styles.label}>আপনার আন্ডারে কারিগর সংখ্যা (টিম সাইজ) *</Text>
                    <TextInput
                      style={styles.input}
                      value={teamSize}
                      onChangeText={setTeamSize}
                      keyboardType="numeric"
                      placeholder="যেমন: ১৫ বা ২০"
                      placeholderTextColor="#94a3b8"
                    />
                    <Text style={{ fontSize: 11, color: '#64748b', marginTop: 3 }}>
                      সার্চে আপনার নামের পাশে "👑 এরিয়া সর্দার • {teamSize || 15} জন কারিগর" ব্যাজ থাকবে।
                    </Text>
                  </View>
                )}
              </View>
            )}

            {/* Optional NID Verification Card for all roles (Customer, Mistri, Sordar) */}
            <View style={styles.nidBox}>
              <View style={styles.nidHeaderRow}>
                <AppIcon name="shield-checkmark" size={16} color={THEME.primary} />
                <Text style={styles.nidHeaderTitle}>জাতীয় পরিচয়পত্র (NID) যাচাই (ঐচ্ছিক)</Text>
              </View>
              <Text style={styles.nidHintText}>
                এখনই জমা দেওয়া বাধ্যতামূলক নয়। NID নম্বর ও ছবি দিলে অ্যাডমিন যাচাই করে আপনার অ্যাকাউন্টে সবুজ ভেরিফাইড ব্যাজ অনুমোদন করবেন।
              </Text>

              <Text style={[styles.label, { marginTop: 8 }]}>NID নম্বর (ঐচ্ছিক)</Text>
              <TextInput
                style={styles.input}
                placeholder="যেমন: 1990XXXXXXXXXX"
                placeholderTextColor="#94a3b8"
                value={nidNumber}
                onChangeText={setNidNumber}
                keyboardType="numeric"
              />

              <View style={styles.twoCol}>
                {/* NID Front Photo */}
                <View style={styles.col}>
                  <Text style={styles.subLabel}>NID সামনের পাতা</Text>
                  <TouchableOpacity
                    style={styles.nidPhotoBtn}
                    onPress={() => handlePickNidImage('front')}
                    activeOpacity={0.8}
                  >
                    {nidFrontImage ? (
                      <Image source={{ uri: nidFrontImage }} style={styles.nidPhotoThumb} />
                    ) : (
                      <View style={styles.nidPhotoPlaceholder}>
                        <AppIcon name="camera" size={18} color="#64748b" />
                        <Text style={styles.nidPhotoBtnText}>ছবি দিন</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                </View>

                {/* NID Back Photo */}
                <View style={styles.col}>
                  <Text style={styles.subLabel}>NID পেছনের পাতা</Text>
                  <TouchableOpacity
                    style={styles.nidPhotoBtn}
                    onPress={() => handlePickNidImage('back')}
                    activeOpacity={0.8}
                  >
                    {nidBackImage ? (
                      <Image source={{ uri: nidBackImage }} style={styles.nidPhotoThumb} />
                    ) : (
                      <View style={styles.nidPhotoPlaceholder}>
                        <AppIcon name="camera" size={18} color="#64748b" />
                        <Text style={styles.nidPhotoBtnText}>ছবি দিন</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            <TouchableOpacity
              style={styles.submitBtn}
              onPress={handleRegister}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.submitBtnText}>রেজিস্ট্রেশন সম্পন্ন করুন</Text>
              )}
            </TouchableOpacity>

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>ইতিমধ্যে অ্যাকাউন্ট আছে?</Text>
              <TouchableOpacity
                onPress={() => {
                  if (onRegisterSuccess) {
        onRegisterSuccess();
      } else {
        onClose();
      }
                  if (onOpenLogin) onOpenLogin();
                }}
              >
                <Text style={styles.loginLink}>লগইন করুন</Text>
              </TouchableOpacity>
            </View>

            <View style={{ height: 20 }} />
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
    paddingBottom: 20,
    width: '100%',
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: '#cbd5e1',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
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
  roleTabs: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    padding: 4,
    marginBottom: 14,
  },
  roleTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 10,
    gap: 6,
  },
  activeRoleTab: {
    backgroundColor: THEME.primary,
  },
  roleTabText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
  },
  activeRoleTabText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
    marginTop: 10,
    marginBottom: 5,
  },
  input: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 13,
    color: '#0f172a',
  },
  mistriExtraBox: {
    backgroundColor: '#fff7ed',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: THEME.primaryBorder,
    marginTop: 12,
  },
  nidBox: {
    backgroundColor: '#f0fdf4',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    marginTop: 14,
  },
  nidHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  nidHeaderTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#166534',
  },
  nidHintText: {
    fontSize: 11,
    color: '#15803d',
    marginTop: 4,
    lineHeight: 16,
  },
  subLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#334155',
    marginTop: 8,
    marginBottom: 4,
  },
  nidPhotoBtn: {
    height: 76,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    borderStyle: 'dashed',
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  nidPhotoPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  nidPhotoBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  nidPhotoThumb: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  extraHeader: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.secondary,
    marginBottom: 4,
  },
  catScroll: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  catChip: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginRight: 6,
    borderWidth: 1,
    borderColor: '#fed7aa',
  },
  selectedCatChip: {
    backgroundColor: THEME.primary,
  },
  catChipText: {
    fontSize: 12,
    color: '#334155',
  },
  selectedCatChipText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  twoCol: {
    flexDirection: 'row',
    gap: 10,
  },
  col: {
    flex: 1,
  },
  submitBtn: {
    backgroundColor: THEME.primary,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 18,
  },
  submitBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: 16,
  },
  footerText: {
    fontSize: 13,
    color: '#64748b',
  },
  loginLink: {
    fontSize: 13,
    fontWeight: '700',
    color: THEME.primaryDark,
  },
});
