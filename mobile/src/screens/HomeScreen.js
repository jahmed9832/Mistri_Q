import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Modal,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import AppIcon from '../components/AppIcon';
import DatePickerModal from '../components/DatePickerModal';
import { THEME, CATEGORIES } from '../config';
import MistriCard from '../components/MistriCard';
import { apiRequest } from '../services/api';
import { getCoordinatesForArea } from '../services/locationService';

export default function HomeScreen({
  userCoords,
  onOpenMistriDetail,
  onOpenBooking,
  onUseGPS,
  isDetectingGPS,
}) {
  // Search inputs
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [locationInput, setLocationInput] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // When GPS coordinates change, set friendly indicator
  React.useEffect(() => {
    if (userCoords && !locationInput) {
      setLocationInput('📍 বর্তমান জিপিএস লোকেশন');
    }
  }, [userCoords]);

  // Results state
  const [hasSearched, setHasSearched] = useState(false);
  const [mistris, setMistris] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [sortBy, setSortBy] = useState('nearest');

  const executeSearch = async (categoryOverride = null, isPull = false, sortOverride = null) => {
    const catToUse = categoryOverride !== null ? categoryOverride : selectedCategory;
    if (categoryOverride !== null) {
      setSelectedCategory(categoryOverride);
    }
    const sortToUse = sortOverride !== null ? sortOverride : sortBy;
    if (sortOverride !== null) {
      setSortBy(sortOverride);
    }

    try {
      if (isPull) setRefreshing(true);
      else setLoading(true);
      setHasSearched(true);

      const params = new URLSearchParams();
      if (catToUse && catToUse !== 'All') {
        params.append('category', catToUse);
      }

      const areaQuery = locationInput.trim();
      const isGpsActive = Boolean(userCoords) && (areaQuery.includes('GPS') || areaQuery.includes('জিপিএস') || areaQuery.includes('বর্তমান') || !areaQuery);

      if (areaQuery && !isGpsActive) {
        params.append('area', areaQuery);
      }

      if (scheduledDate.trim()) {
        params.append('date', scheduledDate.trim());
      }

      // Geo coordinates for nearest calculation
      let lat = isGpsActive ? userCoords?.lat : null;
      let lng = isGpsActive ? userCoords?.lng : null;

      if (!lat || !lng) {
        if (areaQuery && !isGpsActive) {
          const areaCoords = getCoordinatesForArea(areaQuery);
          if (areaCoords) {
            lat = areaCoords.lat;
            lng = areaCoords.lng;
          }
        } else if (userCoords?.lat && userCoords?.lng) {
          lat = userCoords.lat;
          lng = userCoords.lng;
        }
      }

      if (lat && lng) {
        params.append('userLat', lat);
        params.append('userLng', lng);
      }

      params.append('sort', sortToUse);

      const data = await apiRequest(`/api/mistris?${params.toString()}`);
      setMistris(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Search mistris error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleResetSearch = () => {
    setHasSearched(false);
    setMistris([]);
    setSelectedCategory('All');
    setLocationInput('');
    setScheduledDate('');
  };

  const selectedCategoryObj = CATEGORIES.find((c) => c.name === selectedCategory) || CATEGORIES[0];

  const sortOptions = [
    { key: 'nearest', label: 'নিকটতম', icon: 'navigate' },
    { key: 'highest_rated', label: 'সেরা রেটিং', icon: 'star' },
    { key: 'experience', label: 'অভিজ্ঞতা', icon: 'ribbon' },
    { key: 'price_asc', label: 'কম মজুরি', icon: 'cash' },
  ];

  return (
    <ScrollView
      style={styles.mainContainer}
      showsVerticalScrollIndicator={false}
      refreshControl={
        hasSearched ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => executeSearch(null, true)}
            colors={[THEME.primary]}
            tintColor={THEME.primary}
          />
        ) : undefined
      }
    >
      {/* 1. HERO SEARCH SECTION (Clean, Minimalist & Focused) */}
      <View style={styles.heroWrapper}>
        <View style={styles.trustPill}>
          <View style={styles.trustDot} />
          <Text style={styles.trustPillText}>100% যাচাইকৃত ও বিশ্বস্ত কারিগর সেবা — সমগ্র বাংলাদেশ</Text>
        </View>

        <Text style={styles.heroTitle}>
          আপনার এলাকায় বিশ্বস্ত <Text style={styles.heroHighlight}>কারিগর ও মিস্ত্রি</Text> খুঁজুন
        </Text>

        <Text style={styles.heroSubtitle}>
          রাজ মিস্ত্রি, কাঠ মিস্ত্রি, প্লাম্বার বা ইলেকট্রিশিয়ান — রেটিং, অভিজ্ঞতা ও দূরত্ব অনুযায়ী সরাসরি ফোন করে হায়ার করুন।
        </Text>

        {/* Clean Unified Search Card */}
        <View style={styles.searchCard}>
          {/* Dropdown Menu Trigger for Category */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldHeaderLabel}>পেশা / ক্যাটাগরি</Text>
            <TouchableOpacity
              style={styles.dropdownBtn}
              onPress={() => setShowCategoryModal(true)}
              activeOpacity={0.8}
            >
              <View style={styles.dropdownLeft}>
                <AppIcon name="layers" size={17} color={THEME.primary} />
                <Text style={styles.dropdownText} numberOfLines={1}>
                  {selectedCategoryObj.symbol} {selectedCategoryObj.label}
                </Text>
              </View>
              <AppIcon name="chevron-down" size={15} color={THEME.textMuted} />
            </TouchableOpacity>
          </View>

          {/* Location Input with GPS button */}
          <View style={styles.fieldBlock}>
            <View style={styles.labelRow}>
              <Text style={styles.fieldHeaderLabel}>সার্ভিসের অবস্থান / জেলা</Text>
              <TouchableOpacity
                style={[styles.gpsBadge, userCoords && styles.gpsBadgeActive]}
                onPress={onUseGPS}
                disabled={isDetectingGPS}
                activeOpacity={0.7}
              >
                <AppIcon
                  name="navigate"
                  size={12}
                  color={userCoords ? '#ffffff' : THEME.primary}
                />
                <Text style={[styles.gpsBadgeText, userCoords && styles.gpsBadgeTextActive]}>
                  {userCoords ? 'GPS সেট' : isDetectingGPS ? 'লোড হচ্ছে...' : 'আমার লোকেশন'}
                </Text>
              </TouchableOpacity>
            </View>
            <View style={styles.inputContainer}>
              <AppIcon name="location" size={16} color={THEME.primary} />
              <TextInput
                style={styles.textInput}
                placeholder="জেলা, শহর বা থানা (যেমন: মিরপুর, ঢাকা)"
                placeholderTextColor="#94a3b8"
                value={locationInput}
                onChangeText={setLocationInput}
              />
            </View>
          </View>

          {/* Work Date (Calendar Picker Trigger) */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldHeaderLabel}>কাজের তারিখ (ঐচ্ছিক)</Text>
            <TouchableOpacity
              style={styles.dropdownBtn}
              onPress={() => setShowDatePicker(true)}
              activeOpacity={0.8}
            >
              <View style={styles.dropdownLeft}>
                <AppIcon name="calendar" size={17} color={THEME.primary} />
                <Text
                  style={[
                    styles.dropdownText,
                    !scheduledDate && { color: '#94a3b8', fontWeight: '500' },
                  ]}
                  numberOfLines={1}
                >
                  {scheduledDate ? `📅 ${scheduledDate}` : 'ক্যালেন্ডার থেকে দিন নির্বাচন করুন'}
                </Text>
              </View>
              {scheduledDate ? (
                <TouchableOpacity
                  onPress={(e) => {
                    e.stopPropagation();
                    setScheduledDate('');
                  }}
                  style={{ padding: 4 }}
                >
                  <AppIcon name="close" size={15} color="#94a3b8" />
                </TouchableOpacity>
              ) : (
                <AppIcon name="chevron-down" size={15} color={THEME.textMuted} />
              )}
            </TouchableOpacity>
          </View>

          {/* Search Button */}
          <TouchableOpacity
            style={styles.searchSubmitBtn}
            onPress={() => executeSearch()}
            activeOpacity={0.85}
          >
            <AppIcon name="search" size={17} color="#ffffff" />
            <Text style={styles.searchSubmitText}>কারিগর খুঁজুন</Text>
          </TouchableOpacity>

          <Text style={styles.footerNote}>
            • সমগ্র বাংলাদেশে ৬৪টি জেলার যে-কোনো স্থান থেকে সরাসরি কল দিয়ে মিস্ত্রি বুকিং করুন। কোনো মধ্যস্বত্বভোগী বা লুকানো ফি নেই।
          </Text>
        </View>
      </View>

      {/* 2. SEARCH RESULTS (Appears ONLY after searching) */}
      {hasSearched ? (
        <View style={styles.resultsSection}>
          <View style={styles.resultsHeader}>
            <View>
              <Text style={styles.resultsTitle}>অনুসন্ধান ফলাফল</Text>
              <Text style={styles.resultsSubtitle}>
                {mistris.length > 0 ? `${mistris.length} জন কারিগর পাওয়া গেছে` : 'কোনো কারিগর মেলেনি'}
              </Text>
            </View>
            <TouchableOpacity style={styles.clearSearchBtn} onPress={handleResetSearch}>
              <AppIcon name="close-circle" size={15} color={THEME.textMuted} />
              <Text style={styles.clearSearchText}>সার্চ মুছুন</Text>
            </TouchableOpacity>
          </View>

          {/* Sort Pills */}
          {mistris.length > 0 && (
            <View style={styles.sortPillsRow}>
              {sortOptions.map((opt) => {
                const isSelected = sortBy === opt.key;
                return (
                  <TouchableOpacity
                    key={opt.key}
                    style={[styles.sortPill, isSelected && styles.selectedSortPill]}
                    onPress={() => {
                      executeSearch(null, false, opt.key);
                    }}
                  >
                    <AppIcon
                      name={opt.icon}
                      size={12}
                      color={isSelected ? '#ffffff' : THEME.textSecondary}
                    />
                    <Text style={[styles.sortPillText, isSelected && styles.selectedSortPillText]}>
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={THEME.primary} />
              <Text style={styles.loadingText}>নিকটতম কারিগর খোঁজা হচ্ছে...</Text>
            </View>
          ) : mistris.length > 0 ? (
            mistris.map((item) => (
              <MistriCard
                key={item._id}
                mistri={item}
                onSelect={onOpenMistriDetail}
                onBookNow={onOpenBooking}
              />
            ))
          ) : (
            <View style={styles.noResultsBox}>
              <AppIcon name="search" size={40} color="#94a3b8" />
              <Text style={styles.noResultsTitle}>এই ক্যাটাগরি বা এলাকায় কোনো মিস্ত্রি পাওয়া যায়নি</Text>
              <Text style={styles.noResultsSubtitle}>অন্য এলাকা বা "সকল পেশা" নির্বাচন করে পুনরায় সার্চ করুন।</Text>
            </View>
          )}
        </View>
      ) : (
        /* 3. SHOWCASE (Default Clean Page - No Giant Card Clutter!) */
        <View style={styles.showcaseSection}>
          {/* Quick Categories Bar (Horizontal Pills instead of giant cards) */}
          <View style={styles.quickCatHeader}>
            <Text style={styles.quickCatTitle}>জনপ্রিয় পেশাসমূহ:</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickPillsList}>
            {CATEGORIES.filter((c) => c.name !== 'All').map((cat) => (
              <TouchableOpacity
                key={cat.name}
                style={styles.quickPill}
                onPress={() => {
                  setSelectedCategory(cat.name);
                  executeSearch(cat.name);
                }}
                activeOpacity={0.75}
              >
                <Text style={styles.quickPillSymbol}>{cat.symbol}</Text>
                <Text style={styles.quickPillLabel}>{cat.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Section: কেন Mistri_Q বেছে নেবেন? (Exact Replica of Image 2) */}
          <View style={styles.whySection}>
            <View style={styles.whyHeader}>
              <View style={styles.whyTag}>
                <Text style={styles.whyTagText}>✨ কোয়ালিটির অঙ্গীকার</Text>
              </View>
              <Text style={styles.whyHeading}>
                কেন <Text style={{ color: THEME.primary }}>Mistri_Q</Text> বেছে নেবেন?
              </Text>
              <Text style={styles.whySub}>
                আমাদের প্ল্যাটফর্মের মূল ভিত্তি হলো কাজের সর্বোচ্চ কোয়ালিটি, স্বচ্ছ পারিশ্রমিক ও বিশ্বস্ত কারিগর নিশ্চিত করা।
              </Text>
            </View>

            {/* 4 Clean Feature Cards */}
            <View style={styles.featuresCol}>
              {/* Feature 1 */}
              <View style={styles.compactFeatureCard}>
                <View style={[styles.fIconBox, { backgroundColor: '#10B981' }]}>
                  <AppIcon name="checkmark" size={16} color="#ffffff" />
                </View>
                <View style={styles.fContent}>
                  <View style={styles.fTitleRow}>
                    <Text style={styles.fTitle}>১০০% যাচাইকৃত কারিগর</Text>
                    <View style={[styles.fBadge, { backgroundColor: '#ecfdf5' }]}>
                      <Text style={[styles.fBadgeText, { color: '#059669' }]}>যাচাইকৃত দক্ষতা</Text>
                    </View>
                  </View>
                  <Text style={styles.fDesc}>
                    প্রতিটি রাজ মিস্ত্রি, কাঠ মিস্ত্রি ও টেকনিশিয়ানের কাজের বাস্তব দক্ষতা, পূর্ব অভিজ্ঞতা ও সততা নিখুঁতভাবে যাচাইকৃত।
                  </Text>
                  <Text style={styles.fBullet}>✓ সরাসরি কাজের অতীত রেকর্ড ও রেটিং</Text>
                </View>
              </View>

              {/* Feature 2 */}
              <View style={styles.compactFeatureCard}>
                <View style={[styles.fIconBox, { backgroundColor: '#0284c7' }]}>
                  <AppIcon name="call" size={15} color="#ffffff" />
                </View>
                <View style={styles.fContent}>
                  <View style={styles.fTitleRow}>
                    <Text style={styles.fTitle}>অ্যাডমিন মধ্যস্থতায় নিশ্চিত হায়ার</Text>
                    <View style={[styles.fBadge, { backgroundColor: '#f0f9ff' }]}>
                      <Text style={[styles.fBadgeText, { color: '#0284c7' }]}>নিরাপদ বুকিং</Text>
                    </View>
                  </View>
                  <Text style={styles.fDesc}>
                    হায়ার বাটনে চাপলে আবেদন অপেক্ষমাণ তালিকায় জমা হয়। অ্যাডমিন টিম উভয় পক্ষের সুবিধা মিলিয়ে কাজ নিশ্চিত করে।
                  </Text>
                  <Text style={styles.fBullet}>✓ গ্রাহক ও কারিগরের সর্বোচ্চ নিরাপত্তা</Text>
                </View>
              </View>

              {/* Feature 3 */}
              <View style={styles.compactFeatureCard}>
                <View style={[styles.fIconBox, { backgroundColor: '#8b5cf6' }]}>
                  <AppIcon name="paper-plane" size={14} color="#ffffff" />
                </View>
                <View style={styles.fContent}>
                  <View style={styles.fTitleRow}>
                    <Text style={styles.fTitle}>সারাদেশে দ্রুত সেবা</Text>
                    <View style={[styles.fBadge, { backgroundColor: '#f5f3ff' }]}>
                      <Text style={[styles.fBadgeText, { color: '#7c3aed' }]}>৬৪ জেলায় সেবা</Text>
                    </View>
                  </View>
                  <Text style={styles.fDesc}>
                    ঢাকা, চট্টগ্রামসহ সমগ্র বাংলাদেশের যেকোনো জেলা বা উপজেলা থেকে আপনার নিকটবর্তী উপলব্ধ দক্ষ কারিগর বুক করতে পারেন।
                  </Text>
                  <Text style={styles.fBullet}>✓ তাৎক্ষণিক কল ও শিডিউলিং সুবিধা</Text>
                </View>
              </View>

              {/* Feature 4 */}
              <View style={styles.compactFeatureCard}>
                <View style={[styles.fIconBox, { backgroundColor: '#f59e0b' }]}>
                  <AppIcon name="shield-checkmark" size={16} color="#ffffff" />
                </View>
                <View style={styles.fContent}>
                  <View style={styles.fTitleRow}>
                    <Text style={styles.fTitle}>কন্ট্রাক্টর ও সর্দার নেটওয়ার্ক</Text>
                    <View style={[styles.fBadge, { backgroundColor: '#fffbeb' }]}>
                      <Text style={[styles.fBadgeText, { color: '#d97706' }]}>সর্দার ও দলগত কাজ</Text>
                    </View>
                  </View>
                  <Text style={styles.fDesc}>
                    বড় কনস্ট্রাকশন বা দলগত কাজের জন্য এরিয়া সর্দার ও টিম লিডারদের মাধ্যমে একাধিক মিস্ত্রি সহজে হায়ার করা যায়।
                  </Text>
                  <Text style={styles.fBullet}>✓ বড় প্রজেক্ট ও কন্সট্রাকশন সাপোর্ট</Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      )}

      {/* Category Dropdown Modal (Clean Bottom Sheet) */}
      <Modal
        visible={showCategoryModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCategoryModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowCategoryModal(false)}
        >
          <View style={styles.catModalCard}>
            <View style={styles.catModalHeader}>
              <Text style={styles.catModalTitle}>পেশা বা ক্যাটাগরি নির্বাচন করুন</Text>
              <TouchableOpacity onPress={() => setShowCategoryModal(false)} style={styles.catModalClose}>
                <AppIcon name="close" size={18} color="#64748b" />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 380 }} showsVerticalScrollIndicator={false}>
              {CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat.name;
                return (
                  <TouchableOpacity
                    key={cat.name}
                    style={[styles.catOptionItem, isSelected && styles.selectedCatOptionItem]}
                    onPress={() => {
                      setSelectedCategory(cat.name);
                      setShowCategoryModal(false);
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.catOptionSymbol}>{cat.symbol}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.catOptionLabel, isSelected && styles.selectedCatOptionLabel]}>
                        {cat.label}
                      </Text>
                      {cat.desc ? (
                        <Text style={styles.catOptionDesc}>{cat.desc}</Text>
                      ) : null}
                    </View>
                    {isSelected && (
                      <AppIcon name="checkmark-circle" size={18} color={THEME.primary} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Date Picker Modal */}
      <DatePickerModal
        visible={showDatePicker}
        onClose={() => setShowDatePicker(false)}
        selectedDate={scheduledDate}
        onSelectDate={(d) => setScheduledDate(d)}
      />

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  heroWrapper: {
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#dcfce7',
  },
  trustPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
    gap: 6,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    marginBottom: 10,
  },
  trustDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: THEME.accent,
  },
  trustPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.primary,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0F172A',
    textAlign: 'center',
    lineHeight: 27,
    marginBottom: 6,
  },
  heroHighlight: {
    color: THEME.primary,
  },
  heroSubtitle: {
    fontSize: 12,
    color: '#475569',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 14,
    paddingHorizontal: 6,
  },
  searchCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 14,
    gap: 10,
    elevation: 3,
    shadowColor: '#0A5C36',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  fieldBlock: {
    gap: 4,
  },
  fieldHeaderLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: THEME.textSecondary,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dropdownBtn: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  dropdownLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  dropdownText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#0F172A',
    flex: 1,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
    gap: 8,
  },
  textInput: {
    flex: 1,
    fontSize: 13,
    color: '#0F172A',
    paddingVertical: 8,
  },
  gpsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF7EE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 4,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  gpsBadgeActive: {
    backgroundColor: THEME.primary,
    borderColor: THEME.primary,
  },
  gpsBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: THEME.primary,
  },
  gpsBadgeTextActive: {
    color: '#ffffff',
  },
  searchSubmitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.primary,
    paddingVertical: 13,
    borderRadius: 12,
    gap: 6,
    marginTop: 4,
    elevation: 2,
    shadowColor: THEME.primaryDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  searchSubmitText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#ffffff',
  },
  footerNote: {
    fontSize: 10.5,
    color: '#64748B',
    lineHeight: 15,
    textAlign: 'center',
    marginTop: 2,
  },
  quickCatHeader: {
    marginBottom: 8,
  },
  quickCatTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  quickPillsList: {
    gap: 8,
    paddingBottom: 6,
  },
  quickPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 5,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
  },
  quickPillSymbol: {
    fontSize: 14,
  },
  quickPillLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  showcaseSection: {
    padding: 16,
  },
  whySection: {
    marginTop: 18,
  },
  whyHeader: {
    alignItems: 'center',
    marginBottom: 14,
  },
  whyTag: {
    backgroundColor: '#EBF7EE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 6,
  },
  whyTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.primary,
  },
  whyHeading: {
    fontSize: 19,
    fontWeight: '900',
    color: '#0F172A',
    textAlign: 'center',
  },
  whySub: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 4,
    paddingHorizontal: 10,
    lineHeight: 18,
  },
  featuresCol: {
    gap: 10,
  },
  compactFeatureCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
  },
  fIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  fContent: {
    flex: 1,
  },
  fTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
  },
  fBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  fBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  fDesc: {
    fontSize: 11.5,
    color: '#475569',
    lineHeight: 16,
    marginTop: 3,
  },
  fBullet: {
    fontSize: 11,
    fontWeight: '600',
    color: THEME.primary,
    marginTop: 5,
  },
  resultsSection: {
    paddingTop: 14,
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  resultsTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
  },
  resultsSubtitle: {
    fontSize: 12,
    color: '#64748B',
  },
  clearSearchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  clearSearchText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  sortPillsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 6,
    marginBottom: 10,
  },
  sortPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 4,
  },
  selectedSortPill: {
    backgroundColor: THEME.primary,
    borderColor: THEME.primary,
  },
  sortPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  selectedSortPillText: {
    color: '#ffffff',
  },
  loadingContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 8,
    fontSize: 12,
    color: '#64748B',
  },
  noResultsBox: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  noResultsTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334155',
    textAlign: 'center',
    marginTop: 8,
  },
  noResultsSubtitle: {
    fontSize: 11.5,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 3,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  catModalCard: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 18,
    paddingBottom: 30,
    maxHeight: '80%',
  },
  catModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  catModalClose: {
    padding: 4,
    borderRadius: 14,
    backgroundColor: '#f1f5f9',
  },
  catModalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  catOptionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f8fafc',
    gap: 12,
  },
  selectedCatOptionItem: {
    backgroundColor: '#F0FDF4',
    borderRadius: 12,
  },
  catOptionSymbol: {
    fontSize: 20,
  },
  catOptionLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  catOptionDesc: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  selectedCatOptionLabel: {
    color: THEME.primary,
  },
});
