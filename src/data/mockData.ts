import {
  City,
  Area,
  Sport,
  Venue,
  Court,
  TimeSlot,
  User,
  Game,
  Coupon,
  Review,
  PlatformSettings,
  Booking
} from '../types';

export const CITIES: City[] = [
  { id: 'patna', name: 'Patna', state: 'Bihar', country: 'India', active: true },
  { id: 'bengaluru', name: 'Bengaluru', state: 'Karnataka', country: 'India', active: true },
  { id: 'delhi', name: 'Delhi NCR', state: 'Delhi', country: 'India', active: true },
  { id: 'mumbai', name: 'Mumbai', state: 'Maharashtra', country: 'India', active: true },
];

export const PATNA_AREAS: Area[] = [
  { id: 'boring_road', cityId: 'patna', name: 'Boring Road' },
  { id: 'kankarbagh', cityId: 'patna', name: 'Kankarbagh' },
  { id: 'patliputra', cityId: 'patna', name: 'Patliputra Colony' },
  { id: 'bailey_road', cityId: 'patna', name: 'Bailey Road' },
  { id: 'rajendra_nagar', cityId: 'patna', name: 'Rajendra Nagar' },
  { id: 'danapur', cityId: 'patna', name: 'Danapur' },
  { id: 'saguna_more', cityId: 'patna', name: 'Saguna More' },
  { id: 'anisabad', cityId: 'patna', name: 'Anisabad' },
  { id: 'phulwari', cityId: 'patna', name: 'Phulwari Sharif' },
];

export const SPORTS: Sport[] = [
  { id: 'badminton', name: 'Badminton', iconName: 'Activity', category: 'Racquet' },
  { id: 'cricket', name: 'Cricket Turf & Nets', iconName: 'Target', category: 'Turf' },
  { id: 'football', name: 'Football Turf', iconName: 'Trophy', category: 'Turf' },
  { id: 'tennis', name: 'Lawn Tennis', iconName: 'Circle', category: 'Racquet' },
  { id: 'basketball', name: 'Basketball', iconName: 'Dribbble', category: 'Court' },
  { id: 'pickleball', name: 'Pickleball', iconName: 'Zap', category: 'Racquet' },
  { id: 'volleyball', name: 'Volleyball', iconName: 'Flame', category: 'Court' },
];

