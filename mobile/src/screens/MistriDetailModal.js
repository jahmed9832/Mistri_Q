import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Platform,
  Keyboard,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AppIcon from '../components/AppIcon';
import { THEME, SHIFTS } from '../config';
import { formatTaka, formatDistance, toBengaliNumber, getCategoryLabel } from '../utils/formatters';
import { apiRequest } from '../services/api';
import { triggerLocalNotificationAsync } from '../services/notificationService';

export default function MistriDetailModal({
  visible,
  mistri,
  onClose,
  currentUser,
  onRequireLogin,
  onBookingSuccess,
  initialHireMode = false,
}) {
  const insets = useSafeAreaInsets();
  if (!mistri) return null;

  const [isHiring, setIsHiring] = useState(Boolean(initialHireMode));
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

  // Form states
  const [customerName, setCustomerName] = useState(currentUser?.name || '');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone || '');
  const [location, setLocation] = useState(currentUser?.area || mistri.location?.area || mistri.area || '');
  const [scheduledShift, setScheduledShift] = useState(mistri.scheduledShift || SHIFTS[0]);
  const [scheduledDate, setScheduledDate] = useState(mistri.scheduledDate || new Date().toISOString().split('T')[0]);
  const [workDescription, setWorkDescription] = useState('');

  // Robust field fallbacks for reliable UI display
  const displayName = (mistri.name || mistri.mistriName || 'দক্ষ কারিগর').trim() || 'দক্ষ কারিগর';
  const displayCategory = getCategoryLabel(mistri.category) || 'দক্ষ কারিগর';
  const rawRate = Number(mistri.dailyRate !== undefined && mistri.dailyRate !== null ? mistri.dailyRate : mistri.rate);
  const displayDailyRate = (rawRate && !isNaN(rawRate) && rawRate > 0) ? rawRate : 800;
  const displayArea = mistri.location?.area || mistri.area || 'ঢাকা';
  const displayCity = mistri.location?.city && mistri.location.city.toLowerCase() !== 'dhaka' && mistri.location.city.toLowerCase() !== displayArea.toLowerCase()
    ? `, ${mistri.location.city}`
    : '';

  const skillList = (Array.isArray(mistri.skills) && mistri.skills.filter((s) => Boolean(s && String(s).trim())).length > 0)
    ? mistri.skills.filter((s) => Boolean(s && String(s).trim()))
    : [displayCategory];

  // Re-sync states whenever a new mistri or mode is selected
  React.useEffect(() => {
    if (mistri) {
      setLocation(currentUser?.area || mistri.location?.area || mistri.area || '');
      if (mistri.scheduledShift) setScheduledShift(mistri.scheduledShift);
      if (mistri.scheduledDate) setScheduledDate(mistri.scheduledDate);
    }
    if (currentUser) {
      if (currentUser.name) setCustomerName(currentUser.name);
      if (currentUser.phone) setCustomerPhone(currentUser.phone);
    }
    setIsHiring(Boolean(initialHireMode));
  }, [mistri, currentUser, initialHireMode, visible]);

  const distanceText = formatDistance(mistri.distanceKm);

  const handleStartBooking = () => {
    if (!currentUser) {
      Alert.alert(
        'লগইন প্রয়োজন',
        'মিস্ত্রি বুক করার জন্য অনুগ্রহ করে আপনার অ্যাকাউন্টে লগইন করুন অথবা নতুন অ্যাকাউন্ট তৈরি করুন।',
        [
          { text: 'বাতিল', style: 'cancel' },
          {
            text: 'লগইন / রেজিস্টার',
            onPress: () => {
              if (onRequireLogin) onRequireLogin();
            },
          },
        ]
      );
      return;
    }
    setIsHiring(true);
  };

  const handleHireSubmit = async () => {
    if (!currentUser) {
      Alert.alert(
        'লগইন প্রয়োজন',
        'বুকিং জমা দেওয়ার জন্য আপনার অ্যাকাউন্টে লগইন থাকা আবশ্যক।',
        [
          { text: 'বাতিল', style: 'cancel' },
          {
            text: 'লগইন করুন',
            onPress: () => {
              if (onRequireLogin) onRequireLogin();
            },
          },
        ]
      );
      return;
    }

    if (!customerPhone.trim()) {
      Alert.alert('ভুল তথ্য', 'অনুগ্রহ করে যোগাযোগের মোবাইল নম্বর প্রদান করুন।');
      return;
    }

    try {
      setLoading(true);
      const cachedPushToken = await AsyncStorage.getItem('@mistriq_expo_push_token').catch(() => null);
      const res = await apiRequest(`/api/mistris/${mistri._id}/hire`, {
        method: 'POST',
        body: JSON.stringify({
          customerName: customerName.trim() || currentUser?.name || 'গ্রাহক',
          customerPhone: customerPhone.trim(),
          location: location.trim(),
          scheduledShift,
          scheduledDate,
          workDescription: workDescription.trim() || 'সার্ভিস বুকিং',
          pushToken: cachedPushToken || currentUser?.pushToken || '',
        }),
      });

      Alert.alert(
        'বুকিং সফল!',
        res.message || 'আপনার বুকিং রিকোয়েস্ট সফলভাবে জমা হয়েছে। অ্যাডমিন খুব শীঘ্রই আপনার সাথে যোগাযোগ করবেন।'
      );

      triggerLocalNotificationAsync(
        '🎉 বুকিং রিকোয়েস্ট সফল!',
        `${mistri?.name || 'কারিগর'}-এর জন্য আপনার বুকিং সফলভাবে জমা হয়েছে।`
      ).catch(() => {});

      setIsHiring(false);
      if (onBookingSuccess) onBookingSuccess();
      onClose();
    } catch (err) {
      Alert.alert('ব্যর্থ হয়েছে', err.message || 'বুকিং জমা দিতে সমস্যা হয়েছে।');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalRoot}>
        {/* Top Header */}
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={onClose} style={styles.backBtn} activeOpacity={0.8}>
            <AppIcon name="arrow-back" size={22} color="#0f172a" />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>
            {isHiring ? 'মিস্ত্রি বুক করুন' : 'কারিগর প্রোফাইল'}
          </Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={{ paddingBottom: keyboardHeight > 0 ? 180 : 40 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Mistri Profile Card */}
          <View style={styles.profileHero}>
            <View style={styles.avatarRow}>
              {mistri.avatar ? (
                <Image source={{ uri: mistri.avatar }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarFallback}>
                  <AppIcon name="person" size={36} color="#94a3b8" />
                </View>
              )}
              <View style={styles.heroText}>
                <View style={styles.nameRow}>
                  <Text style={styles.heroName}>{displayName}</Text>
                  {(mistri.isVerified || Boolean(mistri.nidNumber && mistri.nidNumber.trim())) && (
                    <AppIcon name="checkmark-circle" size={18} color={THEME.primary} />
                  )}
                </View>
                <Text style={styles.heroCategory}>{displayCategory}</Text>
                <View style={styles.locationPill}>
                  <AppIcon name="location" size={12} color="#64748B" />
                  <Text style={styles.heroLocation}>
                    {displayArea}{displayCity}
                  </Text>
                </View>
              </View>
            </View>

            {distanceText && (
              <View style={styles.distanceBanner}>
                <AppIcon name="navigate-circle" size={16} color={THEME.primary} />
                <Text style={styles.distanceBannerText}>
                  আপনার নির্বাচিত এলাকা থেকে মাত্র {distanceText} দূরত্বে রয়েছেন
                </Text>
              </View>
            )}

            {/* Quick Stats Grid */}
            <View style={styles.statsGrid}>
              <View style={styles.statBox}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                  <AppIcon name="star" size={14} color="#F59E0B" />
                  <Text style={styles.statVal}>{toBengaliNumber(mistri.rating || 4.8)}</Text>
                </View>
                <Text style={styles.statLbl}>{toBengaliNumber(mistri.reviewCount || 10)} রিভিউ</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statBox}>
                <Text style={styles.statVal}>{toBengaliNumber(mistri.experienceYears || 2)} বছর</Text>
                <Text style={styles.statLbl}>অভিজ্ঞতা</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statBox}>
                <Text style={styles.statVal}>{toBengaliNumber(mistri.totalHires || 0)} বার</Text>
                <Text style={styles.statLbl}>বুকিং সম্পন্ন</Text>
              </View>
            </View>
          </View>

          {/* Pricing Banner - Clean Mint Modern Card */}
          <View style={styles.pricingCard}>
            <View>
              <Text style={styles.pricingTitle}>দৈনিক মজুরি হার</Text>
              <Text style={styles.pricingSub}>ফুল ডে (সকাল ৮টা - বিকাল ৫টা)</Text>
            </View>
            <Text style={styles.priceAmount}>{formatTaka(displayDailyRate)}</Text>
          </View>

          {!isHiring ? (
            /* Details View */
            <View style={styles.detailsSection}>
              {/* Bio */}
              <View style={styles.infoCard}>
                <Text style={styles.sectionHeader}>পরিচিতি ও অভিজ্ঞতা</Text>
                <Text style={styles.bioText}>
                  {mistri.bio || `${displayName} একজন দক্ষ ও দায়িত্বশীল কারিগর। সততা এবং সুনামের সাথে কাজ সম্পন্ন করেন।`}
                </Text>
              </View>

              {/* Skills Chips */}
              <View style={styles.infoCard}>
                <Text style={styles.sectionHeader}>কাজের দক্ষতাসমূহ</Text>
                <View style={styles.skillsWrapper}>
                  {skillList.map((s, idx) => (
                    <View key={idx} style={styles.skillChip}>
                      <AppIcon name="build-outline" size={12} color={THEME.primaryDark} />
                      <Text style={styles.skillChipText}>{s}</Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* Working Shifts & Days */}
              <View style={styles.infoCard}>
                <Text style={styles.sectionHeader}>উপলব্ধ কাজের শিফট ও দিন</Text>
                <View style={styles.bulletList}>
                  <View style={styles.bulletItem}>
                    <AppIcon name="time-outline" size={16} color="#64748b" />
                    <Text style={styles.bulletText}>
                      শিফট: {(mistri.availability?.shifts || ['Full Day']).join(', ')}
                    </Text>
                  </View>
                  <View style={styles.bulletItem}>
                    <AppIcon name="calendar-outline" size={16} color="#64748b" />
                    <Text style={styles.bulletText}>
                      উপলব্ধ দিন: শনিবার থেকে শুক্রবার (সব দিন)
                    </Text>
                  </View>
                </View>
              </View>

              {/* Trust & Safety Notice */}
              <View style={styles.trustCard}>
                <AppIcon name="shield-checkmark" size={24} color="#10b981" />
                <View style={styles.trustText}>
                  <Text style={styles.trustTitle}>ভেরিফাইড ও নিরাপদ সার্ভিস</Text>
                  <Text style={styles.trustDesc}>
                    আপনার সুরক্ষার জন্য অ্যাডমিন প্যানেল থেকে ফোন কনফার্মেশনের মাধ্যমে সার্ভিসটি নিশ্চিত করা হবে।
                  </Text>
                </View>
              </View>
            </View>
          ) : (
            /* Booking Form View */
            <View style={styles.bookingForm}>
              <View style={styles.formCard}>
                <Text style={styles.formHeader}>বুকিং সংক্রান্ত তথ্য প্রদান করুন</Text>

                <Text style={styles.inputLabel}>আপনার নাম *</Text>
                <TextInput
                  style={styles.textInput}
                  value={customerName}
                  onChangeText={setCustomerName}
                  placeholder="আপনার নাম লিখুন"
                  placeholderTextColor="#94a3b8"
                />

                <Text style={styles.inputLabel}>মোবাইল নম্বর *</Text>
                <TextInput
                  style={styles.textInput}
                  value={customerPhone}
                  onChangeText={setCustomerPhone}
                  placeholder="০১XXXXXXXXX"
                  keyboardType="phone-pad"
                  placeholderTextColor="#94a3b8"
                />

                <Text style={styles.inputLabel}>কাজের ঠিকানা বা এলাকা *</Text>
                <TextInput
                  style={styles.textInput}
                  value={location}
                  onChangeText={setLocation}
                  placeholder="যেমন: হাউজ ১২, রোড ৪, মিরপুর ১০"
                  placeholderTextColor="#94a3b8"
                />

                <Text style={styles.inputLabel}>কাজের শিফট নির্বাচন করুন</Text>
                <View style={styles.shiftsRow}>
                  {SHIFTS.map((shift) => {
                    const isSelected = scheduledShift === shift;
                    return (
                      <TouchableOpacity
                        key={shift}
                        style={[styles.shiftChip, isSelected && styles.selectedShiftChip]}
                        onPress={() => setScheduledShift(shift)}
                        activeOpacity={0.8}
                      >
                        <Text style={[styles.shiftChipText, isSelected && styles.selectedShiftChipText]}>
                          {shift.split('(')[0]}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <Text style={styles.inputLabel}>কাজের তারিখ</Text>
                <TextInput
                  style={styles.textInput}
                  value={scheduledDate}
                  onChangeText={setScheduledDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#94a3b8"
                />

                <Text style={styles.inputLabel}>কাজের বিস্তারিত বিবরণ (ঐচ্ছিক)</Text>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  value={workDescription}
                  onChangeText={setWorkDescription}
                  placeholder="কী কী কাজ করাতে চান সংক্ষেপে লিখুন..."
                  multiline
                  numberOfLines={3}
                  placeholderTextColor="#94a3b8"
                />
              </View>
            </View>
          )}
        </ScrollView>

        {/* Bottom Action Footer */}
        <View
          style={[
            styles.footerBar,
            {
              paddingBottom: keyboardHeight > 0 ? 12 : Math.max(insets.bottom + 8, Platform.OS === 'android' ? 36 : 18),
            },
          ]}
        >
          {!isHiring ? (
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={handleStartBooking}
              activeOpacity={0.8}
            >
              <AppIcon name="calendar-outline" size={18} color="#ffffff" />
              <Text style={styles.actionBtnText}>এই মিস্ত্রিকে বুক করুন</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.formBtnRow}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setIsHiring(false)}
                activeOpacity={0.8}
                disabled={loading}
              >
                <Text style={styles.cancelBtnText}>ফিরে যান</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.submitBtn}
                onPress={handleHireSubmit}
                activeOpacity={0.8}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <>
                    <AppIcon name="checkmark-sharp" size={18} color="#ffffff" />
                    <Text style={styles.actionBtnText}>বুকিং জমা দিন</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 14,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0f172a',
  },
  scrollArea: {
    flex: 1,
    padding: 16,
  },
  profileHero: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 18,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    marginBottom: 14,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
  },
  avatarFallback: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroText: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
  },
  heroCategory: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.primaryDark,
    marginTop: 2,
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  heroLocation: {
    fontSize: 12,
    color: '#64748b',
  },
  distanceBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 8,
    marginTop: 14,
  },
  distanceBannerText: {
    fontSize: 12,
    fontWeight: '700',
    color: THEME.primaryDark,
    flex: 1,
  },
  statsGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  statBox: {
    alignItems: 'center',
  },
  statVal: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
  },
  statLbl: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#e2e8f0',
  },
  pricingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ecfdf5',
    borderWidth: 1.5,
    borderColor: '#a7f3d0',
    padding: 16,
    borderRadius: 16,
    marginBottom: 14,
  },
  pricingTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#065f46',
  },
  pricingSub: {
    fontSize: 11,
    color: '#047857',
    marginTop: 2,
  },
  priceAmount: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0A5C36',
  },
  infoCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  sectionHeader: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 10,
  },
  bioText: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 20,
  },
  skillsWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 6,
  },
  skillChipText: {
    fontSize: 12,
    color: THEME.primaryDark,
    fontWeight: '600',
  },
  bulletList: {
    gap: 8,
  },
  bulletItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bulletText: {
    fontSize: 13,
    color: '#334155',
  },
  trustCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    padding: 14,
    borderRadius: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: '#a7f3d0',
    marginBottom: 20,
  },
  trustText: {
    flex: 1,
  },
  trustTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#065f46',
  },
  trustDesc: {
    fontSize: 11,
    color: '#047857',
    marginTop: 2,
    lineHeight: 16,
  },
  formCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  formHeader: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
    marginTop: 10,
    marginBottom: 6,
  },
  textInput: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0f172a',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  shiftsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  shiftChip: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  selectedShiftChip: {
    backgroundColor: THEME.primary,
  },
  shiftChipText: {
    fontSize: 12,
    color: '#334155',
    fontWeight: '600',
  },
  selectedShiftChipText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  footerBar: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.primary,
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
  },
  actionBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#ffffff',
  },
  formBtnRow: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  cancelBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#475569',
  },
  submitBtn: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.primary,
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
  },
});
