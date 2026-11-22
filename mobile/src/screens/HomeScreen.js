import React, { useState, useEffect, useRef } from 'react';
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
  useWindowDimensions,
  Animated,
} from 'react-native';
import AppIcon from '../components/AppIcon';
import DatePickerModal from '../components/DatePickerModal';
import { THEME, CATEGORIES } from '../config';
import MistriCard from '../components/MistriCard';
import { apiRequest } from '../services/api';
import { getCoordinatesForArea } from '../services/locationService';

// 6 Top Popular Services in 3-Column spacious grid with professional vector icons
const QUICK_SERVICES = [
  { name: 'Raj Mistri', label: 'রাজ মিস্ত্রি', icon: 'masonry', bg: '#ecfdf5', color: '#0A5C36' },
  { name: 'Pipe Mistri', label: 'প্লাম্বার', icon: 'plumbing', bg: '#eff6ff', color: '#1d4ed8' },
  { name: 'Electric Mistri', label: 'ইলেকট্রিশিয়ান', icon: 'flash', bg: '#fef3c7', color: '#d97706' },
  { name: 'Kath Mistri', label: 'কাঠ মিস্ত্রি', icon: 'saw', bg: '#fdf2f8', color: '#db2777' },
  { name: 'Painter Mistri', label: 'রঙ মিস্ত্রি', icon: 'paint-roller', bg: '#f5f3ff', color: '#7c3aed' },
  { name: 'AC Mistri', label: 'এসি ও ফ্রিজ', icon: 'snow', bg: '#e0f2fe', color: '#0284c7' },
];