export const INITIAL_VENUES: Venue[] = [
  {
    id: 'venue_1',
    name: 'Patliputra Sports Complex & Turf',
    slug: 'patliputra-sports-complex',
    cityId: 'patna',
    cityName: 'Patna',
    areaId: 'patliputra',
    areaName: 'Patliputra Colony',
    address: 'Plot 42, Near Alpana Market, Patliputra Colony, Patna, Bihar 800013',
    landmark: 'Opposite Alpana Cinema',
    lat: 25.6208,
    lng: 85.1189,
    contactPhone: '+91 98350 12345',
    contactEmail: 'contact@patliputrasports.in',
    ownerId: 'owner_1',
    ownerName: 'Rameshwar Singh',
    status: 'APPROVED',
    rating: 4.8,
    reviewCount: 142,
    startingPrice: 400,
    description: 'Premier sports facility in the heart of Patliputra Colony offering BWF approved synthetic badminton courts, 7v7 FIFA grade futsal turf, and automated cricket bowling nets with high-power LED floodlights.',
    facilities: ['Parking', 'Lighting', 'Changing Room', 'Showers', 'Equipment Rental', 'Drinking Water', 'AC Lounge', 'Pro Shop'],
    photos: [
      'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80',
    ],
    cancellationPolicy: 'Full refund if cancelled 4 hours before slot time. 50% refund if cancelled 2 hours before.',
    timing: '06:00 AM - 11:00 PM',
    isFeatured: true,
    hasLastMinuteDeals: true,
  },
  {
    id: 'venue_2',
    name: 'Boring Road Smash Badminton Arena',
    slug: 'boring-road-smash-arena',
    cityId: 'patna',
    cityName: 'Patna',
    areaId: 'boring_road',
    areaName: 'Boring Road',
    address: '3rd Floor, Commercial Plaza, Opposite AN College, Boring Road, Patna, Bihar 800001',
    landmark: 'Near AN College',
    lat: 25.6154,
    lng: 85.1221,
    contactPhone: '+91 94310 98765',
    contactEmail: 'booking@smashboringroad.com',
    ownerId: 'owner_2',
    ownerName: 'Amitabh Kumar',
    status: 'APPROVED',
    rating: 4.9,
    reviewCount: 98,
    startingPrice: 450,
    description: 'Fully indoor air-conditioned badminton arena equipped with 4 double-cushioned wooden flooring courts with Yonex mats. Popular among university players and corporate tournaments.',
    facilities: ['AC Lounge', 'Lighting', 'Changing Room', 'Equipment Rental', 'Drinking Water', 'Parking'],
    photos: [
      'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1519766304817-4f37bda74a29?auto=format&fit=crop&w=1200&q=80',
    ],
    cancellationPolicy: 'Cancellation permitted up to 2 hours prior to slot with 90% refund.',
    timing: '05:30 AM - 10:30 PM',
    isFeatured: true,
    hasLastMinuteDeals: true,
  },
  {
    id: 'venue_3',
    name: 'Kankarbagh Futsal & Cricket Box Arena',
    slug: 'kankarbagh-futsal-arena',
    cityId: 'patna',
    cityName: 'Patna',
    areaId: 'kankarbagh',
    areaName: 'Kankarbagh',
    address: 'Near Kumhrar Park Bypass, Kankarbagh Main Road, Patna, Bihar 800020',
    landmark: 'Near Tiwary Bechar',
    lat: 25.5982,
    lng: 85.1587,
    contactPhone: '+91 88090 44332',
    contactEmail: 'kankarbaghturf@gmail.com',
    ownerId: 'owner_1',
    ownerName: 'Rameshwar Singh',
    status: 'APPROVED',
    rating: 4.7,
    reviewCount: 115,
    startingPrice: 600,
    description: 'Patna’s largest floodlit 5v5 box cricket and futsal turf featuring premium shock-absorbent artificial grass, high net enclosures, and a vibrant rooftop players cafe.',
    facilities: ['Parking', 'Lighting', 'Changing Room', 'Showers', 'Drinking Water', 'Rooftop Cafe'],
    photos: [
      'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=1200&q=80',
    ],
    cancellationPolicy: 'Full refund 6 hours before slot. No refund within 2 hours.',
    timing: '06:00 AM - 12:00 AM (Midnight)',
    isFeatured: true,
    hasLastMinuteDeals: true,
  },
  {
    id: 'venue_4',
    name: 'Bailey Road Champions Turf & Court',
    slug: 'bailey-road-champions-turf',
    cityId: 'patna',
    cityName: 'Patna',
    areaId: 'bailey_road',
    areaName: 'Bailey Road',
    address: 'Adjacent to RPS More, Bailey Road, Patna, Bihar 801503',
    landmark: 'Near RPS Law College',
    lat: 25.6111,
    lng: 85.0845,
    contactPhone: '+91 70045 66778',
    contactEmail: 'baileyroadchampions@gmail.com',
    ownerId: 'owner_3',
    ownerName: 'Sanjay Sinha',
    status: 'APPROVED',
    rating: 4.6,
    reviewCount: 76,
    startingPrice: 500,
    description: 'Spacious multi-sport complex offering full size cricket pitches with automated bowling machines, dual football turfs, and pickleball courts with ample vehicle parking.',
    facilities: ['Parking', 'Lighting', 'Changing Room', 'Equipment Rental', 'Drinking Water', 'Coaching Available'],
    photos: [
      'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?auto=format&fit=crop&w=1200&q=80',
    ],
    cancellationPolicy: 'Cancellation permitted up to 3 hours prior.',
    timing: '06:00 AM - 11:00 PM',
    isFeatured: false,
    hasLastMinuteDeals: false,
  },
  {
    id: 'venue_5',
    name: 'Rajendra Nagar Tennis & Pickleball Club',
    slug: 'rajendra-nagar-tennis-club',
    cityId: 'patna',
    cityName: 'Patna',
    areaId: 'rajendra_nagar',
    areaName: 'Rajendra Nagar',
    address: 'Near Moin-ul-Haq Stadium, Rajendra Nagar, Patna, Bihar 800016',
    landmark: 'Opposite Stadium Gate 2',
    lat: 25.6023,
    lng: 85.1611,
    contactPhone: '+91 91223 88990',
    contactEmail: 'rajendranagartennis@yahoo.in',
    ownerId: 'owner_2',
    ownerName: 'Amitabh Kumar',
    status: 'APPROVED',
    rating: 4.8,
    reviewCount: 64,
    startingPrice: 350,
    description: 'Patna’s premier clay and acrylic hard court tennis facility with international regulation dimensions, night lighting, certified coaches, and dedicated pickleball courts.',
    facilities: ['Lighting', 'Changing Room', 'Showers', 'Equipment Rental', 'Drinking Water', 'Parking'],
    photos: [
      'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?auto=format&fit=crop&w=1200&q=80',
    ],
    cancellationPolicy: 'Refund processed within 24 hours upon cancellation 4 hours prior.',
    timing: '05:00 AM - 10:00 PM',
    isFeatured: false,
    hasLastMinuteDeals: true,
  },
  {
    id: 'venue_6',
    name: 'Danapur Express Sports Hub',
    slug: 'danapur-express-sports-hub',
    cityId: 'patna',
    cityName: 'Patna',
    areaId: 'danapur',
    areaName: 'Danapur',
    address: 'Khagaul Road, Near Danapur Cantt Railway Station, Danapur, Patna, Bihar 801503',
    landmark: 'Near Danapur Station Roundabout',
    lat: 25.5891,
    lng: 85.0432,
    contactPhone: '+91 97080 11223',
    contactEmail: 'danapurhub@khelpatna.com',
    ownerId: 'owner_3',
    ownerName: 'Sanjay Sinha',
    status: 'APPROVED',
    rating: 4.5,
    reviewCount: 52,
    startingPrice: 350,
    description: 'Modern sports park serving West Patna with high-density synthetic grass futsal turf, outdoor basketball half-court, and badminton courts with student discounts.',
    facilities: ['Parking', 'Lighting', 'Changing Room', 'Drinking Water', 'Student Discount Available'],
    photos: [
      'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=1200&q=80',
    ],
    cancellationPolicy: 'Standard 4 hour cancellation terms apply.',
    timing: '06:00 AM - 10:00 PM',
    isFeatured: false,
    hasLastMinuteDeals: false,
  }
];

