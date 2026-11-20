// Location & Geolocation Service for Nearest Mistri Calculation
import * as Location from 'expo-location';

export const BANGLADESH_LOCATIONS = {
  // Dhaka City & Areas
  'mirpur': { en: 'Mirpur', bn: 'মিরপুর', lat: 23.8069, lng: 90.3687 },
  'মিরপুর': { en: 'Mirpur', bn: 'মিরপুর', lat: 23.8069, lng: 90.3687 },
  'dhanmondi': { en: 'Dhanmondi', bn: 'ধানমন্ডি', lat: 23.7461, lng: 90.3742 },
  'ধানমন্ডি': { en: 'Dhanmondi', bn: 'ধানমন্ডি', lat: 23.7461, lng: 90.3742 },
  'uttara': { en: 'Uttara', bn: 'উত্তরা', lat: 23.8759, lng: 90.3795 },
  'উত্তরা': { en: 'Uttara', bn: 'উত্তরা', lat: 23.8759, lng: 90.3795 },
  'mohammadpur': { en: 'Mohammadpur', bn: 'মোহাম্মদপুর', lat: 23.7658, lng: 90.3584 },
  'মোহাম্মদপুর': { en: 'Mohammadpur', bn: 'মোহাম্মদপুর', lat: 23.7658, lng: 90.3584 },
  'gulshan': { en: 'Gulshan', bn: 'গুলশান', lat: 23.7925, lng: 90.4078 },
  'গুলশান': { en: 'Gulshan', bn: 'গুলশান', lat: 23.7925, lng: 90.4078 },
  'banani': { en: 'Banani', bn: 'বনানী', lat: 23.7937, lng: 90.4043 },
  'বনানী': { en: 'Banani', bn: 'বনানী', lat: 23.7937, lng: 90.4043 },
  'tejgaon': { en: 'Tejgaon', bn: 'তেজগাঁও', lat: 23.7600, lng: 90.3950 },
  'তেজগাঁও': { en: 'Tejgaon', bn: 'তেজগাঁও', lat: 23.7600, lng: 90.3950 },
  'badda': { en: 'Badda', bn: 'বাড্ডা', lat: 23.7806, lng: 90.4267 },
  'বাড্ডা': { en: 'Badda', bn: 'বাড্ডা', lat: 23.7806, lng: 90.4267 },
  'rampura': { en: 'Rampura', bn: 'রামপুরা', lat: 23.7612, lng: 90.4194 },
  'রামপুরা': { en: 'Rampura', bn: 'রামপুরা', lat: 23.7612, lng: 90.4194 },
  'jatrabari': { en: 'Jatrabari', bn: 'যাত্রাবাড়ী', lat: 23.7118, lng: 90.4339 },
  'যাত্রাবাড়ী': { en: 'Jatrabari', bn: 'যাত্রাবাড়ী', lat: 23.7118, lng: 90.4339 },
  'motijheel': { en: 'Motijheel', bn: 'মতিঝিল', lat: 23.7330, lng: 90.4172 },
  'মতিঝিল': { en: 'Motijheel', bn: 'মতিঝিল', lat: 23.7330, lng: 90.4172 },
  'gabtoli': { en: 'Gabtoli', bn: 'গাবতলী', lat: 23.7844, lng: 90.3458 },
  'গাবতলী': { en: 'Gabtoli', bn: 'গাবতলী', lat: 23.7844, lng: 90.3458 },
  'dhaka': { en: 'Dhaka', bn: 'ঢাকা', lat: 23.8103, lng: 90.4125 },
  'ঢাকা': { en: 'Dhaka', bn: 'ঢাকা', lat: 23.8103, lng: 90.4125 },

  // Districts of Bangladesh
  'chandpur': { en: 'Chandpur', bn: 'চাঁদপুর', lat: 23.2321, lng: 90.6631 },
  'চাঁদপুর': { en: 'Chandpur', bn: 'চাঁদপুর', lat: 23.2321, lng: 90.6631 },
  'gazipur': { en: 'Gazipur', bn: 'গাজীপুর', lat: 23.9999, lng: 90.4203 },
  'গাজীপুর': { en: 'Gazipur', bn: 'গাজীপুর', lat: 23.9999, lng: 90.4203 },
  'narayanganj': { en: 'Narayanganj', bn: 'নারায়ণগঞ্জ', lat: 23.6238, lng: 90.5000 },
  'নারায়ণগঞ্জ': { en: 'Narayanganj', bn: 'নারায়ণগঞ্জ', lat: 23.6238, lng: 90.5000 },
  'chittagong': { en: 'Chittagong', bn: 'চট্টগ্রাম', lat: 22.3569, lng: 91.7832 },
  'chattogram': { en: 'Chattogram', bn: 'চট্টগ্রাম', lat: 22.3569, lng: 91.7832 },
  'চট্টগ্রাম': { en: 'Chattogram', bn: 'চট্টগ্রাম', lat: 22.3569, lng: 91.7832 },
  'comilla': { en: 'Comilla', bn: 'কুমিল্লা', lat: 23.4682, lng: 91.1788 },
  'cumilla': { en: 'Cumilla', bn: 'কুমিল্লা', lat: 23.4682, lng: 91.1788 },
  'কুমিল্লা': { en: 'Cumilla', bn: 'কুমিল্লা', lat: 23.4682, lng: 91.1788 },
  'sylhet': { en: 'Sylhet', bn: 'সিলেট', lat: 24.8949, lng: 91.8687 },
  'সিলেট': { en: 'Sylhet', bn: 'সিলেট', lat: 24.8949, lng: 91.8687 },
  'rajshahi': { en: 'Rajshahi', bn: 'রাজশাহী', lat: 24.3745, lng: 88.6042 },
  'রাজশাহী': { en: 'Rajshahi', bn: 'রাজশাহী', lat: 24.3745, lng: 88.6042 },
  'khulna': { en: 'Khulna', bn: 'খুলনা', lat: 22.8456, lng: 89.5403 },
  'খুলনা': { en: 'Khulna', bn: 'খুলনা', lat: 22.8456, lng: 89.5403 },
  'barishal': { en: 'Barishal', bn: 'বরিশাল', lat: 22.7010, lng: 90.3535 },
  'barisal': { en: 'Barisal', bn: 'বরিশাল', lat: 22.7010, lng: 90.3535 },
  'বরিশাল': { en: 'Barishal', bn: 'বরিশাল', lat: 22.7010, lng: 90.3535 },
  'rangpur': { en: 'Rangpur', bn: 'রংপুর', lat: 25.7439, lng: 89.2752 },
  'রংপুর': { en: 'Rangpur', bn: 'রংপুর', lat: 25.7439, lng: 89.2752 },
  'mymensingh': { en: 'Mymensingh', bn: 'ময়মনসিংহ', lat: 24.7471, lng: 90.4203 },
  'ময়মনসিংহ': { en: 'Mymensingh', bn: 'ময়মনসিংহ', lat: 24.7471, lng: 90.4203 },
};

