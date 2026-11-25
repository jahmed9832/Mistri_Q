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
  TextInput,
  Modal,
  ScrollView,
} from 'react-native';
import AppIcon from '../components/AppIcon';
import { THEME, AREAS, CATEGORIES, SHIFTS } from '../config';
import { formatTaka, toBengaliNumber, getCategoryLabel } from '../utils/formatters';
import { apiRequest } from '../services/api';

export default function JobBoardScreen({ currentUser, onRequireLogin }) {
  const isWorker = currentUser?.role === 'mistri' || currentUser?.role === 'agent';
  const isCustomer = !currentUser || currentUser?.role === 'customer';

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedArea, setSelectedArea] = useState('All');
  const [applyingJob, setApplyingJob] = useState(null);
  const [applyNote, setApplyNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Client Post Job State
  const [showPostModal, setShowPostModal] = useState(false);
  const [postCategory, setPostCategory] = useState('Raj Mistri');
  const [postLocation, setPostLocation] = useState('');
  const [postDate, setPostDate] = useState(new Date().toISOString().split('T')[0]);
  const [postShift, setPostShift] = useState('Full Day (8 AM - 5 PM)');
  const [postRate, setPostRate] = useState('800');
  const [postDesc, setPostDesc] = useState('');
  const [postIsUrgent, setPostIsUrgent] = useState(false);
  const [postIsTeamRequest, setPostIsTeamRequest] = useState(false);
  const [postTeamSize, setPostTeamSize] = useState('5');
  const [posting, setPosting] = useState(false);

  const fetchJobs = async (isPull = false) => {
    try {
      if (isPull) setRefreshing(true);
      else setLoading(true);

      const params = new URLSearchParams();
      if (selectedArea && selectedArea !== 'All') {
        params.append('area', selectedArea);
      }

      const data = await apiRequest(`/api/mistris/jobs/available?${params.toString()}`);
      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Fetch jobs error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [selectedArea]);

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
      fetchJobs(true);
    } catch (err) {
      Alert.alert('আবেদনে সমস্যা', err.message || 'আবেদন করতে ব্যর্থ হয়েছে।');
    } finally {
      setSubmitting(false);
    }
  };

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

    try {
      setPosting(true);
      await apiRequest('/api/hires/post-job', {
        method: 'POST',
        body: JSON.stringify({
          category: postCategory,
          location: loc,
          scheduledDate: postDate,
          scheduledShift: postShift,
          agreedRate: Number(postRate) || 800,
          workDescription: postDesc.trim(),
          isUrgent: postIsUrgent,
          isTeamRequest: postIsTeamRequest,
          requestedTeamSize: Number(postTeamSize) || 1,
        }),
      });

      Alert.alert(
        'কাজের রিকোয়েস্ট পোস্ট হয়েছে!',
        'আপনার এলাকার কারিগর ও সর্দাররা এটি দেখতে পাবেন এবং আবেদন করবেন। আবেদনকারীদের তালিকা "আমার বুকিং" মেনুতে দেখতে পারবেন।'
      );
      setShowPostModal(false);
      setPostDesc('');
      fetchJobs(true);
    } catch (err) {
      Alert.alert('পোস্ট ব্যর্থ', err.message || 'কাজের রিকোয়েস্ট পোস্ট করা সম্ভব হয়নি।');
    } finally {
      setPosting(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header Info Banner */}
      <View style={styles.banner}>
        <View style={styles.bannerIcon}>
          <AppIcon name="briefcase" size={22} color="#ffffff" />
        </View>
        <View style={styles.bannerText}>
          <Text style={styles.bannerTitle}>
            {isWorker ? 'কারিগর কাজের বোর্ড ও অপেক্ষমান তালিকা' : 'কাজের বোর্ড ও রিকোয়েস্ট'}
          </Text>
          <Text style={styles.bannerSubtitle}>
            {isWorker
              ? 'আপনার এলাকার গ্রাহকদের কাজের রিকোয়েস্টে আবেদন করুন। অ্যাডমিন মধ্যস্থতায় নিশ্চিত কাজ।'
              : 'এলাকার অপেক্ষমান কাজের তালিকা দেখুন অথবা সরাসরি নতুন কাজের রিকোয়েস্ট পোস্ট করুন।'}
          </Text>
        </View>
      </View>

      {/* Customer Action Button: Post a new job request */}
      {isCustomer && (
        <TouchableOpacity
          style={styles.postJobBannerBtn}
          onPress={() => setShowPostModal(true)}
          activeOpacity={0.85}
        >
          <AppIcon name="paper-plane" size={15} color="#ffffff" />
          <Text style={styles.postJobBannerBtnText}>+ নতুন কাজের রিকোয়েস্ট পোস্ট করুন</Text>
        </TouchableOpacity>
      )}

      {/* Area Filter */}
      <View style={styles.filterRow}>
        <Text style={styles.filterTitle}>এলাকা বাছাই:</Text>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={AREAS}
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

      {/* Jobs List */}
      {loading ? (
        <View style={styles.centerLoading}>
          <ActivityIndicator size="large" color={THEME.primary} />
          <Text style={styles.loadingText}>উপলব্ধ কাজ লোড করা হচ্ছে...</Text>
        </View>
      ) : (
        <FlatList
          data={jobs}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchJobs(true)}
              colors={[THEME.primary]}
              tintColor={THEME.primary}
            />
          }
          renderItem={({ item }) => (
            <View style={styles.jobCard}>
              <View style={styles.jobHeader}>
                <View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <Text style={styles.jobCategory}>{getCategoryLabel(item.category)}</Text>
                    {item.isUrgent && (
                      <View style={styles.urgentBadge}>
                        <AppIcon name="flash" size={10} color="#dc2626" />
                        <Text style={styles.urgentBadgeText}>জরুরি</Text>
                      </View>
                    )}
                    {item.isTeamRequest && (
                      <View style={styles.teamBadge}>
                        <AppIcon name="people" size={10} color="#1d4ed8" />
                        <Text style={styles.teamBadgeText}>টিম ({item.requestedTeamSize || 5} জন)</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.customerName}>গ্রাহক: {item.customerName || 'সম্মানিত গ্রাহক'}</Text>
                </View>
                <View style={styles.waitingBadge}>
                  <Text style={styles.waitingBadgeText}>অপেক্ষমান</Text>
                </View>
              </View>

              <Text style={styles.descriptionText} numberOfLines={2}>
                {item.workDescription || 'সার্ভিস রিকোয়েস্ট'}
              </Text>

              <View style={styles.metaGrid}>
                <View style={styles.metaItem}>
                  <AppIcon name="location-outline" size={14} color="#64748b" />
                  <Text style={styles.metaText}>{item.location || 'ঢাকা'}</Text>
                </View>
                <View style={styles.metaItem}>
                  <AppIcon name="calendar-outline" size={14} color="#64748b" />
                  <Text style={styles.metaText}>{item.scheduledDate}</Text>
                </View>
                <View style={styles.metaItem}>
                  <AppIcon name="time-outline" size={14} color="#64748b" />
                  <Text style={styles.metaText}>{item.scheduledShift?.split('(')[0]}</Text>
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
                      size={15}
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

      {/* Apply Modal for Workers */}
      {applyingJob && (
        <Modal
          visible={true}
          transparent
          animationType="slide"
          onRequestClose={() => setApplyingJob(null)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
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
          </View>
        </Modal>
      )}

      {/* Post Job Modal for Customers */}
      {showPostModal && (
        <Modal
          visible={true}
          transparent
          animationType="slide"
          onRequestClose={() => setShowPostModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalCard, { maxHeight: '88%' }]}>
              <View style={styles.modalHeaderRow}>
                <Text style={styles.modalTitle}>নতুন কাজের রিকোয়েস্ট পোস্ট করুন</Text>
                <TouchableOpacity onPress={() => setShowPostModal(false)}>
                  <AppIcon name="close" size={20} color="#64748b" />
                </TouchableOpacity>
              </View>
              <Text style={styles.modalSubtitle}>
                আপনার এলাকার রেজিস্টার্ড কারিগর ও এরিয়া সর্দাররা এতে আবেদন করবেন।
              </Text>

              <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ marginTop: 10 }}>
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
                  placeholder={selectedArea !== 'All' ? selectedArea : 'যেমন: মিরপুর ১০, ঢাকা'}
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
          </View>
        </Modal>
      )}

      {/* Sticky Forest Green Pill Floating Action Button (FAB) at bottom-right */}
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
    backgroundColor: THEME.secondary,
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
    backgroundColor: THEME.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bannerText: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#ffffff',
  },
  bannerSubtitle: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 2,
    lineHeight: 16,
  },
  filterRow: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  postJobBannerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.primary,
    marginHorizontal: 16,
    marginTop: 10,
    paddingVertical: 11,
    borderRadius: 12,
    gap: 6,
    elevation: 2,
    shadowColor: THEME.primaryDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  postJobBannerBtnText: {
    fontSize: 13.5,
    fontWeight: '800',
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
    color: THEME.primary,
  },
  floatingPostJobBtn: {
    position: 'absolute',
    bottom: 24,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.primary, // Forest Green #146336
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
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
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
    backgroundColor: THEME.primary,
    borderColor: THEME.primary,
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
  filterTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 6,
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
    backgroundColor: THEME.primary,
    borderColor: THEME.primary,
  },
  areaPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  selectedAreaPillText: {
    color: '#ffffff',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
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
  jobCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  jobHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  jobCategory: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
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
    borderColor: THEME.primaryBorder,
  },
  waitingBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.primaryDark,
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
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: '#64748b',
  },
  jobFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  rateLabel: {
    fontSize: 10,
    color: '#94a3b8',
    textTransform: 'uppercase',
  },
  rateValue: {
    fontSize: 16,
    fontWeight: '900',
    color: THEME.secondary,
  },
  applyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.primary,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 10,
    gap: 6,
  },
  appliedBtn: {
    backgroundColor: '#10b981',
  },
  applyBtnText: {
    fontSize: 12,
    fontWeight: '700',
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
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
  },
  modalSubtitle: {
    fontSize: 12,
    color: THEME.primaryDark,
    fontWeight: '600',
    marginTop: 2,
    marginBottom: 14,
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
    height: 80,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  modalBtnRow: {
    flexDirection: 'row',
    gap: 10,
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
    backgroundColor: THEME.primary,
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
});
