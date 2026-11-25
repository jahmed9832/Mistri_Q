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
  Alert,
  Platform,
  Image,
} from 'react-native';
import AppIcon from '../components/AppIcon';
import DatePickerModal from '../components/DatePickerModal';
import { THEME, CATEGORIES } from '../config';
import MistriCard from '../components/MistriCard';
import { apiRequest } from '../services/api';
import { getCoordinatesForArea } from '../services/locationService';
import { toBengaliNumber, getCategoryLabel } from '../utils/formatters';

// 6 Top Popular Services in 3-Column spacious grid with professional vector icons
const QUICK_SERVICES = [
  { name: 'Raj Mistri', label: 'রাজ মিস্ত্রি', icon: 'masonry', bg: '#E8F5EE', color: '#146336' },
  { name: 'Pipe Mistri', label: 'প্লাম্বার', icon: 'plumbing', bg: '#EFF6FF', color: '#1D4ED8' },
  { name: 'Electric Mistri', label: 'ইলেকট্রিশিয়ান', icon: 'flash', bg: '#FEF3C7', color: '#D97706' },
  { name: 'Kath Mistri', label: 'কাঠ মিস্ত্রি', icon: 'saw', bg: '#FDF2F8', color: '#DB2777' },
  { name: 'Painter Mistri', label: 'রঙ মিস্ত্রি', icon: 'paint-roller', bg: '#F5F3FF', color: '#7C3AED' },
  { name: 'AC Mistri', label: 'এসি ও ফ্রিজ', icon: 'snow', bg: '#E0F2FE', color: '#0284C7' },
];

const getTomorrowString = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
};

