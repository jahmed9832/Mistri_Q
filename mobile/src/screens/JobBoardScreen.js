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
} from 'react-native';
import AppIcon from '../components/AppIcon';
import { THEME, AREAS } from '../config';
import { formatTaka, toBengaliNumber, getCategoryLabel } from '../utils/formatters';
import { apiRequest } from '../services/api';

export default function JobBoardScreen({ currentUser, onRequireLogin }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedArea, setSelectedArea] = useState('All');
  const [applyingJob, setApplyingJob] = useState(null);
  const [applyNote, setApplyNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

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
      fetchJobs();
    } catch (err) {
      Alert.alert('আবেদনে সমস্যা', err.message || 'আবেদন করতে ব্যর্থ হয়েছে।');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header Info Banner */}
      <View style={styles.banner}>
        <View style={styles.bannerIcon}>
          <AppIcon name="briefcase" size={24} color="#ffffff" />
        </View>
        <View style={styles.bannerText}>
          <Text style={styles.bannerTitle}>কারিগর কাজের বোর্ড</Text>
          <Text style={styles.bannerSubtitle}>
            গ্রাহকদের সরাসরি কাজের রিকোয়েস্টে আবেদন করুন। গোপনীয়তা ও সুরক্ষা নিশ্চিত।
          </Text>
        </View>
      </View>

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
                  <Text style={styles.jobCategory}>{getCategoryLabel(item.category)}</Text>
                  <Text style={styles.customerName}>গ্রাহক: {item.customerName || 'সম্মানিত গ্রাহক'}</Text>
                </View>
                <View style={styles.waitingBadge}>
                  <Text style={styles.waitingBadgeText}>অপেক্ষমান কাজ</Text>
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

      {/* Apply Modal */}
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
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
});
