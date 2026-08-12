/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { VenueCard } from './components/VenueCard';
import { VenueDetailsModal } from './components/VenueDetailsModal';
import { SlotLockCheckoutModal } from './components/SlotLockCheckoutModal';
import { FindPlayersSection } from './components/FindPlayersSection';
import { LastMinuteDealsSection } from './components/LastMinuteDealsSection';
import { PlayerDashboard } from './components/PlayerDashboard';
import { OwnerDashboard } from './components/OwnerDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { VenueOnboardingModal } from './components/VenueOnboardingModal';
import { PatnaAreaMap } from './components/PatnaAreaMap';
import { SearchAutocomplete } from './components/SearchAutocomplete';
import { AuthModal } from './components/AuthModal';
import {
  Search,
  Filter,
  SlidersHorizontal,
  Flame,
  Sparkles,
  Trophy,
  CheckCircle2,
  MapPin,
  Building2,
  RefreshCw
} from 'lucide-react';
import {
  UserRole,
  City,
  Area,
  Sport,
  Venue,
  Court,
  TimeSlot,
  Booking,
  User
} from './types';
import { fetchCitiesAndSports, fetchVenues, lockSlot } from './lib/api';
import { DEFAULT_USERS } from './data/mockData';
import { LanguageProvider, useLanguage } from './context/LanguageContext';

