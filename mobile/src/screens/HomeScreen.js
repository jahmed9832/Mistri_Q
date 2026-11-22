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

// 8 Popular Services with subtle luxury pastel badge backgrounds
const QUICK_SERVICES = [
  { name: 'Raj Mistri', label: 'রাজ মিস্ত্রি', symbol: '🧱', bg: '#ecfdf5' },
  { name: 'Pipe Mistri', label: 'প্লাম্বার', symbol: '🔧', bg: '#eff6ff' },
  { name: 'Electric Mistri', label: 'ইলেকট্রিশিয়ান', symbol: '⚡', bg: '#fef3c7' },
  { name: 'Kath Mistri', label: 'কাঠ মিস্ত্রি', symbol: '🪚', bg: '#fdf2f8' },
  { name: 'Painter Mistri', label: 'রঙ মিস্ত্রি', symbol: '🎨', bg: '#f5f3ff' },
  { name: 'AC Mistri', label: 'এসি ও ফ্রিজ', symbol: '❄️', bg: '#e0f2fe' },
  { name: 'Tiles & Marble Mistri', label: 'টাইলস মিস্ত্রি', symbol: '📐', bg: '#fff7ed' },
  { name: 'Welder / Iron Mistri', label: 'গ্রিল ও ওয়েল্ডার', symbol: '⚙️', bg: '#f0fdf4' },
];

