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
      activeOpacity={0.92}
    >
      <View style={styles.cardHeader}>
        <View style={styles.avatarContainer}>
          {mistri.avatar ? (
            <Image source={{ uri: mistri.avatar }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarFallback}>
              <AppIcon name="person" size={26} color="#94a3b8" />
            </View>
          )}
          {/* Forest Green Verified Checkmark Badge on Avatar Corner */}
          {(mistri.isVerified || Boolean(mistri.nidNumber && mistri.nidNumber.trim())) && (
            <View style={styles.verifiedBadge}>
              <AppIcon name="checkmark" size={10} color="#ffffff" />
            </View>
          )}
        </View>

        <View style={styles.headerInfo}>
          <View style={styles.nameRow}>
            <Text style={styles.name} numberOfLines={1}>{mistri.name}</Text>
            {mistri.isAvailable ? (
              <View style={styles.availableTag}>
                <View style={styles.onlineDot} />
                <Text style={styles.availableText}>উপলব্ধ</Text>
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
              <AppIcon name="hammer" size={11} color={THEME.primary} />
              <Text style={styles.tradeBadgeText}>{getCategoryLabel(mistri.category)}</Text>
            </View>
          )}

          <View style={styles.statsRow}>
            <View style={styles.ratingBox}>
              <AppIcon name="star" size={13} color="#F59E0B" />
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
          <AppIcon name="location" size={13} color="#64748B" />
          <Text style={styles.locationText} numberOfLines={1}>
            {mistri.location?.area || 'ঢাকা'}{mistri.location?.city && mistri.location.city.toLowerCase() !== 'dhaka' && mistri.location.city.toLowerCase() !== (mistri.location.area || '').toLowerCase() ? `, ${mistri.location.city}` : ''}
          </Text>
        </View>

        {mistri.isDirectAreaMatch ? (
          <View style={[styles.distanceBadge, { backgroundColor: '#DCFCE7', borderColor: '#86EFAC', borderWidth: 1 }]}>
            <AppIcon name="checkmark-circle" size={11} color="#15803D" />
            <Text style={[styles.distanceText, { color: '#15803D', fontWeight: '700' }]}>এই এলাকাতেই</Text>
          </View>
        ) : distanceText ? (
          <View style={styles.distanceBadge}>
            <AppIcon name="navigate" size={11} color={THEME.primary} />
            <Text style={styles.distanceText}>{distanceText} কাছে</Text>
          </View>
        ) : null}
      </View>

      {/* Footer: Bold Daily Rate in Deep Navy on Left, Single Forest Green CTA on Right */}
      <View style={styles.cardFooter}>
        <View style={styles.rateBlock}>
          <Text style={styles.rateLabel}>দৈনিক মজুরি</Text>
          <Text style={styles.rateValue}>{formatTaka(mistri.dailyRate)} <Text style={styles.rateUnit}>/ দিন</Text></Text>
        </View>

        <TouchableOpacity
          style={styles.hireBtn}
          onPress={() => onBookNow(mistri)}
          activeOpacity={0.85}
        >
          <AppIcon name="calendar" size={14} color="#FFFFFF" />
          <Text style={styles.hireBtnText}>বুক করুন</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 15,
    marginHorizontal: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    borderWidth: 1,
    borderColor: '#E5E7EB',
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
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#E2E8F0',
  },
  avatarFallback: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    backgroundColor: THEME.primary, // Forest Green #146336
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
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
    fontSize: 15.5,
    fontWeight: '800',
    color: '#142238',
    flex: 1,
  },
  availableTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 10,
    gap: 4,
  },
  onlineDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#10B981',
  },
  availableText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#059669',
  },
  busyTag: {
    backgroundColor: '#FEF2F2',
  },
  busyText: {
    color: '#DC2626',
  },
  tradeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#E8F5EE',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 3,
  },
  tradeBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.primary,
  },
  sordarBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 3,
  },
  sordarBadgeText: {
    fontSize: 10.5,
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
    color: '#142238',
  },
  reviewCount: {
    fontSize: 11,
    color: '#64748B',
  },
  statDivider: {
    fontSize: 12,
    color: '#CBD5E1',
  },
  expText: {
    fontSize: 11,
    color: '#64748B',
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB', // Hairline 1px divider
    marginVertical: 10,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  locationBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  locationText: {
    fontSize: 11.5,
    color: '#64748B',
  },
  distanceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5EE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  distanceText: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.primary,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  rateBlock: {
    justifyContent: 'center',
  },
  rateLabel: {
    fontSize: 10,
    color: '#94A3B8',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  rateValue: {
    fontSize: 16,
    fontWeight: '900',
    color: '#142238', // Deep Navy
  },
  rateUnit: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  hireBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.primary, // Forest Green CTA
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 10,
    gap: 6,
    elevation: 2,
    shadowColor: THEME.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  hireBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
