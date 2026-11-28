import React, { useState, useEffect } from 'react';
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
  Image,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import AppIcon from '../components/AppIcon';
import { THEME, CATEGORIES } from '../config';
import { formatTaka, getCategoryLabel } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';

const sanitizeEmail = (em) => {
  if (!em) return '';
  const lower = em.toLowerCase().trim();
  return lower.endsWith('@mistriq.worker') || lower.endsWith('@mistriq.com') ? '' : em;
};

export default function ProfileScreen({ onRequireLogin, onLogoutSuccess }) {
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

  // State for Editing
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(sanitizeEmail(user?.email));
  const [avatarUri, setAvatarUri] = useState(user?.avatar || mistriProfile?.avatar || '');

  // NID Verification fields
  const [nidNumber, setNidNumber] = useState(user?.nidNumber || mistriProfile?.nidNumber || '');
  const [nidFrontImage, setNidFrontImage] = useState(user?.nidFrontImage || mistriProfile?.nidFrontImage || '');
  const [nidBackImage, setNidBackImage] = useState(user?.nidBackImage || mistriProfile?.nidBackImage || '');

  // Mistri-specific fields
  const [category, setCategory] = useState(mistriProfile?.category || 'Raj Mistri');
  const [dailyRate, setDailyRate] = useState(String(mistriProfile?.dailyRate || 600));
  const [hourlyRate, setHourlyRate] = useState(String(mistriProfile?.hourlyRate || 100));
  const [experienceYears, setExperienceYears] = useState(String(mistriProfile?.experienceYears || 2));
  const [area, setArea] = useState(mistriProfile?.location?.area || 'মিরপুর, ঢাকা');
  const [bio, setBio] = useState(mistriProfile?.bio || '');
  const [skills, setSkills] = useState((mistriProfile?.skills || []).join(', '));
  const [isAvailable, setIsAvailable] = useState(mistriProfile?.isAvailable !== false);
  const [teamSize, setTeamSize] = useState(String(mistriProfile?.teamSize || user?.agentDetails?.teamSize || ''));
  const [saving, setSaving] = useState(false);

  // Synchronize state when user or profile loads/changes
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
      const rawEm = user.email || '';
      const isDemo = rawEm.toLowerCase().endsWith('@mistriq.worker') || rawEm.toLowerCase().endsWith('@mistriq.com');
      setEmail(isDemo ? '' : rawEm);
      if (user.avatar) setAvatarUri(user.avatar);
      if (user.nidNumber) setNidNumber(user.nidNumber);
      if (user.nidFrontImage) setNidFrontImage(user.nidFrontImage);
      if (user.nidBackImage) setNidBackImage(user.nidBackImage);
      if (user.agentDetails?.teamSize) setTeamSize(String(user.agentDetails.teamSize));
    }
    if (mistriProfile) {
      setCategory(mistriProfile.category || 'Raj Mistri');
      setDailyRate(String(mistriProfile.dailyRate || 600));
      setHourlyRate(String(mistriProfile.hourlyRate || 100));
      setExperienceYears(String(mistriProfile.experienceYears || 2));
      setArea(mistriProfile.location?.area || 'মিরপুর, ঢাকা');
      setBio(mistriProfile.bio || '');
      setSkills((mistriProfile.skills || []).join(', '));
      setIsAvailable(mistriProfile.isAvailable !== false);
      if (mistriProfile.nidNumber && !user?.nidNumber) setNidNumber(mistriProfile.nidNumber);
      if (mistriProfile.nidFrontImage && !user?.nidFrontImage) setNidFrontImage(mistriProfile.nidFrontImage);
      if (mistriProfile.nidBackImage && !user?.nidBackImage) setNidBackImage(mistriProfile.nidBackImage);
      if (mistriProfile.teamSize) setTeamSize(String(mistriProfile.teamSize));
      if (mistriProfile.avatar && !user?.avatar) setAvatarUri(mistriProfile.avatar);
    }
  }, [user, mistriProfile]);

  // If not logged in
  if (!isAuthenticated || !user) {
    return (
      <View style={styles.authContainer}>
        <View style={styles.authIconWrap}>
          <AppIcon name="person" size={44} color={THEME.primary} />
        </View>
        <Text style={styles.authTitle}>প্রোফাইল দেখতে লগইন করুন</Text>
        <Text style={styles.authSubtitle}>
          লগইন করে আপনার বুকিং হিস্ট্রি ও ব্যক্তিগত অ্যাকাউন্ট পরিচালনা করুন।
        </Text>
        <TouchableOpacity style={styles.mainLoginBtn} onPress={onRequireLogin} activeOpacity={0.85}>
          <AppIcon name="log-in" size={18} color="#ffffff" />
          <Text style={styles.mainLoginBtnText}>লগইন / রেজিস্টার করুন</Text>
        </TouchableOpacity>

        {/* Current Installed App Version */}
        <View style={{ marginTop: 32, alignItems: 'center' }}>
          <Text style={{ fontSize: 12, color: '#94a3b8', fontWeight: '600' }}>
            Mistri_Q App v1.0.1 (Official Build)
          </Text>
        </View>
      </View>
    );
  }

  // Handle Photo Picker
  const handlePickAvatar = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('অনুমতি প্রয়োজন', 'প্রোফাইল ছবি পরিবর্তন করতে গ্যালারির পারমিশন দিন।');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.6,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const base64Uri = `data:image/jpeg;base64,${asset.base64}`;
        setAvatarUri(base64Uri);
      }
    } catch (err) {
      console.error('Image picker error:', err);
      Alert.alert('ত্রুটি', 'ছবি নির্বাচন করতে সমস্যা হয়েছে।');
    }
  };

  // Handle Photo Picker for NID (Front/Back)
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
      console.error('NID picker error:', err);
      Alert.alert('ত্রুটি', 'ছবি নির্বাচন করতে সমস্যা হয়েছে।');
    }
  };

  const handleSaveData = async () => {
    // 11-digit BD Phone validation
    const cleanDigits = phone.replace(/\D/g, '');
    const normalizedPhone = cleanDigits.length === 13 && cleanDigits.startsWith('8801')
      ? cleanDigits.slice(2)
      : cleanDigits;

    if (!/^01[3-9]\d{8}$/.test(normalizedPhone)) {
      Alert.alert(
        'ভুল মোবাইল নম্বর',
        'অনুগ্রহ করে সঠিক ১১ ডিজিটের বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।'
      );
      return;
    }

    try {
      setSaving(true);
      const nidPayload = {
        nidNumber: nidNumber.trim() || undefined,
        nidFrontImage: nidFrontImage || undefined,
        nidBackImage: nidBackImage || undefined,
      };

      if (isMistri) {
        const parsedTeamSize = Number(teamSize) || 0;
        const isSordarAccount = user?.role === 'agent' || mistriProfile?.isSordar || parsedTeamSize > 0;
        await updateMistriProfile({
          name: name.trim(),
          phone: normalizedPhone,
          email: email.trim(),
          avatarUrl: avatarUri || undefined,
          ...nidPayload,
          category,
          dailyRate: Number(dailyRate) || 600,
          hourlyRate: Number(hourlyRate) || 100,
          experienceYears: Number(experienceYears) || 1,
          area: area.trim() || 'ঢাকা',
          bio: bio.trim(),
          skills: skills.split(',').map((s) => s.trim()).filter(Boolean),
          isAvailable,
          teamSize: parsedTeamSize,
          isSordar: isSordarAccount,
        });
        await updateUserProfile({
          name: name.trim(),
          phone: normalizedPhone,
          email: email.trim(),
          avatarUrl: avatarUri || undefined,
          teamSize: isSordarAccount ? parsedTeamSize : undefined,
          ...nidPayload,
        });
      } else {
        await updateUserProfile({
          name: name.trim(),
          phone: normalizedPhone,
          email: email.trim(),
          avatarUrl: avatarUri || undefined,
          ...nidPayload,
        });
      }

      Alert.alert('সফল!', 'আপনার প্রোফাইল তথ্য ও NID সফলভাবে সংরক্ষিত হয়েছে।');
    } catch (err) {
      Alert.alert('ব্যর্থ', err.message || 'প্রোফাইল আপডেট করতে সমস্যা হয়েছে।');
    } finally {
      setSaving(false);
    }
  };

  const handleLogoutPress = () => {
    Alert.alert(
      'লগআউট নিশ্চিতকরণ',
      'আপনি কি নিশ্চিতভাবে আপনার অ্যাকাউন্ট থেকে লগআউট করতে চান?',
      [
        { text: 'বাতিল', style: 'cancel' },
        {
          text: 'হ্যাঁ, লগআউট',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
              if (onLogoutSuccess) onLogoutSuccess();
            } catch (err) {
              console.error('Logout error:', err);
            }
          },
        },
      ]
    );
  };

  const handleDeleteAccountPress = () => {
    Alert.alert(
      'অ্যাকাউন্ট মুছে ফেলা',
      'আপনি কি নিশ্চিত যে আপনার অ্যাকাউন্টটি স্থায়ীভাবে মুছে ফেলতে চান? এই সিদ্ধান্ত বাতিল করা যাবে না।',
      [
        { text: 'বাতিল', style: 'cancel' },
        {
          text: 'হ্যাঁ, মুছে ফেলুন',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteAccount();
              if (onLogoutSuccess) onLogoutSuccess();
              Alert.alert('মুছে ফেলা হয়েছে', 'আপনার অ্যাকাউন্ট সফলভাবে মুছে ফেলা হয়েছে।');
            } catch (err) {
              Alert.alert('ব্যর্থ', err.message || 'অ্যাকাউন্ট মোছা যায়নি।');
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 120 }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* 1. Sleek Profile Header Card with Avatar Editor */}
      <View style={styles.profileHero}>
        <TouchableOpacity
          style={styles.avatarWrapper}
          onPress={handlePickAvatar}
          activeOpacity={0.8}
        >
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarLetter}>
                {(name || user.name || 'U').charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
          <View style={styles.avatarEditBadge}>
            <AppIcon name="camera" size={13} color="#ffffff" />
          </View>
        </TouchableOpacity>

        <View style={styles.heroInfo}>
          <View style={styles.nameBadgeRow}>
            <Text style={styles.heroName} numberOfLines={1}>
              {name || user.name || 'ব্যবহারকারী'}
            </Text>
            {((user?.isVerified || mistriProfile?.isVerified) && Boolean(nidNumber && nidNumber.trim())) ? (
              <View style={styles.verifiedBadge}>
                <AppIcon name="checkmark-circle" size={13} color={THEME.primary} />
                <Text style={styles.verifiedText}>ভেরিফাইড ✅</Text>
              </View>
            ) : (
              <View style={[styles.verifiedBadge, { backgroundColor: '#fef3c7', borderColor: '#fde68a' }]}>
                <AppIcon name="time-outline" size={12} color="#b45309" />
                <Text style={[styles.verifiedText, { color: '#b45309' }]}>
                  {nidNumber && nidNumber.trim() ? 'যাচাই প্রক্রিয়াধীন' : 'অযাচাইকৃত (NID নেই)'}
                </Text>
              </View>
            )}
          </View>

          <Text style={styles.heroPhone}>{phone || user.phone || 'মোবাইল নম্বর যুক্ত নেই'}</Text>
          {email && !email.toLowerCase().endsWith('@mistriq.worker') && !email.toLowerCase().endsWith('@mistriq.com') ? (
            <Text style={styles.heroEmail} numberOfLines={1}>{email}</Text>
          ) : null}

          <View style={styles.rolePill}>
            <AppIcon
              name={isMistri ? (user?.role === 'agent' || mistriProfile?.isSordar || Number(teamSize) > 0 ? 'people' : 'hammer') : 'person'}
              size={12}
              color={THEME.primaryDark}
            />
            <Text style={styles.rolePillText}>
              {user?.role === 'agent' || mistriProfile?.isSordar || Number(teamSize) > 0
                ? `এরিয়া সর্দার • ${mistriProfile?.teamSize || teamSize || 15} জন কারিগর`
                : isMistri
                ? `কারিগর • ${getCategoryLabel(category || mistriProfile?.category || 'মিস্ত্রি')}`
                : 'গ্রাহক অ্যাকাউন্ট'}
            </Text>
          </View>
        </View>
      </View>

      {/* 2. Mistri Availability Switch (For Mistris only) */}
      {isMistri && (
        <View style={styles.availabilityCard}>
          <View style={styles.availTextWrap}>
            <Text style={styles.availTitle}>নতুন কাজের জন্য উপলব্ধ</Text>
            <Text style={styles.availSubtitle}>
              {isAvailable ? 'গ্রাহকরা আপনাকে সার্চে দেখতে পাবেন' : 'আপাতত অফলাইন আছেন'}
            </Text>
          </View>
          <Switch
            value={isAvailable}
            onValueChange={setIsAvailable}
            trackColor={{ false: '#cbd5e1', true: THEME.primaryLight }}
            thumbColor={isAvailable ? THEME.primary : '#f1f5f9'}
          />
        </View>
      )}

      {/* 3. Personal Information Form */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeaderRow}>
          <AppIcon name="create-outline" size={17} color={THEME.primary} />
          <Text style={styles.sectionTitle}>ব্যক্তিগত তথ্য সম্পাদন ও আপডেট</Text>
        </View>

        {/* Change Photo Button */}
        <TouchableOpacity
          style={styles.changePhotoBtn}
          onPress={handlePickAvatar}
          activeOpacity={0.8}
        >
          <AppIcon name="image-outline" size={16} color={THEME.primary} />
          <Text style={styles.changePhotoText}>
            {avatarUri ? 'প্রোফাইল ছবি পরিবর্তন করুন' : 'প্রোফাইল ছবি যুক্ত করুন'}
          </Text>
        </TouchableOpacity>

        <Text style={styles.fieldLabel}>আপনার পুরো নাম *</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="আপনার নাম"
          placeholderTextColor="#94a3b8"
        />

        <Text style={styles.fieldLabel}>মোবাইল নম্বর *</Text>
        <TextInput
          style={styles.input}
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholder="০১XXXXXXXXX"
          placeholderTextColor="#94a3b8"
        />

        <Text style={styles.fieldLabel}>ইমেইল ঠিকানা (ঐচ্ছিক)</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="name@example.com"
          placeholderTextColor="#94a3b8"
        />

        {/* Mistri-Specific Fields */}
        {isMistri && (
          <>
            <Text style={styles.fieldLabel}>কাজের ধরণ / পেশা</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
              {CATEGORIES.filter((c) => c.name !== 'All').map((cat) => (
                <TouchableOpacity
                  key={cat.name}
                  style={[styles.catPill, category === cat.name && styles.selectedCatPill]}
                  onPress={() => setCategory(cat.name)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.catPillText, category === cat.name && styles.selectedCatPillText]}>
                    {cat.symbol} {cat.label}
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
                  placeholderTextColor="#94a3b8"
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
                  placeholderTextColor="#94a3b8"
                />
              </View>
            </View>

            <View style={styles.twoCol}>
              <View style={styles.col}>
                <Text style={styles.fieldLabel}>অভিজ্ঞতা (বছর)</Text>
                <TextInput
                  style={styles.input}
                  value={experienceYears}
                  onChangeText={setExperienceYears}
                  keyboardType="numeric"
                  placeholder="২"
                  placeholderTextColor="#94a3b8"
                />
              </View>
              <View style={styles.col}>
                <Text style={styles.fieldLabel}>এলাকা / জেলা</Text>
                <TextInput
                  style={styles.input}
                  value={area}
                  onChangeText={setArea}
                  placeholder="মিরপুর, ঢাকা"
                  placeholderTextColor="#94a3b8"
                />
              </View>
            </View>

            <Text style={styles.fieldLabel}>দক্ষতাসমূহ (কমা দিয়ে আলাদা করুন)</Text>
            <TextInput
              style={styles.input}
              value={skills}
              onChangeText={setSkills}
              placeholder="যেমন: পাইপ ফিটিং, পানির পাম্প, লিক মেরামত"
              placeholderTextColor="#94a3b8"
            />

            <Text style={styles.fieldLabel}>নিজের সম্পর্কে বিবরণ (Bio)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={bio}
              onChangeText={setBio}
              multiline
              numberOfLines={3}
              placeholder="আপনার অভিজ্ঞতা ও কাজের ধরণ নিয়ে সংক্ষেপে লিখুন..."
              placeholderTextColor="#94a3b8"
            />

            {(user?.role === 'agent' || mistriProfile?.isSordar || Number(teamSize) > 0) && (
              <View style={{ marginTop: 12 }}>
                <Text style={styles.fieldLabel}>আপনার আন্ডারে কারিগর সংখ্যা (টিম সাইজ)</Text>
                <TextInput
                  style={styles.input}
                  value={teamSize}
                  onChangeText={setTeamSize}
                  keyboardType="numeric"
                  placeholder="যেমন: ১৫ বা ২০"
                  placeholderTextColor="#94a3b8"
                />
                <Text style={{ fontSize: 11, color: '#64748b', marginTop: 3 }}>
                  সার্চ রেজাল্টে আপনার নামের পাশে "👑 এরিয়া সর্দার • {teamSize || 0} জন কারিগর" ব্যাজ প্রদর্শিত হবে।
                </Text>
              </View>
            )}
          </>
        )}

        {/* NID Verification & Upload Card */}
        <View style={styles.nidSectionBox}>
          <View style={styles.nidSectionHeader}>
            <AppIcon name="shield-checkmark" size={16} color={THEME.primary} />
            <Text style={styles.nidSectionTitle}>জাতীয় পরিচয়পত্র (NID) ভেরিফিকেশন (ঐচ্ছিক)</Text>
          </View>

          {((user?.isVerified || mistriProfile?.isVerified) && Boolean(nidNumber && nidNumber.trim())) ? (
            <View style={styles.verifiedBanner}>
              <AppIcon name="checkmark-circle" size={16} color="#059669" />
              <Text style={styles.verifiedBannerText}>
                আপনার NID সফলভাবে যাচাই ও অনুমোদিত হয়েছে। ভেরিফাইড ব্যাজ সক্রিয়!
              </Text>
            </View>
          ) : nidNumber && nidNumber.trim() ? (
            <View style={styles.pendingBanner}>
              <AppIcon name="time" size={16} color="#d97706" />
              <Text style={styles.pendingBannerText}>
                আপনার NID তথ্য জমা রয়েছে। অ্যাডমিন যাচাই শেষে ভেরিফাইড স্ট্যাটাস অনুমোদন করবেন।
              </Text>
            </View>
          ) : (
            <Text style={styles.nidSectionDesc}>
              ভেরিফাইড ব্যাজ পেতে আপনার NID নম্বর ও ছবি যুক্ত করুন। অ্যাডমিন তা যাচাই করে অনুমোদন করবেন।
            </Text>
          )}

          <Text style={styles.fieldLabel}>NID নম্বর</Text>
          <TextInput
            style={styles.input}
            value={nidNumber}
            onChangeText={setNidNumber}
            keyboardType="numeric"
            placeholder="যেমন: 1990XXXXXXXXXX"
            placeholderTextColor="#94a3b8"
          />

          <View style={styles.twoCol}>
            <View style={styles.col}>
              <Text style={styles.fieldLabel}>NID সামনের পাতা</Text>
              <TouchableOpacity
                style={styles.nidPhotoCard}
                onPress={() => handlePickNidImage('front')}
                activeOpacity={0.8}
              >
                {nidFrontImage ? (
                  <Image source={{ uri: nidFrontImage }} style={styles.nidPhotoThumb} />
                ) : (
                  <View style={styles.nidPhotoPlaceholder}>
                    <AppIcon name="camera" size={20} color="#64748b" />
                    <Text style={styles.nidPhotoText}>ছবি দিন</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>

            <View style={styles.col}>
              <Text style={styles.fieldLabel}>NID পেছনের পাতা</Text>
              <TouchableOpacity
                style={styles.nidPhotoCard}
                onPress={() => handlePickNidImage('back')}
                activeOpacity={0.8}
              >
                {nidBackImage ? (
                  <Image source={{ uri: nidBackImage }} style={styles.nidPhotoThumb} />
                ) : (
                  <View style={styles.nidPhotoPlaceholder}>
                    <AppIcon name="camera" size={20} color="#64748b" />
                    <Text style={styles.nidPhotoText}>ছবি দিন</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={styles.saveBtn}
          onPress={handleSaveData}
          disabled={saving}
          activeOpacity={0.85}
        >
          {saving ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <>
              <AppIcon name="checkmark" size={17} color="#ffffff" />
              <Text style={styles.saveBtnText}>তথ্য সেভ করুন</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* 4. App Info & Support Card */}
      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <AppIcon name="headset-outline" size={16} color={THEME.primary} />
          <Text style={styles.infoLabel}>জরুরি হেল্পলাইন ও সাপোর্ট:</Text>
          <Text style={styles.infoValue}>০১৪০৬৭৯১৯৪৪</Text>
        </View>
        <View style={styles.infoDivider} />
        <View style={styles.infoRow}>
          <AppIcon name="globe-outline" size={16} color={THEME.primary} />
          <Text style={styles.infoLabel}>অফিসিয়াল ওয়েবসাইট:</Text>
          <Text style={styles.infoValue}>mistriq.vercel.app</Text>
        </View>
        <View style={styles.infoDivider} />
        <View style={styles.infoRow}>
          <AppIcon name="shield-checkmark-outline" size={16} color={THEME.primary} />
          <Text style={styles.infoLabel}>অ্যাপ ভার্সন:</Text>
          <Text style={styles.infoValue}>v1.0.1 (Official)</Text>
        </View>
      </View>

      {/* 5. Account Actions */}
      <View style={styles.actionsCard}>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogoutPress} activeOpacity={0.8}>
          <AppIcon name="log-out-outline" size={18} color="#475569" />
          <Text style={styles.logoutBtnText}>লগআউট করুন</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteAccountBtn}
          onPress={handleDeleteAccountPress}
          activeOpacity={0.8}
        >
          <AppIcon name="trash-outline" size={16} color="#dc2626" />
          <Text style={styles.deleteAccountBtnText}>অ্যাকাউন্ট মুছুন</Text>
        </TouchableOpacity>
      </View>

      {/* 6. Current Installed App Version Footer */}
      <View style={{ alignItems: 'center', marginTop: 12, marginBottom: 20 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#f1f5f9', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 }}>
          <AppIcon name="checkmark-circle" size={14} color="#10B981" />
          <Text style={{ fontSize: 12, fontWeight: '700', color: '#334155' }}>
            Mistri_Q App v1.0.1 (Official)
          </Text>
        </View>
        <Text style={{ fontSize: 11, color: '#94a3b8', marginTop: 6 }}>
          লেটেস্ট অফিসিয়াল রিলিজ • ১০০% সিকিউর
        </Text>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    padding: 14,
  },
  authContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  authIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#ecfdf5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  authTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 6,
    textAlign: 'center',
  },
  authSubtitle: {
    fontSize: 13,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 18,
  },
  mainLoginBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.primary,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 14,
    gap: 8,
  },
  mainLoginBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  profileHero: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    gap: 14,
  },
  avatarWrapper: {
    position: 'relative',
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: THEME.primary,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: THEME.primary,
  },
  avatarLetter: {
    fontSize: 24,
    fontWeight: '900',
    color: '#ffffff',
  },
  avatarEditBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: THEME.primary,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  heroInfo: {
    flex: 1,
  },
  nameBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroName: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0f172a',
    flexShrink: 1,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    gap: 3,
  },
  verifiedText: {
    fontSize: 10,
    fontWeight: '700',
    color: THEME.primaryDark,
  },
  heroPhone: {
    fontSize: 12.5,
    color: '#64748b',
    marginTop: 2,
  },
  heroEmail: {
    fontSize: 11.5,
    color: '#94a3b8',
    marginTop: 1,
  },
  rolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    alignSelf: 'flex-start',
    gap: 5,
    marginTop: 6,
  },
  rolePillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
  },
  availabilityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  availTextWrap: {
    flex: 1,
    paddingRight: 10,
  },
  availTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
  },
  availSubtitle: {
    fontSize: 11.5,
    color: '#64748b',
    marginTop: 2,
  },
  sectionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
  },
  changePhotoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    marginBottom: 10,
    alignSelf: 'flex-start',
  },
  changePhotoText: {
    fontSize: 12,
    fontWeight: '700',
    color: THEME.primary,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
    marginTop: 10,
    marginBottom: 5,
  },
  input: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    color: '#0f172a',
  },
  textArea: {
    minHeight: 65,
    textAlignVertical: 'top',
  },
  twoCol: {
    flexDirection: 'row',
    gap: 10,
  },
  col: {
    flex: 1,
  },
  categoryScroll: {
    marginVertical: 4,
  },
  catPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#f1f5f9',
    borderRadius: 16,
    marginRight: 6,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  selectedCatPill: {
    backgroundColor: '#ecfdf5',
    borderColor: THEME.primary,
  },
  catPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  selectedCatPillText: {
    color: THEME.primaryDark,
    fontWeight: '700',
  },
  nidSectionBox: {
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 14,
    padding: 12,
    marginTop: 14,
  },
  nidSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  nidSectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#166534',
  },
  nidSectionDesc: {
    fontSize: 11,
    color: '#15803d',
    marginBottom: 6,
    lineHeight: 16,
  },
  verifiedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ecfdf5',
    padding: 8,
    borderRadius: 8,
    marginVertical: 4,
  },
  verifiedBannerText: {
    fontSize: 11,
    color: '#065f46',
    fontWeight: '600',
    flex: 1,
  },
  pendingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#fffbeb',
    padding: 8,
    borderRadius: 8,
    marginVertical: 4,
  },
  pendingBannerText: {
    fontSize: 11,
    color: '#92400e',
    fontWeight: '600',
    flex: 1,
  },
  nidPhotoCard: {
    height: 78,
    backgroundColor: '#ffffff',
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  nidPhotoPlaceholder: {
    alignItems: 'center',
    gap: 3,
  },
  nidPhotoText: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '600',
  },
  nidPhotoThumb: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.primary,
    paddingVertical: 13,
    borderRadius: 14,
    gap: 6,
    marginTop: 16,
    elevation: 2,
    shadowColor: THEME.primaryDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  saveBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#ffffff',
  },
  infoCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  infoLabel: {
    fontSize: 12,
    color: '#64748b',
    flex: 1,
  },
  infoValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  infoDivider: {
    height: 1,
    backgroundColor: '#f1f5f9',
    marginVertical: 6,
  },
  actionsCard: {
    gap: 8,
    marginTop: 4,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingVertical: 12,
    borderRadius: 14,
    gap: 6,
  },
  logoutBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#475569',
  },
  deleteAccountBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    gap: 5,
  },
  deleteAccountBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#dc2626',
  },
});
