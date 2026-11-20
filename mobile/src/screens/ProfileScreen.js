import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Switch,
} from 'react-native';
import AppIcon from '../components/AppIcon';
import { THEME, CATEGORIES, AREAS, PRODUCTION_API_URL, LOCAL_DEV_API_URL } from '../config';
import { formatTaka, toBengaliNumber, getCategoryLabel } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';
import { getBaseUrl, setBaseUrl } from '../services/api';

export default function ProfileScreen({ onRequireLogin }) {
  const {
    user,
    mistriProfile,
    isAuthenticated,
    isMistri,
    logout,
    deleteAccount,
    updateMistriProfile,
    updateUserProfile,
  } = useAuth();

  // State for Editing (Declared at top level unconditionally)
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [category, setCategory] = useState(mistriProfile?.category || 'Raj Mistri');
  const [dailyRate, setDailyRate] = useState(String(mistriProfile?.dailyRate || 600));
  const [hourlyRate, setHourlyRate] = useState(String(mistriProfile?.hourlyRate || 100));
  const [experienceYears, setExperienceYears] = useState(String(mistriProfile?.experienceYears || 2));
  const [area, setArea] = useState(mistriProfile?.location?.area || 'Mirpur');
  const [bio, setBio] = useState(mistriProfile?.bio || '');
  const [skills, setSkills] = useState((mistriProfile?.skills || []).join(', '));
  const [isAvailable, setIsAvailable] = useState(mistriProfile?.isAvailable !== false);
  const [saving, setSaving] = useState(false);
  const [apiUrl, setApiUrlState] = useState('');
  const [showConfig, setShowConfig] = useState(false);

  React.useEffect(() => {
    getBaseUrl().then(setApiUrlState);
  }, []);

  // Synchronize state when user or profile loads/changes
  React.useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
    }
    if (mistriProfile) {
      setCategory(mistriProfile.category || 'Raj Mistri');
      setDailyRate(String(mistriProfile.dailyRate || 600));
      setHourlyRate(String(mistriProfile.hourlyRate || 100));
      setExperienceYears(String(mistriProfile.experienceYears || 2));
      setArea(mistriProfile.location?.area || 'Mirpur');
      setBio(mistriProfile.bio || '');
      setSkills((mistriProfile.skills || []).join(', '));
      setIsAvailable(mistriProfile.isAvailable !== false);
    }
  }, [user, mistriProfile]);

  // If not logged in
  if (!isAuthenticated || !user) {
    return (
      <View style={styles.authContainer}>
        <AppIcon name="person" size={54} color="#94a3b8" />
        <Text style={styles.authTitle}>প্রোফাইল অ্যাক্সেস করতে লগইন করুন</Text>
        <Text style={styles.authSubtitle}>
          লগইন করে আপনার ব্যক্তিগত বা মিস্ত্রি অ্যাকাউন্টের তথ্য পরিবর্তন এবং পরিচালনা করুন।
        </Text>
        <TouchableOpacity style={styles.mainLoginBtn} onPress={onRequireLogin}>
          <Text style={styles.mainLoginBtnText}>লগইন বা একাউন্ট তৈরি করুন</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleSaveMistriData = async () => {
    try {
      setSaving(true);
      await updateMistriProfile({
        name: name.trim(),
        phone: phone.trim(),
        category,
        dailyRate: Number(dailyRate),
        hourlyRate: Number(hourlyRate),
        experienceYears: Number(experienceYears),
        area,
        bio: bio.trim(),
        skills: skills.split(',').map((s) => s.trim()).filter(Boolean),
        isAvailable,
      });

      Alert.alert('সফল!', 'আপনার কারিগর প্রোফাইল সফলভাবে আপডেট হয়েছে।');
    } catch (err) {
      Alert.alert('আপডেটে সমস্যা', err.message || 'প্রোফাইল আপডেট করতে সমস্যা হয়েছে।');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCustomerData = async () => {
    try {
      setSaving(true);
      await updateUserProfile({
        name: name.trim(),
        phone: phone.trim(),
      });
      Alert.alert('সফল!', 'আপনার প্রোফাইল তথ্য সফলভাবে আপডেট হয়েছে।');
    } catch (err) {
      Alert.alert('আপডেটে সমস্যা', err.message || 'প্রোফাইল আপডেট করা যায়নি।');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccountPress = () => {
    Alert.alert(
      '⚠️ অ্যাকাউন্ট ডিলিট সতর্কতা',
      'আপনি কি সত্যিই আপনার Mistri_Q অ্যাকাউন্ট ও সংশ্লিষ্ট সকল প্রোফাইল তথ্য চিরতরে মুছে ফেলতে চান? এই কাজটি ফিরিয়ে আনা সম্ভব নয়!',
      [
        { text: 'বাতিল', style: 'cancel' },
        {
          text: 'হ্যাঁ, অ্যাকাউন্ট মুছুন',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteAccount();
              Alert.alert('অ্যাকাউন্ট মুছে ফেলা হয়েছে', 'আপনার অ্যাকাউন্টটি সফলভাবে মুছে ফেলা হয়েছে।');
            } catch (err) {
              Alert.alert('সমস্যা হয়েছে', err.message || 'অ্যাকাউন্ট মুছতে সমস্যা হয়েছে।');
            }
          },
        },
      ]
    );
  };

  const handleSaveApiUrl = async () => {
    if (!apiUrl.trim()) return;
    await setBaseUrl(apiUrl.trim());
    Alert.alert('সার্ভার URL আপডেট হয়েছে', `নতুন API URL: ${apiUrl.trim()}`);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* User Header Card */}
      <View style={styles.profileHeaderCard}>
        <View style={styles.headerAvatar}>
          <AppIcon name="person" size={28} color="#ffffff" />
        </View>
        <View style={styles.headerMeta}>
          <Text style={styles.userName}>{user.name}</Text>
          <Text style={styles.userPhone}>{user.phone}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleBadgeText}>
              {user.role === 'mistri'
                ? '🔨 রেজিস্টার্ড কারিগর'
                : user.role === 'agent'
                ? '🤝 এরিয়া সর্দার / ম্যানেজার'
                : '👤 গ্রাহক'}
            </Text>
          </View>
        </View>
      </View>

      {/* Mistri Availability Toggle */}
      {isMistri && (
        <View style={styles.availabilityCard}>
          <View>
            <Text style={styles.availTitle}>কাজের জন্য উপস্থিতি (Online Status)</Text>
            <Text style={styles.availDesc}>
              {isAvailable ? 'আপনি গ্রাহকদের নিকটতম লিস্টে দৃশ্যমান' : 'সাময়িকভাবে কাজ বন্ধ রাখা হয়েছে'}
            </Text>
          </View>
          <Switch
            value={isAvailable}
            onValueChange={setIsAvailable}
            trackColor={{ false: '#cbd5e1', true: '#a7f3d0' }}
            thumbColor={isAvailable ? '#10b981' : '#f1f5f9'}
          />
        </View>
      )}

      {/* Profile Edit Section */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>
          {isMistri ? 'কারিগর তথ্য ও মজুরি রেট পরিবর্তন' : 'প্রোফাইল তথ্য পরিবর্তন'}
        </Text>

        <Text style={styles.fieldLabel}>নাম</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="আপনার নাম"
        />

        <Text style={styles.fieldLabel}>মোবাইল নম্বর</Text>
        <TextInput
          style={styles.input}
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholder="০১XXXXXXXXX"
        />

        {isMistri && (
          <>
            <Text style={styles.fieldLabel}>কাজের ধরণ / ট্রেড</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
              {CATEGORIES.filter((c) => c.name !== 'All').map((cat) => (
                <TouchableOpacity
                  key={cat.name}
                  style={[styles.catPill, category === cat.name && styles.selectedCatPill]}
                  onPress={() => setCategory(cat.name)}
                >
                  <Text style={[styles.catPillText, category === cat.name && styles.selectedCatPillText]}>
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.twoCol}>
              <View style={styles.col}>
                <Text style={styles.fieldLabel}>দৈনিক মজুরি (টাকা)</Text>
                <TextInput
                  style={styles.input}
                  value={dailyRate}
                  onChangeText={setDailyRate}
                  keyboardType="numeric"
                  placeholder="৬০০"
                />
              </View>
              <View style={styles.col}>
                <Text style={styles.fieldLabel}>ঘণ্টাভিত্তিক (টাকা)</Text>
                <TextInput
                  style={styles.input}
                  value={hourlyRate}
                  onChangeText={setHourlyRate}
                  keyboardType="numeric"
                  placeholder="১০০"
                />
              </View>
            </View>

            <Text style={styles.fieldLabel}>অভিজ্ঞতা (বছর)</Text>
            <TextInput
              style={styles.input}
              value={experienceYears}
              onChangeText={setExperienceYears}
              keyboardType="numeric"
              placeholder="২"
            />

            <Text style={styles.fieldLabel}>এলাকা (ঢাকা)</Text>
            <TextInput
              style={styles.input}
              value={area}
              onChangeText={setArea}
              placeholder="যেমন: Mirpur, Dhanmondi, Uttara"
            />

            <Text style={styles.fieldLabel}>দক্ষতাসমূহ (কমা দিয়ে আলাদা করুন)</Text>
            <TextInput
              style={styles.input}
              value={skills}
              onChangeText={setSkills}
              placeholder="যেমন: পাইপ ফিটিং, পানির পাম্প মেরামত, লিক সমাধান"
            />

            <Text style={styles.fieldLabel}>নিজের সম্পর্কে বিবরণ (Bio)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={bio}
              onChangeText={setBio}
              multiline
              numberOfLines={3}
              placeholder="আপনার অভিজ্ঞতা ও কাজের ধরণ নিয়ে সংক্ষেপে লিখুন..."
            />
          </>
        )}

        <TouchableOpacity
          style={styles.saveBtn}
          onPress={isMistri ? handleSaveMistriData : handleSaveCustomerData}
          disabled={saving}
          activeOpacity={0.8}
        >
          {saving ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <>
              <AppIcon name="checkmark" size={18} color="#ffffff" />
              <Text style={styles.saveBtnText}>তথ্য সেভ করুন</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Developer / Network IP Config (Collapsible) */}
      <View style={styles.sectionCard}>
        <TouchableOpacity
          style={styles.configHeaderRow}
          onPress={() => setShowConfig(!showConfig)}
        >
          <View style={styles.configHeaderLeft}>
            <AppIcon name="server" size={18} color="#64748b" />
            <Text style={styles.configTitle}>সার্ভার ও নেটওয়ার্ক সেটিংস</Text>
          </View>
          <AppIcon
            name={showConfig ? 'chevron-up' : 'chevron-down'}
            size={18}
            color="#64748b"
          />
        </TouchableOpacity>

        {showConfig && (
          <View style={styles.configBody}>
            <Text style={styles.configDesc}>
              মোবাইল ও ওয়েবসাইটের একই ডাটাবেস সংযোগ নিশ্চিত করতে API URL:
            </Text>
            <View style={{ flexDirection: 'row', gap: 6, marginBottom: 8 }}>
              <TouchableOpacity
                style={[
                  styles.quickUrlBtn,
                  apiUrl === PRODUCTION_API_URL && styles.activeQuickUrlBtn,
                ]}
                onPress={async () => {
                  setApiUrlState(PRODUCTION_API_URL);
                  await setBaseUrl(PRODUCTION_API_URL);
                  Alert.alert('লাইভ মোড সক্রিয়', 'অ্যাপটি এখন সরাসরি আপনার লাইভ ওয়েবসাইটের (mistriq.vercel.app) সাথে সংযুক্ত।');
                }}
              >
                <Text
                  style={[
                    styles.quickUrlBtnText,
                    apiUrl === PRODUCTION_API_URL && styles.activeQuickUrlBtnText,
                  ]}
                >
                  🌐 লাইভ Vercel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.quickUrlBtn,
                  apiUrl === LOCAL_DEV_API_URL && styles.activeQuickUrlBtn,
                ]}
                onPress={async () => {
                  setApiUrlState(LOCAL_DEV_API_URL);
                  await setBaseUrl(LOCAL_DEV_API_URL);
                  Alert.alert('লোকাল মোড সক্রিয়', `অ্যাপটি লোকাল পিসির সাথে সংযুক্ত (${LOCAL_DEV_API_URL})`);
                }}
              >
                <Text
                  style={[
                    styles.quickUrlBtnText,
                    apiUrl === LOCAL_DEV_API_URL && styles.activeQuickUrlBtnText,
                  ]}
                >
                  💻 লোকাল টেস্ট
                </Text>
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.input}
              value={apiUrl}
              onChangeText={setApiUrlState}
              placeholder="https://mistriq.vercel.app"
              autoCapitalize="none"
            />
            <TouchableOpacity style={styles.apiSaveBtn} onPress={handleSaveApiUrl}>
              <Text style={styles.apiSaveBtnText}>API URL সেভ করুন</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Account Deletion & Logout Actions */}
      <View style={styles.actionsCard}>
        <TouchableOpacity style={styles.logoutBtn} onPress={logout} activeOpacity={0.8}>
          <AppIcon name="log-out" size={18} color="#475569" />
          <Text style={styles.logoutBtnText}>লগআউট করুন</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteAccountBtn}
          onPress={handleDeleteAccountPress}
          activeOpacity={0.8}
        >
          <AppIcon name="trash" size={18} color="#dc2626" />
          <Text style={styles.deleteAccountBtnText}>অ্যাকাউন্ট স্থায়ীভাবে মুছুন (Delete Account)</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 60 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    padding: 16,
  },
  authContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  authTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 16,
  },
  authSubtitle: {
    fontSize: 13,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 20,
    lineHeight: 20,
  },
  mainLoginBtn: {
    backgroundColor: THEME.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
  },
  mainLoginBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
  profileHeaderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.primary,
    padding: 18,
    borderRadius: 18,
    gap: 14,
    marginBottom: 14,
    elevation: 3,
    shadowColor: THEME.primaryDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  headerAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: THEME.primaryDark,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: THEME.accent,
  },
  headerMeta: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#ffffff',
  },
  userPhone: {
    fontSize: 13,
    color: '#dcfce7',
    marginTop: 2,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 6,
  },
  roleBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#f8fafc',
  },
  availabilityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
  },
  availTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
  },
  availDesc: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  sectionCard: {
    backgroundColor: '#ffffff',
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 14,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
    marginTop: 10,
    marginBottom: 6,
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
  textArea: {
    height: 70,
    textAlignVertical: 'top',
  },
  categoryScroll: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  catPill: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    marginRight: 6,
  },
  selectedCatPill: {
    backgroundColor: THEME.primary,
  },
  catPillText: {
    fontSize: 12,
    color: '#334155',
    fontWeight: '600',
  },
  selectedCatPillText: {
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
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.primary,
    paddingVertical: 13,
    borderRadius: 12,
    marginTop: 16,
    gap: 8,
  },
  saveBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
  configHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  configHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  configTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
  },
  configBody: {
    marginTop: 12,
  },
  configDesc: {
    fontSize: 11,
    color: '#64748b',
    marginBottom: 8,
  },
  apiSaveBtn: {
    backgroundColor: THEME.secondary,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  apiSaveBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },
  quickUrlBtn: {
    flex: 1,
    paddingVertical: 7,
    paddingHorizontal: 8,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    alignItems: 'center',
  },
  activeQuickUrlBtn: {
    backgroundColor: THEME.primary,
    borderColor: THEME.primary,
  },
  quickUrlBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  activeQuickUrlBtnText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  actionsCard: {
    gap: 10,
    marginBottom: 20,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 8,
  },
  logoutBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
  },
  deleteAccountBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fef2f2',
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#fecaca',
    gap: 8,
  },
  deleteAccountBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#dc2626',
  },
});
