import React from 'react';
import {
  Search,
  MapPin,
  Calendar,
  Clock,
  Sparkles,
  ShieldCheck,
  Zap,
  Users,
  Flame,
  CheckCircle2,
  Trophy
} from 'lucide-react';
import { Sport, Area, Venue } from '../types';
import { SearchAutocomplete } from './SearchAutocomplete';
import { useLanguage } from '../context/LanguageContext';

interface HeroSectionProps {
  sports: Sport[];
  areas: Area[];
  venues: Venue[];
  selectedSport: string;
  setSelectedSport: (sportId: string) => void;
  selectedArea: string;
  setSelectedArea: (areaId: string) => void;
  selectedDate: string;
  setSelectedDate: (dateStr: string) => void;
  selectedTimeSlot: string;
  setSelectedTimeSlot: (time: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onSelectVenue?: (venue: Venue) => void;
  onSearch: () => void;
  onSelectLastMinuteDeals: () => void;
  onOpenFindPlayers: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  sports,
  areas,
  venues,
  selectedSport,
  setSelectedSport,
  selectedArea,
  setSelectedArea,
  selectedDate,
  setSelectedDate,
  selectedTimeSlot,
  setSelectedTimeSlot,
  searchQuery,
  setSearchQuery,
  onSelectVenue,
  onSearch,
  onSelectLastMinuteDeals,
  onOpenFindPlayers,
}) => {
  const { t } = useLanguage();
  const todayStr = new Date().toISOString().split('T')[0];
  const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  return (
    <div className="relative bg-gradient-to-b from-indigo-50/60 via-slate-50 to-slate-50 text-slate-900 overflow-hidden border-b border-slate-200">
      {/* Background Subtle Gradient Blobs */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-indigo-200/30 blur-[100px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 sm:pt-12 sm:pb-16 relative z-10">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          {/* Location Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold tracking-wide shadow-xs">
            <MapPin className="w-3.5 h-3.5 text-indigo-600" />
            <span>{t('patnaSportsMarketplace')}</span>
          </div>

          {/* Core Slogan */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight font-display text-slate-900 leading-none">
            {t('heroTitle')}
          </h1>

          <p className="text-slate-600 text-sm sm:text-base leading-relaxed font-normal max-w-2xl mx-auto">
            {t('heroSubTitle')}
          </p>
        </div>

        {/* Unified Patna Search Widget */}
        <div className="mt-8 bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xl max-w-4xl mx-auto space-y-4">
          {/* Autocomplete Search Bar */}
          <div className="relative z-30">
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
              onSelectVenue={onSelectVenue}
              onSearchSubmit={onSearch}
              placeholder={t('searchPlaceholder')}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Sport Selector */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 flex items-center gap-3">
              <Trophy className="w-5 h-5 text-indigo-600 shrink-0" />
              <div className="w-full">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  {t('selectSport')}
                </label>
                <select
                  value={selectedSport}
                  onChange={(e) => setSelectedSport(e.target.value)}
                  className="w-full bg-transparent text-slate-800 font-semibold text-xs sm:text-sm focus:outline-none cursor-pointer"
                >
                  <option value="" className="bg-white text-slate-700">{t('allSports')}</option>
                  {sports.map((s) => (
                    <option key={s.id} value={s.id} className="bg-white text-slate-800">
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Patna Area Selector */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 flex items-center gap-3">
              <MapPin className="w-5 h-5 text-indigo-600 shrink-0" />
              <div className="w-full">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  {t('selectArea')}
                </label>
                <select
                  value={selectedArea}
                  onChange={(e) => setSelectedArea(e.target.value)}
                  className="w-full bg-transparent text-slate-800 font-semibold text-xs sm:text-sm focus:outline-none cursor-pointer"
                >
                  <option value="" className="bg-white text-slate-700">{t('allAreas')}</option>
                  {areas.map((a) => (
                    <option key={a.id} value={a.id} className="bg-white text-slate-800">
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Date Selector */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 flex items-center gap-3">
              <Calendar className="w-5 h-5 text-indigo-600 shrink-0" />
              <div className="w-full">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Booking Date
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  min={todayStr}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full bg-transparent text-slate-800 font-semibold text-xs sm:text-sm focus:outline-none cursor-pointer"
                />
              </div>
            </div>

            {/* Time Slot Quick Selector */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 flex items-center gap-3">
              <Clock className="w-5 h-5 text-indigo-600 shrink-0" />
              <div className="w-full">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Time Preference
                </label>
                <select
                  value={selectedTimeSlot}
                  onChange={(e) => setSelectedTimeSlot(e.target.value)}
                  className="w-full bg-transparent text-slate-800 font-semibold text-xs sm:text-sm focus:outline-none cursor-pointer"
                >
                  <option value="" className="bg-white text-slate-700">Any Time</option>
                  <option value="morning" className="bg-white text-slate-800">Morning (06:00 AM - 11:00 AM)</option>
                  <option value="evening" className="bg-white text-slate-800">Evening (04:00 PM - 08:00 PM)</option>
                  <option value="night" className="bg-white text-slate-800">Night (08:00 PM - 11:00 PM)</option>
                </select>
              </div>
            </div>
          </div>

          {/* CTA Row */}
          <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-200">
            {/* Quick Date Pills */}
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500 font-medium">Quick Date:</span>
              <button
                type="button"
                onClick={() => setSelectedDate(todayStr)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                  selectedDate === todayStr
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                }`}
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setSelectedDate(tomorrowStr)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                  selectedDate === tomorrowStr
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                }`}
              >
                Tomorrow
              </button>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={onSelectLastMinuteDeals}
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition"
              >
                <Flame className="w-4 h-4 text-amber-600" />
                <span>Last-Minute Deals</span>
              </button>

              <button
                onClick={onSearch}
                className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-200 transition active:scale-95"
              >
                <Search className="w-4 h-4" />
                <span>Search Courts</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick Sports Categories */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          <span className="text-xs text-slate-500 font-medium mr-1">Popular in Patna:</span>
          {sports.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelectedSport(s.id === selectedSport ? '' : s.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 border transition ${
                selectedSport === s.id
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              <span>{s.name}</span>
            </button>
          ))}
        </div>

        {/* Value Highlights */}
        <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-4 text-center max-w-4xl mx-auto border-t border-slate-200 pt-6">
          <div className="flex flex-col items-center gap-1">
            <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 mb-1 border border-indigo-100">
              <Zap className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-slate-800">5-Min Slot Lock</span>
            <span className="text-[11px] text-slate-500">Prevents double booking</span>
          </div>

          <div className="flex flex-col items-center gap-1">
            <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 mb-1 border border-indigo-100">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-slate-800">Verified Venues</span>
            <span className="text-[11px] text-slate-500">Patna standard check</span>
          </div>

          <div className="flex flex-col items-center gap-1">
            <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 mb-1 border border-indigo-100">
              <Users className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-slate-800">Find Players</span>
            <span className="text-[11px] text-slate-500">Join games & split cost</span>
          </div>

          <div className="flex flex-col items-center gap-1">
            <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 mb-1 border border-indigo-100">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-slate-800">Instant QR Ticket</span>
            <span className="text-[11px] text-slate-500">Razorpay UPI confirm</span>
          </div>
        </div>
      </div>
    </div>
  );
};
