import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import AppIcon from '../components/AppIcon';
import { THEME } from '../config';
import { formatTaka, toBengaliNumber, getCategoryLabel, translateShift } from '../utils/formatters';
import { apiRequest } from '../services/api';

export default function MyBookingsScreen({ currentUser, onRequireLogin }) {
  const [hires, setHires] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Rating Modal state
  const [ratingTargetHire, setRatingTargetHire] = useState(null);
  const [selectedStars, setSelectedStars] = useState(5);
  const [ratingReview, setRatingReview] = useState('');
  const [submittingRating, setSubmittingRating] = useState(false);

  const fetchHires = async (isPull = false) => {
    if (!currentUser) {
      setLoading(false);
      return;
    }

    try {
      if (isPull) setRefreshing(true);
      else setLoading(true);

      const data = await apiRequest('/api/hires/my-hires');
      if (Array.isArray(data)) {
        // Enforce 1-month retention in app: only keep bookings from last 30 days
        const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
        const recentHires = data.filter((h) => {
          const t = new Date(h.createdAt || h.scheduledDate).getTime();
          return isNaN(t) || t >= thirtyDaysAgo;
        });
        setHires(recentHires);
      } else {
        setHires([]);
      }
    } catch (err) {
      console.error('Fetch hires error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchHires();
  }, [currentUser]);

  const handleSubmitRating = async () => {
    if (!ratingTargetHire) return;
    try {
      setSubmittingRating(true);
      await apiRequest(`/api/hires/${ratingTargetHire._id}/complete`, {
        method: 'PATCH',
        body: JSON.stringify({ rating: selectedStars, review: ratingReview.trim() }),
      });
      Alert.alert('ধন্যবাদ!', 'কাজ সম্পন্ন হয়েছে এবং আপনার মূল্যবান রেটিং সংরক্ষিত হয়েছে।');
      setRatingTargetHire(null);
      setRatingReview('');
      fetchHires();
    } catch (e) {
      Alert.alert('ত্রুটি', e.message || 'রেটিং সাবমিট করতে সমস্যা হয়েছে।');
    } finally {
      setSubmittingRating(false);
    }
  };

  const handleCancelBooking = (hireId) => {
    Alert.alert(
      'বুকিং বাতিল নিশ্চিতকরণ',
      'আপনি কি সত্যিই এই অপেক্ষমান বুকিংটি বাতিল করতে চান?',
      [
        { text: 'না', style: 'cancel' },
        {
          text: 'হ্যাঁ, বাতিল করুন',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiRequest(`/api/hires/${hireId}/cancel`, { method: 'PATCH' });
              Alert.alert('বাতিল সম্পন্ন', 'বুকিংটি বাতিল করা হয়েছে।');
              fetchHires();
            } catch (err) {
              Alert.alert('ব্যর্থ', err.message || 'বুকিং বাতিল করা যায়নি।');
            }
          },
        },
      ]
    );
  };

  const handleDeclineBooking = (hireId) => {
    Alert.alert(
      'অনুরোধ প্রত্যাখ্যান নিশ্চিতকরণ',
      'আপনি কি সত্যিই এই কাজের অনুরোধটি প্রত্যাখ্যান করতে চান? গ্রাহককে জানানো হবে এবং এটি বাতিল হবে।',
      [
        { text: 'না', style: 'cancel' },
        {
          text: 'হ্যাঁ, প্রত্যাখ্যান করুন',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiRequest(`/api/hires/${hireId}/decline`, { method: 'PATCH' });
              Alert.alert('প্রত্যাখ্যান সম্পন্ন', 'কাজের অনুরোধটি প্রত্যাখ্যান করা হয়েছে।');
              fetchHires();
            } catch (err) {
              Alert.alert('ব্যর্থ', err.message || 'অনুরোধ প্রত্যাখ্যান করা যায়নি।');
            }
          },
        },
      ]
    );
  };

  const handleDeleteBooking = (hireId) => {
    Alert.alert(
      'বুকিং তালিকা থেকে সরান',
      'আপনি কি এই বুকিংটি আপনার স্ক্রিন থেকে সরাতে চান? এতে ফোনের মেমোরি খালি হবে। (অ্যাডমিন ও সার্ভার হিস্ট্রিতে এটি সুরক্ষিত থাকবে)',
      [
        { text: 'বাতিল', style: 'cancel' },
        {
          text: 'হ্যাঁ, সরান',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiRequest(`/api/hires/${hireId}`, { method: 'DELETE' });
              setHires((prev) => prev.filter((h) => h._id !== hireId));
              Alert.alert('সরানো হয়েছে', 'বুকিংটি আপনার তালিকা থেকে সরানো হয়েছে।');
            } catch (err) {
              Alert.alert('ব্যর্থ', err.message || 'বুকিং সরানো যায়নি।');
            }
          },
        },
      ]
    );
  };

  if (!currentUser) {
    return (
      <View style={styles.authPromptContainer}>
        <AppIcon name="calendar-outline" size={54} color="#94a3b8" />
        <Text style={styles.authPromptTitle}>আপনার বুকিং সমূহ দেখতে লগইন করুন</Text>
        <Text style={styles.authPromptDesc}>
          গ্রাহক হিসেবে বুক করা কাজের তালিকা অথবা কারিগর হিসেবে কাজের অর্ডার দেখতে অ্যাকাউন্ট প্রয়োজন।
        </Text>
        <TouchableOpacity style={styles.loginBtn} onPress={onRequireLogin}>
          <Text style={styles.loginBtnText}>লগইন বা রেজিস্টার করুন</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const getStatusBadge = (status, item) => {
    switch (status) {
      case 'confirmed':
        return { label: 'নিশ্চিত', bg: '#ecfdf5', text: '#059669', icon: 'checkmark-circle' };
      case 'waiting':
        if (item?.isMeSelected) {
          return {
            label: `টিমে নির্বাচিত (${toBengaliNumber(item.confirmedWorkersCount || 1)}/${toBengaliNumber(item.requestedTeamSize || 1)} নিশ্চিত)`,
            bg: '#ecfdf5',
            text: '#15803d',
            icon: 'checkmark-circle',
          };
        }
        if (item?.isTeamRequest && (item?.confirmedWorkersCount || 0) > 0) {
          return {
            label: `অপেক্ষমান (${toBengaliNumber(item.confirmedWorkersCount)}/${toBengaliNumber(item.requestedTeamSize || 5)} নিশ্চিত)`,
            bg: '#fef3c7',
            text: '#b45309',
            icon: 'people',
          };
        }
        return { label: 'অপেক্ষমান (অ্যাডমিন)', bg: '#fff7ed', text: '#c2410c', icon: 'time' };
      case 'in_progress':
        return { label: 'চলমান', bg: '#eff6ff', text: '#2563eb', icon: 'construct' };
      case 'completed':
        return { label: 'সম্পন্ন', bg: '#ecfdf5', text: '#10b981', icon: 'checkbox' };
      case 'cancelled':
        return { label: 'বাতিল', bg: '#fef2f2', text: '#dc2626', icon: 'close-circle' };
      case 'not_approved':
      case 'expired':
      case 'rejected':
        return { label: 'অনুমোদিত হয়নি (সময় উত্তীর্ণ)', bg: '#fef2f2', text: '#b91c1c', icon: 'alert-circle' };
      default:
        return { label: status, bg: '#f1f5f9', text: '#64748b', icon: 'help-circle' };
    }
  };

  const isWorker = currentUser?.role === 'mistri' || currentUser?.role === 'agent';

  return (
    <View style={styles.container}>
      <View style={styles.headerTitleBox}>
        <Text style={styles.headerTitle}>
          {isWorker ? 'আমার কাজের অর্ডার ও বুকিং' : 'আমার বুকিং ও কাজের তালিকা'}
        </Text>
        <Text style={styles.headerSubtitle}>
          {isWorker
            ? 'সামনে যে যে কাজের জন্য গ্রাহক আপনাকে বুক করেছে'
            : 'আপনার বুক করা কারিগর ও আবেদনকৃত কাজের তালিকা'}
        </Text>
      </View>

      {loading ? (
        <View style={styles.centerLoading}>
          <ActivityIndicator size="large" color={THEME.primary} />
          <Text style={styles.loadingText}>বুকিং তথ্য লোড হচ্ছে...</Text>
        </View>
      ) : (
        <FlatList
          data={hires}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchHires(true)}
              colors={[THEME.primary]}
              tintColor={THEME.primary}
            />
          }
          renderItem={({ item }) => {
            const badge = getStatusBadge(item.status, item);
            const targetName = isWorker
              ? item.customerName || 'সম্মানিত গ্রাহক'
              : item.mistriName || 'খোলা আবেদন (Waiting List)';
            const initialChar = (targetName.replace(/^(গ্রাহক:\s*|কারিগর:\s*)/, '').trim().charAt(0) || 'ম').toUpperCase();

            return (
              <View style={styles.bookingCard}>
                {/* 1. Header Row: Avatar + Name/Trade + Status Pill */}
                <View style={styles.cardHeaderRow}>
                  <View style={styles.avatarCircle}>
                    <Text style={styles.avatarText}>{initialChar}</Text>
                  </View>
                  <View style={styles.headerInfoCol}>
                    <Text style={styles.targetNameText} numberOfLines={1}>
                      {isWorker ? `গ্রাহক: ${targetName}` : targetName}
                    </Text>
                    <View style={styles.categoryPill}>
                      <Text style={styles.categoryPillText} numberOfLines={1}>
                        {getCategoryLabel(item.category)}
                      </Text>
                    </View>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
                    <AppIcon name={badge.icon} size={12} color={badge.text} />
                    <Text style={[styles.statusText, { color: badge.text }]}>{badge.label}</Text>
                  </View>
                </View>

                {/* Mistri Personal Team Selection Status Banner */}
                {isWorker && item.isTeamRequest && item.isMeSelected && (
                  <View style={styles.mistriTeamSelectedBanner}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <AppIcon name="checkmark-done-circle" size={16} color="#15803D" />
                      <Text style={styles.mistriTeamSelectedTitle}>
                        🎉 কাজের টিমে আপনাকে নির্বাচন করা হয়েছে!
                      </Text>
                    </View>
                    <Text style={styles.mistriTeamSelectedDesc}>
                      মোট কারিগর প্রয়োজন: {toBengaliNumber(item.requestedTeamSize || 1)} জন।
                      {Math.max(0, (item.requestedTeamSize || 1) - (item.confirmedWorkersCount || 1)) > 0
                        ? ` আপনাকে সহ ${toBengaliNumber(item.confirmedWorkersCount || 1)} জন নিশ্চিত, বাকি ${toBengaliNumber(Math.max(0, (item.requestedTeamSize || 1) - (item.confirmedWorkersCount || 1)))} জন চূড়ান্ত হলে কাজ শুরু হবে।`
                        : ` সম্পূর্ণ ${toBengaliNumber(item.requestedTeamSize || 1)} জনের টিম চূড়ান্ত নিশ্চিত হয়েছে! নির্দিষ্ট তারিখে প্রস্তুত থাকুন।`}
                    </Text>
                  </View>
                )}

                {/* Team Request Progress Badge */}
                {item.isTeamRequest && !item.isMeSelected && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 8, paddingHorizontal: 10, paddingVertical: 5, backgroundColor: (item.confirmedWorkersCount || 0) >= (item.requestedTeamSize || 5) ? '#DCFCE7' : '#EFF6FF', borderRadius: 6, borderWidth: 1, borderColor: (item.confirmedWorkersCount || 0) >= (item.requestedTeamSize || 5) ? '#BBF7D0' : '#BFDBFE' }}>
                    <AppIcon name="people" size={13} color={(item.confirmedWorkersCount || 0) >= (item.requestedTeamSize || 5) ? '#166534' : '#1D4ED8'} />
                    <Text style={{ fontSize: 11.5, fontWeight: '700', color: (item.confirmedWorkersCount || 0) >= (item.requestedTeamSize || 5) ? '#166534' : '#1D4ED8' }}>
                      টিম নিশ্চিতকরণ: {toBengaliNumber(item.confirmedWorkersCount || 0)} / {toBengaliNumber(item.requestedTeamSize || 5)} জন কারিগর নিশ্চিত
                    </Text>
                  </View>
                )}

                {/* Multi-day Duration Badge */}
                {item.durationDays > 1 && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4, paddingHorizontal: 10, paddingVertical: 4, backgroundColor: '#F0F9FF', borderRadius: 6, borderWidth: 1, borderColor: '#BAE6FD' }}>
                    <AppIcon name="calendar" size={12} color="#0369A1" />
                    <Text style={{ fontSize: 11, fontWeight: '600', color: '#0369A1' }}>
                      মেয়াদ: {toBengaliNumber(item.scheduledDate)} থেকে {toBengaliNumber(item.endDate || item.scheduledDate)} (মোট {toBengaliNumber(item.durationDays)} দিন)
                    </Text>
                  </View>
                )}

                {/* 2. Flat 2x2 Details Grid with Hairline Dividers */}
                <View style={styles.hairlineDivider} />
                <View style={styles.detailsGridBox}>
                  <View style={styles.gridRow}>
                    <View style={styles.gridCell}>
                      <View style={styles.gridCellIconWrap}>
                        <AppIcon name="calendar-outline" size={13} color={THEME.primary} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.gridLabel}>কাজের তারিখ</Text>
                        <Text style={styles.gridValue} numberOfLines={1}>
                          {toBengaliNumber(item.scheduledDate) || 'আজকেই'}
                          {item.durationDays > 1 ? ` (${toBengaliNumber(item.durationDays)} দিন)` : ''}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.gridCell}>
                      <View style={styles.gridCellIconWrap}>
                        <AppIcon name="time-outline" size={13} color="#0284C7" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.gridLabel}>শিফট</Text>
                        <Text style={styles.gridValue} numberOfLines={1}>
                          {translateShift(item.scheduledShift)}
                        </Text>
                      </View>
                    </View>
                  </View>

                  <View style={[styles.gridRow, { marginTop: 8 }]}>
                    <View style={styles.gridCell}>
                      <View style={styles.gridCellIconWrap}>
                        <AppIcon name="cash-outline" size={13} color="#059669" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.gridLabel}>চুক্তি রেট / মজুরি</Text>
                        <Text style={[styles.gridValue, styles.gridValueWage]} numberOfLines={1}>
                          {formatTaka(item.agreedRate)}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.gridCell}>
                      <View style={styles.gridCellIconWrap}>
                        <AppIcon name="location-outline" size={13} color="#DC2626" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.gridLabel}>কাজের এলাকা</Text>
                        <Text style={styles.gridValue} numberOfLines={1} ellipsizeMode="tail">
                          {item.location || 'ঢাকা'}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>

                {/* 3. Description Note (If provided) */}
                {item.workDescription ? (
                  <View style={styles.descBox}>
                    <AppIcon name="document-text-outline" size={13} color="#64748B" style={{ marginTop: 2 }} />
                    <Text style={styles.descText} numberOfLines={2}>
                      {item.workDescription}
                    </Text>
                  </View>
                ) : null}

                {/* 4. 3-Step Live Booking Tracker with Thicker Progress Bar */}
                <View style={styles.hairlineDivider} />
                {(() => {
                  const isCancelledOrExpired =
                    item.status === 'cancelled' ||
                    item.status === 'not_approved' ||
                    item.status === 'rejected' ||
                    item.status === 'expired';
                  const isWorkerSelected = Boolean(isWorker && item.isMeSelected);
                  const isConfirmed = item.status === 'confirmed' || item.status === 'in_progress' || isWorkerSelected;
                  const isWaiting = item.status === 'waiting' && !isWorkerSelected;
                  const isCompleted = item.status === 'completed';
                  const isConfirmedOrBeyond = isConfirmed || isCompleted;

                  if (isCancelledOrExpired) {
                    return (
                      <View style={styles.cancelledNoticeBanner}>
                        <AppIcon name="alert-circle" size={14} color="#B91C1C" />
                        <Text style={styles.cancelledNoticeBannerText} numberOfLines={2}>
                          {item.status === 'cancelled'
                            ? 'বুকিংটি বাতিল করা হয়েছে।'
                            : 'নির্ধারিত সময়ে কারিগর নিশ্চিত না হওয়ায় এই বুকিংটি সমাপ্ত হয়েছে (অনুমোদিত হয়নি)।'}
                        </Text>
                      </View>
                    );
                  }

                  return (
                    <View style={styles.trackerContainer}>
                      <View style={styles.trackerStep}>
                        <View style={[styles.trackerDot, isWaiting ? styles.trackerDotWaiting : styles.trackerDotDone]}>
                          <AppIcon name={isWaiting ? "time" : "checkmark"} size={11} color="#FFFFFF" />
                        </View>
                        <Text style={[styles.trackerStepLabel, isWaiting && { color: '#C2410C', fontWeight: '800' }]}>
                          ১. অপেক্ষমান
                        </Text>
                      </View>
                      <View style={[styles.trackerLine, isConfirmedOrBeyond && styles.trackerLineDone]} />
                      <View style={styles.trackerStep}>
                        <View style={[styles.trackerDot, isConfirmed ? styles.trackerDotConfirmed : isCompleted ? styles.trackerDotDone : styles.trackerDotPending]}>
                          {isConfirmedOrBeyond && <AppIcon name="checkmark" size={11} color="#FFFFFF" />}
                        </View>
                        <Text style={[styles.trackerStepLabel, isConfirmed && { color: THEME.primary, fontWeight: '800' }]}>
                          ২. নিশ্চিত
                        </Text>
                      </View>
                      <View style={[styles.trackerLine, isCompleted && styles.trackerLineDone]} />
                      <View style={styles.trackerStep}>
                        <View style={[styles.trackerDot, isCompleted ? styles.trackerDotDone : styles.trackerDotPending]}>
                          {isCompleted && <AppIcon name="checkmark" size={11} color="#FFFFFF" />}
                        </View>
                        <Text style={[styles.trackerStepLabel, isCompleted && { color: '#10B981', fontWeight: '800' }]}>
                          ৩. সম্পন্ন
                        </Text>
                      </View>
                    </View>
                  );
                })()}

                {/* Completed Rating Badge */}
                {item.status === 'completed' && (
                  <View style={styles.completedRatingBadge}>
                    <AppIcon name="star" size={13} color="#F59E0B" />
                    <Text style={styles.completedRatingBadgeText} numberOfLines={1}>
                      রেটিং: {toBengaliNumber(item.completionRating || 5)}/৫ {item.completionReview ? `("${item.completionReview}")` : '• কাজ সফল'}
                    </Text>
                  </View>
                )}

                {/* Applicants List for Customers: Clients can see which mistris applied */}
                {!isWorker && item.applicants && item.applicants.length > 0 && (
                  <View style={styles.applicantsBox}>
                    <View style={styles.applicantsHeader}>
                      <AppIcon name="people" size={14} color={THEME.primary} />
                      <Text style={styles.applicantsHeaderText}>
                        আবেদনকারী কারিগর ({toBengaliNumber(item.applicants.length)} জন)
                      </Text>
                    </View>
                    {item.applicants.map((app, idx) => (
                      <View key={app._id || idx} style={styles.applicantRow}>
                        <View style={styles.applicantAvatar}>
                          <Text style={styles.applicantAvatarText}>{(app.name || 'ক').charAt(0)}</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.applicantName} numberOfLines={1}>{app.name}</Text>
                          {app.note ? <Text style={styles.applicantNote} numberOfLines={1}>"{app.note}"</Text> : null}
                          <Text style={styles.applicantTime}>
                            {app.appliedAt ? new Date(app.appliedAt).toLocaleDateString('bn-BD') : 'সম্প্রতি'}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                )}

                {/* If Customer posted waiting job and no applicants yet */}
                {!isWorker && item.status === 'waiting' && (!item.applicants || item.applicants.length === 0) && (
                  <View style={styles.waitingNotice}>
                    <AppIcon name="time-outline" size={14} color="#D97706" />
                    <Text style={styles.waitingNoticeText} numberOfLines={2}>
                      এলাকার কারিগরদের আবেদনের জন্য অপেক্ষমান... আবেদন করলে এখানে দেখতে পাবেন।
                    </Text>
                  </View>
                )}

                {/* If Worker view: Help note */}
                {isWorker && (
                  <View style={styles.workerNotice}>
                    <AppIcon name="information-circle-outline" size={13} color={THEME.primaryDark} />
                    <Text style={styles.workerNoticeText} numberOfLines={2}>
                      {item.isMeSelected
                        ? 'আপনার বুকিং অ্যাডমিন দ্বারা নিশ্চিত করা হয়েছে। নির্দিষ্ট সময়ে গ্রাহকের সাথে যোগাযোগ রাখুন।'
                        : 'অ্যাডমিন প্যানেল থেকে শিডিউল কনফার্মেশন ও প্রয়োজনীয় দিকনির্দেশনা দেওয়া হবে।'}
                    </Text>
                  </View>
                )}

                {/* 5. Card Bottom Action Buttons */}
                <View style={styles.cardActionRow}>
                  {/* Customer Mark Complete & Rate button when confirmed */}
                  {!isWorker && (item.status === 'confirmed' || item.status === 'in_progress') && (
                    <TouchableOpacity
                      style={styles.markCompleteBtn}
                      onPress={() => {
                        setRatingTargetHire(item);
                        setSelectedStars(5);
                        setRatingReview('');
                      }}
                      activeOpacity={0.85}
                    >
                      <AppIcon name="star" size={13} color="#ffffff" />
                      <Text style={styles.markCompleteBtnText}>কাজ সম্পন্ন হয়েছে (রেটিং)</Text>
                    </TouchableOpacity>
                  )}

                  {item.status === 'waiting' && currentUser.role === 'customer' && (
                    <TouchableOpacity
                      style={styles.cancelBtn}
                      onPress={() => handleCancelBooking(item._id)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.cancelBtnText}>বাতিল করুন</Text>
                    </TouchableOpacity>
                  )}

                  {/* Mistri can decline waiting request before approval (only if NOT already approved/selected) */}
                  {item.status === 'waiting' && isWorker && !item.isMeSelected && (
                    <TouchableOpacity
                      style={styles.declineBtn}
                      onPress={() => handleDeclineBooking(item._id)}
                      activeOpacity={0.8}
                    >
                      <AppIcon name="close-circle-outline" size={13} color="#dc2626" />
                      <Text style={styles.declineBtnText}>প্রত্যাখ্যান করুন</Text>
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    style={styles.deleteRecordBtn}
                    onPress={() => handleDeleteBooking(item._id)}
                    activeOpacity={0.8}
                  >
                    <AppIcon name="trash-outline" size={12} color="#ef4444" />
                    <Text style={styles.deleteRecordText}>সরিয়ে দিন</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <AppIcon name="receipt-outline" size={48} color="#94a3b8" />
              <Text style={styles.emptyTitle}>কোনো বুকিং পাওয়া যায়নি</Text>
              <Text style={styles.emptySubtitle}>হোম স্ক্রিন থেকে পছন্দের কারিগর বুক করতে পারেন।</Text>
            </View>
          }
        />
      )}

      {/* Customer Rating Modal */}
      {ratingTargetHire && (
        <Modal
          visible={true}
          transparent
          animationType="fade"
          onRequestClose={() => setRatingTargetHire(null)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.ratingCard}>
              <Text style={styles.ratingTitle}>কাজ সম্পন্ন ও রেটিং</Text>
              <Text style={styles.ratingSubtitle}>
                {ratingTargetHire.mistriName || 'কারিগর'}-এর কাজ আপনার কেমন লাগলো? স্টার দিয়ে রেটিং দিন।
              </Text>

              {/* Star selector */}
              <View style={styles.starsRow}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity
                    key={star}
                    onPress={() => setSelectedStars(star)}
                    style={{ padding: 6 }}
                    activeOpacity={0.7}
                  >
                    <AppIcon
                      name="star"
                      size={32}
                      color={star <= selectedStars ? '#f59e0b' : '#cbd5e1'}
                    />
                  </TouchableOpacity>
                ))}
              </View>

              <TextInput
                style={styles.reviewInput}
                placeholder="মতামত লিখুন (ঐচ্ছিক: খুব দ্রুত ও দক্ষতার সাথে কাজ করেছে)..."
                placeholderTextColor="#94a3b8"
                value={ratingReview}
                onChangeText={setRatingReview}
                multiline
                numberOfLines={3}
              />

              <View style={styles.modalBtnRow}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setRatingTargetHire(null)}
                >
                  <Text style={styles.modalCancelBtnText}>বাতিল</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.modalSubmitBtn}
                  onPress={handleSubmitRating}
                  disabled={submittingRating}
                >
                  {submittingRating ? (
                    <ActivityIndicator size="small" color="#ffffff" />
                  ) : (
                    <Text style={styles.modalSubmitBtnText}>রেটিং নিশ্চিত করুন</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F7F6',
  },
  hairlineDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 10,
  },
  headerTitleBox: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#142238',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  centerLoading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 13,
    color: '#64748B',
  },
  bookingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    elevation: 2,
    shadowColor: '#142238',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatarCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E8F5EE',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 15,
    fontWeight: '800',
    color: THEME.primary,
  },
  headerInfoCol: {
    flex: 1,
    justifyContent: 'center',
  },
  targetNameText: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#142238',
  },
  categoryPill: {
    backgroundColor: '#F1F5F9',
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 2,
  },
  categoryPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.primary,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
    flexShrink: 0,
    alignSelf: 'center',
  },
  statusText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  detailsGridBox: {
    paddingVertical: 2,
  },
  gridRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  gridCell: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  gridCellIconWrap: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  gridLabel: {
    fontSize: 9.5,
    fontWeight: '600',
    color: '#94A3B8',
  },
  gridValue: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#142238',
    marginTop: 1,
  },
  gridValueWage: {
    color: THEME.primary,
    fontWeight: '900',
  },
  descBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 8,
    marginTop: 6,
  },
  descText: {
    flex: 1,
    fontSize: 11.5,
    color: '#475569',
    lineHeight: 16,
  },
  applicantsBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 10,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  applicantsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  applicantsHeaderText: {
    fontSize: 12,
    fontWeight: '800',
    color: THEME.primary,
  },
  applicantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 6,
  },
  applicantAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E8F5EE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  applicantAvatarText: {
    fontSize: 12,
    fontWeight: '800',
    color: THEME.primary,
  },
  applicantName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#142238',
  },
  applicantNote: {
    fontSize: 11,
    color: '#64748B',
    fontStyle: 'italic',
    marginTop: 1,
  },
  applicantTime: {
    fontSize: 9.5,
    color: '#94A3B8',
    marginTop: 2,
  },
  waitingNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
    padding: 8,
    marginTop: 8,
  },
  waitingNoticeText: {
    fontSize: 11,
    color: '#92400E',
    fontWeight: '600',
    flex: 1,
  },
  workerNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ecfdf5',
    borderRadius: 8,
    padding: 8,
    marginTop: 8,
  },
  workerNoticeText: {
    fontSize: 11,
    color: '#065f46',
    fontWeight: '600',
    flex: 1,
  },
  cardActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 12,
  },
  cancelBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#fee2e2',
  },
  cancelBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#dc2626',
  },
  deleteRecordBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  deleteRecordText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#ef4444',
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
  },
  authPromptContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  authPromptTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
    marginTop: 14,
  },
  authPromptDesc: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 20,
    lineHeight: 18,
  },
  loginBtn: {
    backgroundColor: THEME.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  loginBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#ffffff',
  },
  /* LIVE 3-STEP TRACKER */
  trackerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginTop: 2,
  },
  trackerStep: {
    alignItems: 'center',
    gap: 4,
  },
  trackerDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
  trackerDotActive: {
    backgroundColor: '#F59E0B',
  },
  trackerDotWaiting: {
    backgroundColor: '#F59E0B',
  },
  trackerDotConfirmed: {
    backgroundColor: THEME.primary,
  },
  trackerDotDone: {
    backgroundColor: THEME.primary,
  },
  trackerDotPending: {
    backgroundColor: '#E5E7EB',
  },
  cancelledNoticeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEF2F2',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginTop: 4,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  cancelledNoticeBannerText: {
    flex: 1,
    fontSize: 11,
    color: '#991B1B',
    fontWeight: '600',
    lineHeight: 15,
  },
  trackerStepLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
  },
  trackerLine: {
    flex: 1,
    height: 3,
    backgroundColor: '#E5E7EB',
    marginHorizontal: 6,
    marginBottom: 14,
    borderRadius: 1.5,
  },
  trackerLineDone: {
    backgroundColor: THEME.primary,
  },
  /* COMPLETED RATING BADGE */
  completedRatingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#fffbeb',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#fef3c7',
  },
  completedRatingBadgeText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#b45309',
  },
  /* MARK COMPLETE BUTTON */
  markCompleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#059669',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  markCompleteBtnText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#ffffff',
  },
  /* RATING MODAL */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  ratingCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 22,
    width: '100%',
    maxWidth: 380,
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 6,
  },
  ratingTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0f172a',
  },
  ratingSubtitle: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 6,
    marginVertical: 16,
  },
  reviewInput: {
    width: '100%',
    height: 70,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 12,
    paddingTop: 8,
    fontSize: 12,
    color: '#0f172a',
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  modalBtnRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 10,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
  },
  modalCancelBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748b',
  },
  modalSubmitBtn: {
    flex: 1.5,
    paddingVertical: 11,
    borderRadius: 10,
    backgroundColor: '#059669',
    alignItems: 'center',
  },
  modalSubmitBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
  },
  mistriTeamSelectedBanner: {
    backgroundColor: '#f0fdf4',
    borderWidth: 1.5,
    borderColor: '#86efac',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginTop: 8,
  },
  mistriTeamSelectedTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#15803d',
  },
  mistriTeamSelectedDesc: {
    fontSize: 11,
    fontWeight: '600',
    color: '#166534',
    marginTop: 3,
    lineHeight: 16,
  },
  declineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#fca5a5',
    backgroundColor: '#fef2f2',
  },
  declineBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#dc2626',
  },
});