// Request current GPS coordinates
export async function getCurrentCoordinates() {
  try {
    const isServiceEnabled = await Location.hasServicesEnabledAsync().catch(() => false);
    if (!isServiceEnabled) {
      return {
        hasPermission: false,
        coords: null,
        error: 'Location services disabled',
      };
    }

    const { status } = await Location.requestForegroundPermissionsAsync().catch(() => ({ status: 'undetermined' }));
    if (status !== 'granted') {
      return {
        hasPermission: false,
        coords: null,
        error: 'Permission to access location was denied',
      };
    }

    let location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    }).catch(() => null);

    // Fallback to last known position if active GPS fix times out
    if (!location || !location.coords) {
      location = await Location.getLastKnownPositionAsync().catch(() => null);
    }

    if (location && location.coords) {
      let resolvedAddress = 'বর্তমান জিপিএস লোকেশন';
      try {
        const rev = await Location.reverseGeocodeAsync({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        }).catch(() => null);

        if (rev && rev[0]) {
          const first = rev[0];
          const area = first.district || first.subregion || first.city || first.region;
          if (area) {
            resolvedAddress = `${area}`;
          }
        }
      } catch (e) {
        // ignore
      }

      return {
        hasPermission: true,
        address: resolvedAddress,
        coords: {
          lat: location.coords.latitude,
          lng: location.coords.longitude,
        },
      };
    }

    return {
      hasPermission: true,
      coords: null,
      error: 'Could not obtain GPS fix',
    };
  } catch (e) {
    return {
      hasPermission: false,
      coords: null,
      error: e.message,
    };
  }
}

// Coordinate lookup by area name (supports English and Bengali)
export function getCoordinatesForArea(areaName) {
  if (!areaName || areaName === 'All') return null;
  const clean = areaName.toLowerCase().trim();
  for (const [key, data] of Object.entries(BANGLADESH_LOCATIONS)) {
    if (clean.includes(key.toLowerCase())) {
      return { lat: data.lat, lng: data.lng };
    }
  }
  return { lat: 23.8103, lng: 90.4125 }; // Dhaka center fallback
}
