import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  CITIES,
  PATNA_AREAS,
  SPORTS,
  INITIAL_VENUES,
  INITIAL_COURTS,
  DEFAULT_USERS,
  INITIAL_COUPONS,
  INITIAL_GAMES,
  INITIAL_REVIEWS,
  INITIAL_PLATFORM_SETTINGS,
  generateSlotsForDate
} from './src/data/mockData.js';
import {
  Venue,
  Court,
  TimeSlot,
  Booking,
  User,
  Game,
  Coupon,
  Review,
  PlatformSettings,
  Settlement,
  AuditLog,
  AuditActionCategory
} from './src/types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

// In-Memory Marketplace Data Store
let venues: Venue[] = [...INITIAL_VENUES];
let courts: Court[] = [...INITIAL_COURTS];
let timeSlotsStore: Map<string, TimeSlot> = new Map(); // key: slot.id
let bookings: Booking[] = [
  {
    id: 'KHEL-PTN-1002',
    courtId: 'court_1_1',
    courtName: 'Badminton Court 1 (Synthetic)',
    venueId: 'venue_1',
    venueName: 'Patliputra Sports Complex & Turf',
    sportName: 'Badminton',
    userId: 'user_player1',
    userName: 'Priya Sharma',
    userEmail: 'priya.sharma@gmail.com',
    userPhone: '+91 98765 43210',
    date: '2026-08-05',
    startTime: '18:00',
    endTime: '19:00',
    courtPrice: 400,
    platformFeePercent: 7,
    platformFeeAmount: 28,
    discountAmount: 50,
    totalAmount: 378,
    paymentStatus: 'PAID',
    paymentMethod: 'UPI',
    razorpayPaymentId: 'pay_Ptn_89123490',
    bookingStatus: 'COMPLETED',
    createdAt: '2026-08-05T10:30:00Z',
    qrCodeValue: 'KHEL-PTN-1002-PRIYA-PATLIPUTRA',
  }
];
let users: User[] = [...DEFAULT_USERS];
let games: Game[] = [...INITIAL_GAMES];
let coupons: Coupon[] = [...INITIAL_COUPONS];
let reviews: Review[] = [...INITIAL_REVIEWS];
let platformSettings: PlatformSettings = { ...INITIAL_PLATFORM_SETTINGS };
let settlements: Settlement[] = [
  {
    id: 'SETTLE-PTN-001',
    venueOwnerId: 'owner_1',
    venueName: 'Patliputra Sports Complex & Turf',
    grossAmount: 14200,
    commissionDeducted: 994,
    netPayout: 13206,
    status: 'SETTLED',
    date: '2026-08-01',
    referenceNumber: 'UPI/PTN/9812739182',
  }
];

let auditLogs: AuditLog[] = [
  {
    id: 'audit_101',
    adminId: 'admin_super',
    adminName: 'Rajesh Kumar (Super Admin)',
    adminEmail: 'admin.rajesh@khelpatna.com',
    action: 'Approved Venue Listing',
    category: 'VENUE_APPROVAL',
    targetId: 'venue_1',
    targetName: 'Patliputra Sports Complex & Turf',
    details: 'Verified synthetic turf specs, owner KYC documents, & Patna municipal clearance.',
    ipAddress: '103.24.120.14',
    timestamp: '2026-08-12T05:30:00Z',
    severity: 'INFO',
  },
  {
    id: 'audit_102',
    adminId: 'admin_super',
    adminName: 'Rajesh Kumar (Super Admin)',
    adminEmail: 'admin.rajesh@khelpatna.com',
    action: 'Commission Rate Override',
    category: 'COMMISSION_OVERRIDE',
    targetId: 'venue_2',
    targetName: 'Boring Road Smash Badminton Arena',
    details: 'Set custom venue commission rate override from 7% to 5% for monsoon promotional league.',
    ipAddress: '103.24.120.14',
    timestamp: '2026-08-11T14:15:22Z',
    severity: 'WARNING',
  },
  {
    id: 'audit_103',
    adminId: 'admin_mod1',
    adminName: 'Ananya Verma (Ops Lead)',
    adminEmail: 'ananya.v@khelpatna.com',
    action: 'User Account Suspension',
    category: 'USER_SUSPENSION',
    targetId: 'user_player2',
    targetName: 'Rahul Verma',
    details: 'Suspended user account for repeated fraudulent slot holding & no-shows at Kankarbagh Futsal.',
    ipAddress: '103.45.88.201',
    timestamp: '2026-08-10T09:45:10Z',
    severity: 'CRITICAL',
  },
  {
    id: 'audit_104',
    adminId: 'admin_super',
    adminName: 'Rajesh Kumar (Super Admin)',
    adminEmail: 'admin.rajesh@khelpatna.com',
    action: 'Global Commission Policy Change',
    category: 'COMMISSION_OVERRIDE',
    targetId: 'platform_settings',
    targetName: 'Global Platform Settings',
    details: 'Adjusted global Patna court commission baseline to 7%.',
    ipAddress: '103.24.120.14',
    timestamp: '2026-08-08T11:20:00Z',
    severity: 'WARNING',
  },
  {
    id: 'audit_105',
    adminId: 'admin_mod1',
    adminName: 'Ananya Verma (Ops Lead)',
    adminEmail: 'ananya.v@khelpatna.com',
    action: 'Promo Coupon Activated',
    category: 'COUPON_MANAGEMENT',
    targetId: 'coupon_1',
    targetName: 'MONSOON50',
    details: 'Created flat ₹50 OFF promo coupon for all Patna court bookings > ₹300.',
    ipAddress: '103.45.88.201',
    timestamp: '2026-08-06T16:00:00Z',
    severity: 'INFO',
  },
  {
    id: 'audit_106',
    adminId: 'admin_super',
    adminName: 'Rajesh Kumar (Super Admin)',
    adminEmail: 'admin.rajesh@khelpatna.com',
    action: 'Venue Listing Suspended',
    category: 'VENUE_SUSPENSION',
    targetId: 'venue_99',
    targetName: 'Old City Sports Arena',
    details: 'Suspended venue listing following multiple player complaints regarding double bookings and lighting failure.',
    ipAddress: '103.24.120.14',
    timestamp: '2026-08-04T18:30:15Z',
    severity: 'CRITICAL',
  },
];

