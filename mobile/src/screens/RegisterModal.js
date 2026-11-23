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
import { THEME, CATEGORIES, AREAS } from '../config';
import { useAuth } from '../context/AuthContext';

export default function RegisterModal({
  visible,
  onClose,
  onOpenLogin,
}) {
  const { register } = useAuth();
  const [role, setRole] = useState('customer'); // 'customer' | 'mistri' | 'agent'
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Mistri & Sordar fields
  const [category, setCategory] = useState('Raj Mistri');
  const [dailyRate, setDailyRate] = useState('600');
  const [experienceYears, setExperienceYears] = useState('2');
  const [area, setArea] = useState('Mirpur');
  const [skills, setSkills] = useState('');
  const [teamSize, setTeamSize] = useState('15');

  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name.trim() || !phone.trim() || !password) {
      Alert.alert('ভুল তথ্য', 'দয়া করে নাম, মোবাইল নম্বর এবং পাসওয়ার্ড পূরণ করুন।');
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
        phone: phone.trim(),
        email: email.trim() || undefined,
        password,
        role,
        category: role !== 'customer' ? category : undefined,
        dailyRate: role !== 'customer' ? Number(dailyRate) : undefined,
        experienceYears: role !== 'customer' ? Number(experienceYears) : undefined,
        area: role !== 'customer' ? area : undefined,
        skills: role !== 'customer' && skills ? skills.split(',').map((s) => s.trim()) : undefined,
        teamSize: role === 'agent' ? (Number(teamSize) || 15) : 0,
        isSordar: role === 'agent',
      });

      Alert.alert('অভিনন্দন!', 'আপনার অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে!');
      onClose();
    } catch (err) {
      Alert.alert('রেজিস্ট্রেশন ব্যর্থ', err.message || 'অ্যাকাউন্ট তৈরি করা যায়নি।');
    } finally {
      setLoading(false);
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

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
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

                <Text style={styles.label}>এলাকা (ঢাকা)</Text>
                <TextInput
                  style={styles.input}
                  value={area}
                  onChangeText={setArea}
                  placeholder="যেমন: Mirpur, Dhanmondi, Uttara"
                />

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
                  onClose();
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
    maxHeight: '92%',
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
