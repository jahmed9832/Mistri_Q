// Bengali Number & Currency Utilities
import { SHIFT_LABELS_BN } from '../config';

export function toBengaliNumber(num) {
  if (num === null || num === undefined) return '';
  const enToBn = {
    '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪',
    '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯',
    '.': '.',
  };
  return String(num).replace(/[0-9.]/g, (d) => enToBn[d] || d);
}

export function translateTextNumbers(text) {
  if (!text) return '';
  const enToBn = {
    '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪',
    '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯',
  };
  return String(text).replace(/[0-9]/g, (d) => enToBn[d] || d);
}

export function translateShift(shift) {
  if (!shift) return 'সারাদিন';
  return SHIFT_LABELS_BN[shift] || shift;
}

export function formatTaka(amount) {
  if (!amount && amount !== 0) return '৳ ০';
  return `৳ ${toBengaliNumber(amount)}`;
}

export function formatDistance(distanceKm) {
  if (distanceKm === null || distanceKm === undefined) return null;
  if (distanceKm < 1) {
    const meters = Math.round(distanceKm * 1000);
    return `${toBengaliNumber(meters)} মিটার`;
  }
  return `${toBengaliNumber(distanceKm)} কিমি`;
}

export function getCategoryLabel(categoryName) {
  const map = {
    'Raj Mistri': 'রাজ মিস্ত্রি',
    'Kath Mistri': 'কাঠ মিস্ত্রি',
    'Pipe Mistri': 'পাইপ মিস্ত্রি (প্লাম্বার)',
    'Electric Mistri': 'ইলেকট্রিক মিস্ত্রি',
    'Car Mechanic': 'গাড়ি মেকানিক',
    'AC Mistri': 'এসি টেকনিশিয়ান',
    'Day Labour': 'দিনমজুর / সহযোগী',
    'Tiles & Marble Mistri': 'টাইলস ও মার্বেল মিস্ত্রি',
    'Painter Mistri': 'রং মিস্ত্রি',
    'Welder / Iron Mistri': 'ওয়েল্ডার ও গ্রিল মিস্ত্রি',
  };
  return map[categoryName] || categoryName;
}