// Fluid Apple-style spring press component for satisfying tactile feedback
function AnimatedPressable({ children, onPress, style }) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.94,
      useNativeDriver: true,
      speed: 30,
      bounciness: 4,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 30,
      bounciness: 4,
    }).start();
  };

  return (
    <Animated.View style={[{ flex: 1, transform: [{ scale }] }]}>
      <TouchableOpacity
        activeOpacity={0.82}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onPress}
        style={[styles.threeColCard, style]}
      >
        {children}
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function HomeScreen({
  userCoords,
  onOpenMistriDetail,
  onOpenBooking,
  onUseGPS,
  isDetectingGPS,
}) {
  const { width } = useWindowDimensions();

  // Responsive calculations: feature cards take 2 columns with 10px gap
  const featureCardWidth = Math.floor((width - 32 - 10) / 2);

  // Search inputs
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [locationInput, setLocationInput] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // When GPS coordinates change, set friendly indicator
  useEffect(() => {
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
      const isGpsActive =
        Boolean(userCoords) &&
        (areaQuery.includes('GPS') ||
          areaQuery.includes('জিপিএস') ||
          areaQuery.includes('বর্তমান') ||
          !areaQuery);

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

  const selectedCategoryObj =
    CATEGORIES.find((c) => c.name === selectedCategory) || CATEGORIES[0];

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
      {/* 1. COMPACT HERO & SEARCH CARD */}
      <View style={styles.heroWrapper}>
        <View style={styles.heroTextRow}>
          <Text style={styles.heroTitle}>আপনার এলাকায় বিশ্বস্ত কারিগর</Text>
          <Text style={styles.heroSubtitle}>যাচাইকৃত মিস্ত্রি • সরাসরি কল ও নিশ্চিত সেবা</Text>
        </View>

        {/* Clean, Modern Floating Search Card */}
        <View style={styles.searchCard}>
          {/* Row 1: Unified Category Selector with Vector Icon */}
          <TouchableOpacity
            style={styles.categoryPickerRow}
            onPress={() => setShowCategoryModal(true)}
            activeOpacity={0.75}
          >
            <View style={styles.catEmojiWrap}>
              <AppIcon name={selectedCategoryObj.icon || 'apps'} size={17} color={THEME.primary} />
            </View>
            <View style={styles.catTextWrap}>
              <Text style={styles.catSmallLabel}>পেশা / ক্যাটাগরি</Text>
              <Text style={styles.catSelectedText} numberOfLines={1}>
                {selectedCategoryObj.label}
              </Text>
            </View>
            <View style={styles.changeCategoryBadge}>
              <Text style={styles.changeCategoryText}>বাছাই</Text>
              <AppIcon name="chevron-down" size={11} color={THEME.primary} />
            </View>
          </TouchableOpacity>

          {/* Row 2: Location Input with Full Width & Dedicated GPS Action Pill */}
          <View style={styles.searchLocationRow}>
            <View style={styles.locationIconWrap}>
              <AppIcon name="location" size={16} color={THEME.primary} />
            </View>
            <TextInput
              style={styles.searchLocationInput}
              placeholder="সার্ভিসের এলাকা বা জেলা (যেমন: মিরপুর, ঢাকা)..."
              placeholderTextColor="#94a3b8"
              value={locationInput}
              onChangeText={setLocationInput}
            />
            <TouchableOpacity
              onPress={onUseGPS}
              style={[styles.gpsActionBtn, userCoords && styles.gpsActionBtnActive]}
              disabled={isDetectingGPS}
              activeOpacity={0.75}
            >
              <AppIcon
                name="navigate"
                size={12}
                color={userCoords ? '#ffffff' : THEME.primary}
              />
              <Text style={[styles.gpsActionText, userCoords && styles.gpsActionTextActive]}>
                {isDetectingGPS ? '...' : userCoords ? 'GPS সক্রিয়' : 'জিপিএস'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Row 3: Frictionless Booking Timing (Urgent vs Optional Calendar) */}
          <View style={styles.timingChipsRow}>
            <TouchableOpacity
              style={[styles.timingChip, !scheduledDate && styles.timingChipActive]}
              onPress={() => setScheduledDate('')}
              activeOpacity={0.8}
            >
              <AppIcon name="flash" size={12} color={!scheduledDate ? '#ffffff' : THEME.primary} />
              <Text style={[styles.timingChipText, !scheduledDate && styles.timingChipTextActive]}>
                জরুরি / আজই সেবা
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.timingChip, !!scheduledDate && styles.timingChipActive]}
              onPress={() => setShowDatePicker(true)}
              activeOpacity={0.8}
            >
              <AppIcon name="calendar-outline" size={13} color={!!scheduledDate ? '#ffffff' : '#64748b'} />
              <Text style={[styles.timingChipText, !!scheduledDate && styles.timingChipTextActive]} numberOfLines={1}>
                {scheduledDate ? `তারিখ: ${scheduledDate}` : 'নির্দিষ্ট তারিখ (ঐচ্ছিক)'}
              </Text>
              {scheduledDate ? (
                <TouchableOpacity onPress={() => setScheduledDate('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <AppIcon name="close-circle" size={13} color="#ffffff" />
                </TouchableOpacity>
              ) : null}
            </TouchableOpacity>
          </View>

          {/* Row 4: Primary CTA Action Button */}
          <TouchableOpacity
            style={styles.searchSubmitBtn}
            onPress={() => executeSearch()}
            activeOpacity={0.85}
          >
            <AppIcon name="search" size={17} color="#ffffff" />
            <Text style={styles.searchSubmitText}>কারিগর খুঁজুন</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 2. SEARCH RESULTS (Shown when search is active) */}
      {hasSearched ? (
        <View style={styles.resultsSection}>
          <View style={styles.resultsHeader}>
            <View>
              <Text style={styles.resultsTitle}>অনুসন্ধান ফলাফল</Text>
              <Text style={styles.resultsSubtitle}>
                {mistris.length > 0
                  ? `${mistris.length} জন দক্ষ কারিগর উপলব্ধ`
                  : 'কোনো কারিগর মেলেনি'}
              </Text>
            </View>
            <TouchableOpacity style={styles.clearSearchBtn} onPress={handleResetSearch}>
              <AppIcon name="close-circle" size={14} color="#64748b" />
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
                    onPress={() => executeSearch(null, false, opt.key)}
                  >
                    <AppIcon
                      name={opt.icon}
                      size={12}
                      color={isSelected ? '#ffffff' : '#64748b'}
                    />
                    <Text
                      style={[
                        styles.sortPillText,
                        isSelected && styles.selectedSortPillText,
                      ]}
                    >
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
              <AppIcon name="search" size={38} color="#94a3b8" />
              <Text style={styles.noResultsTitle}>
                এই ক্যাটাগরি বা এলাকায় কোনো কারিগর পাওয়া যায়নি
              </Text>
              <Text style={styles.noResultsSubtitle}>
                অন্য এলাকা বা "সকল পেশা" নির্বাচন করে পুনরায় সার্চ করুন।
              </Text>
            </View>
          )}
        </View>
      ) : (
        /* 3. SHOWCASE SECTION (Compact, Professional & Elegant) */
        <View style={styles.showcaseSection}>
          {/* Section: জনপ্রিয় সেবা সমূহ (Clean, Light-Themed 3-Column Grid with Vector Icons) */}
          <View style={styles.popularCategoryCard}>
            <View style={styles.popularCategoryHeader}>
              <View style={styles.popularHeaderTitleWrap}>
                <View style={styles.popularHeaderDot} />
                <Text style={styles.popularCategoryTitle}>জনপ্রিয় ক্যাটাগরি</Text>
              </View>
              <TouchableOpacity
                style={styles.seeAllCategoriesBtn}
                onPress={() => setShowCategoryModal(true)}
                activeOpacity={0.75}
              >
                <Text style={styles.seeAllCategoriesText}>সকল পেশা</Text>
                <AppIcon name="arrow-forward" size={12} color={THEME.primary} />
              </TouchableOpacity>
            </View>

            {/* 2 Rows of 3 Spacious Cards with Vector Icons */}
            <View style={styles.threeColGrid}>
              <View style={styles.threeColRow}>
                {QUICK_SERVICES.slice(0, 3).map((srv) => (
                  <AnimatedPressable
                    key={srv.name}
                    onPress={() => {
                      setSelectedCategory(srv.name);
                      executeSearch(srv.name);
                    }}
                  >
                    <View style={[styles.threeColIconBadge, { backgroundColor: srv.bg }]}>
                      <AppIcon name={srv.icon} size={22} color={srv.color} />
                    </View>
                    <Text style={styles.threeColLabel} numberOfLines={1}>
                      {srv.label}
                    </Text>
                  </AnimatedPressable>
                ))}
              </View>

              <View style={[styles.threeColRow, { marginTop: 10 }]}>
                {QUICK_SERVICES.slice(3, 6).map((srv) => (
                  <AnimatedPressable
                    key={srv.name}
                    onPress={() => {
                      setSelectedCategory(srv.name);
                      executeSearch(srv.name);
                    }}
                  >
                    <View style={[styles.threeColIconBadge, { backgroundColor: srv.bg }]}>
                      <AppIcon name={srv.icon} size={22} color={srv.color} />
                    </View>
                    <Text style={styles.threeColLabel} numberOfLines={1}>
                      {srv.label}
                    </Text>
                  </AnimatedPressable>
                ))}
              </View>
            </View>
          </View>

          {/* Section: কেন Mistri Q বেছে নেবেন? (Compact 2x2 Micro-Grid) */}
          <View style={styles.whySectionWrap}>
            <Text style={styles.sectionHeading}>কেন Mistri Q বেছে নেবেন?</Text>

            <View style={styles.featureGrid}>
              {/* Feature 1 */}
              <View style={[styles.featureCard, { width: featureCardWidth }]}>
                <View style={[styles.fIconBox, { backgroundColor: '#ecfdf5' }]}>
                  <AppIcon name="shield-checkmark" size={17} color="#059669" />
                </View>
                <Text style={styles.fTitle}>১০০% যাচাইকৃত</Text>
                <Text style={styles.fDesc}>দক্ষ ও অভিজ্ঞ কারিগর</Text>
              </View>

              {/* Feature 2 */}
              <View style={[styles.featureCard, { width: featureCardWidth }]}>
                <View style={[styles.fIconBox, { backgroundColor: '#eff6ff' }]}>
                  <AppIcon name="call" size={16} color="#0284c7" />
                </View>
                <Text style={styles.fTitle}>সরাসরি বুকিং</Text>
                <Text style={styles.fDesc}>কোনো মধ্যস্বত্বভোগী নেই</Text>
              </View>

              {/* Feature 3 */}
              <View style={[styles.featureCard, { width: featureCardWidth }]}>
                <View style={[styles.fIconBox, { backgroundColor: '#f5f3ff' }]}>
                  <AppIcon name="flash" size={16} color="#7c3aed" />
                </View>
                <Text style={styles.fTitle}>দ্রুত সেবা</Text>
                <Text style={styles.fDesc}>৬৪ জেলায় সার্বক্ষণিক</Text>
              </View>

              {/* Feature 4 */}
              <View style={[styles.featureCard, { width: featureCardWidth }]}>
                <View style={[styles.fIconBox, { backgroundColor: '#fffbeb' }]}>
                  <AppIcon name="people" size={16} color="#d97706" />
                </View>
                <Text style={styles.fTitle}>সর্দার নেটওয়ার্ক</Text>
                <Text style={styles.fDesc}>বড় কাজে দলগত সাপোর্ট</Text>
              </View>
            </View>
          </View>

          {/* Trust Footer Strip */}
          <View style={styles.trustStrip}>
            <View style={styles.trustItem}>
              <AppIcon name="checkmark-circle" size={14} color="#059669" />
              <Text style={styles.trustItemText}>অ্যাডমিন ভেরিফাইড</Text>
            </View>
            <View style={styles.trustDot} />
            <View style={styles.trustItem}>
              <AppIcon name="cash-outline" size={14} color="#059669" />
              <Text style={styles.trustItemText}>স্বচ্ছ পারিশ্রমিক</Text>
            </View>
            <View style={styles.trustDot} />
            <View style={styles.trustItem}>
              <AppIcon name="shield-outline" size={14} color="#059669" />
              <Text style={styles.trustItemText}>নিরাপদ সেবা</Text>
            </View>
          </View>
        </View>
      )}

      {/* Category Dropdown Modal */}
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
              <TouchableOpacity
                onPress={() => setShowCategoryModal(false)}
                style={styles.catModalClose}
              >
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
                    <View style={[styles.catModalIconWrap, isSelected && styles.catModalIconWrapSelected]}>
                      <AppIcon name={cat.icon || 'apps'} size={18} color={isSelected ? THEME.primary : '#64748b'} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.catOptionLabel,
                          isSelected && styles.selectedCatOptionLabel,
                        ]}
                      >
                        {cat.label}
                      </Text>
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

      <View style={{ height: 30 }} />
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
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#dcfce7',
  },
  heroTextRow: {
    marginBottom: 8,
  },
  heroTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: -0.3,
  },
  heroSubtitle: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
    fontWeight: '500',
  },
  searchCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 10,
    elevation: 3,
    shadowColor: '#0A5C36',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  categoryPickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    paddingVertical: 7,
    paddingHorizontal: 9,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 8,
  },
  catEmojiWrap: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#ecfdf5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  catTextWrap: {
    flex: 1,
    paddingHorizontal: 8,
  },
  catSmallLabel: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#94a3b8',
  },
  catSelectedText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  changeCategoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 3,
  },
  changeCategoryText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: THEME.primaryDark,
  },
  searchLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginBottom: 8,
    gap: 6,
  },
  locationIconWrap: {
    width: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchLocationInput: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
    color: '#0f172a',
    padding: 0,
    margin: 0,
  },
  gpsActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    gap: 4,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  gpsActionBtnActive: {
    backgroundColor: THEME.primary,
    borderColor: THEME.primary,
  },
  gpsActionText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: THEME.primaryDark,
  },
  gpsActionTextActive: {
    color: '#ffffff',
  },
  timingChipsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  timingChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8fafc',
    paddingVertical: 7,
    paddingHorizontal: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 4,
  },
  timingChipActive: {
    backgroundColor: '#ecfdf5',
    borderColor: '#86efac',
  },
  timingChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  timingChipTextActive: {
    color: THEME.primaryDark,
    fontWeight: '800',
  },
  searchSubmitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.primary,
    paddingVertical: 11,
    borderRadius: 12,
    gap: 6,
    elevation: 3,
    shadowColor: THEME.primaryDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  searchSubmitText: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#ffffff',
  },
  showcaseSection: {
    paddingTop: 12,
    paddingBottom: 20,
    width: '100%',
  },
  popularCategoryCard: {
    marginHorizontal: 14,
    borderRadius: 16,
    padding: 14,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#f1f5f9',
    elevation: 2,
    shadowColor: '#64748b',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    marginBottom: 16,
  },
  popularCategoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  popularHeaderTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  popularHeaderDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: THEME.primary,
  },
  popularCategoryTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#0f172a',
    letterSpacing: -0.2,
  },
  seeAllCategoriesBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 9,
    paddingVertical: 4.5,
    borderRadius: 12,
    gap: 3,
  },
  seeAllCategoriesText: {
    fontSize: 11,
    fontWeight: '800',
    color: THEME.primaryDark,
  },
  threeColGrid: {
    width: '100%',
  },
  threeColRow: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
    alignItems: 'center',
  },
  threeColCard: {
    width: '100%',
    height: 82,
    backgroundColor: '#ffffff',
    borderRadius: 13,
    paddingVertical: 8,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#f1f5f9',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
  },
  threeColIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 5,
  },
  threeColLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1e293b',
    textAlign: 'center',
  },
  whySectionWrap: {
    paddingHorizontal: 16,
    marginBottom: 18,
  },
  featureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 10,
  },
  featureCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
  },
  fIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  fTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  fDesc: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
    fontWeight: '500',
  },
  trustStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#ecfdf5',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: '#d1fae5',
    marginHorizontal: 16,
  },
  trustItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trustItemText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#047857',
  },
  trustDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#10b981',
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
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
  },
  resultsSubtitle: {
    fontSize: 12,
    color: '#64748b',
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
    color: '#64748b',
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
    color: '#64748b',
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
    color: '#0f172a',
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
  catModalIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  catModalIconWrapSelected: {
    backgroundColor: '#ecfdf5',
  },
  },
  catOptionLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
  },
  selectedCatOptionLabel: {
    color: THEME.primary,
  },
});