function logAdminAction(params: {
  action: string;
  category: AuditActionCategory;
  targetId?: string;
  targetName?: string;
  details: string;
  severity?: 'INFO' | 'WARNING' | 'CRITICAL';
  adminName?: string;
  adminEmail?: string;
}) {
  const newLog: AuditLog = {
    id: `audit_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    adminId: 'admin_super',
    adminName: params.adminName || 'Rajesh Kumar (Super Admin)',
    adminEmail: params.adminEmail || 'admin.rajesh@khelpatna.com',
    action: params.action,
    category: params.category,
    targetId: params.targetId,
    targetName: params.targetName,
    details: params.details,
    ipAddress: '103.24.120.14',
    timestamp: new Date().toISOString(),
    severity: params.severity || 'INFO',
  };
  auditLogs.unshift(newLog);
  return newLog;
}

// Helper to clean up expired HELD slots (5-minute lock timer)
function cleanupExpiredLocks() {
  const now = Date.now();
  timeSlotsStore.forEach((slot) => {
    if (slot.status === 'HELD' && slot.holdExpiresAtTimestamp && now > slot.holdExpiresAtTimestamp) {
      slot.status = 'AVAILABLE';
      slot.heldByUserId = undefined;
      slot.heldAtTimestamp = undefined;
      slot.holdExpiresAtTimestamp = undefined;
    }
  });
}

// Ensure slots exist in store for requested venue/court/date
function getOrGenerateSlots(venueId: string, courtId: string, dateStr: string): TimeSlot[] {
  cleanupExpiredLocks();
  const court = courts.find(c => c.id === courtId);
  if (!court) return [];

  const generated = generateSlotsForDate(venueId, court, dateStr);
  const result: TimeSlot[] = [];

  generated.forEach(slot => {
    if (timeSlotsStore.has(slot.id)) {
      result.push(timeSlotsStore.get(slot.id)!);
    } else {
      timeSlotsStore.set(slot.id, slot);
      result.push(slot);
    }
  });

  return result;
}

// --- API ENDPOINTS ---

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', city: 'Patna', appName: 'KhelPatna' });
});

// --- AUTHENTICATION & OAUTH ENDPOINTS ---

// Get OAuth Authorization URL
app.get('/api/auth/url', (req, res) => {
  const provider = String(req.query.provider || 'google').toLowerCase();
  const protocol = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers.host;
  const baseUrl = `${protocol}://${host}`;
  const redirectUri = `${baseUrl}/auth/callback`;

  if (provider === 'google' && process.env.GOOGLE_CLIENT_ID) {
    const params = new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'openid profile email',
    });
    return res.json({ url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}` });
  }

  if (provider === 'facebook' && process.env.FACEBOOK_APP_ID) {
    const params = new URLSearchParams({
      client_id: process.env.FACEBOOK_APP_ID,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'email,public_profile',
    });
    return res.json({ url: `https://www.facebook.com/v18.0/dialog/oauth?${params.toString()}` });
  }

  // Fallback to interactive popup page for seamless testing
  return res.json({ url: `/api/auth/oauth-mock?provider=${provider}` });
});

