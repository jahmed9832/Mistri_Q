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

// 8 Popular Services for Instant 1-Tap Search Grid
const QUICK_SERVICES = [
  { name: 'Raj Mistri', label: 'রাজ মিস্ত্রি', symbol: '🧱' },
  { name: 'Pipe Mistri', label: 'প্লাম্বার', symbol: '🔧' },
  { name: 'Electric Mistri', label: 'ইলেকট্রিশিয়ান', symbol: '⚡' },
  { name: 'Kath Mistri', label: 'কাঠ মিস্ত্রি', symbol: '🪚' },
  { name: 'Painter Mistri', label: 'রঙ মিস্ত্রি', symbol: '🎨' },
  { name: 'AC Mistri', label: 'এসি ও ফ্রিজ', symbol: '❄️' },
  { name: 'Tiles & Marble Mistri', label: 'টাইলস মিস্ত্রি', symbol: '📐' },
  { name: 'Welder / Iron Mistri', label: 'গ্রিল ও ওয়েল্ডার', symbol: '⚙️' },
];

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
          <View>
            <Text style={styles.heroTitle}>আপনার এলাকায় বিশ্বস্ত কারিগর</Text>
            <Text style={styles.heroSubtitle}>যাচাইকৃত মিস্ত্রি • সরাসরি কল ও নিশ্চিত সেবা</Text>
          </View>
        </View>

        {/* Clean, Modern Floating Search Card */}
        <View style={styles.searchCard}>
          {/* Category Trigger */}
          <TouchableOpacity
            style={styles.inputRow}
            onPress={() => setShowCategoryModal(true)}
            activeOpacity={0.8}
          >
            <View style={styles.iconBox}>
              <Text style={{ fontSize: 16 }}>{selectedCategoryObj.symbol || '🛠️'}</Text>
            </View>
            <View style={styles.inputInner}>
              <Text style={styles.microLabel}>পেশা / ক্যাটাগরি</Text>
              <Text style={styles.inputValue} numberOfLines={1}>
                {selectedCategoryObj.label}
              </Text>
            </View>
            <AppIcon name="chevron-down" size={16} color="#94a3b8" />
          </TouchableOpacity>

          <View style={styles.cardDivider} />

          {/* Location & GPS */}
          <View style={styles.inputRow}>
            <View style={styles.iconBox}>
              <AppIcon name="location-outline" size={18} color={THEME.primary} />
            </View>
            <View style={styles.inputInner}>
              <Text style={styles.microLabel}>সার্ভিসের অবস্থান বা জেলা</Text>
              <TextInput
                style={styles.textInput}
                placeholder="যেমন: মিরপুর, ঢাকা বা জেলা..."
                placeholderTextColor="#94a3b8"
                value={locationInput}
                onChangeText={setLocationInput}
              />
            </View>
            <TouchableOpacity
              style={[styles.gpsPill, userCoords && styles.gpsPillActive]}
              onPress={onUseGPS}
              disabled={isDetectingGPS}
              activeOpacity={0.75}
            >
              <AppIcon
                name="navigate"
                size={12}
                color={userCoords ? '#ffffff' : THEME.primary}
              />
              <Text style={[styles.gpsPillText, userCoords && styles.gpsPillTextActive]}>
                {userCoords ? 'GPS সেট' : isDetectingGPS ? '...' : 'জিপিএস'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.cardDivider} />

          {/* Date Picker Trigger */}
          <TouchableOpacity
            style={styles.inputRow}
            onPress={() => setShowDatePicker(true)}
            activeOpacity={0.8}
          >
            <View style={styles.iconBox}>
              <AppIcon name="calendar-outline" size={17} color={THEME.primary} />
            </View>
            <View style={styles.inputInner}>
              <Text style={styles.microLabel}>কাজের তারিখ (ঐচ্ছিক)</Text>
              <Text
                style={[
                  styles.inputValue,
                  !scheduledDate && { color: '#94a3b8', fontWeight: '500' },
                ]}
                numberOfLines={1}
              >
                {scheduledDate ? scheduledDate : 'ক্যালেন্ডার থেকে নির্বাচন করুন'}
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
                <AppIcon name="close-circle" size={16} color="#94a3b8" />
              </TouchableOpacity>
            ) : (
              <AppIcon name="chevron-down" size={16} color="#94a3b8" />
            )}
          </TouchableOpacity>

          {/* Search Button */}
          <TouchableOpacity
            style={styles.searchSubmitBtn}
            onPress={() => executeSearch()}
            activeOpacity={0.85}
          >
            <AppIcon name="search" size={18} color="#ffffff" />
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
          {/* Section: জনপ্রিয় সেবা সমূহ (Rich Green Showcase Container with Landscape Cards & Glowing Border) */}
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
                  outputRange: [0.15, 0.45],
                }),
              },
            ]}
          >
            <View style={styles.greenCategoryHeader}>
              <View style={styles.greenCategoryTitleWrap}>
                <View style={styles.greenBadgePill}>
                  <Text style={styles.greenBadgeDot}>●</Text>
                  <Text style={styles.greenBadgeText}>সারাদেশে সেবা</Text>
                </View>
                <Text style={styles.greenCategoryTitle}>জনপ্রিয় ক্যাটাগরি</Text>
                <Text style={styles.greenCategorySub}>প্রয়োজনীয় কাজের ক্যাটাগরি নির্বাচন করুন</Text>
              </View>
              <TouchableOpacity
                style={styles.greenSeeAllBtn}
                onPress={() => setShowCategoryModal(true)}
                activeOpacity={0.8}
              >
                <Text style={styles.greenSeeAllText}>সকল পেশা</Text>
                <AppIcon name="arrow-forward" size={12} color="#ffffff" />
              </TouchableOpacity>
            </View>

            {/* 2 Rows of 4 Compact Square Cards (Takes very little vertical space & perfectly responsive) */}
            <View style={styles.squareCardsGrid}>
              <View style={styles.cardRow}>
                {QUICK_SERVICES.slice(0, 4).map((srv) => (
                  <TouchableOpacity
                    key={srv.name}
                    style={styles.compactSquareCard}
                    onPress={() => {
                      setSelectedCategory(srv.name);
                      executeSearch(srv.name);
                    }}
                    activeOpacity={0.8}
                  >
                    <View style={styles.cardIconBox}>
                      <Text style={styles.cardEmoji}>{srv.symbol}</Text>
                    </View>
                    <Text style={styles.cardLabel} numberOfLines={1}>
                      {srv.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={[styles.cardRow, { marginTop: 6 }]}>
                {QUICK_SERVICES.slice(4, 8).map((srv) => (
                  <TouchableOpacity
                    key={srv.name}
                    style={styles.compactSquareCard}
                    onPress={() => {
                      setSelectedCategory(srv.name);
                      executeSearch(srv.name);
                    }}
                    activeOpacity={0.8}
                  >
                    <View style={styles.cardIconBox}>
                      <Text style={styles.cardEmoji}>{srv.symbol}</Text>
                    </View>
                    <Text style={styles.cardLabel} numberOfLines={1}>
                      {srv.label}
                    </Text>
                  </TouchableOpacity>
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
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#dcfce7',
  },
  heroTextRow: {
    marginBottom: 12,
  },
  heroTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: -0.3,
  },
  heroSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
    fontWeight: '500',
  },
  searchCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 12,
    elevation: 3,
    shadowColor: '#0A5C36',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    gap: 10,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputInner: {
    flex: 1,
    justifyContent: 'center',
  },
  microLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#94a3b8',
    marginBottom: 1,
  },
  inputValue: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0f172a',
  },
  textInput: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0f172a',
    padding: 0,
    margin: 0,
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#f1f5f9',
    marginVertical: 4,
  },
  gpsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 10,
    gap: 4,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  gpsPillActive: {
    backgroundColor: THEME.primary,
    borderColor: THEME.primary,
  },
  gpsPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.primaryDark,
  },
  gpsPillTextActive: {
    color: '#ffffff',
  },
  searchSubmitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.primary,
    paddingVertical: 12,
    borderRadius: 14,
    gap: 6,
    marginTop: 8,
    elevation: 2,
    shadowColor: THEME.primaryDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 4,
  },
  searchSubmitText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#ffffff',
  },
  showcaseSection: {
    paddingTop: 8,
    paddingBottom: 20,
    paddingHorizontal: 0,
    width: '100%',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
  },
  seeAllText: {
    fontSize: 12,
    fontWeight: '700',
    color: THEME.primaryDark,
  },
  greenCategorySection: {
    width: '100%',
    backgroundColor: '#0A5C36',
    borderRadius: 0,
    paddingHorizontal: 10,
    paddingVertical: 12,
    marginHorizontal: 0,
    marginBottom: 16,
    elevation: 4,
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 8,
    borderTopWidth: 1.5,
    borderBottomWidth: 1.5,
  },
  greenCategoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
    paddingHorizontal: 4,
    paddingTop: 2,
  },
  greenCategoryTitleWrap: {
    flex: 1,
  },
  greenBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 14,
    alignSelf: 'flex-start',
    marginBottom: 3,
    gap: 4,
  },
  greenBadgeDot: {
    color: '#34d399',
    fontSize: 8,
  },
  greenBadgeText: {
    color: '#ecfdf5',
    fontSize: 9.5,
    fontWeight: '700',
  },
  greenCategoryTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: -0.3,
  },
  greenCategorySub: {
    fontSize: 10.5,
    color: '#a7f3d0',
    marginTop: 1,
    fontWeight: '500',
  },
  greenSeeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 14,
    gap: 4,
    marginTop: 2,
  },
  greenSeeAllText: {
    fontSize: 11,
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
    paddingVertical: 8,
    paddingHorizontal: 2,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  cardIconBox: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  cardEmoji: {
    fontSize: 16,
  },
  cardLabel: {
    fontSize: 10,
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
