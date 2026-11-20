import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView, FlatList } from 'react-native';
import AppIcon from './AppIcon';
import { AREAS, THEME } from '../config';

export default function AreaSelectorModal({ visible, onClose, selectedArea, onSelectArea, onUseGPS, isDetectingGPS }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.sheetContainer}>
          <View style={styles.handleBar} />

          <View style={styles.header}>
            <View>
              <Text style={styles.title}>আপনার এলাকা নির্ধারণ করুন</Text>
              <Text style={styles.subtitle}>নিকটতম সেরা মিস্ত্রি খুঁজে পেতে লোকেশন নির্বাচন করুন</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <AppIcon name="close" size={20} color="#64748b" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.gpsButton}
            onPress={onUseGPS}
            disabled={isDetectingGPS}
            activeOpacity={0.8}
          >
            <View style={styles.gpsIconBox}>
              <AppIcon
                name={isDetectingGPS ? 'reload' : 'navigate'}
                size={20}
                color="#ffffff"
              />
            </View>
            <View style={styles.gpsTextContainer}>
              <Text style={styles.gpsTitle}>
                {isDetectingGPS ? 'GPS লোকেশন খোঁজা হচ্ছে...' : 'বর্তমান GPS লোকেশন ব্যবহার করুন'}
              </Text>
              <Text style={styles.gpsSubtitle}>আপনার সবচেয়ে কাছের মিস্ত্রি স্বয়ংক্রিয়ভাবে দেখাবে</Text>
            </View>
            <AppIcon name="chevron-forward" size={18} color={THEME.primary} />
          </TouchableOpacity>

          <View style={styles.dividerRow}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>অথবা আপনার জেলা বা এলাকা বেছে নিন</Text>
            <View style={styles.divider} />
          </View>

          <ScrollView style={styles.areaList} showsVerticalScrollIndicator={false}>
            {AREAS.map((area) => {
              const isSelected = selectedArea === area;
              return (
                <TouchableOpacity
                  key={area}
                  style={[styles.areaItem, isSelected && styles.selectedAreaItem]}
                  onPress={() => onSelectArea(area)}
                  activeOpacity={0.7}
                >
                  <View style={styles.areaLeft}>
                    <AppIcon
                      name="location-outline"
                      size={18}
                      color={isSelected ? THEME.primaryDark : '#64748b'}
                    />
                    <Text style={[styles.areaName, isSelected && styles.selectedAreaName]}>
                      {area === 'All' ? 'সকল এলাকা (ঢাকা)' : area}
                    </Text>
                  </View>
                  {isSelected && (
                    <AppIcon name="checkmark-circle" size={20} color={THEME.primary} />
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 30,
    maxHeight: '80%',
  },
  handleBar: {
    width: 40,
    height: 4,
    backgroundColor: '#cbd5e1',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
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
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
  },
  gpsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.primaryLight,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: THEME.primaryBorder,
    marginBottom: 16,
  },
  gpsIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: THEME.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  gpsTextContainer: {
    flex: 1,
  },
  gpsTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.secondary,
  },
  gpsSubtitle: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: '#e2e8f0',
  },
  dividerText: {
    fontSize: 11,
    color: '#94a3b8',
    paddingHorizontal: 10,
  },
  areaList: {
    maxHeight: 280,
  },
  areaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    marginBottom: 6,
    backgroundColor: '#f8fafc',
  },
  selectedAreaItem: {
    backgroundColor: '#fff7ed',
    borderWidth: 1,
    borderColor: THEME.primaryBorder,
  },
  areaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  areaName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
  },
  selectedAreaName: {
    color: THEME.primaryDark,
    fontWeight: '700',
  },
});
