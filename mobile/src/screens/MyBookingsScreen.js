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
} from 'react-native';
import AppIcon from '../components/AppIcon';
import { THEME } from '../config';
import { formatTaka, toBengaliNumber, getCategoryLabel } from '../utils/formatters';
import { apiRequest } from '../services/api';

export default function MyBookingsScreen({ currentUser, onRequireLogin }) {
  const [hires, setHires] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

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
      'বুকিং রেকর্ড মুছুন',
      'আপনি কি নিশ্চিত যে এই বুকিং রেকর্ডটি তালিকা থেকে স্থায়ীভাবে মুছে ফেলতে চান? এতে আপনার ফোনের মেমোরি খালি হবে।',
      [
        { text: 'বাতিল', style: 'cancel' },
        {
          text: 'হ্যাঁ, মুছে ফেলুন',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiRequest(`/api/hires/${hireId}`, { method: 'DELETE' });
              setHires((prev) => prev.filter((h) => h._id !== hireId));
              Alert.alert('মুছে ফেলা হয়েছে', 'বুকিং রেকর্ডটি তালিকা থেকে মুছে দেওয়া হয়েছে।');
            } catch (err) {
              Alert.alert('ব্যর্থ', err.message || 'বুকিং রেকর্ড মোছা যায়নি।');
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

  return (
    <View style={styles.container}>
      <View style={styles.headerTitleBox}>
        <Text style={styles.headerTitle}>আমার বুকিং ও কাজের তালিকা</Text>
        <Text style={styles.headerSubtitle}>
          {currentUser.role === 'customer'
            ? 'আপনার বুক করা কারিগর ও কাজের বর্তমান স্ট্যাটাস'
            : 'আপনার বরাদ্দকৃত কাজের তালিকা'}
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
                    <Text style={styles.mistriName}>{item.mistriName || 'কারিগর'}</Text>
                    <Text style={styles.categoryText}>{getCategoryLabel(item.category)}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
                    <AppIcon name={badge.icon} size={13} color={badge.text} />
                    <Text style={[styles.statusText, { color: badge.text }]}>{badge.label}</Text>
                  </View>
                </View>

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
                  <AppIcon name="location-outline" size={14} color="#64748b" />
                  <Text style={styles.locationText}>{item.location}</Text>
                </View>

                <View style={styles.cardActionRow}>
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
                    <Text style={styles.deleteRecordText}>মুছে ফেলুন</Text>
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
});
