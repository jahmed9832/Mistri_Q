// Location & Geolocation Service for Nearest Mistri Calculation
import * as Location from 'expo-location';

export const AREA_COORDINATES = {
  mirpur: { lat: 23.8069, lng: 90.3687 },
  dhanmondi: { lat: 23.7461, lng: 90.3742 },
  uttara: { lat: 23.8759, lng: 90.3795 },
  mohammadpur: { lat: 23.7658, lng: 90.3584 },
  tejgaon: { lat: 23.7600, lng: 90.3950 },
  gulshan: { lat: 23.7925, lng: 90.4078 },
  banani: { lat: 23.7937, lng: 90.4043 },
  badda: { lat: 23.7806, lng: 90.4267 },
  rampura: { lat: 23.7612, lng: 90.4194 },
  jatrabari: { lat: 23.7118, lng: 90.4339 },
  motijheel: { lat: 23.7330, lng: 90.4172 },
  gabtoli: { lat: 23.7844, lng: 90.3458 },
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

    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Low,
    }).catch(() => null);

    if (location && location.coords) {
      return {
        hasPermission: true,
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

// Fallback coordinates by area name
export function getCoordinatesForArea(areaName) {
  if (!areaName || areaName === 'All') return null;
  const key = areaName.toLowerCase().trim();
  for (const [k, coords] of Object.entries(AREA_COORDINATES)) {
    if (key.includes(k)) {
      return coords;
    }
  }
  // Default to Mirpur / Dhaka central if not recognized
  return { lat: 23.8069, lng: 90.3687 };
}