// Interactive OAuth Mock Popup Landing Page
app.get('/api/auth/oauth-mock', (req, res) => {
  const provider = String(req.query.provider || 'google').toLowerCase();
  const isGoogle = provider === 'google';

  const userName = isGoogle ? 'Ananya Verma' : 'Rahul Mehta';
  const userEmail = isGoogle ? 'ananya.verma@gmail.com' : 'rahul.mehta@facebook.com';
  const avatarUrl = isGoogle
    ? 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80'
    : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80';

  res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Signing in with ${isGoogle ? 'Google' : 'Facebook'}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; background: #f1f5f9; }
          .card { background: white; padding: 2.5rem; border-radius: 1.5rem; text-align: center; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1); width: 320px; border: 1px solid #e2e8f0; }
          .avatar { width: 72px; height: 72px; border-radius: 50%; object-fit: cover; margin: 0 auto 1rem; border: 3px solid ${isGoogle ? '#4285f4' : '#1877f2'}; }
          .title { font-size: 1.25rem; font-weight: 800; color: #0f172a; margin: 0 0 0.25rem; }
          .subtitle { font-size: 0.85rem; color: #64748b; margin-bottom: 1.5rem; }
          .btn { background: ${isGoogle ? '#4285f4' : '#1877f2'}; color: white; border: none; font-weight: 700; padding: 0.75rem 1.5rem; border-radius: 0.75rem; width: 100%; cursor: pointer; font-size: 0.875rem; }
          .badge { display: inline-block; padding: 0.25rem 0.75rem; border-radius: 999px; font-size: 0.75rem; font-weight: 700; background: ${isGoogle ? '#eff6ff' : '#f0f9ff'}; color: ${isGoogle ? '#1d4ed8' : '#0369a1'}; margin-bottom: 1rem; }
        </style>
      </head>
      <body>
        <div class="card">
          <img src="${avatarUrl}" class="avatar" alt="User Profile" />
          <span class="badge">Connected via ${isGoogle ? 'Google' : 'Facebook'}</span>
          <h1 class="title">${userName}</h1>
          <p class="subtitle">${userEmail}</p>
          <button id="authorizeBtn" class="btn">Authorize KhelPatna</button>
        </div>
        <script>
          const userObj = {
            id: 'user_${provider}_' + Date.now(),
            name: '${userName}',
            email: '${userEmail}',
            phone: '+91 98765 43210',
            role: 'PLAYER',
            city: 'Patna',
            area: '${isGoogle ? 'Boring Road' : 'Kankarbagh'}',
            preferredSports: ['badminton', 'cricket'],
            skillLevel: 'Intermediate',
            walletBalance: 200,
            referralCode: '${isGoogle ? 'ANANYA' : 'RAHUL'}PTN',
            avatar: '${avatarUrl}',
            authProvider: '${provider}'
          };

          function sendAuthAndClose() {
            if (window.opener) {
              window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS', user: userObj }, '*');
              window.close();
            } else {
              alert('Signed in successfully!');
            }
          }

          document.getElementById('authorizeBtn').addEventListener('click', sendAuthAndClose);

          // Auto-authorize after 1 second
          setTimeout(sendAuthAndClose, 1000);
        </script>
      </body>
    </html>
  `);
});

// OAuth Callback Route
app.get(['/auth/callback', '/auth/callback/'], (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Authenticating with KhelPatna...</title>
        <style>
          body { font-family: system-ui, sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; background: #f8fafc; color: #0f172a; }
          .card { text-align: center; padding: 2rem; background: white; border-radius: 1rem; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.1); border: 1px solid #e2e8f0; }
          .spinner { width: 36px; height: 36px; border: 4px solid #e2e8f0; border-top-color: #4f46e5; border-radius: 50%; animation: spin 1s infinite linear; margin: 0 auto 1rem; }
          @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="spinner"></div>
          <h2>Authentication Successful</h2>
          <p>Redirecting back to KhelPatna marketplace...</p>
        </div>
        <script>
          const mockUser = {
            id: 'user_oauth_' + Date.now(),
            name: 'Ananya Verma',
            email: 'ananya.verma@gmail.com',
            phone: '+91 98765 11223',
            role: 'PLAYER',
            city: 'Patna',
            area: 'Boring Road',
            preferredSports: ['badminton', 'pickleball'],
            skillLevel: 'Intermediate',
            walletBalance: 200,
            referralCode: 'ANANYA200',
            avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
            authProvider: 'google'
          };
          if (window.opener) {
            window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS', user: mockUser }, '*');
            setTimeout(() => window.close(), 600);
          } else {
            window.location.href = '/';
          }
        </script>
      </body>
    </html>
  `);
});

// Direct OAuth API Login Route
app.post('/api/auth/oauth-login', (req, res) => {
  const { provider, role } = req.body;
  const isGoogle = provider === 'google';

  const newUser: User = {
    id: `user_${provider}_${Date.now()}`,
    name: isGoogle ? 'Ananya Verma' : 'Rahul Mehta',
    email: isGoogle ? 'ananya.verma@gmail.com' : 'rahul.mehta@facebook.com',
    phone: '+91 98765 ' + Math.floor(10000 + Math.random() * 90000),
    role: role || 'PLAYER',
    city: 'Patna',
    area: isGoogle ? 'Boring Road' : 'Kankarbagh',
    preferredSports: ['badminton', 'cricket'],
    skillLevel: 'Intermediate',
    walletBalance: 200,
    referralCode: `${isGoogle ? 'ANANYA' : 'RAHUL'}PTN`,
    avatar: isGoogle
      ? 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80'
      : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    authProvider: provider
  };

  users.push(newUser);
  res.json({ success: true, user: newUser });
});

// Standard Email Login & Register
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const existing = users.find((u) => u.email.toLowerCase() === email.toLowerCase());

  if (existing) {
    return res.json({ success: true, user: existing });
  }

  // Create account if not existing for convenience
  const newUser: User = {
    id: `user_${Date.now()}`,
    name: email.split('@')[0],
    email,
    phone: '+91 98765 00000',
    role: 'PLAYER',
    city: 'Patna',
    area: 'Boring Road',
    preferredSports: ['badminton'],
    skillLevel: 'Intermediate',
    walletBalance: 100,
    referralCode: 'KHEL100',
  };
  users.push(newUser);
  res.json({ success: true, user: newUser });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, phone, role } = req.body;
  const newUser: User = {
    id: `user_${Date.now()}`,
    name: name || email.split('@')[0],
    email,
    phone: phone || '+91 98765 00000',
    role: role || 'PLAYER',
    city: 'Patna',
    area: 'Boring Road',
    preferredSports: ['badminton'],
    skillLevel: 'Intermediate',
    walletBalance: 150,
    referralCode: `${(name || 'USER').toUpperCase().slice(0, 5)}50`,
  };
  users.push(newUser);
  res.json({ success: true, user: newUser });
});