// Fluid Apple-style spring press component for satisfying tactile feedback
function AnimatedPressable({ children, onPress, style }) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.92,
      useNativeDriver: true,
      speed: 28,
      bounciness: 4,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 28,
      bounciness: 4,
    }).start();
  };

  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <TouchableOpacity
        activeOpacity={0.88}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onPress}
        style={{ width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' }}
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

  // Subtle breathing emerald glow animation for category showcase
  const glowAnim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 0.9,
          duration: 1800,
          useNativeDriver: false,
        }),
        Animated.timing(glowAnim, {
          toValue: 0.3,
          duration: 1800,
          useNativeDriver: false,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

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
          {/* Row 1: Unified Category Selector */}
          <TouchableOpacity
            style={styles.categoryPickerRow}
            onPress={() => setShowCategoryModal(true)}
            activeOpacity={0.75}
          >
            <View style={styles.catEmojiWrap}>
              <Text style={{ fontSize: 16 }}>{selectedCategoryObj.symbol || '🛠️'}</Text>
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

          {/* Row 2: Location & Date Side-by-Side in 1 Compact Row */}
          <View style={styles.searchSubRow}>
            {/* Location Pill */}
            <View style={styles.searchLocationPill}>
              <AppIcon name="location-outline" size={14} color={THEME.primary} />
              <TextInput
                style={styles.searchLocationInput}
                placeholder="এলাকা বা জেলা..."
                placeholderTextColor="#94a3b8"
                value={locationInput}
                onChangeText={setLocationInput}
              />
              <TouchableOpacity
                onPress={onUseGPS}
                style={[styles.miniGpsBtn, userCoords && styles.miniGpsBtnActive]}
                disabled={isDetectingGPS}
                activeOpacity={0.7}
              >
                <AppIcon
                  name="navigate"
                  size={10}
                  color={userCoords ? '#ffffff' : THEME.primary}
                />
              </TouchableOpacity>
            </View>

            {/* Date Pill */}
            <TouchableOpacity
              style={styles.searchDatePill}
              onPress={() => setShowDatePicker(true)}
              activeOpacity={0.75}
            >
              <AppIcon name="calendar-outline" size={14} color={THEME.primary} />
              <Text style={styles.searchDateText} numberOfLines={1}>
                {scheduledDate || 'কাজের তারিখ'}
              </Text>
              {scheduledDate ? (
                <TouchableOpacity onPress={() => setScheduledDate('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <AppIcon name="close-circle" size={12} color="#94a3b8" />
                </TouchableOpacity>
              ) : null}
            </TouchableOpacity>
          </View>

          {/* Row 3: Action Search Button */}
          <TouchableOpacity
            style={styles.searchSubmitBtn}
            onPress={() => executeSearch()}
            activeOpacity={0.85}
          >
            <AppIcon name="search" size={16} color="#ffffff" />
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
          {/* Section: জনপ্রিয় সেবা সমূহ (Clean, Compact, Spring Animated Grid) */}
          <Animated.View
            style={[
              styles.greenCategorySection,
              {
                borderColor: glowAnim.interpolate({
                  inputRange: [0.3, 0.9],
                  outputRange: ['rgba(52, 211, 153, 0.25)', 'rgba(52, 211, 153, 0.85)'],
                }),
                shadowOpacity: glowAnim.interpolate({
                  inputRange: [0.3, 0.9],
                  outputRange: [0.12, 0.35],
                }),
              },
            ]}
          >
            <View style={styles.greenCategoryHeader}>
              <View style={styles.greenHeaderTitleWrap}>
                <View style={styles.greenHeaderDot} />
                <Text style={styles.greenCategoryTitle}>জনপ্রিয় ক্যাটাগরি</Text>
              </View>
              <TouchableOpacity
                style={styles.greenSeeAllBtn}
                onPress={() => setShowCategoryModal(true)}
                activeOpacity={0.8}
              >
                <Text style={styles.greenSeeAllText}>সকল পেশা</Text>
                <AppIcon name="arrow-forward" size={11} color="#ffffff" />
              </TouchableOpacity>
            </View>

            {/* 2 Rows of 4 Compact Square Cards with Smooth Spring Bounce */}
            <View style={styles.squareCardsGrid}>
              <View style={styles.cardRow}>
                {QUICK_SERVICES.slice(0, 4).map((srv) => (
                  <AnimatedPressable
                    key={srv.name}
                    style={styles.compactSquareCard}
                    onPress={() => {
                      setSelectedCategory(srv.name);
                      executeSearch(srv.name);
                    }}
                  >
                    <View style={[styles.cardIconBox, { backgroundColor: srv.bg || '#f1f5f9' }]}>
                      <Text style={styles.cardEmoji}>{srv.symbol}</Text>
                    </View>
                    <Text style={styles.cardLabel} numberOfLines={1}>
                      {srv.label}
                    </Text>
                  </AnimatedPressable>
                ))}
              </View>

              <View style={[styles.cardRow, { marginTop: 6 }]}>
                {QUICK_SERVICES.slice(4, 8).map((srv) => (
                  <AnimatedPressable
                    key={srv.name}
                    style={styles.compactSquareCard}
                    onPress={() => {
                      setSelectedCategory(srv.name);
                      executeSearch(srv.name);
                    }}
                  >
                    <View style={[styles.cardIconBox, { backgroundColor: srv.bg || '#f1f5f9' }]}>
                      <Text style={styles.cardEmoji}>{srv.symbol}</Text>
                    </View>
                    <Text style={styles.cardLabel} numberOfLines={1}>
                      {srv.label}
                    </Text>
                  </AnimatedPressable>
                ))}
              </View>
            </View>
          </Animated.View>

          {/* Section: কেন Mistri_Q বেছে নেবেন? (Compact 2x2 Micro-Grid) */}
          <View style={styles.whySectionWrap}>
            <Text style={styles.sectionHeading}>কেন Mistri_Q বেছে নেবেন?</Text>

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
                    <Text style={styles.catOptionSymbol}>{cat.symbol}</Text>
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
  searchSubRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 8,
  },
  searchLocationPill: {
    flex: 1.15,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 4,
  },
  searchLocationInput: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: '#0f172a',
    padding: 0,
    margin: 0,
  },
  miniGpsBtn: {
    width: 22,
    height: 22,
    borderRadius: 6,
    backgroundColor: '#ecfdf5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniGpsBtnActive: {
    backgroundColor: THEME.primary,
  },
  searchDatePill: {
    flex: 0.85,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 4,
  },
  searchDateText: {
    flex: 1,
    fontSize: 11.5,
    fontWeight: '600',
    color: '#0f172a',
  },
  searchSubmitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.primary,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
    elevation: 2,
    shadowColor: THEME.primaryDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 4,
  },
  searchSubmitText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#ffffff',
  },
  showcaseSection: {
    paddingTop: 10,
    paddingBottom: 20,
    width: '100%',
  },
  greenCategorySection: {
    marginHorizontal: 12,
    borderRadius: 18,
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: '#0A5C36',
    elevation: 4,
    borderWidth: 1.5,
    marginBottom: 14,
  },
  greenCategoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  greenHeaderTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  greenHeaderDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#34d399',
  },
  greenCategoryTitle: {
    fontSize: 14.5,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: -0.2,
  },
  greenSeeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 12,
    gap: 3,
  },
  greenSeeAllText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#ffffff',
  },
  squareCardsGrid: {
    width: '100%',
  },
  cardRow: {
    flexDirection: 'row',
    gap: 6,
    width: '100%',
  },
  compactSquareCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingVertical: 7,
    paddingHorizontal: 2,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
  },
  cardIconBox: {
    width: 30,
    height: 30,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 3,
  },
  cardEmoji: {
    fontSize: 15,
  },
  cardLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#0f172a',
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
  catOptionSymbol: {
    fontSize: 20,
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
