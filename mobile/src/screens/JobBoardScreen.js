import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
  TextInput,
  Modal,
  ScrollView,
  Platform,
  Keyboard,
  KeyboardAvoidingView,
} from 'react-native';
import AppIcon from '../components/AppIcon';
import { THEME, CATEGORIES, SHIFTS } from '../config';
import { formatTaka, toBengaliNumber, getCategoryLabel, translateShift } from '../utils/formatters';
import { apiRequest } from '../services/api';

const QUICK_AREAS = ['All', 'ঢাকা', 'চাঁদপুর', 'চট্টগ্রাম', 'খাগড়াছড়ি', 'সিলেট', 'রাজশাহী', 'কুমিল্লা'];

export default function JobBoardScreen({
  currentUser,
  currentArea = 'All',
  onSelectAreaModal,
  onOpenBooking,
  onRequireLogin,
}) {
  const isWorker = currentUser?.role === 'mistri' || currentUser?.role === 'agent';
  const isCustomer = !currentUser || currentUser?.role === 'customer';

  // Sub-tab: 'workers' (⚡ প্রস্তুত কারিগর) vs 'jobs' (💼 কাজের রিকোয়েস্ট)
  const [activeSubTab, setActiveSubTab] = useState(isWorker ? 'jobs' : 'workers');
  const [selectedArea, setSelectedArea] = useState(currentArea || 'All');

  // Enforce workers always stay on 'jobs' subtab (client jobs only)
  useEffect(() => {
    if (isWorker) {
      setActiveSubTab('jobs');
    }
  }, [isWorker]);

  // Data states
  const [availableWorkers, setAvailableWorkers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Worker apply state
  const [applyingJob, setApplyingJob] = useState(null);
  const [applyNote, setApplyNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Client Post Job State
  const [showPostModal, setShowPostModal] = useState(false);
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
  const [postCategory, setPostCategory] = useState('Raj Mistri');
  const [postLocation, setPostLocation] = useState('');
  const [postDate, setPostDate] = useState(new Date().toISOString().split('T')[0]);
  const [postDurationDays, setPostDurationDays] = useState('1');
  const [postShift, setPostShift] = useState('Full Day (8 AM - 5 PM)');
  const [postRate, setPostRate] = useState('800');
  const [postDesc, setPostDesc] = useState('');
  const [postIsUrgent, setPostIsUrgent] = useState(false);
  const [postIsTeamRequest, setPostIsTeamRequest] = useState(false);
  const [postTeamSize, setPostTeamSize] = useState('5');
  const [posting, setPosting] = useState(false);

  const getOffsetDateStr = (offsetDays) => {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().split('T')[0];
  };

  const getComputedEndDate = (startStr, durationStr) => {
    try {
      const s = new Date(startStr);
      if (isNaN(s.getTime())) return startStr;
      const days = Math.max(1, parseInt(durationStr, 10) || 1);
      s.setDate(s.getDate() + days - 1);
      return s.toISOString().split('T')[0];
    } catch {
      return startStr;
    }
  };

  // Mistri Post Availability State
  const [showAvailModal, setShowAvailModal] = useState(false);
  const [availDate, setAvailDate] = useState(new Date().toISOString().split('T')[0]);
  const [availShift, setAvailShift] = useState('Full Day (8 AM - 5 PM)');
  const [availArea, setAvailArea] = useState('');
  const [availNote, setAvailNote] = useState('');
  const [postingAvail, setPostingAvail] = useState(false);

  // Sync selectedArea when parent currentArea changes (e.g. from navbar area selector)
  useEffect(() => {
    if (currentArea && currentArea !== 'All') {
      setSelectedArea(currentArea);
    }
  }, [currentArea]);

  const fetchData = useCallback(async (isPull = false) => {
    try {
      if (isPull) setRefreshing(true);
      else setLoading(true);

      const todayStr = new Date().toISOString().split('T')[0];

      // Fetch ready workers
      const availParams = new URLSearchParams();
      if (selectedArea && selectedArea !== 'All') {
        availParams.append('area', selectedArea);
      }
      const availRes = await apiRequest(`/api/mistris/availability-posts?${availParams.toString()}`);
      if (Array.isArray(availRes)) {
        // Enforce auto-delete / auto-filter of past dates
        const activeWorkers = availRes.filter((w) => !w.date || w.date >= todayStr);
        setAvailableWorkers(activeWorkers);
      }

      // Fetch jobs and waiting bookings
      const jobParams = new URLSearchParams();
      if (selectedArea && selectedArea !== 'All') {
        jobParams.append('area', selectedArea);
      }
      const jobsRes = await apiRequest(`/api/mistris/jobs/available?${jobParams.toString()}`);
      if (Array.isArray(jobsRes)) {
        // Enforce auto-filter of past dates
        const activeJobs = jobsRes.filter((j) => !j.scheduledDate || j.scheduledDate >= todayStr);
        setJobs(activeJobs);
      }
    } catch (err) {
      console.error('Fetch job board data error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedArea]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Apply to Job
  const handleApplyPress = (job) => {
    if (!currentUser) {
      Alert.alert(
        'লগইন প্রয়োজন',
        'কাজের জন্য আবেদন করতে কারিগর বা সর্দার একাউন্টে লগইন করুন।',
        [
          { text: 'বাতিল', style: 'cancel' },
          { text: 'লগইন করুন', onPress: onRequireLogin },
        ]
      );
      return;
    }

    if (currentUser.role !== 'mistri' && currentUser.role !== 'agent') {
      Alert.alert('অননুমোদিত', 'শুধুমাত্র রেজিস্টার্ড মিস্ত্রি বা এরিয়া সর্দাররা কাজের জন্য আবেদন করতে পারবেন।');
      return;
    }

    setApplyingJob(job);
    setApplyNote('');
  };

  const handleConfirmApply = async () => {
    if (!applyingJob) return;

    try {
      setSubmitting(true);
      const res = await apiRequest(`/api/mistris/jobs/${applyingJob._id}/apply`, {
        method: 'POST',
        body: JSON.stringify({ note: applyNote.trim() }),
      });

      Alert.alert('আবেদন সফল!', res.message || 'আপনার কাজের আবেদন সফলভাবে গৃহীত হয়েছে!');
      setApplyingJob(null);
      fetchData(true);
    } catch (err) {
      Alert.alert('আবেদনে সমস্যা', err.message || 'আবেদন করতে ব্যর্থ হয়েছে।');
    } finally {
      setSubmitting(false);
    }
  };

  // Client creates job post
  const handleCreateJobPost = async () => {
    if (!currentUser) {
      Alert.alert('লগইন প্রয়োজন', 'কাজের রিকোয়েস্ট পোস্ট করতে দয়া করে অ্যাকাউন্টে লগইন করুন।', [
        { text: 'বাতিল', style: 'cancel' },
        { text: 'লগইন করুন', onPress: onRequireLogin },
      ]);
      return;
    }

    if (!postDesc.trim()) {
      Alert.alert('বিবরণ আবশ্যক', 'অনুগ্রহ করে কি ধরণের কাজ করাতে চান তা সংক্ষেপে লিখুন।');
      return;
    }

    const loc = postLocation.trim() || (selectedArea !== 'All' ? selectedArea : 'মিরপুর, ঢাকা');
    const computedEndDate = getComputedEndDate(postDate, postDurationDays);

    try {
      setPosting(true);
      await apiRequest('/api/hires/post-job', {
        method: 'POST',
        body: JSON.stringify({
          category: postCategory,
          location: loc,
          scheduledDate: postDate,
          durationDays: Math.max(1, parseInt(postDurationDays, 10) || 1),
          endDate: computedEndDate,
          scheduledShift: postShift,
          agreedRate: Number(postRate) || 800,
          workDescription: postDesc.trim(),
          isUrgent: postIsUrgent,
          isTeamRequest: postIsTeamRequest,
          requestedTeamSize: Number(postTeamSize) || (postIsTeamRequest ? 5 : 1),
        }),
      });

      Alert.alert(
        'কাজের রিকোয়েস্ট পোস্ট হয়েছে!',
        'আপনার এলাকার কারিগর ও সর্দাররা এটি দেখতে পাবেন এবং আবেদন করবেন। আবেদনকারীদের তালিকা "আমার বুকিং" মেনুতে দেখতে পারবেন।'
      );
      setShowPostModal(false);
      setPostDesc('');
      fetchData(true);
    } catch (err) {
      Alert.alert('পোস্ট ব্যর্থ', err.message || 'কাজের রিকোয়েস্ট পোস্ট করা সম্ভব হয়নি।');
    } finally {
      setPosting(false);
    }
  };

  // Mistri/Sordar posts availability
  const handleCreateAvailability = async () => {
    if (!currentUser) {
      Alert.alert('লগইন প্রয়োজন', 'কাজের প্রস্তুতি পোস্ট করতে লগইন করুন।', [
        { text: 'বাতিল', style: 'cancel' },
        { text: 'লগইন করুন', onPress: onRequireLogin },
      ]);
      return;
    }

    const area = availArea.trim() || (selectedArea !== 'All' ? selectedArea : 'ঢাকা');

    try {
      setPostingAvail(true);
      await apiRequest('/api/mistris/availability-posts', {
        method: 'POST',
        body: JSON.stringify({
          date: availDate,
          shift: availShift,
          area: area,
          note: availNote.trim() || `${availDate} তারিখে কাজের জন্য সম্পূর্ণ প্রস্তুত ও ফ্রি আছি।`,
        }),
      });

      Alert.alert('পোস্ট সফল হয়েছে!', 'আপনার কাজের প্রস্তুতি বোর্ডের তালিকাভুক্ত হয়েছে। গ্রাহকরা আপনাকে সরাসরি বুক করতে পারবেন।');
      setShowAvailModal(false);
      setAvailNote('');
      fetchData(true);
    } catch (err) {
      Alert.alert('পোস্ট ব্যর্থ', err.message || 'প্রস্তুতি পোস্ট করা সম্ভব হয়নি।');
    } finally {
      setPostingAvail(false);
    }
  };

  // Delete own availability post
  const handleDeletePost = (postId) => {
    Alert.alert(
      'পোস্ট মুছবেন?',
      'আপনি কি এই প্রস্তুতি পোস্টটি মুছে ফেলতে চান?',
      [
        { text: 'বাতিল', style: 'cancel' },
        {
          text: 'হ্যাঁ, মুছুন',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiRequest(`/api/mistris/availability-posts/${postId}`, { method: 'DELETE' });
              Alert.alert('সফল', 'পোস্টটি মুছে ফেলা হয়েছে।');
              fetchData(true);
            } catch (e) {
              Alert.alert('সমস্যা', e.message || 'মুছে ফেলা সম্ভব হয়নি।');
            }
          },
        },
      ]
    );
  };

  // Build combined area list ensuring currentArea and selectedArea are present
  const displayAreas = Array.from(
    new Set([
      'All',
      selectedArea !== 'All' ? selectedArea : null,
      currentArea !== 'All' ? currentArea : null,
      ...QUICK_AREAS,
    ].filter(Boolean))
  );

  return (
    <View style={styles.container}>
      {/* Header Banner */}
      <View style={styles.banner}>
        <View style={styles.bannerIcon}>
          <AppIcon name="briefcase" size={22} color="#ffffff" />
        </View>
        <View style={styles.bannerText}>
          <Text style={styles.bannerTitle}>
            {isWorker ? 'গ্রাহকদের কাজের রিকোয়েস্ট ও আবেদন' : 'কাজের বোর্ড ও রিকোয়েস্ট'}
          </Text>
          <Text style={styles.bannerSubtitle}>
            {isWorker
              ? 'এলাকার অপেক্ষমান গ্রাহকদের কাজের রিকোয়েস্টে আবেদন করুন অথবা নিজের প্রাপ্যতা পোস্ট করুন।'
              : 'কাজের জন্য প্রস্তুত কারিগরদের সরাসরি বুক করুন অথবা নতুন কাজের রিকোয়েস্ট পোস্ট করুন।'}
          </Text>
        </View>
      </View>

      {/* Dual Segmented Sub-Tabs (Shown ONLY to Customers; Workers directly see Client Jobs) */}
      {!isWorker && (
        <View style={styles.subTabContainer}>
          <TouchableOpacity
            style={[styles.subTabItem, activeSubTab === 'workers' && styles.subTabItemActive]}
            onPress={() => setActiveSubTab('workers')}
            activeOpacity={0.8}
          >
            <AppIcon
              name="flash"
              size={14}
              color={activeSubTab === 'workers' ? THEME.primary : '#64748b'}
            />
            <Text
              style={[styles.subTabText, activeSubTab === 'workers' && styles.subTabTextActive]}
            >
              প্রস্তুত কারিগর ({toBengaliNumber(availableWorkers.length)})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.subTabItem, activeSubTab === 'jobs' && styles.subTabItemActive]}
            onPress={() => setActiveSubTab('jobs')}
            activeOpacity={0.8}
          >
            <AppIcon
              name="briefcase-outline"
              size={14}
              color={activeSubTab === 'jobs' ? THEME.primary : '#64748b'}
            />
            <Text
              style={[styles.subTabText, activeSubTab === 'jobs' && styles.subTabTextActive]}
            >
              কাজের রিকোয়েস্ট ({toBengaliNumber(jobs.length)})
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Area Selector Banner & Quick Chips */}
      <View style={styles.filterSection}>
        <View style={styles.filterHeaderRow}>
          <Text style={styles.filterTitle}>এলাকা বাছাই:</Text>
          {onSelectAreaModal && (
            <TouchableOpacity
              style={styles.openFullAreaBtn}
              onPress={onSelectAreaModal}
              activeOpacity={0.7}
            >
              <AppIcon name="location" size={13} color={THEME.primary} />
              <Text style={styles.openFullAreaText}>
                {selectedArea === 'All' ? 'সারাদেশ (সকল জেলা)' : selectedArea} • পরিবর্তন
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={displayAreas}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.areaPills}
          renderItem={({ item }) => {
            const isSelected = selectedArea === item;
            return (
              <TouchableOpacity
                style={[styles.areaPill, isSelected && styles.selectedAreaPill]}
                onPress={() => setSelectedArea(item)}
                activeOpacity={0.7}
              >
                <Text style={[styles.areaPillText, isSelected && styles.selectedAreaPillText]}>
                  {item === 'All' ? 'সকল এলাকা' : item}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {/* Content Feed */}
      {loading ? (
        <View style={styles.centerLoading}>
          <ActivityIndicator size="large" color={THEME.primary} />
          <Text style={styles.loadingText}>তথ্য লোড করা হচ্ছে...</Text>
        </View>
      ) : (activeSubTab === 'workers' && !isWorker) ? (
        /* TAB 1: READY WORKERS (Shown ONLY to Customers/Guests) */
        <FlatList
          data={availableWorkers}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchData(true)}
              colors={[THEME.primary]}
              tintColor={THEME.primary}
            />
          }
          ListHeaderComponent={
            isWorker ? (
              <TouchableOpacity
                style={styles.postActionBtn}
                onPress={() => setShowAvailModal(true)}
                activeOpacity={0.85}
              >
                <AppIcon name="add-circle" size={16} color="#ffffff" />
                <Text style={styles.postActionBtnText}>+ কাজের প্রস্তুতি বা ফ্রি সময় পোস্ট করুন</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.customerNoticePill}
                onPress={() => setShowPostModal(true)}
                activeOpacity={0.85}
              >
                <AppIcon name="paper-plane" size={14} color="#146336" />
                <Text style={styles.customerNoticePillText}>
                  মিস্ত্রি পছন্দ না করে উন্মুক্ত রিকোয়েস্ট পোস্ট করতে চান? এখানে ট্যাপ করুন →
                </Text>
              </TouchableOpacity>
            )
          }
          renderItem={({ item }) => {
            const isOwnPost = currentUser && item.user?.toString() === currentUser._id?.toString();
            return (
              <View style={styles.workerCard}>
                <View style={styles.workerCardHeader}>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <Text style={styles.workerName}>{item.mistriName || 'দক্ষ কারিগর'}</Text>
                      {item.isSordar ? (
                        <View style={styles.sordarBadge}>
                          <Text style={styles.sordarBadgeText}>সর্দার ({toBengaliNumber(item.teamSize || 1)} জন)</Text>
                        </View>
                      ) : null}
                    </View>
                    <Text style={styles.workerTrade}>{getCategoryLabel(item.category)}</Text>
                  </View>

                  <View style={styles.ratingBadge}>
                    <AppIcon name="star" size={12} color="#f59e0b" />
                    <Text style={styles.ratingText}>
                      {item.rating?.toFixed(1) || '4.8'}
                    </Text>
                  </View>
                </View>

                {/* Details Row */}
                <View style={styles.metaRow}>
                  <View style={styles.metaItem}>
                    <AppIcon name="calendar-outline" size={13} color="#146336" />
                    <Text style={styles.metaText}>{item.date} ({translateShift(item.shift)})</Text>
                  </View>
                  <View style={styles.metaItem}>
                    <AppIcon name="location-outline" size={13} color="#64748b" />
                    <Text style={styles.metaText}>{item.area}</Text>
                  </View>
                </View>

                {item.note ? (
                  <Text style={styles.workerNote}>"{item.note}"</Text>
                ) : null}

                {/* Footer */}
                <View style={styles.workerFooter}>
                  <View>
                    <Text style={styles.rateLabel}>দৈনিক মজুরি</Text>
                    <Text style={styles.rateValue}>
                      {formatTaka(item.dailyRate || 800)}
                      <Text style={styles.rateUnit}> /দিন</Text>
                    </Text>
                  </View>

                  <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                    {isOwnPost ? (
                      <TouchableOpacity
                        style={styles.deletePostBtn}
                        onPress={() => handleDeletePost(item._id)}
                        activeOpacity={0.8}
                      >
                        <AppIcon name="trash-outline" size={14} color="#dc2626" />
                        <Text style={styles.deletePostBtnText}>মুছুন</Text>
                      </TouchableOpacity>
                    ) : null}

                    {item.status === 'booked' || item.isBooked ? (
                      <View style={[styles.bookWorkerBtn, { backgroundColor: '#94a3b8' }]}>
                        <AppIcon name="lock-closed" size={13} color="#ffffff" />
                        <Text style={styles.bookWorkerBtnText}>এই তারিখে ব্যস্ত</Text>
                      </View>
                    ) : (
                      <TouchableOpacity
                        style={styles.bookWorkerBtn}
                        onPress={() => {
                          const mistriObj = {
                            ...(item.mistri && typeof item.mistri === 'object' ? item.mistri : {}),
                            _id: (item.mistri && typeof item.mistri === 'object' ? item.mistri._id : item.mistri) || item._id,
                            name: (item.mistri && typeof item.mistri === 'object' && item.mistri.name) || item.mistriName || 'দক্ষ কারিগর',
                            category: (item.mistri && typeof item.mistri === 'object' && item.mistri.category) || item.category,
                            dailyRate: Number(item.dailyRate || (item.mistri && item.mistri.dailyRate) || 800),
                            hourlyRate: Number((item.mistri && item.mistri.hourlyRate) || 100),
                            rating: Number((item.mistri && item.mistri.rating) || item.rating || 4.8),
                            reviewCount: Number((item.mistri && item.mistri.reviewCount) || item.reviewsCount || 10),
                            experienceYears: Number((item.mistri && item.mistri.experienceYears) || 2),
                            location: {
                              area: item.area || (item.mistri && item.mistri.location && item.mistri.location.area) || 'ঢাকা',
                              city: (item.mistri && item.mistri.location && item.mistri.location.city) || item.area || 'Dhaka',
                              address: (item.mistri && item.mistri.location && item.mistri.location.address) || `${item.area || 'ঢাকা'}, বাংলাদেশ`,
                            },
                            avatar: (item.mistri && item.mistri.avatar) || null,
                            bio: item.note || (item.mistri && item.mistri.bio) || `${item.mistriName || 'দক্ষ কারিগর'} কাজের জন্য সম্পূর্ণ প্রস্তুত ও ফ্রি আছেন।`,
                            skills: (item.mistri && item.mistri.skills) || [item.category],
                            scheduledDate: item.date,
                            scheduledShift: item.shift,
                          };
                          if (onOpenBooking) {
                            onOpenBooking(mistriObj);
                          } else {
                            Alert.alert('বুকিং', 'কারিগর প্রোফাইল থেকে বুক করুন।');
                          }
                        }}
                        activeOpacity={0.85}
                      >
                        <AppIcon name="call" size={13} color="#ffffff" />
                        <Text style={styles.bookWorkerBtnText}>সরাসরি বুক বা কল দিন</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <AppIcon name="people-outline" size={48} color="#94a3b8" />
              <Text style={styles.emptyTitle}>এই এলাকায় প্রস্তুত কোনো কারিগর নেই</Text>
              <Text style={styles.emptySubtitle}>
                অন্য জেলা বা এলাকা বেছে নিন অথবা নিচে থেকে কাজের রিকোয়েস্ট পোস্ট করুন।
              </Text>
            </View>
          }
        />
      ) : (
        /* TAB 2: CLIENT JOBS & WAITING BOOKINGS */
        <FlatList
          data={jobs}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchData(true)}
              colors={[THEME.primary]}
              tintColor={THEME.primary}
            />
          }
          ListHeaderComponent={
            isWorker ? (
              <TouchableOpacity
                style={styles.postActionBtn}
                onPress={() => setShowAvailModal(true)}
                activeOpacity={0.85}
              >
                <AppIcon name="add-circle" size={16} color="#ffffff" />
                <Text style={styles.postActionBtnText}>+ কাজের প্রস্তুতি বা ফ্রি সময় পোস্ট করুন</Text>
              </TouchableOpacity>
            ) : isCustomer ? (
              <TouchableOpacity
                style={styles.postActionBtn}
                onPress={() => setShowPostModal(true)}
                activeOpacity={0.85}
              >
                <AppIcon name="paper-plane" size={15} color="#ffffff" />
                <Text style={styles.postActionBtnText}>+ উন্মুক্ত কাজের রিকোয়েস্ট পোস্ট করুন (মিস্ত্রি নির্বাচনের প্রয়োজন নেই)</Text>
              </TouchableOpacity>
            ) : null
          }
          renderItem={({ item }) => (
            <View style={styles.jobCard}>
              <View style={styles.jobHeader}>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <Text style={styles.jobCategory}>{getCategoryLabel(item.category)}</Text>
                    {item.isUrgent && (
                      <View style={styles.urgentBadge}>
                        <AppIcon name="flash" size={10} color="#dc2626" />
                        <Text style={styles.urgentBadgeText}>জরুরি</Text>
                      </View>
                    )}
                    {item.durationDays > 1 && (
                      <View style={styles.durationBadge}>
                        <AppIcon name="calendar" size={10} color="#0369a1" />
                        <Text style={styles.durationBadgeText}>
                          {toBengaliNumber(item.durationDays)} দিন ({toBengaliNumber(item.scheduledDate)} - {toBengaliNumber(item.endDate || item.scheduledDate)})
                        </Text>
                      </View>
                    )}
                    {item.isTeamRequest && (
                      <View style={[styles.teamBadge, (item.confirmedWorkersCount || 0) > 0 && { backgroundColor: '#dcfce7', borderColor: '#86efac' }]}>
                        <AppIcon name="people" size={10} color={(item.confirmedWorkersCount || 0) > 0 ? '#166534' : '#1d4ed8'} />
                        <Text style={[styles.teamBadgeText, (item.confirmedWorkersCount || 0) > 0 && { color: '#166534' }]}>
                          টিম: {toBengaliNumber(item.confirmedWorkersCount || 0)}/{toBengaliNumber(item.requestedTeamSize || 5)} নিশ্চিত
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.customerName}>গ্রাহক: {item.customerName || 'সম্মানিত গ্রাহক'}</Text>
                </View>

                {item.isDirectBooking ? (
                  <View style={styles.directBookingBadge}>
                    <Text style={styles.directBookingBadgeText}>
                      সরাসরি বুকিং • {item.mistriName || 'কারিগর'}
                    </Text>
                  </View>
                ) : (
                  <View style={styles.waitingBadge}>
                    <Text style={styles.waitingBadgeText}>অপেক্ষমান</Text>
                  </View>
                )}
              </View>

              <Text style={styles.descriptionText} numberOfLines={2}>
                {item.workDescription || 'সার্ভিস রিকোয়েস্ট'}
              </Text>

              <View style={styles.metaGrid}>
                <View style={styles.metaItem}>
                  <AppIcon name="location-outline" size={13} color="#64748b" />
                  <Text style={styles.metaText}>{item.location || 'ঢাকা'}</Text>
                </View>
                <View style={styles.metaItem}>
                  <AppIcon name="calendar-outline" size={13} color="#64748b" />
                  <Text style={styles.metaText}>{item.scheduledDate}</Text>
                </View>
                <View style={styles.metaItem}>
                  <AppIcon name="time-outline" size={13} color="#64748b" />
                  <Text style={styles.metaText}>{translateShift(item.scheduledShift)}</Text>
                </View>
              </View>

              <View style={styles.jobFooter}>
                <View>
                  <Text style={styles.rateLabel}>প্রস্তাবিত দৈনিক মজুরি</Text>
                  <Text style={styles.rateValue}>{formatTaka(item.agreedRate)}</Text>
                </View>

                {isWorker ? (
                  <TouchableOpacity
                    style={[styles.applyBtn, item.hasApplied && styles.appliedBtn]}
                    onPress={() => handleApplyPress(item)}
                    disabled={item.hasApplied}
                    activeOpacity={0.8}
                  >
                    <AppIcon
                      name={item.hasApplied ? 'checkmark-circle' : 'send-outline'}
                      size={14}
                      color="#ffffff"
                    />
                    <Text style={styles.applyBtnText}>
                      {item.hasApplied ? 'আবেদন করেছেন' : 'আবেদন করুন'}
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.clientJobBadge}>
                    <AppIcon
                      name={item.applicantsCount > 0 ? 'people' : 'time-outline'}
                      size={13}
                      color={item.applicantsCount > 0 ? THEME.primary : '#D97706'}
                    />
                    <Text style={styles.clientJobBadgeText}>
                      {item.applicantsCount > 0
                        ? `${toBengaliNumber(item.applicantsCount)} জন আবেদন করেছেন`
                        : 'কারিগরের অপেক্ষায়'}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <AppIcon name="documents-outline" size={48} color="#94a3b8" />
              <Text style={styles.emptyTitle}>এই মুহূর্তে কোনো অপেক্ষমান কাজ নেই</Text>
              <Text style={styles.emptySubtitle}>নতুন কাজের রিকোয়েস্ট আসলে এখানে প্রদর্শিত হবে।</Text>
            </View>
          }
        />
      )}

      {/* Worker Apply Modal */}
      {applyingJob && (
        <Modal
          visible={true}
          transparent
          animationType="slide"
          onRequestClose={() => setApplyingJob(null)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={[
              styles.modalOverlay,
              keyboardHeight > 0 && {
                justifyContent: 'flex-end',
                paddingBottom: keyboardHeight + 8,
              },
            ]}
          >
            <View style={[styles.modalCard, keyboardHeight > 0 && { maxHeight: '80%' }]}>
              <Text style={styles.modalTitle}>কাজে আবেদনের নোট</Text>
              <Text style={styles.modalSubtitle}>
                {getCategoryLabel(applyingJob.category)} • {applyingJob.location}
              </Text>

              <Text style={styles.inputLabel}>আপনার বার্তা বা অভিজ্ঞতা (ঐচ্ছিক)</Text>
              <TextInput
                style={styles.modalInput}
                value={applyNote}
                onChangeText={setApplyNote}
                placeholder="যেমন: আমি এই কাজের জন্য অভিজ্ঞ এবং উল্লেখিত শিফটে প্রস্তুত আছি।"
                placeholderTextColor="#94a3b8"
                multiline
                numberOfLines={3}
              />

              <View style={styles.modalBtnRow}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setApplyingJob(null)}
                  disabled={submitting}
                >
                  <Text style={styles.modalCancelText}>বাতিল</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.modalSubmitBtn}
                  onPress={handleConfirmApply}
                  disabled={submitting}
                >
                  {submitting ? (
                    <ActivityIndicator size="small" color="#ffffff" />
                  ) : (
                    <Text style={styles.modalSubmitText}>আবেদন নিশ্চিত করুন</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      )}

      {/* Customer Post Job Modal */}
      {showPostModal && (
        <Modal
          visible={true}
          transparent
          animationType="slide"
          onRequestClose={() => setShowPostModal(false)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={[
              styles.modalOverlay,
              keyboardHeight > 0 && {
                justifyContent: 'flex-end',
                paddingBottom: keyboardHeight + 8,
              },
            ]}
          >
            <View
              style={[
                styles.modalCard,
                {
                  maxHeight: keyboardHeight > 0 ? '78%' : '88%',
                  paddingBottom: keyboardHeight > 0 ? 12 : 20,
                },
              ]}
            >
              <View style={styles.modalHeaderRow}>
                <Text style={styles.modalTitle}>উন্মুক্ত কাজের রিকোয়েস্ট পোস্ট</Text>
                <TouchableOpacity onPress={() => setShowPostModal(false)}>
                  <AppIcon name="close" size={20} color="#64748b" />
                </TouchableOpacity>
              </View>
              <Text style={styles.modalSubtitle}>
                নির্দিষ্ট কোনো মিস্ত্রি বেছে নেওয়ার প্রয়োজন নেই। কাজের রিকোয়েস্ট পোস্ট করুন, আপনার এলাকার রেজিস্টার্ড কারিগর ও সর্দাররা এতে আবেদন করবেন।
              </Text>

              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                style={{ marginTop: 10, flexShrink: 1 }}
                contentContainerStyle={{ paddingBottom: keyboardHeight > 0 ? 140 : 24 }}
              >
                {/* Category Selection */}
                <Text style={styles.inputLabel}>কাজের ধরণ / পেশা</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    {CATEGORIES.filter((c) => c.name !== 'All').map((cat) => {
                      const isSel = postCategory === cat.name;
                      return (
                        <TouchableOpacity
                          key={cat.name}
                          style={[styles.catPickChip, isSel && styles.catPickChipActive]}
                          onPress={() => setPostCategory(cat.name)}
                        >
                          <Text style={[styles.catPickText, isSel && styles.catPickTextActive]}>
                            {cat.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </ScrollView>

                {/* Location */}
                <Text style={styles.inputLabel}>কাজের এলাকা বা ঠিকানা</Text>
                <TextInput
                  style={styles.modalInput}
                  value={postLocation}
                  onChangeText={setPostLocation}
                  placeholder={selectedArea !== 'All' ? selectedArea : 'যেমন: চাঁদপুর সদর, চাঁদপুর'}
                  placeholderTextColor="#94a3b8"
                />

                {/* Daily Rate */}
                <Text style={styles.inputLabel}>প্রস্তাবিত দৈনিক মজুরি (টাকা)</Text>
                <TextInput
                  style={styles.modalInput}
                  value={postRate}
                  onChangeText={setPostRate}
                  keyboardType="numeric"
                  placeholder="যেমন: ৮০০"
                  placeholderTextColor="#94a3b8"
                />

                {/* Urgent & Team Toggles */}
                <Text style={styles.inputLabel}>কাজের ধরণ ও অগ্রাধিকার</Text>
                <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
                  <TouchableOpacity
                    style={[styles.typeChip, postIsUrgent && styles.typeChipActiveUrgent]}
                    onPress={() => setPostIsUrgent(!postIsUrgent)}
                    activeOpacity={0.8}
                  >
                    <AppIcon name="flash" size={13} color={postIsUrgent ? '#ffffff' : '#dc2626'} />
                    <Text style={[styles.typeChipText, postIsUrgent && styles.typeChipTextActive]}>
                      জরুরি কাজ
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.typeChip, postIsTeamRequest && styles.typeChipActiveTeam]}
                    onPress={() => setPostIsTeamRequest(!postIsTeamRequest)}
                    activeOpacity={0.8}
                  >
                    <AppIcon name="people" size={13} color={postIsTeamRequest ? '#ffffff' : '#1d4ed8'} />
                    <Text style={[styles.typeChipText, postIsTeamRequest && styles.typeChipTextActive]}>
                      দলগত কাজ (সর্দার ও টিম)
                    </Text>
                  </TouchableOpacity>
                </View>

                {postIsTeamRequest && (
                  <View style={{ marginBottom: 12 }}>
                    <Text style={styles.inputLabel}>টিমের সদস্য সংখ্যা (আনুমানিক)</Text>
                    <TextInput
                      style={styles.modalInput}
                      value={postTeamSize}
                      onChangeText={setPostTeamSize}
                      keyboardType="numeric"
                      placeholder="যেমন: ৫ জন বা ১০ জন"
                      placeholderTextColor="#94a3b8"
                    />
                  </View>
                )}

                {/* 1. Date Selection */}
                <Text style={styles.inputLabel}>কাজের শুরুর তারিখ</Text>
                <View style={{ flexDirection: 'row', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>
                  {[
                    { label: 'আজকে', val: getOffsetDateStr(0) },
                    { label: 'কালকে', val: getOffsetDateStr(1) },
                    { label: 'পরশু', val: getOffsetDateStr(2) },
                  ].map((d) => {
                    const isSel = postDate === d.val;
                    return (
                      <TouchableOpacity
                        key={d.label}
                        style={[styles.dateChip, isSel && styles.dateChipActive]}
                        onPress={() => setPostDate(d.val)}
                      >
                        <Text style={[styles.dateChipText, isSel && styles.dateChipTextActive]}>
                          {d.label} ({toBengaliNumber(d.val.slice(5))})
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
                <TextInput
                  style={styles.modalInput}
                  value={postDate}
                  onChangeText={setPostDate}
                  placeholder="YYYY-MM-DD (যেমন: 2026-11-27)"
                  placeholderTextColor="#94a3b8"
                />

                {/* 2. Duration (Multi-day) Selection */}
                <Text style={styles.inputLabel}>কাজের মেয়াদ (কত দিন কাজ চলবে?)</Text>
                <View style={{ flexDirection: 'row', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>
                  {['1', '2', '3', '5', '7'].map((days) => {
                    const isSel = String(postDurationDays) === days;
                    return (
                      <TouchableOpacity
                        key={days}
                        style={[styles.durationChip, isSel && styles.durationChipActive]}
                        onPress={() => setPostDurationDays(days)}
                      >
                        <Text style={[styles.durationChipText, isSel && styles.durationChipTextActive]}>
                          {toBengaliNumber(days)} দিন
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
                <TextInput
                  style={styles.modalInput}
                  value={String(postDurationDays)}
                  onChangeText={(t) => setPostDurationDays(t.replace(/[^0-9]/g, ''))}
                  keyboardType="numeric"
                  placeholder="কাজের মেয়াদ দিন সংখ্যা লিখুন (যেমন: ৩ বা ১০ দিন)"
                  placeholderTextColor="#94a3b8"
                />

                {/* 3. Shift Selection */}
                <Text style={styles.inputLabel}>শিফট নির্বাচন</Text>
                <View style={{ flexDirection: 'row', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
                  {[
                    'Full Day (8 AM - 5 PM)',
                    'Morning (8 AM - 1 PM)',
                    'Evening (2 PM - 7 PM)',
                  ].map((s) => {
                    const isSel = postShift === s;
                    return (
                      <TouchableOpacity
                        key={s}
                        style={[styles.shiftChip, isSel && styles.shiftChipActive]}
                        onPress={() => setPostShift(s)}
                      >
                        <Text style={[styles.shiftChipText, isSel && styles.shiftChipTextActive]}>
                          {translateShift(s)}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Date & Duration Summary Box */}
                <View style={styles.dateSummaryBox}>
                  <AppIcon name="calendar" size={15} color="#146336" />
                  <Text style={styles.dateSummaryText}>
                    📅 মোট মেয়াদ: {toBengaliNumber(postDurationDays || 1)} দিন ({toBengaliNumber(postDate)} থেকে {toBengaliNumber(getComputedEndDate(postDate, postDurationDays))}) • {translateShift(postShift)}
                  </Text>
                </View>

                {/* Work Description */}
                <Text style={styles.inputLabel}>কাজের বিবরণ</Text>
                <TextInput
                  style={[styles.modalInput, { height: 75 }]}
                  value={postDesc}
                  onChangeText={setPostDesc}
                  placeholder="যেমন: ২ রুমের দেয়ালে প্লাস্টার ও রংয়ের কাজ করাতে চাই।"
                  placeholderTextColor="#94a3b8"
                  multiline
                  numberOfLines={3}
                />
              </ScrollView>

              <View style={styles.modalBtnRow}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setShowPostModal(false)}
                  disabled={posting}
                >
                  <Text style={styles.modalCancelText}>বাতিল</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.modalSubmitBtn}
                  onPress={handleCreateJobPost}
                  disabled={posting}
                >
                  {posting ? (
                    <ActivityIndicator size="small" color="#ffffff" />
                  ) : (
                    <Text style={styles.modalSubmitText}>পোস্ট সম্পন্ন করুন</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      )}

      {/* Mistri Post Availability Modal */}
      {showAvailModal && (
        <Modal
          visible={true}
          transparent
          animationType="slide"
          onRequestClose={() => setShowAvailModal(false)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={[
              styles.modalOverlay,
              keyboardHeight > 0 && {
                justifyContent: 'flex-end',
                paddingBottom: keyboardHeight + 8,
              },
            ]}
          >
            <View
              style={[
                styles.modalCard,
                {
                  maxHeight: keyboardHeight > 0 ? '78%' : '88%',
                  paddingBottom: keyboardHeight > 0 ? 12 : 20,
                },
              ]}
            >
              <View style={styles.modalHeaderRow}>
                <Text style={styles.modalTitle}>কাজের প্রস্তুতি পোস্ট করুন</Text>
                <TouchableOpacity onPress={() => setShowAvailModal(false)}>
                  <AppIcon name="close" size={20} color="#64748b" />
                </TouchableOpacity>
              </View>
              <Text style={styles.modalSubtitle}>
                আপনি কোন দিন কোন এলাকায় কাজের জন্য ফ্রি আছেন তা গ্রাহকদের জানান।
              </Text>

              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                style={{ marginTop: 10, flexShrink: 1 }}
                contentContainerStyle={{ paddingBottom: keyboardHeight > 0 ? 140 : 24 }}
              >
                {/* Date */}
                <Text style={styles.inputLabel}>কাজের তারিখ (YYYY-MM-DD)</Text>
                <TextInput
                  style={styles.modalInput}
                  value={availDate}
                  onChangeText={setAvailDate}
                  placeholder="যেমন: 2026-11-26"
                  placeholderTextColor="#94a3b8"
                />

                {/* Shift */}
                <Text style={styles.inputLabel}>শিফট নির্ধারণ</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    {SHIFTS.map((sh) => {
                      const isSel = availShift === sh;
                      return (
                        <TouchableOpacity
                          key={sh}
                          style={[styles.catPickChip, isSel && styles.catPickChipActive]}
                          onPress={() => setAvailShift(sh)}
                        >
                          <Text style={[styles.catPickText, isSel && styles.catPickTextActive]}>
                            {translateShift(sh)}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </ScrollView>

                {/* Area */}
                <Text style={styles.inputLabel}>কাজের এলাকা বা থানা</Text>
                <TextInput
                  style={styles.modalInput}
                  value={availArea}
                  onChangeText={setAvailArea}
                  placeholder={selectedArea !== 'All' ? selectedArea : 'যেমন: চাঁদপুর'}
                  placeholderTextColor="#94a3b8"
                />

                {/* Personal note */}
                <Text style={styles.inputLabel}>আপনার বার্তা বা বিশেষ যোগ্যতা (ঐচ্ছিক)</Text>
                <TextInput
                  style={[styles.modalInput, { height: 75 }]}
                  value={availNote}
                  onChangeText={setAvailNote}
                  placeholder="যেমন: উক্ত তারিখে কাজের জন্য সম্পূর্ণ ফ্রি আছি, অবিলম্বে যোগাযোগ করুন।"
                  placeholderTextColor="#94a3b8"
                  multiline
                  numberOfLines={3}
                />
              </ScrollView>

              <View style={styles.modalBtnRow}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setShowAvailModal(false)}
                  disabled={postingAvail}
                >
                  <Text style={styles.modalCancelText}>বাতিল</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.modalSubmitBtn}
                  onPress={handleCreateAvailability}
                  disabled={postingAvail}
                >
                  {postingAvail ? (
                    <ActivityIndicator size="small" color="#ffffff" />
                  ) : (
                    <Text style={styles.modalSubmitText}>প্রস্তুতি পোস্ট করুন</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      )}

      {/* Floating Action Button for Customers */}
      {isCustomer && (
        <TouchableOpacity
          style={styles.floatingPostJobBtn}
          onPress={() => setShowPostModal(true)}
          activeOpacity={0.88}
        >
          <AppIcon name="add" size={18} color="#FFFFFF" />
          <Text style={styles.floatingPostJobBtnText}>কাজ পোস্ট করুন</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F7F6', // Soft Cool Grey Canvas
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#142238', // Deep Navy Brand Color
    padding: 16,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 16,
    gap: 12,
  },
  bannerIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#146336', // Forest Green Accent
    justifyContent: 'center',
    alignItems: 'center',
  },
  bannerText: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#ffffff',
  },
  bannerSubtitle: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 3,
    lineHeight: 16,
  },
  subTabContainer: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginTop: 10,
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  subTabItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 9,
    gap: 6,
  },
  subTabItemActive: {
    backgroundColor: '#E8F5EE', // Light Forest Green Tint
  },
  subTabText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748b',
  },
  subTabTextActive: {
    color: '#146336', // Forest Green
    fontWeight: '800',
  },
  filterSection: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  filterHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  filterTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#142238',
  },
  openFullAreaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    gap: 4,
  },
  openFullAreaText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#146336',
  },
  areaPills: {
    gap: 6,
  },
  areaPill: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  selectedAreaPill: {
    backgroundColor: '#146336',
    borderColor: '#146336',
  },
  areaPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  selectedAreaPillText: {
    color: '#ffffff',
  },
  postActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#146336',
    marginBottom: 12,
    paddingVertical: 11,
    borderRadius: 12,
    gap: 6,
    elevation: 2,
    shadowColor: '#146336',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  customerNoticePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5EE',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 12,
    gap: 8,
  },
  customerNoticePillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#146336',
    flex: 1,
  },
  postActionBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 80,
  },
  centerLoading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 13,
    color: '#64748b',
  },
  workerCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  workerCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  workerName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#142238',
  },
  workerTrade: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  sordarBadge: {
    backgroundColor: '#E8F5EE',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  sordarBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#146336',
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#fffbeb',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#fde68a',
  },
  ratingText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#b45309',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#f1f5f9',
    marginTop: 8,
    marginBottom: 6,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: '#64748b',
  },
  workerNote: {
    fontSize: 12,
    color: '#475569',
    fontStyle: 'italic',
    marginBottom: 8,
  },
  workerFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  rateLabel: {
    fontSize: 10,
    color: '#94a3b8',
    textTransform: 'uppercase',
  },
  rateValue: {
    fontSize: 16,
    fontWeight: '900',
    color: '#142238',
  },
  rateUnit: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748b',
  },
  bookWorkerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#146336',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    gap: 6,
  },
  bookWorkerBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ffffff',
  },
  deletePostBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#fee2e2',
    gap: 4,
  },
  deletePostBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#dc2626',
  },
  jobCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  jobHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  jobCategory: {
    fontSize: 15,
    fontWeight: '800',
    color: '#142238',
  },
  customerName: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  waitingBadge: {
    backgroundColor: '#fff7ed',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#fed7aa',
  },
  waitingBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#c2410c',
  },
  directBookingBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  directBookingBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#1D4ED8',
  },
  descriptionText: {
    fontSize: 13,
    color: '#334155',
    marginVertical: 10,
    lineHeight: 18,
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#f1f5f9',
    marginVertical: 4,
  },
  jobFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  applyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#146336',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 10,
    gap: 6,
  },
  appliedBtn: {
    backgroundColor: '#059669',
  },
  applyBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },
  clientJobBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5EE',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1FAE5',
    gap: 5,
  },
  clientJobBadgeText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#146336',
  },
  floatingPostJobBtn: {
    position: 'absolute',
    bottom: 24,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#146336',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 24,
    gap: 6,
    elevation: 6,
    shadowColor: '#142238',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    zIndex: 99,
  },
  floatingPostJobBtnText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#ffffff',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#334155',
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 4,
    textAlign: 'center',
    paddingHorizontal: 20,
    lineHeight: 18,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 20,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#142238',
  },
  modalSubtitle: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 6,
  },
  modalInput: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    padding: 12,
    fontSize: 13,
    color: '#0f172a',
    height: 48,
    marginBottom: 14,
  },
  modalBtnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: '#f1f5f9',
    borderRadius: 10,
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748b',
  },
  modalSubmitBtn: {
    flex: 2,
    paddingVertical: 12,
    backgroundColor: '#146336',
    borderRadius: 10,
    alignItems: 'center',
  },
  modalSubmitText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#ffffff',
  },
  urgentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#fee2e2',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#fca5a5',
  },
  urgentBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#dc2626',
  },
  teamBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#eff6ff',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  teamBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#1d4ed8',
  },
  catPickChip: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  catPickChipActive: {
    backgroundColor: '#146336',
    borderColor: '#146336',
  },
  catPickText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  catPickTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  typeChipActiveUrgent: {
    backgroundColor: '#dc2626',
    borderColor: '#dc2626',
  },
  typeChipActiveTeam: {
    backgroundColor: '#1d4ed8',
    borderColor: '#1d4ed8',
  },
  typeChipText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#475569',
  },
  typeChipTextActive: {
    color: '#ffffff',
  },
  dateChip: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  dateChipActive: {
    backgroundColor: '#146336',
    borderColor: '#146336',
  },
  dateChipText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#475569',
  },
  dateChipTextActive: {
    color: '#ffffff',
  },
  durationChip: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  durationChipActive: {
    backgroundColor: '#0369a1',
    borderColor: '#0369a1',
  },
  durationChipText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#475569',
  },
  durationChipTextActive: {
    color: '#ffffff',
  },
  shiftChip: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  shiftChipActive: {
    backgroundColor: '#142238',
    borderColor: '#142238',
  },
  shiftChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  shiftChipTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },
  dateSummaryBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginBottom: 12,
  },
  dateSummaryText: {
    flex: 1,
    fontSize: 11.5,
    fontWeight: '700',
    color: '#166534',
    lineHeight: 16,
  },
  durationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#bae6fd',
  },
  durationBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#0369a1',
  },
  bookedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#fee2e2',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#fca5a5',
  },
  bookedBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#dc2626',
  },
});
