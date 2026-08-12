import { SearchFilters, Venue, TimeSlot, Booking, Game, Coupon, Review } from '../types';

export const API_BASE = '/api';

export async function fetchCitiesAndSports() {
  const res = await fetch(`${API_BASE}/cities`);
  return res.json();
}

export async function fetchVenues(filters?: Partial<SearchFilters>) {
  const params = new URLSearchParams();
  if (filters) {
    if (filters.cityId) params.append('cityId', filters.cityId);
    if (filters.areaId) params.append('areaId', filters.areaId);
    if (filters.sportId) params.append('sportId', filters.sportId);
    if (filters.date) params.append('date', filters.date);
    if (filters.maxPrice) params.append('maxPrice', String(filters.maxPrice));
    if (filters.isIndoor !== undefined) params.append('isIndoor', String(filters.isIndoor));
    if (filters.hasLastMinuteDeals) params.append('lastMinute', 'true');
    if (filters.sortBy) params.append('sortBy', filters.sortBy);
    if (filters.search || filters.searchQuery) params.append('search', filters.search || filters.searchQuery!);
  }
  const res = await fetch(`${API_BASE}/venues?${params.toString()}`);
  return res.json();
}

export async function fetchVenueDetails(venueId: string) {
  const res = await fetch(`${API_BASE}/venues/${venueId}`);
  return res.json();
}

export async function fetchSlots(venueId: string, courtId: string, date: string) {
  const params = new URLSearchParams({ venueId, courtId, date });
  const res = await fetch(`${API_BASE}/slots?${params.toString()}`);
  return res.json();
}

export async function lockSlot(payload: {
  slotId: string;
  userId: string;
  courtId: string;
  venueId: string;
  date: string;
  startTime: string;
  endTime: string;
  price: number;
}) {
  const res = await fetch(`${API_BASE}/slots/lock`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function releaseSlot(slotId: string, userId: string) {
  const res = await fetch(`${API_BASE}/slots/release`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slotId, userId }),
  });
  return res.json();
}

export async function validateCoupon(code: string, bookingValue: number) {
  const res = await fetch(`${API_BASE}/coupons/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, bookingValue }),
  });
  return res.json();
}

export async function processCheckout(payload: {
  slotId: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  venueId: string;
  courtId: string;
  couponCode?: string;
  paymentMethod: string;
}) {
  const res = await fetch(`${API_BASE}/bookings/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function fetchUserBookings(userId: string) {
  const res = await fetch(`${API_BASE}/bookings/user/${userId}`);
  return res.json();
}

export async function fetchOwnerBookings(ownerId: string) {
  const res = await fetch(`${API_BASE}/bookings/owner/${ownerId}`);
  return res.json();
}

export async function cancelBooking(bookingId: string, userId: string) {
  const res = await fetch(`${API_BASE}/bookings/cancel`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ bookingId, userId }),
  });
  return res.json();
}

export async function fetchGames(sportId?: string, date?: string) {
  const params = new URLSearchParams();
  if (sportId) params.append('sportId', sportId);
  if (date) params.append('date', date);
  const res = await fetch(`${API_BASE}/games?${params.toString()}`);
  return res.json();
}

export async function createGame(payload: any) {
  const res = await fetch(`${API_BASE}/games`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function joinGame(gameId: string, userId: string, userName: string, skillLevel: string) {
  const res = await fetch(`${API_BASE}/games/${gameId}/join`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, userName, skillLevel }),
  });
  return res.json();
}

export async function onboardVenue(payload: any) {
  const res = await fetch(`${API_BASE}/venues/onboard`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function fetchAdminOverview() {
  const res = await fetch(`${API_BASE}/admin/overview`);
  return res.json();
}

export async function fetchAuditLogs(filters?: { category?: string; search?: string; severity?: string }) {
  const params = new URLSearchParams();
  if (filters) {
    if (filters.category) params.append('category', filters.category);
    if (filters.search) params.append('search', filters.search);
    if (filters.severity) params.append('severity', filters.severity);
  }
  const res = await fetch(`${API_BASE}/admin/audit-logs?${params.toString()}`);
  return res.json();
}

export async function updateUserStatus(userId: string, status: 'ACTIVE' | 'SUSPENDED', reason?: string) {
  const res = await fetch(`${API_BASE}/admin/users/${userId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status, reason }),
  });
  return res.json();
}

export async function createManualAuditLog(logData: any) {
  const res = await fetch(`${API_BASE}/admin/audit-logs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(logData),
  });
  return res.json();
}

export async function updateAdminSettings(settings: any) {
  const res = await fetch(`${API_BASE}/admin/settings`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settings),
  });
  return res.json();
}

export async function updateVenueStatus(venueId: string, status: string, reason?: string) {
  const res = await fetch(`${API_BASE}/venues/${venueId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status, reason }),
  });
  return res.json();
}

export async function createAdminCoupon(couponData: any) {
  const res = await fetch(`${API_BASE}/admin/coupons`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(couponData),
  });
  return res.json();
}

export async function addReview(payload: any) {
  const res = await fetch(`${API_BASE}/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}