// Get Cities & Areas
app.get('/api/cities', (req, res) => {
  res.json({ cities: CITIES, areas: PATNA_AREAS, sports: SPORTS });
});

// Search Venues
app.get('/api/venues', (req, res) => {
  cleanupExpiredLocks();
  const { cityId, areaId, sportId, date, timeSlot, search, minPrice, maxPrice, isIndoor, facility, lastMinute, sortBy } = req.query;

  let filtered = venues.filter(v => v.status === 'APPROVED');

  if (cityId) {
    filtered = filtered.filter(v => v.cityId === cityId);
  }
  if (areaId) {
    filtered = filtered.filter(v => v.areaId === areaId);
  }
  if (search) {
    const q = String(search).toLowerCase();
    filtered = filtered.filter(v =>
      v.name.toLowerCase().includes(q) ||
      v.areaName.toLowerCase().includes(q) ||
      v.address.toLowerCase().includes(q) ||
      v.description.toLowerCase().includes(q)
    );
  }
  if (sportId) {
    const venueCourts = courts.filter(c => c.sportId === sportId);
    const venueIdsWithSport = new Set(venueCourts.map(c => c.venueId));
    filtered = filtered.filter(v => venueIdsWithSport.has(v.id));
  }
  if (isIndoor !== undefined && isIndoor !== '') {
    const indoorBool = isIndoor === 'true';
    const matchingCourts = courts.filter(c => c.isIndoor === indoorBool);
    const venueIds = new Set(matchingCourts.map(c => c.venueId));
    filtered = filtered.filter(v => venueIds.has(v.id));
  }
  if (facility) {
    const fac = String(facility);
    filtered = filtered.filter(v => v.facilities.includes(fac));
  }
  if (lastMinute === 'true') {
    filtered = filtered.filter(v => v.hasLastMinuteDeals);
  }

  // Price filter
  if (maxPrice) {
    const maxP = Number(maxPrice);
    filtered = filtered.filter(v => v.startingPrice <= maxP);
  }

  // Sorting
  if (sortBy === 'price_low') {
    filtered.sort((a, b) => a.startingPrice - b.startingPrice);
  } else if (sortBy === 'rating') {
    filtered.sort((a, b) => b.rating - a.rating);
  } else {
    // Default recommended
    filtered.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0) || b.rating - a.rating);
  }

  res.json({ venues: filtered });
});

// Get Single Venue Details
app.get('/api/venues/:id', (req, res) => {
  cleanupExpiredLocks();
  const venue = venues.find(v => v.id === req.params.id);
  if (!venue) {
    return res.status(404).json({ error: 'Venue not found' });
  }

  const venueCourts = courts.filter(c => c.venueId === venue.id);
  const venueReviews = reviews.filter(r => r.venueId === venue.id);

  res.json({ venue, courts: venueCourts, reviews: venueReviews });
});

// Get Slots for Court & Date
app.get('/api/slots', (req, res) => {
  const { venueId, courtId, date } = req.query;
  if (!courtId || !date) {
    return res.status(400).json({ error: 'courtId and date parameters are required' });
  }

  const slots = getOrGenerateSlots(String(venueId), String(courtId), String(date));
  res.json({ slots });
});

