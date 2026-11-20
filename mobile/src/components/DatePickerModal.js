import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import AppIcon from './AppIcon';
import { THEME } from '../config';
import { toBengaliNumber } from '../utils/formatters';

const MONTH_NAMES = [
  'জানুয়ারি',
  'ফেব্রুয়ারি',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টেম্বর',
  'অক্টোবর',
  'নভেম্বর',
  'ডিসেম্বর',
];

const WEEK_DAYS = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];

export default function DatePickerModal({
  visible,
  onClose,
  selectedDate,
  onSelectDate,
}) {
  const initialDate = selectedDate ? new Date(selectedDate) : new Date();
  const validInitial = !isNaN(initialDate.getTime()) ? initialDate : new Date();

  const [currentYear, setCurrentYear] = useState(validInitial.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(validInitial.getMonth()); // 0-11

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Quick preset helper
  const handleQuickPreset = (daysOffset) => {
    const d = new Date();
    d.setDate(d.getDate() + daysOffset);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const formatted = `${yyyy}-${mm}-${dd}`;
    onSelectDate(formatted);
    onClose();
  };

  // Prev / Next Month
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  // Build days for currentMonth & currentYear
  const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay(); // 0 is Sunday
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const daysGrid = [];
  // Empty slots before 1st day
  for (let i = 0; i < firstDayOfWeek; i++) {
    daysGrid.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    daysGrid.push(d);
  }

  const handleDaySelect = (dayNum) => {
    const mm = String(currentMonth + 1).padStart(2, '0');
    const dd = String(dayNum).padStart(2, '0');
    const formatted = `${currentYear}-${mm}-${dd}`;
    onSelectDate(formatted);
    onClose();
  };

  const handleClear = () => {
    onSelectDate('');
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>কাজের তারিখ নির্বাচন</Text>
              <Text style={styles.subtitle}>কবে মিস্ত্রি প্রয়োজন ক্যালেন্ডার থেকে দিন বেছে নিন</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <AppIcon name="close" size={20} color="#64748b" />
            </TouchableOpacity>
          </View>

          {/* Quick Presets */}
          <View style={styles.presetRow}>
            <TouchableOpacity
              style={styles.presetChip}
              onPress={() => handleQuickPreset(0)}
              activeOpacity={0.8}
            >
              <Text style={styles.presetText}>আজ</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.presetChip}
              onPress={() => handleQuickPreset(1)}
              activeOpacity={0.8}
            >
              <Text style={styles.presetText}>আগামীকাল</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.presetChip}
              onPress={() => handleQuickPreset(2)}
              activeOpacity={0.8}
            >
              <Text style={styles.presetText}>পরশু</Text>
            </TouchableOpacity>
          </View>

          {/* Month Navigation */}
          <View style={styles.monthNav}>
            <TouchableOpacity onPress={handlePrevMonth} style={styles.navArrow}>
              <AppIcon name="arrow-back" size={18} color="#0f172a" />
            </TouchableOpacity>
            <Text style={styles.monthTitle}>
              {MONTH_NAMES[currentMonth]} {toBengaliNumber(currentYear)}
            </Text>
            <TouchableOpacity onPress={handleNextMonth} style={styles.navArrow}>
              <AppIcon name="arrow-forward" size={18} color="#0f172a" />
            </TouchableOpacity>
          </View>

          {/* Weekday Names */}
          <View style={styles.weekRow}>
            {WEEK_DAYS.map((w, idx) => (
              <Text key={idx} style={[styles.weekText, (idx === 5 || idx === 6) && styles.weekendText]}>
                {w}
              </Text>
            ))}
          </View>

          {/* Days Grid */}
          <View style={styles.grid}>
            {daysGrid.map((day, idx) => {
              if (day === null) {
                return <View key={idx} style={styles.emptyDay} />;
              }

              const thisDate = new Date(currentYear, currentMonth, day);
              thisDate.setHours(0, 0, 0, 0);

              const yyyy = currentYear;
              const mm = String(currentMonth + 1).padStart(2, '0');
              const dd = String(day).padStart(2, '0');
              const formatted = `${yyyy}-${mm}-${dd}`;
              const isSelected = selectedDate === formatted;
              const isToday = thisDate.getTime() === today.getTime();
              const isPast = thisDate.getTime() < today.getTime();

              return (
                <TouchableOpacity
                  key={idx}
                  style={[
                    styles.dayCell,
                    isSelected && styles.selectedDayCell,
                    isToday && !isSelected && styles.todayCell,
                  ]}
                  onPress={() => handleDaySelect(day)}
                  disabled={isPast}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.dayText,
                      isSelected && styles.selectedDayText,
                      isToday && !isSelected && styles.todayText,
                      isPast && styles.pastDayText,
                    ]}
                  >
                    {toBengaliNumber(day)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Footer Actions */}
          <View style={styles.footerRow}>
            <TouchableOpacity onPress={handleClear} style={styles.clearBtn}>
              <Text style={styles.clearText}>তারিখ মুছে ফেলুন</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onClose} style={styles.doneBtn}>
              <Text style={styles.doneText}>বন্ধ করুন</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 20,
    width: '100%',
    maxWidth: 360,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0f172a',
  },
  subtitle: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  closeBtn: {
    padding: 4,
  },
  presetRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  presetChip: {
    flex: 1,
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
  },
  presetText: {
    fontSize: 13,
    fontWeight: '700',
    color: THEME.primaryDark,
  },
  monthNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#f1f5f9',
    marginBottom: 12,
  },
  monthTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
  },
  navArrow: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: '#f8fafc',
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  weekText: {
    width: '14.28%',
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '700',
    color: '#64748b',
  },
  weekendText: {
    color: '#dc2626',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  emptyDay: {
    width: '14.28%',
    height: 38,
  },
  dayCell: {
    width: '14.28%',
    height: 38,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 19,
    marginVertical: 2,
  },
  selectedDayCell: {
    backgroundColor: THEME.primary,
  },
  todayCell: {
    borderWidth: 1.5,
    borderColor: THEME.primary,
    backgroundColor: '#f0fdf4',
  },
  dayText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
  },
  selectedDayText: {
    color: '#ffffff',
    fontWeight: '800',
  },
  todayText: {
    color: THEME.primaryDark,
    fontWeight: '800',
  },
  pastDayText: {
    color: '#cbd5e1',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderColor: '#f1f5f9',
  },
  clearBtn: {
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  clearText: {
    fontSize: 13,
    color: '#ef4444',
    fontWeight: '600',
  },
  doneBtn: {
    backgroundColor: '#0f172a',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  doneText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
});
