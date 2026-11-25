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
}) {
  const { width } = useWindowDimensions();

  // Role detection
  const isWorker = user?.role === 'mistri' || user?.role === 'agent';

  // Responsive calculations: feature cards take 2 columns with 10px gap
  const featureCardWidth = Math.floor((width - 32 - 10) / 2);

  // Search inputs
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [locationInput, setLocationInput] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Worker Availability Post state
  const [availDate, setAvailDate] = useState(getTomorrowString());
  const [availArea, setAvailArea] = useState(user?.area || user?.address || '');
  const [availShift, setAvailShift] = useState('Full Day');
  const [availDailyRate, setAvailDailyRate] = useState('');
  const [availNote, setAvailNote] = useState('');
  const [submittingAvail, setSubmittingAvail] = useState(false);
  const [myAvailPosts, setMyAvailPosts] = useState([]);
  const [showAvailDatePicker, setShowAvailDatePicker] = useState(false);

  // Client Feed: Live available workers
  const [availableWorkersFeed, setAvailableWorkersFeed] = useState([]);
  const [showRateCardModal, setShowRateCardModal] = useState(false);
  const [marketRates, setMarketRates] = useState([]);

  const DEFAULT_MARKET_RATES = [
    { trade: 'রাজ মিস্ত্রি', avg: 'গড় ৯০০ ৳ / দিন', rate: '৮০০ - ১,০০০ ৳', type: 'প্রতি দিন', sub: 'ইট গাঁথুনি, প্লাস্টার, আরসিসি ঢালাই' },
    { trade: 'প্লাম্বার (পাইপ মিস্ত্রি)', avg: 'গড় ৬৫০ ৳ / কাজ', rate: '৫০০ - ৮০০ ৳', type: 'প্রতি ভিজিট/কাজ', sub: 'পাইপ লিক, মোটর ফিটিং, স্যানিটারি' },
    { trade: 'ইলেকট্রিশিয়ান', avg: 'গড় ৬৫০ ৳ / কাজ', rate: '৫০০ - ৮০০ ৳', type: 'প্রতি ভিজিট/কাজ', sub: 'ওয়্যারিং, ফ্যান, সুইচ-বোর্ড মেরামত' },
    { trade: 'কাঠ মিস্ত্রি', avg: 'গড় ১,০০০ ৳ / দিন', rate: '৮০০ - ১,২০০ ৳', type: 'প্রতি দিন', sub: 'দরজা-জানালা, ফার্নিচার, ক্যাবিনেট' },
    { trade: 'রঙ মিস্ত্রি', avg: 'গড় ৮০০ ৳ / দিন', rate: '৭০০ - ৯০০ ৳', type: 'প্রতি দিন', sub: 'দেয়াল রং, পুটি ও ডেকোরেশন' },
    { trade: 'এসি ও ফ্রিজ টেকনিশিয়ান', avg: 'গড় ৮০০ ৳ / কাজ', rate: '৬০০ - ১,০০০ ৳', type: 'প্রতি সার্ভিস', sub: 'মাস্টার ওয়াশ, গ্যাস রিফিল, মেরামত' },
    { trade: 'টাইলস ও মার্বেল মিস্ত্রি', avg: 'গড় ১,০০০ ৳ / দিন', rate: '৮০০ - ১,২০০ ৳', type: 'প্রতি দিন', sub: 'মেঝে ও দেয়াল টাইলস ফিটিং' },
    { trade: 'ওয়েল্ডার ও গ্রিল মিস্ত্রি', avg: 'গড় ৯০০ ৳ / দিন', rate: '৮০০ - ১,১০০ ৳', type: 'প্রতি দিন', sub: 'গ্রিল, কলাপসিবল গেট, মেটাল কাজ' },
    { trade: 'দিনমজুর ও নির্মাণ সহকারী', avg: 'গড় ৬৫০ ৳ / দিন', rate: '৬০০ - ৭৫০ ৳', type: 'প্রতি দিন', sub: 'মালামাল বহন, মাটি কাটা, লোডিং' },
    { trade: 'গাড়ি ও মোটর মেকানিক', avg: 'গড় ৭৫০ ৳ / কাজ', rate: '৫০০ - ১,০০০ ৳', type: 'প্রতি সার্ভিস', sub: 'ইঞ্জিন টিউন-আপ, সাসপেনশন, ব্রেক' },
  ];

  // Load initial data
  useEffect(() => {
    fetchMarketRates();
    if (isWorker) {
      fetchMyAvailabilityPosts();
    } else {
      fetchAvailableWorkersFeed();
    }
  }, [isWorker]);

  const fetchMarketRates = async () => {
    try {
      const data = await apiRequest('/api/mistris/market-rates');
      if (Array.isArray(data) && data.length > 0) {
        setMarketRates(data);
      }
    } catch (e) {
      // fallback to default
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
  useEffect(() => {
    if (currentArea) {
      setLocationInput(currentArea);
      // Automatically search mistris in selected area
      executeSearch(null, false, null, currentArea);
    }
  }, [currentArea]);

  // Results state
  const [hasSearched, setHasSearched] = useState(false);
  const [mistris, setMistris] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [sortBy, setSortBy] = useState('nearest');

  // Coverage radius: Mistris within 20 km are local/nearby; >20 km are distant
  const COVERAGE_RADIUS_KM = 20;

  const { nearbyMistris, distantMistris } = React.useMemo(() => {
    const nearby = [];
    const distant = [];
    for (const m of mistris) {
      if (m.isDirectAreaMatch || (m.distanceKm !== null && m.distanceKm <= COVERAGE_RADIUS_KM)) {
        nearby.push(m);
      } else {
        distant.push(m);
      }
    }
    return { nearbyMistris: nearby, distantMistris: distant };
  }, [mistris]);

  const executeSearch = async (categoryOverride = null, isPull = false, sortOverride = null, areaOverride = null) => {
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

      const areaQuery = (areaOverride !== null ? areaOverride : locationInput || currentArea || 'ঢাকা').trim();

      if (areaQuery && areaQuery !== 'All') {
        params.append('area', areaQuery);
      }

      if (scheduledDate.trim()) {
        params.append('date', scheduledDate.trim());
      }

      // Geo coordinates for nearest calculation from the selected area
      const areaCoords = (areaQuery === currentArea && userCoords) ? userCoords : getCoordinatesForArea(areaQuery);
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
      keyboardShouldPersistTaps="handled"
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
          /* CLIENT VIEW: Search Card */
          <>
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

              {/* Row 2: Location Selector Pill */}
              <TouchableOpacity
                style={styles.searchLocationRow}
                onPress={onSelectAreaModal}
                activeOpacity={0.75}
              >
                <View style={styles.locationIconWrap}>
                  <AppIcon name="location" size={16} color={THEME.primary} />
                </View>
                <View style={styles.catTextWrap}>
                  <Text style={styles.catSmallLabel}>কাজের এলাকা বা জেলা</Text>
                  <Text style={styles.searchLocationDisplayText} numberOfLines={1}>
                    {locationInput || currentArea || 'ঢাকা'}
                  </Text>
                </View>
                <View style={styles.changeCategoryBadge}>
                  <Text style={styles.changeCategoryText}>পরিবর্তন</Text>
                  <AppIcon name="chevron-down" size={11} color={THEME.primary} />
                </View>
              </TouchableOpacity>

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

              {/* Rate Card Transparency Link */}
              <TouchableOpacity
                style={styles.rateCardPillBtn}
                onPress={() => setShowRateCardModal(true)}
                activeOpacity={0.8}
              >
                <AppIcon name="receipt-outline" size={13} color={THEME.primary} />
                <Text style={styles.rateCardPillText}>📊 স্বচ্ছ বাজারদর ও রেট কার্ড দেখুন</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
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
          ) : nearbyMistris.length > 0 ? (
            <>
              <View style={styles.nearbySuccessBanner}>
                <AppIcon name="checkmark-circle" size={16} color="#059669" />
                <Text style={styles.nearbySuccessText}>
                  {locationInput || currentArea} ও সংলগ্ন ২০ কি.মি. এর মধ্যে {nearbyMistris.length} জন কারিগর প্রস্তুত
                </Text>
              </View>
              {nearbyMistris.map((item) => (
                <MistriCard
                  key={item._id}
                  mistri={item}
                  onSelect={onOpenMistriDetail}
                  onBookNow={onOpenBooking}
                />
              ))}

              {/* Distant mistris outside 20km */}
              {distantMistris.length > 0 && (
                <View style={styles.distantSection}>
                  <View style={styles.distantHeaderWrap}>
                    <AppIcon name="globe-outline" size={16} color="#64748b" />
                    <Text style={styles.distantHeaderTitle}>
                      অন্যান্য দূরবর্তী এলাকার কারিগরগণ ({distantMistris.length} জন)
                    </Text>
                  </View>
                  <Text style={styles.distantHeaderSub}>
                    এই কারিগরগণ ২০ কি.মি. সীমার বাইরে অবস্থিত
                  </Text>
                  {distantMistris.map((item) => (
                    <MistriCard
                      key={item._id}
                      mistri={item}
                      onSelect={onOpenMistriDetail}
                      onBookNow={onOpenBooking}
                    />
                  ))}
                </View>
              )}
            </>
          ) : distantMistris.length > 0 ? (
            /* Uncovered Area: No mistris within 20km */
            <View>
              <View style={styles.uncoveredNoticeCard}>
                <View style={styles.uncoveredIconCircle}>
                  <AppIcon name="alert-circle" size={32} color="#d97706" />
                </View>
                <View style={styles.uncoveredBadge}>
                  <Text style={styles.uncoveredBadgeText}>২০ কি.মি. কভারেজ সীমার বাইরে</Text>
                </View>
                <Text style={styles.uncoveredTitle}>
                  "{locationInput || currentArea}" এলাকায় এখনও সেবা চালু হয়নি
                </Text>
                <Text style={styles.uncoveredDesc}>
                  আপনার নির্বাচিত এলাকার ২০ কি.মি. ব্যাসার্ধের মধ্যে বর্তমানে কোনো সক্রিয় কারিগর নেই। Mistri Q এর কার্যক্রম বর্তমানে ঢাকা ও চাঁদপুর জেলায় ব্যাপকভাবে চালু রয়েছে এবং খুব শীঘ্রই আপনার এলাকায় আসছে।
                </Text>

                <View style={styles.uncoveredBtnRow}>
                  <TouchableOpacity
                    style={styles.uncoveredAreaBtn}
                    onPress={onSelectAreaModal}
                    activeOpacity={0.8}
                  >
                    <AppIcon name="location" size={15} color="#ffffff" />
                    <Text style={styles.uncoveredAreaBtnText}>অন্য এলাকা বেছে নিন</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.uncoveredJoinBtn}
                    onPress={() => {
                      Alert.alert(
                        'কারিগর হিসেবে যুক্ত হোন',
                        'আপনার এলাকায় Mistri Q-এর ভেরিফাইড কারিগর হতে প্রোফাইল খুলুন।',
                        [
                          { text: 'ঠিক আছে', style: 'default' },
                        ]
                      );
                    }}
                    activeOpacity={0.8}
                  >
                    <AppIcon name="hammer" size={15} color="#0A5C36" />
                    <Text style={styles.uncoveredJoinBtnText}>এই এলাকায় কারিগর হতে চান?</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Show distant mistris clearly labeled */}
              <View style={styles.distantSection}>
                <View style={styles.distantHeaderWrap}>
                  <AppIcon name="globe-outline" size={16} color="#64748b" />
                  <Text style={styles.distantHeaderTitle}>
                    দূরবর্তী অন্যান্য জেলার কারিগরগণ ({distantMistris.length} জন)
                  </Text>
                </View>
                <Text style={styles.distantHeaderSub}>
                  ⚠️ সতর্কতা: এই কারিগরগণ আপনার এলাকা থেকে ২০ কি.মি.-এর বেশি দূরে অবস্থিত।
                </Text>
                {distantMistris.map((item) => (
                  <MistriCard
                    key={item._id}
                    mistri={item}
                    onSelect={onOpenMistriDetail}
                    onBookNow={onOpenBooking}
                  />
                ))}
              </View>
            </View>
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

              {/* Section: Live Available Workers Feed (Sorted by Rating) */}
              {availableWorkersFeed.length > 0 && (
                <View style={styles.availableFeedSection}>
                  <View style={styles.popularCategoryHeader}>
                    <View style={styles.popularHeaderTitleWrap}>
                      <View style={[styles.popularHeaderDot, { backgroundColor: '#10b981' }]} />
                      <Text style={styles.popularCategoryTitle}>⚡ কাজের জন্য প্রস্তুত কারিগরগণ</Text>
                    </View>
                    <TouchableOpacity onPress={fetchAvailableWorkersFeed} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                      <AppIcon name="refresh" size={14} color={THEME.primary} />
                    </TouchableOpacity>
                  </View>

                  {availableWorkersFeed.slice(0, 5).map((w) => (
                    <View key={w._id} style={styles.availWorkerFeedCard}>
                      <View style={styles.availWorkerHeaderRow}>
                        <View style={{ flex: 1 }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <Text style={styles.availWorkerName}>{w.mistriName || 'দক্ষ কারিগর'}</Text>
                            {w.isSordar ? (
                              <View style={styles.sordarMiniBadge}>
                                <Text style={styles.sordarMiniBadgeText}>সর্দার ({w.teamSize || 1})</Text>
                              </View>
                            ) : null}
                          </View>
                          <Text style={styles.availWorkerTrade}>{w.category}</Text>
                        </View>
                        <View style={styles.availWorkerRatingBadge}>
                          <AppIcon name="star" size={11} color="#f59e0b" />
                          <Text style={styles.availWorkerRatingText}>
                            {w.rating?.toFixed(1) || '5.0'}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.availWorkerDetailsRow}>
                        <View style={styles.availWorkerDetailItem}>
                          <AppIcon name="calendar-outline" size={12} color="#059669" />
                          <Text style={styles.availWorkerDetailText}>{w.date} ({w.shift})</Text>
                        </View>
                        <View style={styles.availWorkerDetailItem}>
                          <AppIcon name="location-outline" size={12} color="#64748b" />
                          <Text style={styles.availWorkerDetailText}>{w.area}</Text>
                        </View>
                        {w.dailyRate ? (
                          <View style={styles.availWorkerDetailItem}>
                            <AppIcon name="cash-outline" size={12} color="#64748b" />
                            <Text style={styles.availWorkerDetailText}>৳{w.dailyRate}/দিন</Text>
                          </View>
                        ) : null}
                      </View>

                      {w.note ? (
                        <Text style={styles.availWorkerNote}>"{w.note}"</Text>
                      ) : null}

                      <TouchableOpacity
                        style={styles.availWorkerBookBtn}
                        onPress={() => {
                          const mistriObj = {
                            ...(w.mistri && typeof w.mistri === 'object' ? w.mistri : {}),
                            _id: (w.mistri && typeof w.mistri === 'object' ? w.mistri._id : w.mistri) || w._id,
                            name: (w.mistri && typeof w.mistri === 'object' && w.mistri.name) || w.mistriName || 'দক্ষ কারিগর',
                            category: (w.mistri && typeof w.mistri === 'object' && w.mistri.category) || w.category,
                            dailyRate: Number(w.dailyRate || (w.mistri && w.mistri.dailyRate) || 800),
                            hourlyRate: Number((w.mistri && w.mistri.hourlyRate) || 100),
                            rating: Number((w.mistri && w.mistri.rating) || w.rating || 4.8),
                            reviewCount: Number((w.mistri && w.mistri.reviewCount) || w.reviewsCount || 10),
                            experienceYears: Number((w.mistri && w.mistri.experienceYears) || 2),
                            location: {
                              area: w.area || (w.mistri && w.mistri.location && w.mistri.location.area) || 'ঢাকা',
                              city: (w.mistri && w.mistri.location && w.mistri.location.city) || w.area || 'Dhaka',
                              address: (w.mistri && w.mistri.location && w.mistri.location.address) || `${w.area || 'ঢাকা'}, বাংলাদেশ`,
                            },
                            avatar: (w.mistri && w.mistri.avatar) || null,
                            bio: w.note || (w.mistri && w.mistri.bio) || `${w.mistriName || 'দক্ষ কারিগর'} কাজের জন্য সম্পূর্ণ প্রস্তুত ও ফ্রি আছেন।`,
                            skills: (w.mistri && w.mistri.skills) || [w.category],
                            scheduledDate: w.date,
                            scheduledShift: w.shift,
                          };
                          onOpenBooking(mistriObj);
                        }}
                        activeOpacity={0.8}
                      >
                        <AppIcon name="call" size={13} color="#ffffff" />
                        <Text style={styles.availWorkerBookBtnText}>সরাসরি বুক বা কল দিন</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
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

      {/* Market Rate Card Transparency Modal */}
      <Modal
        visible={showRateCardModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowRateCardModal(false)}
      >
        <View style={styles.modalOverlay}>
          {/* Top backdrop touch area - closes modal when clicked outside */}
          <TouchableOpacity
            style={{ flex: 1, width: '100%' }}
            activeOpacity={1}
            onPress={() => setShowRateCardModal(false)}
          />
          <View style={styles.rateCardModalCard}>
            <View style={styles.catModalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.catModalTitle}>📊 স্বচ্ছ বাজারদর ও রেট কার্ড</Text>
                <Text style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                  সারাদেশের গড় বাজারদর ও নির্ভরযোগ্য পারিশ্রমিক তালিকা
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setShowRateCardModal(false)}
                style={styles.catModalClose}
              >
                <AppIcon name="close" size={18} color="#64748b" />
              </TouchableOpacity>
            </View>

            <View style={styles.rateCardHelpBanner}>
              <AppIcon name="information-circle" size={15} color="#059669" />
              <Text style={styles.rateCardHelpText}>
                এখানে প্রদত্ত রেট সমগ্র বাংলাদেশের বিভিন্ন জেলা যাচাই করে নির্ধারিত গড় মান।
              </Text>
            </View>

            <ScrollView 
              style={styles.rateCardScrollView} 
              contentContainerStyle={{ paddingBottom: 60 }}
              showsVerticalScrollIndicator={true}
              nestedScrollEnabled={true}
              keyboardShouldPersistTaps="handled"
              bounces={true}
            >
              {(marketRates.length > 0 ? marketRates : DEFAULT_MARKET_RATES).map((item, idx) => (
                <View key={idx} style={styles.rateCardItem}>
                  <View style={{ flex: 1, paddingRight: 8 }}>
                    <Text style={styles.rateCardTrade}>{item.trade}</Text>
                    <Text style={styles.rateCardSub}>{item.sub}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                      <View style={styles.avgBadgePill}>
                        <Text style={styles.avgBadgeText}>{item.avg}</Text>
                      </View>
                      {item.isRealtime && item.count > 0 ? (
                        <View style={styles.realtimeBadgePill}>
                          <Text style={styles.realtimeBadgeText}>🟢 {item.count} জন কারিগরের মজুরির গড়</Text>
                        </View>
                      ) : null}
                    </View>
                  </View>
                  <View style={{ alignItems: 'flex-end', justifyContent: 'center' }}>
                    <Text style={styles.rateCardPrice}>{item.rate}</Text>
                    <Text style={styles.rateCardType}>{item.type}</Text>
                  </View>
                </View>
              ))}
            </ScrollView>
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
  searchLocationDisplayText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0f172a',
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
  /* RATE CARD STYLES */
  rateCardModalCard: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 20,
    height: '82%',
    maxHeight: '86%',
    width: '100%',
  },
  rateCardHelpBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    marginTop: 10,
    marginBottom: 8,
  },
  rateCardHelpText: {
    fontSize: 11,
    color: '#065f46',
    fontWeight: '500',
    flex: 1,
  },
  rateCardScrollView: {
    flex: 1,
    marginTop: 4,
  },
  avgBadgePill: {
    backgroundColor: '#dcfce7',
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  avgBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#047857',
  },
  realtimeBadgePill: {
    backgroundColor: '#eff6ff',
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  realtimeBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1d4ed8',
  },
  rateCardPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 7,
    marginTop: 8,
    borderRadius: 8,
    backgroundColor: '#ecfdf5',
  },
  rateCardPillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: THEME.primaryDark,
  },
  rateCardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  rateCardTrade: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  rateCardSub: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  rateCardPrice: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#059669',
  },
  rateCardType: {
    fontSize: 10.5,
    color: '#94a3b8',
    marginTop: 2,
  },
  uncoveredNoticeCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 22,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#fef3c7',
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#f59e0b',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  uncoveredIconCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#fef3c7',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  uncoveredBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 10,
  },
  uncoveredBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#b45309',
  },
  uncoveredTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
    textAlign: 'center',
    marginBottom: 8,
  },
  uncoveredDesc: {
    fontSize: 12.5,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 18,
  },
  uncoveredBtnRow: {
    width: '100%',
    gap: 10,
  },
  uncoveredAreaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: THEME.primary,
    paddingVertical: 12,
    borderRadius: 12,
  },
  uncoveredAreaBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#ffffff',
  },
  uncoveredJoinBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#ecfdf5',
    borderWidth: 1.5,
    borderColor: '#a7f3d0',
    paddingVertical: 11,
    borderRadius: 12,
  },
  uncoveredJoinBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#065f46',
  },
  nearbySuccessBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ecfdf5',
    borderWidth: 1,
    borderColor: '#a7f3d0',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 14,
  },
  nearbySuccessText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#065f46',
    flex: 1,
  },
  distantSection: {
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  distantHeaderWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  distantHeaderTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#475569',
  },
  distantHeaderSub: {
    fontSize: 11.5,
    color: '#94a3b8',
    marginBottom: 12,
  },
});