function MainAppContent() {
  // Application Roles & Navigation
  const [currentRole, setCurrentRole] = useState<UserRole>('PLAYER');
  const [activeTab, setActiveTab] = useState<'explore' | 'find_players' | 'deals' | 'my_bookings' | 'owner_portal' | 'admin_portal'>('explore');
  const [currentUser, setCurrentUser] = useState<User>(DEFAULT_USERS[0]);

  // Cities, Areas & Sports Master Data
  const [cities, setCities] = useState<City[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [sports, setSports] = useState<Sport[]>([]);

  // Search Filters State
  const [selectedCity, setSelectedCity] = useState<string>('patna');
  const [selectedArea, setSelectedArea] = useState<string>('');
  const [selectedSport, setSelectedSport] = useState<string>('');
  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [maxPriceFilter, setMaxPriceFilter] = useState<number>(1500);
  const [isIndoorFilter, setIsIndoorFilter] = useState<string>('');
  const [sortBy, setSortBy] = useState<'recommended' | 'price_low' | 'rating'>('recommended');

  // Venues List State
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loadingVenues, setLoadingVenues] = useState<boolean>(true);

  // Modals & Active Flows
  const [selectedVenueForDetails, setSelectedVenueForDetails] = useState<Venue | null>(null);
  const [activeCheckoutSession, setActiveCheckoutSession] = useState<{
    venue: Venue;
    court: Court;
    slot: TimeSlot;
    pricingBreakdown: any;
    lockDurationSeconds: number;
  } | null>(null);

  const [showOnboardModal, setShowOnboardModal] = useState<boolean>(false);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);

  // Initial Data Load
  useEffect(() => {
    async function initMasterData() {
      try {
        const data = await fetchCitiesAndSports();
        if (data.cities) setCities(data.cities);
        if (data.areas) setAreas(data.areas);
        if (data.sports) setSports(data.sports);
      } catch (err) {
        console.error('Error fetching master data:', err);
      }
    }
    initMasterData();
  }, []);

  // Fetch Venues on Filter Changes
  useEffect(() => {
    loadVenues();
  }, [selectedCity, selectedArea, selectedSport, selectedDate, maxPriceFilter, isIndoorFilter, sortBy, searchQuery]);

  const loadVenues = async () => {
    setLoadingVenues(true);
    try {
      const data = await fetchVenues({
        cityId: selectedCity,
        areaId: selectedArea || undefined,
        sportId: selectedSport || undefined,
        date: selectedDate,
        maxPrice: maxPriceFilter,
        isIndoor: isIndoorFilter ? isIndoorFilter === 'true' : undefined,
        sortBy,
      });

      if (data.venues) {
        setVenues(data.venues);
      }
    } catch (err) {
      console.error('Error loading venues:', err);
    } finally {
      setLoadingVenues(false);
    }
  };

  // ATOMIC SLOT LOCKING HANDLER
  const handleLockAndProceed = async (venue: Venue, court: Court, slot: TimeSlot) => {
    try {
      const lockRes = await lockSlot({
        slotId: slot.id,
        userId: currentUser.id,
        courtId: court.id,
        venueId: venue.id,
        date: slot.date,
        startTime: slot.startTime,
        endTime: slot.endTime,
        price: slot.price,
      });

      if (lockRes.success) {
        setSelectedVenueForDetails(null); // Close details modal
        setActiveCheckoutSession({
          venue,
          court,
          slot: lockRes.slot,
          pricingBreakdown: lockRes.pricingBreakdown,
          lockDurationSeconds: lockRes.lockDurationSeconds || 300,
        });
      } else {
        alert(lockRes.error || 'Failed to lock slot. Try another time slot.');
      }
    } catch (err) {
      console.error('Error locking slot:', err);
    }
  };

  const handleBookingSuccess = (newBooking: Booking) => {
    // Update user balance or state if needed
    setCurrentUser((prev) => ({ ...prev, walletBalance: prev.walletBalance + 10 }));
    loadVenues();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-indigo-600 selection:text-white pb-20 lg:pb-0">
      {/* Top Sticky Navbar */}
      <Navbar
        currentRole={currentRole}
        setCurrentRole={setCurrentRole}
        selectedCity={selectedCity}
        setSelectedCity={setSelectedCity}
        selectedArea={selectedArea}
        setSelectedArea={setSelectedArea}
        cities={cities}
        areas={areas}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        walletBalance={currentUser?.walletBalance || 0}
        onOpenOnboardModal={() => setShowOnboardModal(true)}
        currentUser={currentUser}
        onOpenAuthModal={() => setShowAuthModal(true)}
        onSignOut={() => {
          setCurrentUser(DEFAULT_USERS[0]);
        }}
      />

      {/* MAIN VIEW SWITCHER */}
      <main className="flex-1">
        {/* VIEW 1: EXPLORE COURTS (HOMEPAGE / SEARCH RESULTS) */}
        {activeTab === 'explore' && (
          <div className="space-y-8">
            {/* Patna Sports Landing Hero */}
            <HeroSection
              sports={sports}
              areas={areas}
              venues={venues}
              selectedSport={selectedSport}
              setSelectedSport={setSelectedSport}
              selectedArea={selectedArea}
              setSelectedArea={setSelectedArea}
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
              selectedTimeSlot={selectedTimeSlot}
              setSelectedTimeSlot={setSelectedTimeSlot}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              onSelectVenue={(venue) => setSelectedVenueForDetails(venue)}
              onSearch={() => {
                const el = document.getElementById('search-results');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              onSelectLastMinuteDeals={() => setActiveTab('deals')}
              onOpenFindPlayers={() => setActiveTab('find_players')}
            />

            {/* Interactive Patna Area Map */}
            <PatnaAreaMap
              areas={areas}
              venues={venues}
              selectedArea={selectedArea}
              onSelectArea={setSelectedArea}
            />

            {/* Last-Minute Deals Highlight Section */}
            <LastMinuteDealsSection
              venues={venues}
              onSelectVenue={(venue) => setSelectedVenueForDetails(venue)}
            />

            {/* Search Filters & Venues Results Grid */}
            <div id="search-results" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 pt-4">
              {/* Autocomplete Search Bar in Results Header */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs relative z-20">
                <SearchAutocomplete
                  sports={sports}
                  areas={areas}
                  venues={venues}
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  selectedSport={selectedSport}
                  setSelectedSport={setSelectedSport}
                  selectedArea={selectedArea}
                  setSelectedArea={setSelectedArea}
                  onSelectVenue={(v) => setSelectedVenueForDetails(v)}
                  placeholder="Quick Search: Type venue name, sport (e.g. Badminton), or area..."
                />
              </div>

              {/* Filter Controls Bar */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-slate-900 pr-2 border-r border-slate-200">
                    <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
                    <span>Filter Courts</span>
                  </div>

                  {/* Indoor/Outdoor */}
                  <select
                    value={isIndoorFilter}
                    onChange={(e) => setIsIndoorFilter(e.target.value)}
                    className="bg-slate-50 text-slate-800 border border-slate-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-indigo-600 cursor-pointer"
                  >
                    <option value="">All Surfaces (Indoor & Outdoor)</option>
                    <option value="true">Indoor Courts Only (AC/Covered)</option>
                    <option value="false">Outdoor Turfs & Grounds</option>
                  </select>

                  {/* Max Price Filter */}
                  <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1 rounded-xl">
                    <span className="text-slate-500 font-medium">Max Price:</span>
                    <span className="font-bold text-indigo-600">₹{maxPriceFilter}</span>
                    <input
                      type="range"
                      min={300}
                      max={2000}
                      step={100}
                      value={maxPriceFilter}
                      onChange={(e) => setMaxPriceFilter(Number(e.target.value))}
                      className="w-20 accent-indigo-600 cursor-pointer"
                    />
                  </div>
                </div>

                {/* Sort By Selector */}
                <div className="flex items-center gap-2 text-xs w-full md:w-auto justify-end">
                  <span className="text-slate-500 font-medium">Sort By:</span>
                  <select
                    value={sortBy}
                    onChange={(e: any) => setSortBy(e.target.value)}
                    className="bg-slate-50 text-slate-800 border border-slate-200 rounded-xl px-3 py-1.5 font-semibold focus:outline-none focus:border-indigo-600 cursor-pointer"
                  >
                    <option value="recommended">Recommended First</option>
                    <option value="price_low">Lowest Price First</option>
                    <option value="rating">Highest Player Rating</option>
                  </select>
                </div>
              </div>

              {/* Venues Grid */}
              {loadingVenues ? (
                <div className="py-20 text-center space-y-3">
                  <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
                  <p className="text-xs text-slate-500 font-semibold">
                    Searching sports venues across Patna, Bihar...
                  </p>
                </div>
              ) : venues.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center space-y-3 shadow-xs">
                  <Search className="w-12 h-12 text-slate-400 mx-auto" />
                  <h3 className="text-lg font-bold text-slate-900">No Courts Found Matching Filters</h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Try broadening your search criteria or clear area filters to see all available sports venues in Patna.
                  </p>
                  <button
                    onClick={() => {
                      setSelectedArea('');
                      setSelectedSport('');
                      setMaxPriceFilter(2000);
                      setIsIndoorFilter('');
                    }}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-xs"
                  >
                    Reset All Search Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-12">
                  {venues.map((venue) => (
                    <VenueCard
                      key={venue.id}
                      venue={venue}
                      onSelectVenue={(v) => setSelectedVenueForDetails(v)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* VIEW 2: FIND PLAYERS COMMUNITY MATCHMAKING */}
        {activeTab === 'find_players' && (
          <FindPlayersSection
            sports={sports}
            areas={areas}
            currentUserId={currentUser.id}
            currentUserName={currentUser.name}
          />
        )}

        {/* VIEW 3: LAST MINUTE DEALS */}
        {activeTab === 'deals' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <LastMinuteDealsSection
              venues={venues}
              onSelectVenue={(venue) => setSelectedVenueForDetails(venue)}
            />
          </div>
        )}

        {/* VIEW 4: PLAYER MY BOOKINGS & PROFILE */}
        {activeTab === 'my_bookings' && (
          <PlayerDashboard
            currentUser={currentUser}
            onUpdateWalletBalance={(newBal) =>
              setCurrentUser((prev) => ({ ...prev, walletBalance: newBal }))
            }
          />
        )}

        {/* VIEW 5: VENUE OWNER PORTAL */}
        {activeTab === 'owner_portal' && (
          <OwnerDashboard
            currentOwnerId="owner_1"
            onOpenOnboardModal={() => setShowOnboardModal(true)}
          />
        )}

        {/* VIEW 6: ADMIN DASHBOARD */}
        {activeTab === 'admin_portal' && (
          <AdminDashboard />
        )}
      </main>

      {/* FOOTER */}
      <footer className="bg-white border-t border-slate-200 text-slate-500 text-xs py-10 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2 text-slate-900 font-bold text-base font-display">
              <Trophy className="w-5 h-5 text-indigo-600" />
              <span>KhelPatna</span>
            </div>
            <p className="text-[11px] text-slate-500">
              Patna's Premier Sports Court Booking Marketplace • Connecting Players & Court Owners Across Bihar
            </p>
          </div>

          <div className="flex items-center gap-6 text-[11px] font-semibold text-slate-600">
            <span>Boring Road</span>
            <span>Patliputra</span>
            <span>Kankarbagh</span>
            <span>Bailey Road</span>
            <span>Rajendra Nagar</span>
            <span>Danapur</span>
          </div>
        </div>
      </footer>

      {/* VENUE DETAILS & SLOT SELECTOR MODAL */}
      {selectedVenueForDetails && (
        <VenueDetailsModal
          venue={selectedVenueForDetails}
          onClose={() => setSelectedVenueForDetails(null)}
          onLockAndProceed={handleLockAndProceed}
          currentUserId={currentUser.id}
          currentUserName={currentUser.name}
        />
      )}

      {/* 5-MINUTE ATOMIC CHECKOUT LOCK MODAL */}
      {activeCheckoutSession && (
        <SlotLockCheckoutModal
          venue={activeCheckoutSession.venue}
          court={activeCheckoutSession.court}
          slot={activeCheckoutSession.slot}
          pricingBreakdown={activeCheckoutSession.pricingBreakdown}
          lockDurationSeconds={activeCheckoutSession.lockDurationSeconds}
          onClose={() => setActiveCheckoutSession(null)}
          onBookingSuccess={handleBookingSuccess}
          currentUserId={currentUser.id}
          currentUserName={currentUser.name}
          currentUserEmail={currentUser.email}
          currentUserPhone={currentUser.phone}
        />
      )}

      {/* LIST YOUR VENUE ONBOARDING MODAL */}
      {showOnboardModal && (
        <VenueOnboardingModal
          areas={areas}
          onClose={() => setShowOnboardModal(false)}
          onSuccess={() => loadVenues()}
        />
      )}

      {/* GOOGLE & FACEBOOK OAUTH AUTH MODAL */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <MainAppContent />
    </LanguageProvider>
  );
}