export const INITIAL_COURTS: Court[] = [
  // Patliputra Sports Complex (venue_1)
  { id: 'court_1_1', venueId: 'venue_1', name: 'Badminton Court 1 (Synthetic)', sportId: 'badminton', sportName: 'Badminton', surfaceType: 'BWF Synthetic Mat', isIndoor: true, hourlyPrice: 400, lastMinutePrice: 280 },
  { id: 'court_1_2', venueId: 'venue_1', name: 'Badminton Court 2 (Wooden)', sportId: 'badminton', sportName: 'Badminton', surfaceType: 'Teak Wooden Flooring', isIndoor: true, hourlyPrice: 450 },
  { id: 'court_1_3', venueId: 'venue_1', name: 'Patliputra Football Turf A (7v7)', sportId: 'football', sportName: 'Football Turf', surfaceType: 'FIFA 50mm Grass', isIndoor: false, hourlyPrice: 1200, lastMinutePrice: 850 },
  { id: 'court_1_4', venueId: 'venue_1', name: 'Cricket Box Net 1', sportId: 'cricket', sportName: 'Cricket Turf & Nets', surfaceType: 'Astro Turf Pitch', isIndoor: false, hourlyPrice: 700 },

  // Boring Road Smash (venue_2)
  { id: 'court_2_1', venueId: 'venue_2', name: 'AC Badminton Court Alpha', sportId: 'badminton', sportName: 'Badminton', surfaceType: 'Yonex Pro Cushion Mat', isIndoor: true, hourlyPrice: 450, lastMinutePrice: 300 },
  { id: 'court_2_2', venueId: 'venue_2', name: 'AC Badminton Court Beta', sportId: 'badminton', sportName: 'Badminton', surfaceType: 'Yonex Pro Cushion Mat', isIndoor: true, hourlyPrice: 450 },

  // Kankarbagh Futsal (venue_3)
  { id: 'court_3_1', venueId: 'venue_3', name: 'Kankarbagh Futsal Arena 1 (5v5)', sportId: 'football', sportName: 'Football Turf', surfaceType: 'Monofilament Turf', isIndoor: false, hourlyPrice: 1000, lastMinutePrice: 650 },
  { id: 'court_3_2', venueId: 'venue_3', name: 'Box Cricket Pitch 1', sportId: 'cricket', sportName: 'Cricket Turf & Nets', surfaceType: 'Indoor Net Enclosure', isIndoor: true, hourlyPrice: 600, lastMinutePrice: 400 },

  // Bailey Road Champions (venue_4)
  { id: 'court_4_1', venueId: 'venue_4', name: 'Champions Cricket Turf', sportId: 'cricket', sportName: 'Cricket Turf & Nets', surfaceType: 'Astro Turf with Machine', isIndoor: false, hourlyPrice: 800 },
  { id: 'court_4_2', venueId: 'venue_4', name: 'Pickleball Court 1', sportId: 'pickleball', sportName: 'Pickleball', surfaceType: 'Acrylic Hard Court', isIndoor: true, hourlyPrice: 500 },

  // Rajendra Nagar Tennis (venue_5)
  { id: 'court_5_1', venueId: 'venue_5', name: 'Center Clay Tennis Court', sportId: 'tennis', sportName: 'Lawn Tennis', surfaceType: 'Red Clay', isIndoor: false, hourlyPrice: 500, lastMinutePrice: 350 },
  { id: 'court_5_2', venueId: 'venue_5', name: 'Hard Court 2', sportId: 'tennis', sportName: 'Lawn Tennis', surfaceType: 'Acrylic Hard Surface', isIndoor: false, hourlyPrice: 450 },

  // Danapur Express (venue_6)
  { id: 'court_6_1', venueId: 'venue_6', name: 'Express Futsal Court', sportId: 'football', sportName: 'Football Turf', surfaceType: 'Artificial Turf', isIndoor: false, hourlyPrice: 800 },
  { id: 'court_6_2', venueId: 'venue_6', name: 'Outdoor Basketball Half Court', sportId: 'basketball', sportName: 'Basketball', surfaceType: 'Concrete Painted', isIndoor: false, hourlyPrice: 350 },
];