// ATOMIC SLOT LOCKING (Double Booking Protection)
app.post('/api/slots/lock', (req, res) => {
  cleanupExpiredLocks();
  const { slotId, userId, courtId, venueId, date, startTime, endTime, price } = req.body;

  if (!slotId || !userId) {
    return res.status(400).json({ error: 'Missing slotId or userId' });
  }

  let slot = timeSlotsStore.get(slotId);

  // If slot doesn't exist yet, construct and insert
  if (!slot) {
    slot = {
      id: slotId,
      courtId,
      venueId,
      date,
      startTime,
      endTime,
      price: price || 400,
      status: 'AVAILABLE'
    };
    timeSlotsStore.set(slotId, slot);
  }

  // STRICT DOUBLE BOOKING CHECK
  if (slot.status === 'CONFIRMED') {
    return res.status(409).json({ error: 'Slot already booked by another user!' });
  }

  if (slot.status === 'HELD' && slot.heldByUserId !== userId) {
    const now = Date.now();
    if (slot.holdExpiresAtTimestamp && now < slot.holdExpiresAtTimestamp) {
      const remainingSeconds = Math.ceil((slot.holdExpiresAtTimestamp - now) / 1000);
      return res.status(409).json({
        error: `Slot is temporarily locked by another player. Try again in ${remainingSeconds} seconds.`
      });
    }
  }

  // ATOMIC LOCK ASSIGNMENT (5 Minutes = 300,000 ms)
  const lockDurationMs = 5 * 60 * 1000;
  const now = Date.now();

  slot.status = 'HELD';
  slot.heldByUserId = userId;
  slot.heldAtTimestamp = now;
  slot.holdExpiresAtTimestamp = now + lockDurationMs;

  timeSlotsStore.set(slotId, slot);

  // Calculate platform commission for checkout breakdown
  let commissionPercent = platformSettings.globalCommissionPercent;
  if (platformSettings.venueCommissionOverrides[venueId]) {
    commissionPercent = platformSettings.venueCommissionOverrides[venueId];
  }

  const platformFeeAmount = Math.round((slot.price * commissionPercent) / 100);

  res.json({
    success: true,
    slot,
    lockDurationSeconds: 300,
    expiresAt: slot.holdExpiresAtTimestamp,
    pricingBreakdown: {
      courtPrice: slot.price,
      platformFeePercent: commissionPercent,
      platformFeeAmount: platformFeeAmount,
      total: slot.price + platformFeeAmount
    }
  });
});

// Release slot lock manually (if user exits checkout)
app.post('/api/slots/release', (req, res) => {
  const { slotId, userId } = req.body;
  if (!slotId) return res.status(400).json({ error: 'slotId required' });

  const slot = timeSlotsStore.get(slotId);
  if (slot && slot.status === 'HELD' && slot.heldByUserId === userId) {
    slot.status = 'AVAILABLE';
    slot.heldByUserId = undefined;
    slot.heldAtTimestamp = undefined;
    slot.holdExpiresAtTimestamp = undefined;
    timeSlotsStore.set(slotId, slot);
  }

  res.json({ success: true });
});

// Validate Coupon Code
app.post('/api/coupons/validate', (req, res) => {
  const { code, bookingValue } = req.body;
  if (!code) return res.status(400).json({ error: 'Coupon code required' });

  const found = coupons.find(c => c.code.toUpperCase() === String(code).trim().toUpperCase() && c.active);
  if (!found) {
    return res.status(404).json({ error: 'Invalid or expired coupon code' });
  }

  if (bookingValue < found.minBookingValue) {
    return res.status(400).json({
      error: `Coupon requires a minimum court price of ₹${found.minBookingValue}`
    });
  }

  let discount = 0;
  if (found.discountType === 'FIXED') {
    discount = found.discountValue;
  } else {
    discount = Math.round((bookingValue * found.discountValue) / 100);
    if (found.maxDiscount && discount > found.maxDiscount) {
      discount = found.maxDiscount;
    }
  }

  res.json({
    success: true,
    coupon: found,
    discountAmount: discount
  });
});

// Process Booking & Razorpay Payment Simulation
app.post('/api/bookings/checkout', (req, res) => {
  cleanupExpiredLocks();
  const {
    slotId,
    userId,
    userName,
    userEmail,
    userPhone,
    venueId,
    courtId,
    couponCode,
    paymentMethod
  } = req.body;

  if (!slotId || !userId) {
    return res.status(400).json({ error: 'Missing required booking details' });
  }

  const slot = timeSlotsStore.get(slotId);
  if (!slot) {
    return res.status(404).json({ error: 'Slot session expired or not found' });
  }

  if (slot.status === 'CONFIRMED') {
    return res.status(409).json({ error: 'This slot was already booked by another user!' });
  }

  const court = courts.find(c => c.id === courtId || c.id === slot.courtId);
  const venue = venues.find(v => v.id === venueId || v.id === slot.venueId);

  if (!court || !venue) {
    return res.status(404).json({ error: 'Venue or court details not found' });
  }

  // Calculate pricing
  const courtPrice = slot.price;
  let commissionPercent = platformSettings.globalCommissionPercent;
  if (platformSettings.venueCommissionOverrides[venue.id]) {
    commissionPercent = platformSettings.venueCommissionOverrides[venue.id];
  }
  const platformFeeAmount = Math.round((courtPrice * commissionPercent) / 100);

  let discountAmount = 0;
  if (couponCode) {
    const coupon = coupons.find(c => c.code.toUpperCase() === String(couponCode).toUpperCase() && c.active);
    if (coupon && courtPrice >= coupon.minBookingValue) {
      if (coupon.discountType === 'FIXED') {
        discountAmount = coupon.discountValue;
      } else {
        discountAmount = Math.round((courtPrice * coupon.discountValue) / 100);
        if (coupon.maxDiscount) discountAmount = Math.min(discountAmount, coupon.maxDiscount);
      }
      coupon.usesCount += 1;
    }
  }

  const totalAmount = Math.max(0, courtPrice + platformFeeAmount - discountAmount);

  // Generate Booking ID & Ticket
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  const bookingId = `KHEL-PTN-${randomNum}`;
  const razorpayId = `pay_razorpay_ptn_${Date.now()}`;

  const newBooking: Booking = {
    id: bookingId,
    courtId: court.id,
    courtName: court.name,
    venueId: venue.id,
    venueName: venue.name,
    sportName: court.sportName,
    userId,
    userName: userName || 'Player',
    userEmail: userEmail || 'player@khelpatna.com',
    userPhone: userPhone || '+91 99999 99999',
    date: slot.date,
    startTime: slot.startTime,
    endTime: slot.endTime,
    courtPrice,
    platformFeePercent: commissionPercent,
    platformFeeAmount,
    discountAmount,
    totalAmount,
    paymentStatus: 'PAID',
    paymentMethod: paymentMethod || 'UPI',
    razorpayPaymentId: razorpayId,
    bookingStatus: 'CONFIRMED',
    createdAt: new Date().toISOString(),
    qrCodeValue: `${bookingId}-${userId}-${venue.id}`,
  };

  // ATOMIC COMMIT: Mark slot CONFIRMED
  slot.status = 'CONFIRMED';
  slot.heldByUserId = undefined;
  timeSlotsStore.set(slotId, slot);

  bookings.unshift(newBooking);

  res.json({
    success: true,
    booking: newBooking,
    message: 'Booking confirmed successfully!'
  });
});

