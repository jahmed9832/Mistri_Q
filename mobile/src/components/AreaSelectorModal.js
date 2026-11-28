import React, { useState, useMemo, useRef, useCallback } from 'react';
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
  PanResponder,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AppIcon from './AppIcon';
import { THEME } from '../config';
import { ALL_LOCATIONS_LIST } from '../services/locationService';
import { toBengaliNumber } from '../utils/formatters';

export default function AreaSelectorModal({
  visible,
  onClose,
  selectedArea,
  onSelectArea,
}) {
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilterTab, setActiveFilterTab] = useState('all'); // 'all', 'district', 'upazila', 'dhaka'

  // Drag / Swipe Down to Dismiss PanResponder
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => gestureState.dy > 8,
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy > 45 || gestureState.vy > 0.4) {
          handleClose();
        }
      },
    })
  ).current;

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

  const handleSelect = useCallback((item) => {
    onSelectArea(item.nameBn, { lat: item.lat, lng: item.lng });
    setSearchQuery('');
  }, [onSelectArea]);

  const handleCustomAreaSelect = useCallback(() => {
    if (!searchQuery.trim()) return;
    onSelectArea(searchQuery.trim(), null);
    setSearchQuery('');
  }, [searchQuery, onSelectArea]);

  const handleClose = () => {
    setSearchQuery('');
    onClose();
  };

  const renderItem = useCallback(
    ({ item }) => {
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
    },
    [selectedArea, handleSelect]
  );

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
          <View style={[styles.sheetContainer, { paddingBottom: Math.max(insets.bottom + 8, Platform.OS === 'android' ? 24 : 12) }]}>
            {/* Swipe / Drag Handle Bar */}
            <View style={styles.swipeHeaderArea} {...panResponder.panHandlers}>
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

            {/* If user types custom area, show custom selection card */}
            {Boolean(searchQuery.trim()) && (
              <TouchableOpacity
                style={styles.customAreaAddCard}
                onPress={handleCustomAreaSelect}
                activeOpacity={0.8}
              >
                <View style={styles.customAreaIcon}>
                  <AppIcon name="add-circle" size={18} color="#059669" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.customAreaTitle} numberOfLines={1}>
                    "{searchQuery.trim()}" এলাকা হিসেবে ব্যবহার করুন
                  </Text>
                  <Text style={styles.customAreaSub}>
                    তালিকায় না থাকলেও এই কাস্টম ইউনিয়ন বা এলাকা দিয়ে খুঁজুন
                  </Text>
                </View>
                <AppIcon name="chevron-forward" size={16} color="#059669" />
              </TouchableOpacity>
            )}

            {/* Quick Filter Category Chips */}
            <View style={styles.filterTabsContainer}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterTabsScroll}
              >
                <TouchableOpacity
                  style={[styles.filterTab, activeFilterTab === 'all' && styles.filterTabActive]}
                  onPress={() => setActiveFilterTab('all')}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.filterTabText, activeFilterTab === 'all' && styles.filterTabTextActive]}>
                    সব এলাকা ({toBengaliNumber(ALL_LOCATIONS_LIST.length)})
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
            </View>

            {/* Fast Virtualized Locations List */}
            <FlatList
              data={filteredLocations}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              initialNumToRender={12}
              maxToRenderPerBatch={8}
              windowSize={5}
              getItemLayout={(data, index) => ({ length: 64, offset: 64 * index, index })}
              removeClippedSubviews={Platform.OS === 'android'}
              onScrollEndDrag={(e) => {
                if (e.nativeEvent.contentOffset.y < -50) {
                  handleClose();
                }
              }}
              contentContainerStyle={{ paddingBottom: Math.max(insets.bottom + 24, 40) }}
              ListEmptyComponent={() => (
                <View style={styles.emptyWrap}>
                  <AppIcon name="location-outline" size={32} color="#cbd5e1" />
                  <Text style={styles.emptyTitle}>তালিকায় পাওয়া যায়নি</Text>
                  <Text style={styles.emptySubtitle}>
                    ওপরের "{searchQuery.trim()}" ব্যবহার করুন বাটনে চাপ দিয়ে যেকোনো কাস্টম এলাকা সিলেক্ট করতে পারেন।
                  </Text>
                </View>
              )}
              renderItem={renderItem}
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
    paddingTop: 8,
    minHeight: '65%',
  },
  swipeHeaderArea: {
    paddingTop: 4,
    paddingBottom: 4,
  },
  handleBar: {
    width: 44,
    height: 5,
    backgroundColor: '#cbd5e1',
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 10,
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
    marginBottom: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0f172a',
    paddingVertical: 0,
  },
  filterTabsContainer: {
    paddingVertical: 4,
    marginBottom: 10,
  },
  customAreaAddCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    borderWidth: 1.5,
    borderColor: '#a7f3d0',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    gap: 10,
  },
  customAreaIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#d1fae5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  customAreaTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#065f46',
  },
  customAreaSub: {
    fontSize: 11,
    color: '#047857',
    marginTop: 2,
  },
  filterTabsScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingRight: 20,
    paddingVertical: 2,
  },
  filterTab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  filterTabActive: {
    backgroundColor: THEME.primary,
    borderColor: THEME.primary,
  },
  filterTabText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '600',
  },
  filterTabTextActive: {
    color: '#ffffff',
    fontWeight: '700',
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