export const DEFAULT_USERS: User[] = [
  {
    id: 'user_player1',
    name: 'Priya Sharma',
    email: 'priya.sharma@gmail.com',
    phone: '+91 98765 43210',
    role: 'PLAYER',
    city: 'Patna',
    area: 'Boring Road',
    preferredSports: ['badminton', 'tennis'],
    skillLevel: 'Intermediate',
    walletBalance: 150,
    referralCode: 'PRIYA50PTN',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 'owner_1',
    name: 'Rameshwar Singh',
    email: 'rameshwar@patliputrasports.in',
    phone: '+91 98350 12345',
    role: 'VENUE_OWNER',
    city: 'Patna',
    area: 'Patliputra Colony',
    preferredSports: ['football', 'cricket', 'badminton'],
    skillLevel: 'Advanced',
    walletBalance: 12400,
    referralCode: 'RAMESHWARPTN',
  },
  {
    id: 'admin_1',
    name: 'KhelPatna Administrator',
    email: 'admin@khelpatna.com',
    phone: '+91 99999 88888',
    role: 'ADMIN',
    city: 'Patna',
    area: 'Boring Road',
    preferredSports: ['badminton', 'cricket', 'football'],
    skillLevel: 'Advanced',
    walletBalance: 5000,
    referralCode: 'ADMINPTN',
  }
];

