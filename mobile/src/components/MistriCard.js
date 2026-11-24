import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import AppIcon from './AppIcon';
import { THEME } from '../config';
import { formatTaka, formatDistance, toBengaliNumber, getCategoryLabel } from '../utils/formatters';

export default function MistriCard({ mistri, onSelect, onBookNow }) {
  const distanceText = formatDistance(mistri.distanceKm);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onSelect(mistri)}
      activeOpacity={0.9}
    >
      <View style={styles.cardHeader}>
        <View style={styles.avatarContainer}>
          {mistri.avatar ? (
            <Image source={{ uri: mistri.avatar }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarFallback}>
              <AppIcon name="person" size={28} color="#94a3b8" />
            </View>
          )}
          {mistri.isVerified && Boolean(mistri.nidNumber && mistri.nidNumber.trim()) && (
            <View style={styles.verifiedBadge}>
              <AppIcon name="checkmark" size={10} color="#fff" />
            </View>
          )}
        </View>

        <View style={styles.headerInfo}>
          <View style={styles.nameRow}>
            <Text style={styles.name} numberOfLines={1}>{mistri.name}</Text>
            {mistri.isAvailable ? (
              <View style={styles.availableTag}>
                <View style={styles.onlineDot} />
                <Text style={styles.availableText}>ফ্রি</Text>
              </View>
            ) : (
              <View style={[styles.availableTag, styles.busyTag]}>
                <Text style={[styles.availableText, styles.busyText]}>ব্যস্ত</Text>
              </View>
            )}
          </View>

          {/* Badge: Sordar (with team size) vs Normal Mistri (trade name) */}
          {mistri.isSordar || mistri.teamSize > 0 || mistri.category === 'Sordar' || mistri.user?.role === 'agent' || mistri.role === 'agent' ? (
            <View style={styles.sordarBadge}>
              <Text style={{ fontSize: 11, marginRight: 2 }}>👑</Text>
              <Text style={styles.sordarBadgeText}>
                এরিয়া সর্দার • {toBengaliNumber(mistri.teamSize || mistri.user?.agentDetails?.teamSize || 15)} জন কারিগর
              </Text>
            </View>
          ) : (
            <View style={styles.tradeBadge}>
              <AppIcon name="hammer" size={11} color={THEME.primaryDark} />
              <Text style={styles.tradeBadgeText}>{getCategoryLabel(mistri.category)}</Text>
            </View>
          )}

          <View style={styles.statsRow}>
            <View style={styles.ratingBox}>
              <AppIcon name="star" size={13} color="#f59e0b" />
              <Text style={styles.ratingText}>{toBengaliNumber(mistri.rating || 4.8)}</Text>
              <Text style={styles.reviewCount}>({toBengaliNumber(mistri.reviewCount || 10)})</Text>
            </View>
            <Text style={styles.statDivider}>•</Text>
            <Text style={styles.expText}>{toBengaliNumber(mistri.experienceYears || 2)} বছরের অভিজ্ঞতা</Text>
          </View>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.detailsRow}>
        <View style={styles.locationBlock}>
          <AppIcon name="location" size={14} color="#64748b" />
          <Text style={styles.locationText} numberOfLines={1}>
            {mistri.location?.area || 'ঢাকা'}{mistri.location?.city && mistri.location.city.toLowerCase() !== 'dhaka' && mistri.location.city.toLowerCase() !== (mistri.location.area || '').toLowerCase() ? `, ${mistri.location.city}` : ''}
          </Text>
        </View>

        {mistri.isDirectAreaMatch || mistri.distanceKm === 0 ? (
          <View style={[styles.distanceBadge, { backgroundColor: '#dcfce7', borderColor: '#86efac', borderWidth: 1 }]}>
            <AppIcon name="location" size={12} color="#15803d" />
            <Text style={[styles.distanceText, { color: '#15803d', fontWeight: '700' }]}>এই এলাকাতেই</Text>
          </View>
        ) : distanceText ? (
          <View style={styles.distanceBadge}>
            <AppIcon name="navigate" size={12} color={THEME.primaryDark} />
            <Text style={styles.distanceText}>{distanceText} কাছে</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.cardFooter}>
        <View>
          <Text style={styles.rateLabel}>দৈনিক মজুরি</Text>
          <Text style={styles.rateValue}>{formatTaka(mistri.dailyRate)} / দিন</Text>
        </View>

        <View style={styles.btnRow}>
          <TouchableOpacity
            style={styles.detailBtn}
            onPress={() => onSelect(mistri)}
            activeOpacity={0.8}
          >
            <Text style={styles.detailBtnText}>বিস্তারিত</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.hireBtn}
            onPress={() => onBookNow(mistri)}
            activeOpacity={0.8}
          >
            <AppIcon name="calendar" size={14} color="#fff" />
            <Text style={styles.hireBtnText}>বুক করুন</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 14,
    elevation: 3,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#e2e8f0',
  },
  avatarFallback: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: '#10b981',
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  headerInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    flex: 1,
  },
  availableTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    gap: 4,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10b981',
  },
  availableText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#059669',
  },
  busyTag: {
    backgroundColor: '#fef2f2',
  },
  busyText: {
    color: '#dc2626',
  },
  categoryBadge: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.primaryDark,
    marginTop: 2,
  },
  tradeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#D1FAE5',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  tradeBadgeText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: THEME.primaryDark,
  },
  sordarBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  sordarBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#92400E',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 6,
  },
  ratingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  reviewCount: {
    fontSize: 11,
    color: '#94a3b8',
  },
  statDivider: {
    fontSize: 12,
    color: '#cbd5e1',
  },
  expText: {
    fontSize: 11,
    color: '#64748b',
  },
  divider: {
    height: 1,
    backgroundColor: '#f1f5f9',
    marginVertical: 10,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  locationBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  locationText: {
    fontSize: 12,
    color: '#64748b',
  },
  distanceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    gap: 4,
  },
  distanceText: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.primaryDark,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
  },
  rateLabel: {
    fontSize: 10,
    color: '#94a3b8',
    textTransform: 'uppercase',
  },
  rateValue: {
    fontSize: 15,
    fontWeight: '800',
    color: THEME.secondary,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  detailBtn: {
    backgroundColor: '#f1f5f9',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  detailBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  hireBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.primary,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    gap: 6,
  },
  hireBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },
});
