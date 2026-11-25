import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ScrollView,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import AppIcon from './AppIcon';
import { THEME } from '../config';
import { ALL_LOCATIONS_LIST } from '../services/locationService';

export default function AreaSelectorModal({
  visible,
  onClose,
  selectedArea,
  onSelectArea,
  onUseGPS,
  isDetectingGPS,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilterTab, setActiveFilterTab] = useState('all'); // 'all', 'district', 'upazila', 'dhaka'

  // Instant Real-Time Filter
  const filteredLocations = useMemo(() => {
    let list = ALL_LOCATIONS_LIST;

    if (activeFilterTab === 'district') {
      list = list.filter((l) => l.type === 'district');
    } else if (activeFilterTab === 'upazila') {
      list = list.filter((l) => l.type === 'upazila');
    } else if (activeFilterTab === 'dhaka') {
      list = list.filter((l) => l.division === 'Dhaka');
    }

    if (!searchQuery.trim()) return list;

    const query = searchQuery.toLowerCase().trim();
    return list.filter((l) => {
      const bn = l.nameBn.toLowerCase();
      const en = l.nameEn.toLowerCase();
      const div = (l.division || '').toLowerCase();
      return bn.includes(query) || en.includes(query) || div.includes(query);
    });
  }, [searchQuery, activeFilterTab]);

  const handleSelect = (item) => {
    // Return friendly name (e.g. "Chandpur" or "চাঁদপুর")
    onSelectArea(item.nameBn, { lat: item.lat, lng: item.lng });
    setSearchQuery('');
  };

  const handleClose = () => {
    setSearchQuery('');
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View style={styles.modalRoot}>
        {/* Touchable backdrop for the upper empty area - closes modal when tapped */}
        <TouchableWithoutFeedback onPress={handleClose}>
          <View style={styles.backdrop} />
        </TouchableWithoutFeedback>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.sheetWrap}
        >
          <View style={styles.sheetContainer}>
            <View style={styles.handleBar} />

            {/* Modal Header */}
            <View style={styles.header}>
              <View>
                <Text style={styles.title}>আপনার এলাকা নির্বাচন করুন</Text>
                <Text style={styles.subtitle}>নিকটতম সেরা মিস্ত্রি পেতে জেলা বা উপজেলা বেছে নিন</Text>
              </View>
              <TouchableOpacity onPress={handleClose} style={styles.closeBtn} activeOpacity={0.7}>
                <AppIcon name="close" size={20} color="#64748b" />
              </TouchableOpacity>
            </View>

            {/* Live Search Input Bar */}
            <View style={styles.searchBarWrap}>
              <AppIcon name="search" size={18} color="#64748b" />
              <TextInput
                style={styles.searchInput}
                placeholder="জেলা বা উপজেলা খুঁজুন (যেমন: চাঁদপুর, মিরপুর, বরিশাল)..."
                placeholderTextColor="#94a3b8"
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoCorrect={false}
                clearButtonMode="while-editing"
              />
              {Boolean(searchQuery) && (
                <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <AppIcon name="close-circle" size={18} color="#94a3b8" />
                </TouchableOpacity>
              )}
            </View>

            {/* Quick Filter Category Chips with Horizontal Scroll so nothing is cut off */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterTabsScroll}
              style={styles.filterTabsScrollWrap}
            >
              <TouchableOpacity
                style={[styles.filterTab, activeFilterTab === 'all' && styles.filterTabActive]}
                onPress={() => setActiveFilterTab('all')}
                activeOpacity={0.8}
              >
                <Text style={[styles.filterTabText, activeFilterTab === 'all' && styles.filterTabTextActive]}>
                  সব এলাকা ({ALL_LOCATIONS_LIST.length})
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.filterTab, activeFilterTab === 'district' && styles.filterTabActive]}
                onPress={() => setActiveFilterTab('district')}
                activeOpacity={0.8}
              >
                <Text style={[styles.filterTabText, activeFilterTab === 'district' && styles.filterTabTextActive]}>
                  সকল ৬৪ জেলা
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.filterTab, activeFilterTab === 'upazila' && styles.filterTabActive]}
                onPress={() => setActiveFilterTab('upazila')}
                activeOpacity={0.8}
              >
                <Text style={[styles.filterTabText, activeFilterTab === 'upazila' && styles.filterTabTextActive]}>
                  উপজেলা/থানা
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.filterTab, activeFilterTab === 'dhaka' && styles.filterTabActive]}
                onPress={() => setActiveFilterTab('dhaka')}
                activeOpacity={0.8}
              >
                <Text style={[styles.filterTabText, activeFilterTab === 'dhaka' && styles.filterTabTextActive]}>
                  ঢাকা সিটি
                </Text>
              </TouchableOpacity>
            </ScrollView>

            {/* GPS Location Button */}
            <TouchableOpacity
              style={styles.gpsButton}
              onPress={onUseGPS}
              disabled={isDetectingGPS}
              activeOpacity={0.85}
            >
              <View style={styles.gpsIconBox}>
                <AppIcon
                  name={isDetectingGPS ? 'reload' : 'navigate'}
                  size={18}
                  color="#ffffff"
                />
              </View>
              <View style={styles.gpsTextContainer}>
                <Text style={styles.gpsTitle}>
                  {isDetectingGPS ? 'GPS লোকেশন খোঁজা হচ্ছে...' : 'বর্তমান GPS লোকেশন ব্যবহার করুন'}
                </Text>
                <Text style={styles.gpsSubtitle}>আপনার বর্তমান অবস্থান থেকে নিকটতম মিস্ত্রি খুঁজুন</Text>
              </View>
              <AppIcon name="chevron-forward" size={16} color={THEME.primary} />
            </TouchableOpacity>

            {/* Fast Virtualized Locations List */}
            <FlatList
              data={filteredLocations}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              initialNumToRender={14}
              maxToRenderPerBatch={10}
              windowSize={5}
              removeClippedSubviews={Platform.OS === 'android'}
              contentContainerStyle={{ paddingBottom: 30 }}
            ListEmptyComponent={() => (
              <View style={styles.emptyWrap}>
                <AppIcon name="location-outline" size={32} color="#cbd5e1" />
                <Text style={styles.emptyTitle}>কোনো এলাকা পাওয়া যায়নি</Text>
                <Text style={styles.emptySubtitle}>বানান চেক করে পুনরায় সার্চ করুন</Text>
              </View>
            )}
            renderItem={({ item }) => {
              const cleanSelected = (selectedArea || '').toLowerCase().trim();
              const isSelected =
                cleanSelected === item.nameBn.toLowerCase() ||
                cleanSelected === item.nameEn.toLowerCase() ||
                cleanSelected === item.id.toLowerCase() ||
                item.nameBn.toLowerCase().includes(cleanSelected);

              return (
                <TouchableOpacity
                  style={[styles.areaItem, isSelected && styles.selectedAreaItem]}
                  onPress={() => handleSelect(item)}
                  activeOpacity={0.7}
                >
                  <View style={styles.areaLeft}>
                    <View style={[styles.locationIconWrap, isSelected && styles.locationIconWrapActive]}>
                      <AppIcon
                        name={item.type === 'district' ? 'business' : 'location'}
                        size={16}
                        color={isSelected ? '#ffffff' : '#64748b'}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.areaName, isSelected && styles.selectedAreaName]}>
                        {item.nameBn}
                      </Text>
                      <Text style={styles.areaEnglish}>
                        {item.nameEn} • {item.division} বিভাগ
                      </Text>
                    </View>
                  </View>

                  <View style={styles.areaRight}>
                    <View style={[styles.typeBadge, item.type === 'district' ? styles.districtBadge : styles.upazilaBadge]}>
                      <Text style={[styles.typeBadgeText, item.type === 'district' ? styles.districtBadgeText : styles.upazilaBadgeText]}>
                        {item.type === 'district' ? 'জেলা' : item.type === 'upazila' ? 'উপজেলা' : 'এলাকা'}
                      </Text>
                    </View>
                    {isSelected && (
                      <AppIcon name="checkmark-circle" size={18} color={THEME.primary} style={{ marginLeft: 6 }} />
                    )}
                  </View>
                </TouchableOpacity>
              );
            }}
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  </Modal>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  sheetWrap: {
    width: '100%',
    maxHeight: '90%',
  },
  sheetContainer: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingHorizontal: 20,
    paddingTop: 12,
    minHeight: '65%',
  },
  handleBar: {
    width: 44,
    height: 5,
    backgroundColor: '#cbd5e1',
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
  },
  subtitle: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  closeBtn: {
    padding: 6,
    backgroundColor: '#f1f5f9',
    borderRadius: 20,
  },
  searchBarWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 46,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0f172a',
    paddingVertical: 0,
  },
  filterTabsScrollWrap: {
    flexGrow: 0,
    marginBottom: 12,
  },
  filterTabsScroll: {
    flexDirection: 'row',
    gap: 8,
    paddingRight: 20,
    paddingVertical: 2,
  },
  filterTab: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
  },
  filterTabActive: {
    backgroundColor: THEME.primary,
  },
  filterTabText: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '600',
  },
  filterTabTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },
  gpsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    padding: 12,
    borderRadius: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#a7f3d0',
  },
  gpsIconBox: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: THEME.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  gpsTextContainer: {
    flex: 1,
  },
  gpsTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#065f46',
  },
  gpsSubtitle: {
    fontSize: 11,
    color: '#047857',
    marginTop: 1,
  },
  areaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    borderRadius: 10,
  },
  selectedAreaItem: {
    backgroundColor: '#f0fdf4',
  },
  areaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  locationIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  locationIconWrapActive: {
    backgroundColor: THEME.primary,
  },
  areaName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
  },
  selectedAreaName: {
    color: THEME.primaryDark,
    fontWeight: '800',
  },
  areaEnglish: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 1,
  },
  areaRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeBadge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  districtBadge: {
    backgroundColor: '#e0f2fe',
  },
  districtBadgeText: {
    fontSize: 10,
    color: '#0284c7',
    fontWeight: '700',
  },
  upazilaBadge: {
    backgroundColor: '#fef3c7',
  },
  upazilaBadgeText: {
    fontSize: 10,
    color: '#d97706',
    fontWeight: '700',
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    gap: 6,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#64748b',
  },
  emptySubtitle: {
    fontSize: 12,
    color: '#94a3b8',
  },
});
