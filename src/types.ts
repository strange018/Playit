export type UserRole = 'PLAYER' | 'VENUE_OWNER' | 'ADMIN';

export type VenueStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';

export type SlotStatus = 'AVAILABLE' | 'HELD' | 'CONFIRMED' | 'BLOCKED';

export type BookingStatus = 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';

export type PaymentMethod = 'UPI' | 'CARD' | 'NETBANKING' | 'WALLET';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Pro';

export interface City {
  id: string;
  name: string;
  state: string;
  country: string;
  active: boolean;
}

export interface Area {
  id: string;
  cityId: string;
  name: string;
}

export interface Sport {
  id: string;
  name: string;
  iconName: string;
  category: string;
}

export interface Venue {
  id: string;
  name: string;
  slug: string;
  cityId: string;
  cityName: string;
  areaId: string;
  areaName: string;
  address: string;
  landmark: string;
  lat: number;
  lng: number;
  contactPhone: string;
  contactEmail: string;
  ownerId: string;
  ownerName: string;
  status: VenueStatus;
  rating: number;
  reviewCount: number;
  startingPrice: number;
  description: string;
  facilities: string[];
  photos: string[];
  cancellationPolicy: string;
  timing: string;
  isFeatured?: boolean;
  hasLastMinuteDeals?: boolean;
}

export interface Court {
  id: string;
  venueId: string;
  name: string;
  sportId: string;
  sportName: string;
  surfaceType: string;
  isIndoor: boolean;
  hourlyPrice: number;
  lastMinutePrice?: number;
}

export interface TimeSlot {
  id: string; // e.g. "court1_2026-08-12_19:00"
  courtId: string;
  venueId: string;
  date: string; // YYYY-MM-DD
  startTime: string; // "19:00"
  endTime: string; // "20:00"
  price: number;
  lastMinutePrice?: number;
  isLastMinute?: boolean;
  status: SlotStatus;
  heldByUserId?: string;
  heldAtTimestamp?: number;
  holdExpiresAtTimestamp?: number; // 5 min expiry
}

export interface Booking {
  id: string; // "KHEL-PTN-89231"
  courtId: string;
  courtName: string;
  venueId: string;
  venueName: string;
  sportName: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  date: string;
  startTime: string;
  endTime: string;
  courtPrice: number;
  platformFeePercent: number;
  platformFeeAmount: number;
  discountAmount: number;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  razorpayPaymentId?: string;
  bookingStatus: BookingStatus;
  createdAt: string;
  qrCodeValue: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  city: string;
  area: string;
  preferredSports: string[];
  skillLevel: SkillLevel;
  walletBalance: number;
  referralCode: string;
  referredByCode?: string;
  avatar?: string;
  authProvider?: 'google' | 'facebook' | 'email';
  status?: 'ACTIVE' | 'SUSPENDED';
  suspendedReason?: string;
  suspendedAt?: string;
}

export interface GameParticipant {
  userId: string;
  userName: string;
  skillLevel: SkillLevel;
  joinedAt: string;
}

export interface Game {
  id: string;
  hostUserId: string;
  hostName: string;
  hostPhone: string;
  venueId: string;
  venueName: string;
  areaName: string;
  courtId: string;
  courtName: string;
  sportId: string;
  sportName: string;
  date: string;
  time: string;
  costPerPlayer: number;
  totalPlayersNeeded: number;
  participants: GameParticipant[];
  skillLevelRequired: SkillLevel | 'Any Level';
  status: 'OPEN' | 'FULL' | 'CANCELLED' | 'COMPLETED';
  notes: string;
  shareCode: string;
}

export interface Coupon {
  id: string;
  code: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountValue: number;
  minBookingValue: number;
  maxDiscount?: number;
  validTill: string;
  usesCount: number;
  active: boolean;
  description: string;
}

export interface Review {
  id: string;
  venueId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
  verifiedBookingId?: string;
  tags?: string[];
  photos?: string[];
}

export interface PlatformSettings {
  globalCommissionPercent: number;
  venueCommissionOverrides: Record<string, number>;
  sportCommissionOverrides: Record<string, number>;
  referralRewardAmount: number;
  refereeDiscountAmount: number;
  supportPhone: string;
  supportEmail: string;
  autoApproveVenues: boolean;
}

export interface Settlement {
  id: string;
  venueOwnerId: string;
  venueName: string;
  grossAmount: number;
  commissionDeducted: number;
  netPayout: number;
  status: 'PENDING' | 'SETTLED';
  date: string;
  referenceNumber?: string;
}

export interface SearchFilters {
  cityId: string;
  areaId?: string;
  sportId?: string;
  date: string;
  timeSlot?: string;
  maxPrice?: number;
  isIndoor?: boolean;
  facilities?: string[];
  sortBy: 'recommended' | 'price_low' | 'rating' | 'distance';
  hasLastMinuteDeals?: boolean;
  search?: string;
  searchQuery?: string;
}

export type AuditActionCategory =
  | 'VENUE_APPROVAL'
  | 'VENUE_SUSPENSION'
  | 'COMMISSION_OVERRIDE'
  | 'USER_SUSPENSION'
  | 'USER_UNSUSPEND'
  | 'COUPON_MANAGEMENT'
  | 'SETTLEMENT_PROCESSED'
  | 'SYSTEM_SETTINGS';

export interface AuditLog {
  id: string;
  adminId: string;
  adminName: string;
  adminEmail: string;
  action: string;
  category: AuditActionCategory;
  targetId?: string;
  targetName?: string;
  details: string;
  ipAddress?: string;
  timestamp: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
}

