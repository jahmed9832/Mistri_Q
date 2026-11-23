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
import { formatTaka, toBengaliNumber, getCategoryLabel } from '../utils/formatters';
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
      setHires(Array.isArray(data) ? data : []);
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

  const getStatusBadge = (status) => {
    switch (status) {
      case 'confirmed':
        return { label: 'নিশ্চিত', bg: '#ecfdf5', text: '#059669', icon: 'checkmark-circle' };
      case 'waiting':
        return { label: 'অপেক্ষমান (অ্যাডমিন)', bg: '#fff7ed', text: '#c2410c', icon: 'time' };
      case 'in_progress':
        return { label: 'চলমান', bg: '#eff6ff', text: '#2563eb', icon: 'construct' };
      case 'completed':
        return { label: 'সম্পন্ন', bg: '#ecfdf5', text: '#10b981', icon: 'checkbox' };
      case 'cancelled':
        return { label: 'বাতিল', bg: '#fef2f2', text: '#dc2626', icon: 'close-circle' };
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
            const badge = getStatusBadge(item.status);
            return (
              <View style={styles.bookingCard}>
                <View style={styles.cardTop}>
                  <View style={styles.mistriInfo}>
                    <Text style={styles.mistriName}>
                      {isWorker
                        ? `গ্রাহক: ${item.customerName || 'সম্মানিত গ্রাহক'}`
                        : `কারিগর: ${item.mistriName || 'খোলা আবেদন (Waiting List)'}`}
                    </Text>
                    <Text style={styles.categoryText}>{getCategoryLabel(item.category)}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
                    <AppIcon name={badge.icon} size={13} color={badge.text} />
                    <Text style={[styles.statusText, { color: badge.text }]}>{badge.label}</Text>
                  </View>
                </View>

                {item.workDescription ? (
                  <Text style={styles.descText} numberOfLines={2}>
                    {item.workDescription}
                  </Text>
                ) : null}

                <View style={styles.divider} />

                <View style={styles.infoRow}>
                  <View style={styles.infoCol}>
                    <Text style={styles.infoLabel}>কাজের তারিখ</Text>
                    <Text style={styles.infoVal}>{item.scheduledDate}</Text>
                  </View>
                  <View style={styles.infoCol}>
                    <Text style={styles.infoLabel}>শিফট</Text>
                    <Text style={styles.infoVal}>{item.scheduledShift?.split('(')[0]}</Text>
                  </View>
                  <View style={styles.infoCol}>
                    <Text style={styles.infoLabel}>মজুরি</Text>
                    <Text style={styles.infoVal}>{formatTaka(item.agreedRate)}</Text>
                  </View>
                </View>

                <View style={styles.locationRow}>
                  <AppIcon name="location" size={14} color="#64748b" />
                  <Text style={styles.locationText}>{item.location}</Text>
                </View>

                {/* 3-Step Live Booking Tracker */}
                <View style={styles.trackerContainer}>
                  <View style={styles.trackerStep}>
                    <View style={[styles.trackerDot, item.status === 'waiting' ? styles.trackerDotActive : styles.trackerDotDone]}>
                      <AppIcon name="checkmark" size={10} color="#ffffff" />
                    </View>
                    <Text style={styles.trackerStepLabel}>১. অপেক্ষমান</Text>
                  </View>
                  <View style={[styles.trackerLine, (item.status === 'confirmed' || item.status === 'in_progress' || item.status === 'completed') && styles.trackerLineDone]} />
                  <View style={styles.trackerStep}>
                    <View style={[styles.trackerDot, (item.status === 'confirmed' || item.status === 'in_progress') ? styles.trackerDotActive : item.status === 'completed' ? styles.trackerDotDone : styles.trackerDotPending]}>
                      {(item.status === 'confirmed' || item.status === 'in_progress' || item.status === 'completed') && <AppIcon name="checkmark" size={10} color="#ffffff" />}
                    </View>
                    <Text style={styles.trackerStepLabel}>২. নিশ্চিত</Text>
                  </View>
                  <View style={[styles.trackerLine, item.status === 'completed' && styles.trackerLineDone]} />
                  <View style={styles.trackerStep}>
                    <View style={[styles.trackerDot, item.status === 'completed' ? styles.trackerDotDone : styles.trackerDotPending]}>
                      {item.status === 'completed' && <AppIcon name="checkmark" size={10} color="#ffffff" />}
                    </View>
                    <Text style={styles.trackerStepLabel}>৩. সম্পন্ন</Text>
                  </View>
                </View>

                {/* Completed Rating Badge */}
                {item.status === 'completed' && (
                  <View style={styles.completedRatingBadge}>
                    <AppIcon name="star" size={13} color="#f59e0b" />
                    <Text style={styles.completedRatingBadgeText}>
                      রেটিং: {item.completionRating || 5}/5 {item.completionReview ? `("${item.completionReview}")` : '• কাজ সম্পন্ন'}
                    </Text>
                  </View>
                )}

                {/* Applicants List for Customers: Clients can see which mistris/sordars applied! */}
                {!isWorker && item.applicants && item.applicants.length > 0 && (
                  <View style={styles.applicantsBox}>
                    <View style={styles.applicantsHeader}>
                      <AppIcon name="people" size={14} color={THEME.primary} />
                      <Text style={styles.applicantsHeaderText}>
                        আবেদনকারী কারিগর ({item.applicants.length} জন)
                      </Text>
                    </View>
                    {item.applicants.map((app, idx) => (
                      <View key={app._id || idx} style={styles.applicantRow}>
                        <View style={styles.applicantAvatar}>
                          <Text style={styles.applicantAvatarText}>{(app.name || 'ক').charAt(0)}</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.applicantName}>{app.name}</Text>
                          {app.note ? <Text style={styles.applicantNote}>"{app.note}"</Text> : null}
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
                    <Text style={styles.waitingNoticeText}>
                      ⏳ এলাকার কারিগরদের আবেদনের জন্য অপেক্ষমান... কারিগর আবেদন করলে এখানে দেখা যাবে।
                    </Text>
                  </View>
                )}

                {/* If Worker view: Help note */}
                {isWorker && (
                  <View style={styles.workerNotice}>
                    <AppIcon name="information-circle-outline" size={13} color={THEME.primaryDark} />
                    <Text style={styles.workerNoticeText}>
                      অ্যাডমিন প্যানেল থেকে শিডিউল কনফার্মেশন ও প্রয়োজনীয় দিকনির্দেশনা দেওয়া হবে।
                    </Text>
                  </View>
                )}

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
                      <Text style={styles.markCompleteBtnText}>কাজ সম্পন্ন হয়েছে (রেটিং দিন)</Text>
                    </TouchableOpacity>
                  )}

                  {item.status === 'waiting' && currentUser.role === 'customer' && (
                    <TouchableOpacity
                      style={styles.cancelBtn}
                      onPress={() => handleCancelBooking(item._id)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.cancelBtnText}>বুকিং বাতিল করুন</Text>
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    style={styles.deleteRecordBtn}
                    onPress={() => handleDeleteBooking(item._id)}
                    activeOpacity={0.8}
                  >
                    <AppIcon name="trash-outline" size={13} color="#ef4444" />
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
    backgroundColor: '#f8fafc',
  },
  headerTitleBox: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  listContent: {
    padding: 16,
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
  bookingCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  mistriInfo: {
    flex: 1,
    paddingRight: 6,
  },
  mistriName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
    lineHeight: 21,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.primaryDark,
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    gap: 4,
    flexShrink: 0,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: '#f1f5f9',
    marginVertical: 10,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  infoCol: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 10,
    color: '#94a3b8',
    textTransform: 'uppercase',
  },
  infoVal: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginTop: 2,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  locationText: {
    fontSize: 12,
    color: '#64748b',
  },
  privacyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    marginTop: 10,
  },
  privacyText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#047857',
  },
  descText: {
    fontSize: 12.5,
    color: '#475569',
    marginTop: 6,
    lineHeight: 18,
  },
  applicantsBox: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 10,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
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
    color: THEME.primaryDark,
  },
  applicantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ffffff',
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    marginBottom: 6,
  },
  applicantAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#ecfdf5',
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
    color: '#0f172a',
  },
  applicantNote: {
    fontSize: 11,
    color: '#64748b',
    fontStyle: 'italic',
    marginTop: 1,
  },
  applicantTime: {
    fontSize: 9.5,
    color: '#94a3b8',
    marginTop: 2,
  },
  waitingNotice: {
    backgroundColor: '#fffbeb',
    borderRadius: 8,
    padding: 8,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#fef3c7',
  },
  waitingNoticeText: {
    fontSize: 11,
    color: '#b45309',
    fontWeight: '600',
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
    backgroundColor: '#ffffff',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  trackerStep: {
    alignItems: 'center',
    gap: 4,
  },
  trackerDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  trackerDotActive: {
    backgroundColor: '#f59e0b',
  },
  trackerDotDone: {
    backgroundColor: '#059669',
  },
  trackerDotPending: {
    backgroundColor: '#e2e8f0',
  },
  trackerStepLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
  },
  trackerLine: {
    flex: 1,
    height: 2,
    backgroundColor: '#e2e8f0',
    marginHorizontal: 4,
    marginBottom: 14,
  },
  trackerLineDone: {
    backgroundColor: '#059669',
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
});