export const INITIAL_COUPONS: Coupon[] = [
  {
    id: 'coupon_1',
    code: 'PATNA50',
    discountType: 'FIXED',
    discountValue: 50,
    minBookingValue: 300,
    validTill: '2026-12-31',
    usesCount: 284,
    active: true,
    description: 'Flat ₹50 OFF on any court booking above ₹300 in Patna',
  },
  {
    id: 'coupon_2',
    code: 'FIRSTKHEL',
    discountType: 'PERCENTAGE',
    discountValue: 15,
    minBookingValue: 250,
    maxDiscount: 100,
    validTill: '2026-12-31',
    usesCount: 142,
    active: true,
    description: '15% OFF (up to ₹100) on your first booking with KhelPatna',
  },
  {
    id: 'coupon_3',
    code: 'SMASH100',
    discountType: 'FIXED',
    discountValue: 100,
    minBookingValue: 800,
    validTill: '2026-10-31',
    usesCount: 95,
    active: true,
    description: 'Flat ₹100 OFF on Football & Cricket Turf bookings above ₹800',
  },
];

export const INITIAL_GAMES: Game[] = [
  {
    id: 'game_101',
    hostUserId: 'user_player1',
    hostName: 'Priya Sharma',
    hostPhone: '+91 98765 43210',
    venueId: 'venue_2',
    venueName: 'Boring Road Smash Badminton Arena',
    areaName: 'Boring Road',
    courtId: 'court_2_1',
    courtName: 'AC Badminton Court Alpha',
    sportId: 'badminton',
    sportName: 'Badminton',
    date: new Date().toISOString().split('T')[0], // Today
    time: '07:00 PM - 08:00 PM',
    costPerPlayer: 115,
    totalPlayersNeeded: 4,
    participants: [
      { userId: 'user_player1', userName: 'Priya Sharma', skillLevel: 'Intermediate', joinedAt: '2026-08-12 10:00 AM' },
      { userId: 'user_guest2', userName: 'Vikram Raj', skillLevel: 'Intermediate', joinedAt: '2026-08-12 11:30 AM' },
    ],
    skillLevelRequired: 'Intermediate',
    status: 'OPEN',
    notes: 'Friendly doubles game! Mavis 350 shuttles provided. Need 2 more intermediate players.',
    shareCode: 'GAME-BAD-BORING-7PM',
  },
  {
    id: 'game_102',
    hostUserId: 'user_player3',
    hostName: 'Rohan Verma',
    hostPhone: '+91 91234 56789',
    venueId: 'venue_3',
    venueName: 'Kankarbagh Futsal & Cricket Box Arena',
    areaName: 'Kankarbagh',
    courtId: 'court_3_1',
    courtName: 'Kankarbagh Futsal Arena 1 (5v5)',
    sportId: 'football',
    sportName: 'Football Turf',
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
    time: '08:00 PM - 09:00 PM',
    costPerPlayer: 120,
    totalPlayersNeeded: 10,
    participants: [
      { userId: 'user_player3', userName: 'Rohan Verma', skillLevel: 'Advanced', joinedAt: '2026-08-11 04:00 PM' },
      { userId: 'user_p4', userName: 'Subhash Kumar', skillLevel: 'Intermediate', joinedAt: '2026-08-11 05:00 PM' },
      { userId: 'user_p5', userName: 'Aman Patel', skillLevel: 'Advanced', joinedAt: '2026-08-11 06:15 PM' },
      { userId: 'user_p6', userName: 'Deepak Roy', skillLevel: 'Intermediate', joinedAt: '2026-08-11 08:00 PM' },
      { userId: 'user_p7', userName: 'Manish Singh', skillLevel: 'Beginner', joinedAt: '2026-08-12 08:30 AM' },
      { userId: 'user_p8', userName: 'Alok Gupta', skillLevel: 'Intermediate', joinedAt: '2026-08-12 09:10 AM' },
    ],
    skillLevelRequired: 'Any Level',
    status: 'OPEN',
    notes: '5v5 Night Futsal game under floodlights! Bibs & ball arranged. Need 4 more players.',
    shareCode: 'GAME-FUTSAL-KANKARBAGH',
  }
];