// Get User Bookings
app.get('/api/bookings/user/:userId', (req, res) => {
  const userBookings = bookings.filter(b => b.userId === req.params.userId);
  res.json({ bookings: userBookings });
});

// Get Owner Bookings
app.get('/api/bookings/owner/:ownerId', (req, res) => {
  const ownerVenues = venues.filter(v => v.ownerId === req.params.ownerId);
  const ownerVenueIds = new Set(ownerVenues.map(v => v.id));

  const ownerBookings = bookings.filter(b => ownerVenueIds.has(b.venueId));
  res.json({ bookings: ownerBookings, venues: ownerVenues });
});

// Cancel Booking
app.post('/api/bookings/cancel', (req, res) => {
  const { bookingId, userId } = req.body;
  const booking = bookings.find(b => b.id === bookingId);

  if (!booking) {
    return res.status(404).json({ error: 'Booking not found' });
  }

  booking.bookingStatus = 'CANCELLED';
  booking.paymentStatus = 'REFUNDED';

  // Free up slot in store
  const slotId = `${booking.courtId}_${booking.date}_${booking.startTime}`;
  const slot = timeSlotsStore.get(slotId);
  if (slot) {
    slot.status = 'AVAILABLE';
    timeSlotsStore.set(slotId, slot);
  }

  res.json({ success: true, booking });
});

// Find Players Games API
app.get('/api/games', (req, res) => {
  const { sportId, date } = req.query;
  let filtered = [...games];

  if (sportId) {
    filtered = filtered.filter(g => g.sportId === sportId);
  }
  if (date) {
    filtered = filtered.filter(g => g.date === date);
  }

  res.json({ games: filtered });
});

app.post('/api/games', (req, res) => {
  const {
    hostUserId,
    hostName,
    hostPhone,
    venueId,
    courtId,
    sportId,
    date,
    time,
    costPerPlayer,
    totalPlayersNeeded,
    skillLevelRequired,
    notes
  } = req.body;

  const venue = venues.find(v => v.id === venueId);
  const court = courts.find(c => c.id === courtId);

  if (!venue || !court) {
    return res.status(400).json({ error: 'Invalid venue or court selected' });
  }

  const newGame: Game = {
    id: `game_${Date.now()}`,
    hostUserId: hostUserId || 'user_player1',
    hostName: hostName || 'Priya Sharma',
    hostPhone: hostPhone || '+91 98765 43210',
    venueId: venue.id,
    venueName: venue.name,
    areaName: venue.areaName,
    courtId: court.id,
    courtName: court.name,
    sportId: sportId || court.sportId,
    sportName: court.sportName,
    date,
    time,
    costPerPlayer: Number(costPerPlayer) || 150,
    totalPlayersNeeded: Number(totalPlayersNeeded) || 4,
    participants: [
      {
        userId: hostUserId || 'user_player1',
        userName: hostName || 'Priya Sharma',
        skillLevel: 'Intermediate',
        joinedAt: new Date().toLocaleString(),
      }
    ],
    skillLevelRequired: skillLevelRequired || 'Any Level',
    status: 'OPEN',
    notes: notes || 'Open game in Patna! All players welcome.',
    shareCode: `GAME-${court.sportName.toUpperCase().slice(0, 3)}-${Date.now().toString().slice(-4)}`
  };

  games.unshift(newGame);
  res.json({ success: true, game: newGame });
});