const getTodayString = () => {
  return new Date().toISOString().split('T')[0];
};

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
  user,
  currentArea,
  userCoords,
  onOpenMistriDetail,
  onOpenBooking,
  onSelectAreaModal,
  onOpenJobBoard,
}) {
  const { width } = useWindowDimensions();

  // Role detection
  const isWorker = user?.role === 'mistri' || user?.role === 'agent';

  // Responsive calculations: feature cards take 2 columns with 10px gap
  const featureCardWidth = Math.floor((width - 32 - 10) / 2);

  // Search inputs
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchText, setSearchText] = useState('');
  const [locationInput, setLocationInput] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);

  // Worker Availability Post state
  const [availDate, setAvailDate] = useState(getTomorrowString());
  const [availArea, setAvailArea] = useState(user?.area || user?.address || '');
  const [availShift, setAvailShift] = useState('Full Day');
  const [availDailyRate, setAvailDailyRate] = useState('');
  const [availNote, setAvailNote] = useState('');
  const [submittingAvail, setSubmittingAvail] = useState(false);
  const [myAvailPosts, setMyAvailPosts] = useState([]);
  const [showAvailDatePicker, setShowAvailDatePicker] = useState(false);

  // Client Feed: Top nearby mistris for home preview
  const [topMistris, setTopMistris] = useState([]);
  // Maximum daily budget filter
  const [budgetLimit, setBudgetLimit] = useState('');

  // Load initial data
  useEffect(() => {
    if (isWorker) {
      fetchMyAvailabilityPosts();
    } else {
      fetchTopMistris();
    }
  }, [isWorker, currentArea]);

  const fetchTopMistris = async () => {
    try {
      const params = new URLSearchParams();
      if (currentArea && currentArea !== 'All') {
        params.append('area', currentArea);
      }
      params.append('limit', '8');
      const data = await apiRequest(`/api/mistris?${params.toString()}`);
      if (Array.isArray(data)) {
        setTopMistris(data.slice(0, 8));
      }
    } catch (e) {
      console.log('Error fetching top mistris:', e);
    }
  };

  const fetchMyAvailabilityPosts = async () => {
    try {
      const data = await apiRequest('/api/mistris/availability-posts/my');
      setMyAvailPosts(Array.isArray(data) ? data : []);
    } catch (e) {
      console.log('Error fetching my availability:', e);
    }
  };

  const fetchAvailableWorkersFeed = async () => {
    try {
      const data = await apiRequest('/api/mistris/availability-posts');
      setAvailableWorkersFeed(Array.isArray(data) ? data : []);
    } catch (e) {
      console.log('Error fetching available workers feed:', e);
    }
  };

  const handleCreateAvailabilityPost = async () => {
    if (!availArea.trim()) {
      Alert.alert('এলাকা প্রয়োজন', 'অনুগ্রহ করে কাজের এলাকা বা জেলা উল্লেখ করুন।');
      return;
    }
    if (!availDate.trim()) {
      Alert.alert('তারিখ প্রয়োজন', 'অনুগ্রহ করে যে তারিখে কাজের জন্য ফ্রি আছেন তা নির্বাচন করুন।');
      return;
    }

    setSubmittingAvail(true);
    try {
      const res = await apiRequest('/api/mistris/availability-posts', {
        method: 'POST',
        body: JSON.stringify({
          date: availDate.trim(),
          area: availArea.trim(),
          shift: availShift,
          dailyRate: availDailyRate ? Number(availDailyRate) : undefined,
          note: availNote.trim() || undefined,
        }),
      });

      if (res.conflict) {
        Alert.alert(
          'কনফ্লিক্ট নোটিশ',
          res.message || 'এই তারিখে আপনার ইতোমধ্যেই একটি কনফার্মড কাজ বুকিং রয়েছে।'
        );
      } else {
        Alert.alert('সফল!', 'আপনার কাজের প্রস্তুতি ও ফ্রি থাকার পোস্টটি লাইভ প্রকাশ করা হয়েছে।');
        setAvailNote('');
        fetchMyAvailabilityPosts();
      }
    } catch (err) {
      Alert.alert('ত্রুটি', err.message || 'পোস্ট প্রকাশ করা সম্ভব হয়নি।');
    } finally {
      setSubmittingAvail(false);
    }
  };

  const handleDeleteAvailabilityPost = async (id) => {
    Alert.alert('মুছে ফেলুন', 'আপনি কি এই তারিখের ফ্রি থাকার পোস্টটি মুছে ফেলতে চান?', [
      { text: 'বাতিল', style: 'cancel' },
      {
        text: 'হ্যাঁ, মুছুন',
        style: 'destructive',
        onPress: async () => {
          try {
            await apiRequest(`/api/mistris/availability-posts/${id}`, {
              method: 'DELETE',
            });
            setMyAvailPosts((prev) => prev.filter((p) => p._id !== id));
          } catch (e) {
            Alert.alert('ত্রুটি', 'পোস্টটি মুছতে সমস্যা হয়েছে।');
          }
        },
      },
    ]);
  };

  // Sync search input whenever navbar location changes (e.g. user selects Chandpur or Savar)
  const isFirstMount = useRef(true);
  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      if (currentArea) {
        setLocationInput(currentArea);
      }
      return;
    }

    if (currentArea) {
      setLocationInput(currentArea);
      executeSearch(null, false, null, currentArea);
    }
  }, [currentArea]);

  // Reset search when user auth state changes (e.g. user logs in, or logs out to visitor mode)
  const prevUserRef = useRef(user?._id || (user ? 'user' : 'guest'));
  useEffect(() => {
    const currentStatus = user?._id || (user ? 'user' : 'guest');
    if (prevUserRef.current !== currentStatus) {
      prevUserRef.current = currentStatus;
      handleResetSearch();
    }
  }, [user]);

  // Results state
  const [hasSearched, setHasSearched] = useState(false);
  const [mistris, setMistris] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [sortBy, setSortBy] = useState('nearest');

  const executeSearch = async (
    categoryOverride = null,
    isPull = false,
    sortOverride = null,
    areaOverride = null,
    textQueryOverride = null
  ) => {
    let catToUse = categoryOverride !== null ? categoryOverride : selectedCategory;
    const queryText = (textQueryOverride !== null ? textQueryOverride : searchText).trim();

    // Map Bangla/English user search query to category if matching
    if (queryText && (!categoryOverride || categoryOverride === 'All')) {
      const qLower = queryText.toLowerCase();
      const matched = CATEGORIES.find(
        (c) =>
          c.name.toLowerCase().includes(qLower) ||
          c.label.toLowerCase().includes(qLower) ||
          qLower.includes(c.label.toLowerCase()) ||
          qLower.includes(c.name.toLowerCase())
      );
      if (matched && matched.name !== 'All') {
        catToUse = matched.name;
        setSelectedCategory(matched.name);
      }
    } else if (categoryOverride !== null) {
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

      const areaQuery = (areaOverride !== null ? areaOverride : locationInput || '').trim();

      if (areaQuery && areaQuery !== 'All') {
        params.append('area', areaQuery);
      }

      if (scheduledDate.trim()) {
        params.append('date', scheduledDate.trim());
      }

      if (queryText) {
        params.append('search', queryText);
      }

      // Geo coordinates for nearest calculation from the selected area
      const areaCoords = areaQuery ? getCoordinatesForArea(areaQuery) : userCoords;
      if (areaCoords?.lat && areaCoords?.lng) {
        params.append('userLat', areaCoords.lat);
        params.append('userLng', areaCoords.lng);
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
    setSearchText('');
    setLocationInput('');
    setScheduledDate('');
    setBudgetLimit('');
  };

  // Pull-to-refresh: resets any active search, clears search history, returns to home page, re-fetches live data without logging out
  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      handleResetSearch();

      const promises = [];
      if (isWorker) {
        promises.push(fetchMyAvailabilityPosts());
      } else {
        promises.push(fetchAvailableWorkersFeed());
      }
      await Promise.allSettled(promises);
    } catch (e) {
      console.log('Pull to refresh error:', e);
    } finally {
      setRefreshing(false);
    }
  };

  const selectedCategoryObj =
    CATEGORIES.find((c) => c.name === selectedCategory) || CATEGORIES[0];

  const sortOptions = [
    { key: 'nearest', label: 'নিকটতম', icon: 'navigate' },
    { key: 'highest_rated', label: 'সেরা রেটিং', icon: 'star' },
    { key: 'experience', label: 'অভিজ্ঞতা', icon: 'ribbon' },
    { key: 'price_asc', label: 'কম মজুরি', icon: 'cash' },
  ];

  const hasActiveFilters = Boolean(budgetLimit || scheduledDate || (locationInput && locationInput !== currentArea));

  return (
    <ScrollView
      style={styles.mainContainer}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          colors={[THEME.primary]}
          tintColor={THEME.primary}
        />
      }
    >
      {/* 1. COMPACT HERO & SEARCH / WORKER AVAILABILITY CARD */}
      <View style={styles.heroWrapper}>
        {isWorker ? (
          /* WORKER VIEW: Post Availability & Readiness */
          <View style={styles.workerHeroCard}>
            <View style={styles.workerHeroHeader}>
              <View style={styles.workerBadge}>
                <AppIcon name="flash" size={13} color="#059669" />
                <Text style={styles.workerBadgeText}>কারিগর ও সর্দার ড্যাশবোর্ড</Text>
              </View>
              <Text style={styles.workerHeroTitle}>আমি কাজের জন্য প্রস্তুত / ফ্রি আছি</Text>
              <Text style={styles.workerHeroSubtitle}>
                আপনার ফ্রি থাকার তারিখ ও এলাকা সিলেক্ট করে পোস্ট দিন। ক্লায়েন্টরা সরাসরি আপনার প্রোফাইল দেখে বুক করবে।
              </Text>
            </View>

            {/* Quick Date Chips */}
            <Text style={styles.inputMiniLabel}>তারিখ নির্বাচন করুন</Text>
            <View style={styles.timingChipsRow}>
              <TouchableOpacity
                style={[styles.timingChip, availDate === getTomorrowString() && styles.timingChipActive]}
                onPress={() => setAvailDate(getTomorrowString())}
                activeOpacity={0.8}
              >
                <AppIcon name="calendar-outline" size={12} color={availDate === getTomorrowString() ? '#ffffff' : THEME.primary} />
                <Text style={[styles.timingChipText, availDate === getTomorrowString() && styles.timingChipTextActive]}>
                  কালকে ফ্রি ({getTomorrowString()})
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.timingChip, availDate === getTodayString() && styles.timingChipActive]}
                onPress={() => setAvailDate(getTodayString())}
                activeOpacity={0.8}
              >
                <AppIcon name="flash" size={12} color={availDate === getTodayString() ? '#ffffff' : THEME.primary} />
                <Text style={[styles.timingChipText, availDate === getTodayString() && styles.timingChipTextActive]}>
                  আজকেই ফ্রি
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.timingChip, availDate !== getTomorrowString() && availDate !== getTodayString() && styles.timingChipActive]}
                onPress={() => setShowAvailDatePicker(true)}
                activeOpacity={0.8}
              >
                <AppIcon name="calendar" size={12} color={availDate !== getTomorrowString() && availDate !== getTodayString() ? '#ffffff' : '#64748b'} />
                <Text style={[styles.timingChipText, availDate !== getTomorrowString() && availDate !== getTodayString() && styles.timingChipTextActive]}>
                  {availDate !== getTomorrowString() && availDate !== getTodayString() ? `তারিখ: ${availDate}` : 'অন্য তারিখ'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Area Selector */}
            <Text style={[styles.inputMiniLabel, { marginTop: 10 }]}>কাজের এলাকা বা জেলা</Text>
            <TouchableOpacity
              style={styles.searchLocationRow}
              onPress={onSelectAreaModal}
              activeOpacity={0.75}
            >
              <View style={styles.locationIconWrap}>
                <AppIcon name="location" size={16} color={THEME.primary} />
              </View>
              <Text style={styles.searchLocationDisplayText} numberOfLines={1}>
                {availArea || currentArea || 'ঢাকা'}
              </Text>
              <View style={styles.changeAreaPill}>
                <Text style={styles.changeAreaText}>বাছাই</Text>
                <AppIcon name="chevron-down" size={11} color={THEME.primary} />
              </View>
            </TouchableOpacity>

            {/* Shift Chips */}
            <Text style={[styles.inputMiniLabel, { marginTop: 10 }]}>শিফট নির্বাচন</Text>
            <View style={styles.shiftChipsRow}>
              {['Full Day', 'সকাল শিফট', 'বিকাল শিফট', 'জরুরি সেবা'].map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[styles.shiftChip, availShift === s && styles.shiftChipActive]}
                  onPress={() => setAvailShift(s)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.shiftChipText, availShift === s && styles.shiftChipTextActive]}>
                    {s}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Optional Daily Rate & Note */}
            <View style={styles.optionalInputsRow}>
              <TextInput
                style={styles.optionalRateInput}
                placeholder="মজুরি (৳ ঐচ্ছিক)"
                placeholderTextColor="#94a3b8"
                keyboardType="numeric"
                value={availDailyRate}
                onChangeText={setAvailDailyRate}
              />
              <TextInput
                style={styles.optionalNoteInput}
                placeholder="নোট: যেমন রাজ বা টাইলস কাজের সহকারী..."
                placeholderTextColor="#94a3b8"
                value={availNote}
                onChangeText={setAvailNote}
              />
            </View>

            {/* Post CTA */}
            <TouchableOpacity
              style={styles.workerSubmitBtn}
              onPress={handleCreateAvailabilityPost}
              disabled={submittingAvail}
              activeOpacity={0.85}
            >
              {submittingAvail ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <>
                  <AppIcon name="paper-plane" size={16} color="#ffffff" />
                  <Text style={styles.workerSubmitBtnText}>পোস্ট প্রকাশ করুন (লাইভ দেখাবে)</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        ) : (
          /* CLIENT VIEW: Sleek Floating Search Bar */
          <View style={styles.floatingSearchContainer}>
            <View style={styles.floatingSearchBar}>
              <TouchableOpacity
                onPress={() => executeSearch()}
                activeOpacity={0.7}
                style={styles.searchIconBtn}
              >
                <AppIcon name="search" size={20} color="#142238" />
              </TouchableOpacity>

              <TextInput
                style={styles.floatingSearchInput}
                placeholder={
                  selectedCategory !== 'All'
                    ? `${selectedCategoryObj.label} খোঁজা হচ্ছে...`
                    : "কোন কাজের মিস্ত্রি খুঁজছেন?"
                }
                placeholderTextColor="#94A3B8"
                value={searchText}
                onChangeText={setSearchText}
                onSubmitEditing={() => executeSearch()}
                returnKeyType="search"
              />

              {Boolean(searchText || selectedCategory !== 'All' || hasSearched) && (
                <TouchableOpacity
                  onPress={handleResetSearch}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  style={styles.clearSearchIconBtn}
                >
                  <AppIcon name="close-circle" size={18} color="#94A3B8" />
                </TouchableOpacity>
              )}

              {/* Filter Button (Opens Bottom Sheet for Area, Budget, Timing) */}
              <TouchableOpacity
                style={[styles.filterActionBtn, hasActiveFilters && styles.filterActionBtnActive]}
                onPress={() => setShowFilterModal(true)}
                activeOpacity={0.8}
              >
                <AppIcon
                  name="sliders-horizontal"
                  size={18}
                  color={hasActiveFilters ? '#FFFFFF' : '#146336'}
                />
                {hasActiveFilters && <View style={styles.filterActiveDot} />}
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>

      {/* 2. SEARCH RESULTS (Shown when search is active) */}
      {hasSearched ? (
        (() => {
          const numBudget = budgetLimit ? Number(budgetLimit) : null;
          const exactBudgetMatches = numBudget
            ? mistris.filter((m) => (m.dailyRate || 800) <= numBudget)
            : mistris;
          const nearbyHigherMatches = numBudget
            ? mistris
                .filter((m) => (m.dailyRate || 800) > numBudget)
                .sort((a, b) => (a.dailyRate || 800) - (b.dailyRate || 800))
            : [];
          const isBudgetMiss = !!(numBudget && exactBudgetMatches.length === 0 && nearbyHigherMatches.length > 0);
          const displayedMistris = isBudgetMiss ? nearbyHigherMatches : exactBudgetMatches;

          return (
            <View style={styles.resultsSection}>
              <View style={styles.resultsHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.resultsTitle}>অনুসন্ধান ফলাফল</Text>
                  <Text style={styles.resultsSubtitle}>
                    {displayedMistris.length > 0
                      ? isBudgetMiss
                        ? `বাজেটের কাছাকাছি ${displayedMistris.length} জন কারিগর`
                        : `${displayedMistris.length} জন দক্ষ কারিগর উপলব্ধ`
                      : 'কোনো কারিগর মেলেনি'}
                  </Text>
                </View>
                <TouchableOpacity style={styles.clearSearchBtn} onPress={handleResetSearch}>
                  <AppIcon name="close-circle" size={14} color="#64748b" />
                  <Text style={styles.clearSearchText}>সার্চ মুছুন</Text>
                </TouchableOpacity>
              </View>

              {/* Sort Pills */}
              {displayedMistris.length > 0 && (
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

              {/* Budget Match or Notice Card */}
              {numBudget && !loading && exactBudgetMatches.length > 0 ? (
                <View style={styles.budgetResultBanner}>
                  <AppIcon name="checkmark-circle" size={16} color="#059669" />
                  <Text style={styles.budgetResultBannerText} numberOfLines={1}>
                    ৳{toBengaliNumber(numBudget)} বাজেটের মধ্যে {toBengaliNumber(exactBudgetMatches.length)} জন প্রস্তুত
                  </Text>
                  <TouchableOpacity onPress={() => setBudgetLimit('')} style={styles.budgetBannerClearBtn}>
                    <Text style={styles.budgetBannerClearText}>সকল রেট</Text>
                  </TouchableOpacity>
                </View>
              ) : null}

              {isBudgetMiss && !loading ? (
                <View style={styles.budgetNoticeCard}>
                  <View style={styles.budgetNoticeHeader}>
                    <View style={styles.budgetWarningIconWrap}>
                      <AppIcon name="alert-circle" size={20} color="#d97706" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.budgetNoticeTitle}>
                        ৳{toBengaliNumber(numBudget)} বাজেটে কারিগর মেলেনি
                      </Text>
                      <Text style={styles.budgetNoticeSub}>
                        আপনার নির্ধারিত বাজেটে সরাসরি কোনো কারিগর পাওয়া যায়নি। কাছাকাছি রেটে নিচের দক্ষ কারিগরগণ উপলব্ধ রয়েছেন:
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    style={styles.budgetClearBigBtn}
                    onPress={() => setBudgetLimit('')}
                    activeOpacity={0.8}
                  >
                    <AppIcon name="refresh" size={13} color={THEME.primaryDark} />
                    <Text style={styles.budgetClearBigBtnText}>সকল রেটের কারিগর দেখুন (বাজেট মুছুন)</Text>
                  </TouchableOpacity>
                </View>
              ) : null}

              {loading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color={THEME.primary} />
                  <Text style={styles.loadingText}>নিকটতম কারিগর খোঁজা হচ্ছে...</Text>
                </View>
              ) : displayedMistris.length > 0 ? (
                displayedMistris.map((item) => (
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
                    বর্তমানে এই এলাকায় কোনো কারিগর উপলব্ধ নেই
                  </Text>
                  <Text style={styles.noResultsSubtitle}>
                    অন্য এলাকা বা জেলা নির্বাচন করে অথবা বাজেট বাড়িয়ে পুনরায় সার্চ করুন।
                  </Text>
                </View>
              )}
            </View>
          );
        })()
      ) : (
        /* 3. SHOWCASE SECTION (Role-specific: Workers see their posts; Clients see categories + available workers feed) */
        <View style={styles.showcaseSection}>
          {isWorker ? (
            /* WORKER POSTS SECTION */
            <View style={styles.myPostsSection}>
              <View style={styles.popularCategoryHeader}>
                <View style={styles.popularHeaderTitleWrap}>
                  <View style={styles.popularHeaderDot} />
                  <Text style={styles.popularCategoryTitle}>আমার অ্যাক্টিভ কাজের পোস্টসমূহ ({myAvailPosts.length})</Text>
                </View>
                <TouchableOpacity onPress={fetchMyAvailabilityPosts} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <AppIcon name="refresh" size={14} color={THEME.primary} />
                </TouchableOpacity>
              </View>

              {myAvailPosts.length === 0 ? (
                <View style={styles.emptyWorkerPostsCard}>
                  <AppIcon name="calendar-outline" size={32} color="#94a3b8" />
                  <Text style={styles.emptyWorkerPostsTitle}>কোনো সক্রিয় পোস্ট নেই</Text>
                  <Text style={styles.emptyWorkerPostsSub}>
                    আপনি যে তারিখে ফ্রি আছেন ওপরের ফর্ম পূরণ করে পোস্ট দিন। ক্লায়েন্টরা সরাসরি আপনার কাজের জন্য যোগাযোগ করবে।
                  </Text>
                </View>
              ) : (
                myAvailPosts.map((post) => (
                  <View key={post._id} style={styles.workerPostItemCard}>
                    <View style={styles.workerPostTopRow}>
                      <View style={styles.workerPostDateBadge}>
                        <AppIcon name="calendar" size={13} color="#059669" />
                        <Text style={styles.workerPostDateText}>{post.date}</Text>
                      </View>
                      <View style={styles.workerPostShiftBadge}>
                        <Text style={styles.workerPostShiftText}>{post.shift || 'Full Day'}</Text>
                      </View>
                      <TouchableOpacity
                        style={styles.workerPostDeleteBtn}
                        onPress={() => handleDeleteAvailabilityPost(post._id)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <AppIcon name="trash" size={14} color="#ef4444" />
                      </TouchableOpacity>
                    </View>

                    <View style={styles.workerPostMetaRow}>
                      <View style={styles.workerPostMetaItem}>
                        <AppIcon name="location-outline" size={13} color="#64748b" />
                        <Text style={styles.workerPostMetaText}>{post.area}</Text>
                      </View>
                      {post.dailyRate ? (
                        <View style={styles.workerPostMetaItem}>
                          <AppIcon name="cash-outline" size={13} color="#64748b" />
                          <Text style={styles.workerPostMetaText}>৳{post.dailyRate} / দিন</Text>
                        </View>
                      ) : null}
                    </View>

                    {post.note ? (
                      <Text style={styles.workerPostNoteText}>নোট: {post.note}</Text>
                    ) : null}
                  </View>
                ))
              )}
            </View>
          ) : (
            /* CLIENT VIEW: Categories + Available Workers Live Feed */
            <>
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

              {/* Quick Job Post Slim Banner */}
              <TouchableOpacity
                style={styles.quickJobPostBanner}
                onPress={onOpenJobBoard}
                activeOpacity={0.88}
              >
                <View style={styles.quickJobPostIcon}>
                  <AppIcon name="paper-plane" size={16} color="#FFFFFF" />
                </View>
                <View style={styles.quickJobPostTextWrap}>
                  <Text style={styles.quickJobPostTitle}>সহজে মনের মতো কারিগর পাচ্ছেন না?</Text>
                  <Text style={styles.quickJobPostSub}>১ মিনিটে কাজের রিকোয়েস্ট পোস্ট করুন • কারিগররা আবেদন করবেন</Text>
                </View>
                <View style={styles.quickJobPostArrow}>
                  <AppIcon name="arrow-forward" size={13} color="#146336" />
                </View>
              </TouchableOpacity>

              {/* Nearby Top Mistris Horizontal Scroll */}
              {topMistris.length > 0 && (
                <View style={styles.topMistrisSection}>
                  <View style={styles.popularCategoryHeader}>
                    <View style={styles.popularHeaderTitleWrap}>
                      <View style={[styles.popularHeaderDot, { backgroundColor: '#146336' }]} />
                      <Text style={styles.popularCategoryTitle}>কাছাকাছি সেরা কারিগর</Text>
                    </View>
                    <Text style={styles.nearbyAreaPillText}>
                      📍 {currentArea && currentArea !== 'All' ? currentArea : 'সারাদেশ'}
                    </Text>
                  </View>

                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.topMistrisScroll}
                  >
                    {topMistris.map((m) => (
                      <TouchableOpacity
                        key={m._id}
                        style={styles.topMistriCard}
                        onPress={() => onOpenMistriDetail(m)}
                        activeOpacity={0.88}
                      >
                        <View style={styles.topMistriHeader}>
                          <View style={styles.topMistriAvatarWrap}>
                            {m.avatar ? (
                              <Image source={{ uri: m.avatar }} style={styles.topMistriImg} />
                            ) : (
                              <View style={styles.topMistriPlaceholder}>
                                <AppIcon name="person" size={18} color="#142238" />
                              </View>
                            )}
                            {m.isVerified && (
                              <View style={styles.topMistriVerifiedBadge}>
                                <AppIcon name="shield-checkmark" size={8} color="#FFFFFF" />
                              </View>
                            )}
                          </View>
                          <View style={styles.topMistriRating}>
                            <AppIcon name="star" size={10} color="#F59E0B" />
                            <Text style={styles.topMistriRatingText}>{m.rating?.toFixed(1) || '4.9'}</Text>
                          </View>
                        </View>

                        <Text style={styles.topMistriName} numberOfLines={1}>{m.name}</Text>
                        <Text style={styles.topMistriTrade} numberOfLines={1}>{getCategoryLabel(m.category)}</Text>

                        <View style={styles.topMistriFooter}>
                          <View>
                            <Text style={styles.topMistriRateLabel}>দৈনিক মজুরি</Text>
                            <Text style={styles.topMistriRateVal}>৳{toBengaliNumber(m.dailyRate || 800)}</Text>
                          </View>
                          <TouchableOpacity
                            style={styles.topMistriBookBtn}
                            onPress={() => onOpenBooking(m)}
                            activeOpacity={0.8}
                          >
                            <Text style={styles.topMistriBookBtnText}>বুক</Text>
                          </TouchableOpacity>
                        </View>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}
            </>
          )}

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

              {/* Feature 4: সর্দার নেটওয়ার্ক */}
              <View style={[styles.featureCard, { width: featureCardWidth }]}>
                <View style={[styles.fIconBox, { backgroundColor: '#fffbeb' }]}>
                  <AppIcon name="people" size={18} color="#d97706" />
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

            <ScrollView style={{ maxHeight: 380 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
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

      {/* Worker Availability Date Picker Modal */}
      <DatePickerModal
        visible={showAvailDatePicker}
        onClose={() => setShowAvailDatePicker(false)}
        selectedDate={availDate}
        onSelectDate={(d) => {
          setAvailDate(d);
          setShowAvailDatePicker(false);
        }}
      />

      {/* Filter Bottom Sheet Modal */}
      <Modal
        visible={showFilterModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowFilterModal(false)}
      >
        <View style={styles.filterModalRoot}>
          <TouchableOpacity
            style={styles.filterBackdrop}
            activeOpacity={1}
            onPress={() => setShowFilterModal(false)}
          />
          <View style={styles.filterSheetContainer}>
            <View style={styles.filterHandle} />
            <View style={styles.filterSheetHeader}>
              <View>
                <Text style={styles.filterSheetTitle}>ফিল্টার ও বাজেট</Text>
                <Text style={styles.filterSheetSub}>আপনার সুবিধাজনক সময়ে ও বাজেটে কারিগর খুঁজুন</Text>
              </View>
              <TouchableOpacity
                onPress={() => setShowFilterModal(false)}
                style={styles.filterCloseBtn}
              >
                <AppIcon name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 420 }} keyboardShouldPersistTaps="handled">
              {/* Section 1: Area Selection */}
              <View style={styles.filterSection}>
                <Text style={styles.filterSectionLabel}>কাজের এলাকা বা জেলা</Text>
                <TouchableOpacity
                  style={styles.filterLocationBtn}
                  onPress={() => {
                    setShowFilterModal(false);
                    onSelectAreaModal();
                  }}
                  activeOpacity={0.75}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
                    <AppIcon name="location" size={16} color={THEME.primary} />
                    <Text style={styles.filterLocationText} numberOfLines={1}>
                      {locationInput || currentArea || 'সকল এলাকা (বাছাই করতে ট্যাপ করুন)'}
                    </Text>
                  </View>
                  <AppIcon name="chevron-forward" size={14} color="#94A3B8" />
                </TouchableOpacity>
              </View>

              {/* Section 2: Timing / Date */}
              <View style={styles.filterSection}>
                <Text style={styles.filterSectionLabel}>কাজের তারিখ / সময়</Text>
                <View style={styles.filterTimingRow}>
                  <TouchableOpacity
                    style={[styles.timingChip, !scheduledDate && styles.timingChipActive]}
                    onPress={() => setScheduledDate('')}
                    activeOpacity={0.8}
                  >
                    <AppIcon name="flash" size={12} color={!scheduledDate ? '#FFFFFF' : THEME.primary} />
                    <Text style={[styles.timingChipText, !scheduledDate && styles.timingChipTextActive]}>
                      জরুরি / আজই সেবা
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.timingChip, !!scheduledDate && styles.timingChipActive]}
                    onPress={() => setShowDatePicker(true)}
                    activeOpacity={0.8}
                  >
                    <AppIcon name="calendar-outline" size={13} color={!!scheduledDate ? '#FFFFFF' : '#64748B'} />
                    <Text style={[styles.timingChipText, !!scheduledDate && styles.timingChipTextActive]} numberOfLines={1}>
                      {scheduledDate ? `তারিখ: ${scheduledDate}` : 'নির্দিষ্ট তারিখ'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Section 3: Daily Rate / Budget Limit */}
              <View style={styles.filterSection}>
                <View style={styles.budgetHeaderRow}>
                  <Text style={styles.filterSectionLabel}>সর্বোচ্চ দৈনিক বাজেট / রেট</Text>
                  {budgetLimit ? (
                    <TouchableOpacity onPress={() => setBudgetLimit('')}>
                      <Text style={styles.budgetClearText}>মুছুন</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>

                <View style={styles.budgetChipsRow}>
                  {['৬০০', '৮০০', '১০০০', '১২০০', '১৫০০'].map((bVal) => {
                    const numVal = bVal === '৬০০' ? '600' : bVal === '৮০০' ? '800' : bVal === '১০০০' ? '1000' : bVal === '১২০০' ? '1200' : '1500';
                    const isSelected = budgetLimit === numVal;
                    return (
                      <TouchableOpacity
                        key={bVal}
                        style={[styles.budgetChip, isSelected && styles.budgetChipActive]}
                        onPress={() => setBudgetLimit(isSelected ? '' : numVal)}
                        activeOpacity={0.8}
                      >
                        <Text style={[styles.budgetChipText, isSelected && styles.budgetChipTextActive]}>
                          {bVal}৳
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View style={styles.customBudgetInputWrap}>
                  <Text style={styles.takaSign}>৳</Text>
                  <TextInput
                    style={styles.customBudgetInput}
                    placeholder="অন্য কোনো নির্দিষ্ট বাজেট (যেমন: ৭৫০)"
                    placeholderTextColor="#94A3B8"
                    keyboardType="numeric"
                    value={budgetLimit}
                    onChangeText={setBudgetLimit}
                  />
                  {budgetLimit ? (
                    <TouchableOpacity onPress={() => setBudgetLimit('')} style={{ padding: 4 }}>
                      <AppIcon name="close-circle" size={16} color="#94A3B8" />
                    </TouchableOpacity>
                  ) : null}
                </View>
              </View>
            </ScrollView>

            {/* Filter Action Buttons */}
            <View style={styles.filterActionsRow}>
              <TouchableOpacity
                style={styles.filterResetBtn}
                onPress={() => {
                  setBudgetLimit('');
                  setScheduledDate('');
                  setLocationInput('');
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.filterResetText}>রিসেট</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.filterApplyBtn}
                onPress={() => {
                  setShowFilterModal(false);
                  executeSearch();
                }}
                activeOpacity={0.85}
              >
                <Text style={styles.filterApplyText}>ফিল্টার প্রয়োগ করুন</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#F4F7F6', // Soft Cool Grey Canvas
  },
  heroWrapper: {
    backgroundColor: 'transparent',
    paddingHorizontal: 16,
    paddingTop: 0,
    paddingBottom: 6,
  },
  floatingSearchContainer: {
    width: '100%',
    marginTop: -26, // Exact -26 3D Overlap over Deep Navy Header
    zIndex: 10,
    elevation: 6,
  },
  floatingSearchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    height: 52,
    paddingHorizontal: 12,
    elevation: 6,
    shadowColor: '#142238',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  searchIconBtn: {
    padding: 4,
    marginRight: 6,
  },
  floatingSearchInput: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '600',
    color: '#142238',
    paddingVertical: 4,
  },
  clearSearchIconBtn: {
    padding: 6,
  },
  filterActionBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#E8F5EE', // Light Green tint
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 6,
    position: 'relative',
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  filterActionBtnActive: {
    backgroundColor: '#146336', // Forest Green Active
    borderColor: '#146336',
  },
  filterActiveDot: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#F59E0B',
  },
  filterModalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
  },
  filterBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  filterSheetContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
    maxHeight: '85%',
  },
  filterHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#CBD5E1',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 12,
  },
  filterSheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    paddingBottom: 10,
  },
  filterSheetTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#142238',
  },
  filterSheetSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  filterCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterSection: {
    marginBottom: 16,
  },
  filterSectionLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#142238',
    marginBottom: 8,
  },
  filterLocationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F4F7F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  filterLocationText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#142238',
  },
  filterTimingRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  filterResetBtn: {
    paddingVertical: 11,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterResetText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
  },
  filterApplyBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: THEME.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: THEME.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  filterApplyText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#FFFFFF',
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
  /* Quick Job Post Slim Banner */
  quickJobPostBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 14,
    marginBottom: 14,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 10,
    elevation: 2,
    shadowColor: '#142238',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  quickJobPostIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#146336',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickJobPostTextWrap: {
    flex: 1,
  },
  quickJobPostTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#142238',
  },
  quickJobPostSub: {
    fontSize: 10.5,
    color: '#64748B',
    marginTop: 1,
  },
  quickJobPostArrow: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#E8F5EE',
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* Top Nearby Mistris Section */
  topMistrisSection: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 14,
    marginBottom: 16,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    elevation: 2,
    shadowColor: '#142238',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  nearbyAreaPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#146336',
    backgroundColor: '#E8F5EE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  topMistrisScroll: {
    paddingTop: 8,
    gap: 12,
  },
  topMistriCard: {
    width: 138,
    backgroundColor: '#F8FAF9',
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  topMistriHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  topMistriAvatarWrap: {
    position: 'relative',
  },
  topMistriImg: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  topMistriPlaceholder: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  topMistriVerifiedBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: '#146336',
    width: 14,
    height: 14,
    borderRadius: 7,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  topMistriRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: '#FFFBEB',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 6,
  },
  topMistriRatingText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#B45309',
  },
  topMistriName: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#142238',
  },
  topMistriTrade: {
    fontSize: 10.5,
    color: '#64748B',
    marginTop: 1,
  },
  topMistriFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  topMistriRateLabel: {
    fontSize: 8.5,
    color: '#94A3B8',
    textTransform: 'uppercase',
  },
  topMistriRateVal: {
    fontSize: 12,
    fontWeight: '900',
    color: '#142238',
  },
  topMistriBookBtn: {
    backgroundColor: '#146336',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  topMistriBookBtnText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#FFFFFF',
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
  catOptionLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
  },
  selectedCatOptionLabel: {
    color: THEME.primary,
  },
  /* WORKER HERO & AVAILABILITY STYLES */
  workerHeroCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1.5,
    borderColor: '#a7f3d0',
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
  },
  workerHeroHeader: {
    marginBottom: 12,
  },
  workerBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginBottom: 6,
  },
  workerBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#059669',
  },
  workerHeroTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0f172a',
    lineHeight: 22,
  },
  workerHeroSubtitle: {
    fontSize: 11.5,
    color: '#64748b',
    marginTop: 3,
    lineHeight: 16,
  },
  inputMiniLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
    marginBottom: 5,
    textTransform: 'uppercase',
  },
  shiftChipsRow: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  shiftChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  shiftChipActive: {
    backgroundColor: '#ecfdf5',
    borderColor: '#059669',
  },
  shiftChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  shiftChipTextActive: {
    color: '#047857',
    fontWeight: '800',
  },
  optionalInputsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  optionalRateInput: {
    flex: 1.1,
    height: 42,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    paddingHorizontal: 10,
    fontSize: 12,
    color: '#0f172a',
  },
  optionalNoteInput: {
    flex: 2,
    height: 42,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    paddingHorizontal: 10,
    fontSize: 12,
    color: '#0f172a',
  },
  workerSubmitBtn: {
    marginTop: 14,
    backgroundColor: '#059669',
    borderRadius: 12,
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  workerSubmitBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },
  /* WORKER POSTS LIST */
  myPostsSection: {
    marginBottom: 16,
  },
  emptyWorkerPostsCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  emptyWorkerPostsTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334155',
    marginTop: 8,
  },
  emptyWorkerPostsSub: {
    fontSize: 11.5,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 16,
    paddingHorizontal: 10,
  },
  workerPostItemCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  workerPostTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  workerPostDateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  workerPostDateText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#059669',
  },
  workerPostShiftBadge: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  workerPostShiftText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  workerPostDeleteBtn: {
    padding: 5,
  },
  workerPostMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  workerPostMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  workerPostMetaText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '500',
  },
  workerPostNoteText: {
    fontSize: 11.5,
    color: '#64748b',
    marginTop: 6,
    fontStyle: 'italic',
  },
  /* CLIENT AVAILABLE WORKERS FEED */
  availableFeedSection: {
    marginTop: 16,
    marginBottom: 12,
  },
  availWorkerFeedCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 5,
    elevation: 1,
  },
  availWorkerHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  availWorkerName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
  },
  availWorkerTrade: {
    fontSize: 12,
    color: THEME.primary,
    fontWeight: '600',
    marginTop: 1,
  },
  availWorkerRatingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#fffbeb',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  availWorkerRatingText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#b45309',
  },
  sordarMiniBadge: {
    backgroundColor: '#eff6ff',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  sordarMiniBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1d4ed8',
  },
  availWorkerDetailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
    flexWrap: 'wrap',
  },
  availWorkerDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  availWorkerDetailText: {
    fontSize: 11.5,
    color: '#475569',
  },
  availWorkerNote: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 5,
    fontStyle: 'italic',
  },
  availWorkerBookBtn: {
    marginTop: 10,
    backgroundColor: THEME.primary,
    borderRadius: 10,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  availWorkerBookBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  /* BUDGET & PRICE FILTER STYLES */
  budgetSectionWrap: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  budgetHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  budgetClearText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#ef4444',
  },
  budgetChipsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  budgetChip: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  budgetChipActive: {
    backgroundColor: '#ecfdf5',
    borderColor: '#059669',
  },
  budgetChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  budgetChipTextActive: {
    color: '#059669',
    fontWeight: '800',
  },
  customBudgetInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 8,
    height: 36,
  },
  takaSign: {
    fontSize: 13,
    fontWeight: '800',
    color: THEME.primary,
    marginRight: 6,
  },
  customBudgetInput: {
    flex: 1,
    fontSize: 12,
    color: '#1e293b',
    paddingVertical: 0,
  },
  budgetResultBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#86efac',
    gap: 6,
  },
  budgetResultBannerText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: '#065f46',
  },
  budgetBannerClearBtn: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#86efac',
  },
  budgetBannerClearText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#059669',
  },
  budgetNoticeCard: {
    backgroundColor: '#fffbeb',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#fde68a',
  },
  budgetNoticeHeader: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
  },
  budgetWarningIconWrap: {
    marginTop: 2,
  },
  budgetNoticeTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#92400e',
  },
  budgetNoticeSub: {
    fontSize: 11,
    color: '#b45309',
    marginTop: 3,
    lineHeight: 16,
  },
  budgetClearBigBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 8,
    paddingVertical: 7,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#fcd34d',
    gap: 6,
  },
  budgetClearBigBtnText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#92400e',
  },
});