export const INITIAL_REVIEWS: Review[] = [
  {
    id: 'rev_1',
    venueId: 'venue_1',
    userId: 'user_player1',
    userName: 'Priya Sharma',
    rating: 5,
    comment: 'Best badminton mats in Patna! The lighting is glare-free and the staff at Patliputra Sports Complex is very polite and helpful.',
    createdAt: '2026-08-05',
    verifiedBookingId: 'KHEL-PTN-1002',
    tags: ['Super Clean', 'Great Lighting', 'Top Quality Mat'],
    photos: [
      'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    id: 'rev_2',
    venueId: 'venue_1',
    userId: 'user_player9',
    userName: 'Aditya Raj',
    rating: 5,
    comment: 'Played 7v7 football with my college group. Amazing shock absorbent grass and very good parking space.',
    createdAt: '2026-08-08',
    verifiedBookingId: 'KHEL-PTN-1044',
    tags: ['Spacious Turf', 'Good Parking'],
    photos: [
      'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    id: 'rev_3',
    venueId: 'venue_2',
    userId: 'user_player10',
    userName: 'Sneha Chhabra',
    rating: 5,
    comment: 'Very cool AC indoor badminton court right on Boring Road. Perfect for playing after work hours without humidity.',
    createdAt: '2026-08-09',
    verifiedBookingId: 'KHEL-PTN-1088',
    tags: ['AC Working', 'Prime Location'],
  },
];

export const INITIAL_PLATFORM_SETTINGS: PlatformSettings = {
  globalCommissionPercent: 7,
  venueCommissionOverrides: {},
  sportCommissionOverrides: {},
  referralRewardAmount: 50,
  refereeDiscountAmount: 50,
  supportPhone: '+91 612 234 5678',
  supportEmail: 'support@khelpatna.com',
  autoApproveVenues: false,
};

// Helper function to generate time slots dynamically for any date
export function generateSlotsForDate(venueId: string, court: Court, dateStr: string): TimeSlot[] {
  const slots: TimeSlot[] = [];
  const hours = [
    { start: '06:00', end: '07:00' },
    { start: '07:00', end: '08:00' },
    { start: '08:00', end: '09:00' },
    { start: '09:00', end: '10:00' },
    { start: '10:00', end: '11:00' },
    { start: '16:00', end: '17:00' },
    { start: '17:00', end: '18:00' },
    { start: '18:00', end: '19:00' },
    { start: '19:00', end: '20:00' },
    { start: '20:00', end: '21:00' },
    { start: '21:00', end: '22:00' },
  ];

  const today = new Date().toISOString().split('T')[0];

  hours.forEach((h, index) => {
    const slotId = `${court.id}_${dateStr}_${h.start}`;
    
    // Seed some booked slots realistically for demo
    let status: TimeSlot['status'] = 'AVAILABLE';
    if (dateStr === today && (index === 2 || index === 7)) {
      status = 'CONFIRMED';
    }

    const isLastMinute = court.lastMinutePrice && (index === 0 || index === 1 || index === 5);
    const price = isLastMinute && court.lastMinutePrice ? court.lastMinutePrice : court.hourlyPrice;

    slots.push({
      id: slotId,
      courtId: court.id,
      venueId: venueId,
      date: dateStr,
      startTime: h.start,
      endTime: h.end,
      price: price,
      lastMinutePrice: court.lastMinutePrice,
      isLastMinute: !!isLastMinute,
      status: status,
    });
  });

  return slots;
}