app.post('/api/games/:id/join', (req, res) => {
  const { userId, userName, skillLevel } = req.body;
  const game = games.find(g => g.id === req.params.id);

  if (!game) {
    return res.status(404).json({ error: 'Game not found' });
  }

  if (game.status !== 'OPEN') {
    return res.status(400).json({ error: 'This game is already full or completed' });
  }

  const alreadyJoined = game.participants.some(p => p.userId === userId);
  if (alreadyJoined) {
    return res.status(400).json({ error: 'You have already joined this game!' });
  }

  game.participants.push({
    userId,
    userName: userName || 'Player',
    skillLevel: skillLevel || 'Intermediate',
    joinedAt: new Date().toLocaleString(),
  });

  if (game.participants.length >= game.totalPlayersNeeded) {
    game.status = 'FULL';
  }

  res.json({ success: true, game });
});

// Onboard Venue Owner
app.post('/api/venues/onboard', (req, res) => {
  const { ownerName, phone, email, venueName, address, areaId, facilities, description, startingPrice, photos } = req.body;

  const area = PATNA_AREAS.find(a => a.id === areaId) || PATNA_AREAS[0];

  const newVenueId = `venue_${Date.now()}`;
  const newVenue: Venue = {
    id: newVenueId,
    name: venueName,
    slug: venueName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    cityId: 'patna',
    cityName: 'Patna',
    areaId: area.id,
    areaName: area.name,
    address,
    landmark: 'Patna',
    lat: 25.6100,
    lng: 85.1200,
    contactPhone: phone,
    contactEmail: email,
    ownerId: `owner_${Date.now()}`,
    ownerName,
    status: platformSettings.autoApproveVenues ? 'APPROVED' : 'PENDING',
    rating: 5.0,
    reviewCount: 0,
    startingPrice: Number(startingPrice) || 400,
    description: description || 'New Patna Sports Court listing awaiting verification.',
    facilities: facilities || ['Parking', 'Lighting', 'Changing Room'],
    photos: photos && photos.length ? photos : [
      'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&w=1200&q=80'
    ],
    cancellationPolicy: 'Standard 4 hour cancellation policy.',
    timing: '06:00 AM - 11:00 PM',
  };

  venues.unshift(newVenue);

  // Add default court for new venue
  const newCourt: Court = {
    id: `court_${newVenueId}_1`,
    venueId: newVenueId,
    name: `${venueName} Main Court`,
    sportId: 'badminton',
    sportName: 'Badminton',
    surfaceType: 'Synthetic Court',
    isIndoor: true,
    hourlyPrice: Number(startingPrice) || 400
  };
  courts.push(newCourt);

  res.json({ success: true, venue: newVenue, court: newCourt });
});

// Admin API: Get Overview & Settings
app.get('/api/admin/overview', (req, res) => {
  const totalUsers = users.length + 150;
  const totalVenues = venues.length;
  const pendingVenues = venues.filter(v => v.status === 'PENDING').length;
  const totalBookings = bookings.length;
  const grossBookingValue = bookings.reduce((sum, b) => sum + b.totalAmount, 0) + 85400;
  const platformRevenue = bookings.reduce((sum, b) => sum + b.platformFeeAmount, 0) + 5978;

  res.json({
    totalUsers,
    totalVenues,
    pendingVenues,
    totalBookings,
    grossBookingValue,
    platformRevenue,
    settings: platformSettings,
    venues,
    users,
    coupons,
    bookings,
    settlements,
    auditLogs
  });
});

// Admin Audit Logs API
app.get('/api/admin/audit-logs', (req, res) => {
  const { category, search, severity } = req.query;
  let filtered = [...auditLogs];

  if (category && category !== 'ALL') {
    filtered = filtered.filter(l => l.category === category);
  }

  if (severity && severity !== 'ALL') {
    filtered = filtered.filter(l => l.severity === severity);
  }

  if (search) {
    const q = String(search).toLowerCase();
    filtered = filtered.filter(l =>
      l.action.toLowerCase().includes(q) ||
      l.adminName.toLowerCase().includes(q) ||
      l.details.toLowerCase().includes(q) ||
      (l.targetName && l.targetName.toLowerCase().includes(q))
    );
  }

  res.json({ auditLogs: filtered, total: filtered.length });
});

app.post('/api/admin/audit-logs', (req, res) => {
  const { action, category, targetId, targetName, details, severity, adminName } = req.body;
  if (!action || !category) {
    return res.status(400).json({ error: 'Action and category are required' });
  }

  const log = logAdminAction({
    action,
    category,
    targetId,
    targetName,
    details: details || '',
    severity,
    adminName
  });

  res.json({ success: true, log });
});

app.put('/api/admin/settings', (req, res) => {
  const { globalCommissionPercent, venueCommissionOverrides, autoApproveVenues, adminName } = req.body;

  let detailMsg = [];

  if (globalCommissionPercent !== undefined) {
    const prev = platformSettings.globalCommissionPercent;
    platformSettings.globalCommissionPercent = Number(globalCommissionPercent);
    detailMsg.push(`Updated global commission rate from ${prev}% to ${globalCommissionPercent}%.`);
  }
  if (venueCommissionOverrides !== undefined) {
    platformSettings.venueCommissionOverrides = venueCommissionOverrides;
    detailMsg.push(`Applied venue-specific commission override rates.`);
  }
  if (autoApproveVenues !== undefined) {
    platformSettings.autoApproveVenues = Boolean(autoApproveVenues);
    detailMsg.push(`Changed auto-approve venue setting to ${autoApproveVenues}.`);
  }

  logAdminAction({
    action: 'Updated Platform Commission Settings',
    category: 'COMMISSION_OVERRIDE',
    targetId: 'platform_settings',
    targetName: 'Global Platform Commission',
    details: detailMsg.join(' ') || 'Modified admin platform settings.',
    severity: 'WARNING',
    adminName
  });

  res.json({ success: true, settings: platformSettings });
});

