import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'en' | 'hi';

export interface Translations {
  // Navigation & Header
  appTitle: string;
  tagline: string;
  exploreCourts: string;
  findPlayers: string;
  flashDeals: string;
  myBookings: string;
  ownerPortal: string;
  adminPortal: string;
  listVenue: string;
  signIn: string;
  signOut: string;
  walletBalance: string;
  playerRole: string;
  ownerRole: string;
  adminRole: string;
  switchRole: string;
  
  // Search & Hero
  heroTitle: string;
  heroSubTitle: string;
  searchPlaceholder: string;
  selectSport: string;
  selectArea: string;
  selectDate: string;
  selectTimeSlot: string;
  allSports: string;
  allAreas: string;
  searchBtn: string;
  activeFilters: string;
  resetAll: string;
  
  // Venue Cards & Listings
  startingFrom: string;
  perHour: string;
  viewCourts: string;
  lockSlotBtn: string;
  instantLock: string;
  rating: string;
  verified: string;
  distance: string;
  
  // Filters & Sorting
  sortBy: string;
  recommended: string;
  priceLowHigh: string;
  highestRated: string;
  nearestFirst: string;
  indoorOnly: string;
  lastMinuteDeals: string;
  venuesFound: string;
  
  // Footer & Badges
  patnaSportsMarketplace: string;
  languageLabel: string;
}

const translations: Record<Language, Translations> = {
  en: {
    appTitle: 'KhelPatna',
    tagline: 'Patna\'s #1 Sports Venue & Turf Booking Platform',
    exploreCourts: 'Explore Courts',
    findPlayers: 'Find Players',
    flashDeals: 'Flash Deals',
    myBookings: 'My Bookings',
    ownerPortal: 'Owner Portal',
    adminPortal: 'Admin Portal',
    listVenue: 'List Your Venue',
    signIn: 'Sign In',
    signOut: 'Sign Out',
    walletBalance: 'Wallet Balance',
    playerRole: 'Player',
    ownerRole: 'Venue Owner',
    adminRole: 'Admin',
    switchRole: 'Switch View:',
    
    heroTitle: 'Book Sports Courts & Turfs in Patna',
    heroSubTitle: 'Instant slot locking, real-time player matchmaking & best prices across Boring Road, Kankarbagh, Patliputra & more.',
    searchPlaceholder: 'Search venue name, sport (e.g. Badminton), or area (e.g. Kankarbagh)...',
    selectSport: 'Select Sport',
    selectArea: 'Select Patna Area',
    selectDate: 'Select Date',
    selectTimeSlot: 'Preferred Time',
    allSports: 'All Sports',
    allAreas: 'All Areas (Patna)',
    searchBtn: 'Search',
    activeFilters: 'Active Filters:',
    resetAll: 'Reset All',
    
    startingFrom: 'Starting from',
    perHour: 'per hour',
    viewCourts: 'View Courts & Slots',
    lockSlotBtn: 'Lock Slot Now',
    instantLock: 'Instant 10-min Slot Lock',
    rating: 'Rating',
    verified: 'Verified Venue',
    distance: 'km from center',
    
    sortBy: 'Sort By:',
    recommended: 'Recommended',
    priceLowHigh: 'Price: Low to High',
    highestRated: 'Highest Rated',
    nearestFirst: 'Nearest First',
    indoorOnly: 'Indoor Courts Only',
    lastMinuteDeals: 'Last-Minute Deals',
    venuesFound: 'Venues Found in Patna',
    
    patnaSportsMarketplace: 'Patna\'s Premier Sports Network',
    languageLabel: 'Language / भाषा',
  },
  hi: {
    appTitle: 'खेलपटना',
    tagline: 'पटना का नंबर 1 स्पोर्ट्स वेन्यू और टर्फ बुकिंग प्लेटफॉर्म',
    exploreCourts: 'कोर्ट खोजें',
    findPlayers: 'खिलाड़ी खोजें',
    flashDeals: 'स्पेशल डिस्काउंट',
    myBookings: 'मेरी बुकिंग',
    ownerPortal: 'मालिक पोर्टल',
    adminPortal: 'एडमिन पोर्टल',
    listVenue: 'अपना वेन्यू जोड़ें',
    signIn: 'साइन इन करें',
    signOut: 'साइन आउट',
    walletBalance: 'वॉलेट बैलेंस',
    playerRole: 'खिलाड़ी',
    ownerRole: 'वेन्यू मालिक',
    adminRole: 'एडमिन',
    switchRole: 'रोल बदलें:',
    
    heroTitle: 'पटना में स्पोर्ट्स कोर्ट और टर्फ बुक करें',
    heroSubTitle: 'बोरिंग रोड, कंकड़बाग, पाटलिपुत्र और पूरे पटना में तुरंत स्लॉट लॉक करें और खिलाड़ियों से जुड़ें।',
    searchPlaceholder: 'वेन्यू का नाम, खेल (जैसे बैडमिंटन) या इलाका खोजें (जैसे कंकड़बाग)...',
    selectSport: 'खेल चुनें',
    selectArea: 'पटना इलाका चुनें',
    selectDate: 'तारीख चुनें',
    selectTimeSlot: 'समय चुनें',
    allSports: 'सभी खेल',
    allAreas: 'सभी इलाके (पटना)',
    searchBtn: 'खोजें',
    activeFilters: 'सक्रिय फिल्टर:',
    resetAll: 'रीसेट करें',
    
    startingFrom: 'शुरुआती कीमत',
    perHour: 'प्रति घंटा',
    viewCourts: 'कोर्ट और स्लॉट देखें',
    lockSlotBtn: 'स्लॉट लॉक करें',
    instantLock: 'तुरंत 10 मिनट स्लॉट लॉक',
    rating: 'रेटिंग',
    verified: 'सत्यापित वेन्यू',
    distance: 'किमी केंद्र से',
    
    sortBy: 'क्रमानुसार रखें:',
    recommended: 'अनुशंसित',
    priceLowHigh: 'कीमत: कम से ज्यादा',
    highestRated: 'उच्चतम रेटिंग',
    nearestFirst: 'निकटतम पहले',
    indoorOnly: 'केवल इंडोर कोर्ट',
    lastMinuteDeals: 'अंतिम समय की छूट',
    venuesFound: 'पटना में उपलब्ध वेन्यू',
    
    patnaSportsMarketplace: 'पटना का प्रमुख स्पोर्ट्स नेटवर्क',
    languageLabel: 'भाषा / Language',
  },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof Translations) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('khelpatna_lang');
    return (saved === 'hi' || saved === 'en') ? saved : 'en';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('khelpatna_lang', lang);
  };

  const t = (key: keyof Translations): string => {
    return translations[language][key] || translations['en'][key] || String(key);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
