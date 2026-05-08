// Calculates the distance between two coordinates in km
export function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return distance;
}

// Calculates speed in km/h based on distance and time difference (in milliseconds)
export function calculateSpeed(lat1, lon1, lat2, lon2, timeDiffMs) {
  if (timeDiffMs <= 0) return 0;
  const distanceKm = calculateDistance(lat1, lon1, lat2, lon2);
  const timeDiffHours = timeDiffMs / (1000 * 60 * 60);
  return distanceKm / timeDiffHours;
}