app.patch('/api/venues/:id/status', (req, res) => {
  const { status, adminName, reason } = req.body;
  const venue = venues.find(v => v.id === req.params.id);

  if (!venue) {
    return res.status(404).json({ error: 'Venue not found' });
  }

  const prevStatus = venue.status;
  venue.status = status;

  const isApproval = status === 'APPROVED';
  const isSuspension = status === 'SUSPENDED';

  logAdminAction({
    action: isApproval ? 'Approved Venue Listing' : isSuspension ? 'Suspended Venue Listing' : 'Updated Venue Status',
    category: isSuspension ? 'VENUE_SUSPENSION' : 'VENUE_APPROVAL',
    targetId: venue.id,
    targetName: venue.name,
    details: `Venue status changed from ${prevStatus} to ${status}.${reason ? ` Reason: ${reason}` : ''}`,
    severity: isSuspension ? 'CRITICAL' : 'INFO',
    adminName
  });

  res.json({ success: true, venue });
});

// Admin User Suspension / Status Management
app.patch('/api/admin/users/:id/status', (req, res) => {
  const { status, reason, adminName } = req.body;
  const user = users.find(u => u.id === req.params.id);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  user.status = status;
  if (status === 'SUSPENDED') {
    user.suspendedReason = reason || 'Violation of KhelPatna community terms.';
    user.suspendedAt = new Date().toISOString();
  } else {
    user.suspendedReason = undefined;
    user.suspendedAt = undefined;
  }

  const isSuspend = status === 'SUSPENDED';

  logAdminAction({
    action: isSuspend ? 'Suspended User Account' : 'Reinstated User Account',
    category: isSuspend ? 'USER_SUSPENSION' : 'USER_UNSUSPEND',
    targetId: user.id,
    targetName: `${user.name} (${user.role})`,
    details: `${isSuspend ? 'Suspended' : 'Unsuspended'} user account (${user.email}). ${reason ? `Reason: ${reason}` : ''}`,
    severity: isSuspend ? 'CRITICAL' : 'INFO',
    adminName
  });

  res.json({ success: true, user });
});

// Admin create coupon
app.post('/api/admin/coupons', (req, res) => {
  const { code, discountType, discountValue, minBookingValue, description, adminName } = req.body;

  const newCoupon: Coupon = {
    id: `coupon_${Date.now()}`,
    code: String(code).toUpperCase(),
    discountType,
    discountValue: Number(discountValue),
    minBookingValue: Number(minBookingValue) || 200,
    validTill: '2026-12-31',
    usesCount: 0,
    active: true,
    description: description || `Discount of ${discountValue}${discountType === 'PERCENTAGE' ? '%' : '₹'}`
  };

  coupons.unshift(newCoupon);

  logAdminAction({
    action: 'Created Promo Coupon',
    category: 'COUPON_MANAGEMENT',
    targetId: newCoupon.id,
    targetName: newCoupon.code,
    details: `Created coupon ${newCoupon.code} giving ${discountValue}${discountType === 'PERCENTAGE' ? '%' : '₹'} off on bookings min ₹${minBookingValue}.`,
    severity: 'INFO',
    adminName
  });

  res.json({ success: true, coupon: newCoupon });
});

// Reviews API
app.post('/api/reviews', (req, res) => {
  const { venueId, userId, userName, rating, comment, bookingId, photos } = req.body;

  const newReview: Review = {
    id: `rev_${Date.now()}`,
    venueId,
    userId,
    userName: userName || 'Player',
    rating: Number(rating) || 5,
    comment,
    photos: Array.isArray(photos) ? photos.slice(0, 3) : [],
    createdAt: new Date().toISOString().split('T')[0],
    verifiedBookingId: bookingId || `KHEL-PTN-${Math.floor(1000 + Math.random() * 9000)}`,
    tags: ['Verified Booking', 'Court Photo Attached']
  };

  reviews.unshift(newReview);

  // Recalculate venue rating
  const venueReviews = reviews.filter(r => r.venueId === venueId);
  const avg = venueReviews.reduce((sum, r) => sum + r.rating, 0) / venueReviews.length;
  const venue = venues.find(v => v.id === venueId);
  if (venue) {
    venue.rating = Number(avg.toFixed(1));
    venue.reviewCount = venueReviews.length;
  }

  res.json({ success: true, review: newReview });
});

// Start express server with Vite middleware
async function startServer() {
  const PORT = 3000;

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KhelPatna server active on http://0.0.0.0:${PORT}`);
  });
}

startServer();
