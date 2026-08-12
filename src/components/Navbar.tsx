import React, { useState } from 'react';
import {
  MapPin,
  Search,
  PlusCircle,
  Users,
  Calendar,
  Wallet,
  ShieldAlert,
  Building2,
  ChevronDown,
  Trophy,
  Flame,
  UserCheck,
  User as UserIcon,
  LogOut,
  Sparkles,
  Globe
} from 'lucide-react';
import { UserRole, City, Area, User } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { SkillBadge } from './SkillBadge';

interface NavbarProps {
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  selectedCity: string;
  setSelectedCity: (cityId: string) => void;
  selectedArea: string;
  setSelectedArea: (areaId: string) => void;
  cities: City[];
  areas: Area[];
  activeTab: 'explore' | 'find_players' | 'deals' | 'my_bookings' | 'owner_portal' | 'admin_portal';
  setActiveTab: (tab: any) => void;
  walletBalance: number;
  onOpenOnboardModal: () => void;
  currentUser?: User | null;
  onOpenAuthModal?: () => void;
  onSignOut?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  setCurrentRole,
  selectedCity,
  setSelectedCity,
  selectedArea,
  setSelectedArea,
  cities,
  areas,
  activeTab,
  setActiveTab,
  walletBalance,
  onOpenOnboardModal,
  currentUser,
  onOpenAuthModal,
  onSignOut,
}) => {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { language, setLanguage, t } = useLanguage();

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 text-slate-900 transition-all shadow-sm">
      {/* Top Bar for Role Switching & Location Announcement */}
      <div className="bg-indigo-50/80 border-b border-indigo-100 px-4 py-1.5 text-xs text-indigo-900 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-medium">
          <span className="inline-flex items-center gap-1 bg-indigo-600 text-white px-2 py-0.5 rounded-full text-[11px] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
            PATNA PLAY
          </span>
          <span className="text-slate-700">⚡ 10+ Verified Courts & Turfs in Patna with 5-Min Lock Protection</span>
        </div>

        <div className="flex items-center gap-3">
          {/* Language Switcher Toggle */}
          <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-0.5 shadow-2xs">
            <Globe className="w-3.5 h-3.5 text-indigo-600 ml-1.5 mr-0.5" />
            <button
              onClick={() => setLanguage('en')}
              className={`px-2 py-0.5 rounded text-[11px] font-bold transition cursor-pointer ${
                language === 'en'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              English
            </button>
            <button
              onClick={() => setLanguage('hi')}
              className={`px-2 py-0.5 rounded text-[11px] font-bold transition cursor-pointer ${
                language === 'hi'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              हिंदी
            </button>
          </div>

          {/* Wallet Badge */}
          <div className="flex items-center gap-1.5 bg-white text-slate-800 px-2.5 py-0.5 rounded-full border border-slate-200 font-semibold text-xs shadow-xs">
            <Wallet className="w-3.5 h-3.5 text-indigo-600" />
            <span>₹{walletBalance}</span>
          </div>

          {/* Quick Role Switcher */}
          <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-0.5 border border-slate-200">
            <button
              onClick={() => {
                setCurrentRole('PLAYER');
                if (activeTab === 'owner_portal' || activeTab === 'admin_portal') setActiveTab('explore');
              }}
              className={`px-2.5 py-0.5 rounded text-[11px] font-medium transition ${
                currentRole === 'PLAYER'
                  ? 'bg-indigo-600 text-white font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('playerRole')}
            </button>
            <button
              onClick={() => {
                setCurrentRole('VENUE_OWNER');
                setActiveTab('owner_portal');
              }}
              className={`px-2.5 py-0.5 rounded text-[11px] font-medium transition ${
                currentRole === 'VENUE_OWNER'
                  ? 'bg-indigo-600 text-white font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('ownerRole')}
            </button>
            <button
              onClick={() => {
                setCurrentRole('ADMIN');
                setActiveTab('admin_portal');
              }}
              className={`px-2.5 py-0.5 rounded text-[11px] font-medium transition ${
                currentRole === 'ADMIN'
                  ? 'bg-amber-500 text-white font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('adminRole')}
            </button>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand Logo & Location */}
          <div className="flex items-center gap-6">
            <button
              onClick={() => setActiveTab('explore')}
              className="flex items-center gap-2.5 text-left group focus:outline-none"
            >
              <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-200 group-hover:bg-indigo-700 transition-colors">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-xl tracking-tight text-slate-800 font-display">
                    Khel<span className="text-indigo-600">Patna</span>
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">
                  Sports Booking Marketplace
                </p>
              </div>
            </button>

            {/* Location Selector (Patna First) */}
            <div className="hidden md:flex items-center gap-2 bg-slate-100 border border-slate-200 rounded-full px-3 py-1.5 text-xs">
              <MapPin className="w-4 h-4 text-indigo-600" />
              <div className="flex items-center gap-1">
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="bg-transparent text-slate-800 font-semibold text-xs focus:outline-none cursor-pointer"
                >
                  {cities.map((c) => (
                    <option key={c.id} value={c.id} className="bg-white text-slate-800">
                      {c.name}, {c.state}
                    </option>
                  ))}
                </select>

                <span className="text-slate-300">|</span>

                <select
                  value={selectedArea}
                  onChange={(e) => setSelectedArea(e.target.value)}
                  className="bg-transparent text-slate-600 text-xs focus:outline-none cursor-pointer font-medium"
                >
                  <option value="" className="bg-white text-slate-600">All Patna Areas</option>
                  {areas.map((a) => (
                    <option key={a.id} value={a.id} className="bg-white text-slate-800">
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="hidden lg:flex items-center gap-1 text-sm font-semibold">
            <button
              onClick={() => setActiveTab('explore')}
              className={`px-3 py-2 rounded-lg transition flex items-center gap-1.5 ${
                activeTab === 'explore'
                  ? 'bg-indigo-50 text-indigo-600 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Search className="w-4 h-4" />
              <span>{t('exploreCourts')}</span>
            </button>

            <button
              onClick={() => setActiveTab('find_players')}
              className={`px-3 py-2 rounded-lg transition flex items-center gap-1.5 ${
                activeTab === 'find_players'
                  ? 'bg-indigo-50 text-indigo-600 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>{t('findPlayers')}</span>
              <span className="bg-indigo-600 text-white text-[10px] px-1.5 py-0.2 font-bold rounded-full">
                Open
              </span>
            </button>

            <button
              onClick={() => setActiveTab('deals')}
              className={`px-3 py-2 rounded-lg transition flex items-center gap-1.5 ${
                activeTab === 'deals'
                  ? 'bg-amber-50 text-amber-700 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Flame className="w-4 h-4 text-amber-500" />
              <span>{t('flashDeals')}</span>
            </button>

            <button
              onClick={() => setActiveTab('my_bookings')}
              className={`px-3 py-2 rounded-lg transition flex items-center gap-1.5 ${
                activeTab === 'my_bookings'
                  ? 'bg-indigo-50 text-indigo-600 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>{t('myBookings')}</span>
            </button>
          </nav>

          {/* Right Actions: List Venue & Auth User Menu */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={onOpenOnboardModal}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 transition shadow-md shadow-indigo-200 active:scale-95"
            >
              <Building2 className="w-4 h-4" />
              <span className="hidden sm:inline">{t('listVenue')}</span>
              <span className="sm:hidden">List</span>
            </button>

            {/* USER PROFILE DROPDOWN OR SIGN IN BUTTON */}
            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 p-1 pl-1.5 pr-2.5 rounded-full border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 transition cursor-pointer"
                >
                  {currentUser.avatar ? (
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      className="w-7 h-7 rounded-full object-cover border border-indigo-500"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs">
                      {currentUser.name.charAt(0)}
                    </div>
                  )}

                  <div className="text-left hidden md:block">
                    <div className="flex items-center gap-1">
                      <span className="font-bold text-xs text-slate-800 leading-none">
                        {currentUser.name.split(' ')[0]}
                      </span>

                      {/* Provider Badge */}
                      {currentUser.authProvider === 'google' && (
                        <span className="text-[9px] bg-blue-100 text-blue-700 font-extrabold px-1 rounded">G</span>
                      )}
                      {currentUser.authProvider === 'facebook' && (
                        <span className="text-[9px] bg-blue-600 text-white font-extrabold px-1 rounded">f</span>
                      )}
                    </div>
                  </div>

                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {/* User Dropdown Menu */}
                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-slate-200 shadow-xl z-50 p-2 space-y-1 animate-in fade-in duration-150">
                    <div className="px-3 py-2 border-b border-slate-100 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <p className="font-bold text-xs text-slate-900">{currentUser.name}</p>
                        <SkillBadge level={currentUser.skillLevel} size="xs" />
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">{currentUser.email}</p>
                      
                      {currentUser.authProvider && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                          <Sparkles className="w-3 h-3 text-indigo-500" />
                          <span>Signed in with {currentUser.authProvider === 'google' ? 'Google' : currentUser.authProvider === 'facebook' ? 'Facebook' : 'Email'}</span>
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => {
                        setActiveTab('my_bookings');
                        setShowUserMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 rounded-xl flex items-center gap-2 transition cursor-pointer"
                    >
                      <Calendar className="w-4 h-4 text-indigo-600" />
                      <span>{t('myBookings')}</span>
                    </button>

                    <div className="px-3 py-1.5 text-xs text-slate-600 flex items-center justify-between bg-slate-50 rounded-xl">
                      <span className="font-medium">{t('walletBalance')}</span>
                      <span className="font-bold text-emerald-600">₹{currentUser.walletBalance}</span>
                    </div>

                    {onSignOut && (
                      <button
                        onClick={() => {
                          onSignOut();
                          setShowUserMenu(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl flex items-center gap-2 transition cursor-pointer border-t border-slate-100"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>{t('signOut')}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={onOpenAuthModal}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-2 transition shadow-xs cursor-pointer active:scale-95"
              >
                {/* Social Quick Logos */}
                <div className="flex items-center gap-1 shrink-0">
                  <span className="w-4 h-4 rounded-full bg-white flex items-center justify-center text-[9px] font-black text-blue-600">G</span>
                  <span className="w-4 h-4 rounded-full bg-[#1877F2] flex items-center justify-center text-[9px] font-black text-white">f</span>
                </div>
                <span>{t('signIn')}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/98 border-t border-slate-200 px-2 py-2 flex items-center justify-around text-xs shadow-lg">
        <button
          onClick={() => setActiveTab('explore')}
          className={`flex flex-col items-center gap-1 p-1.5 rounded-lg transition ${
            activeTab === 'explore' ? 'text-indigo-600 font-bold' : 'text-slate-500'
          }`}
        >
          <Search className="w-5 h-5" />
          <span>{t('exploreCourts')}</span>
        </button>

        <button
          onClick={() => setActiveTab('find_players')}
          className={`flex flex-col items-center gap-1 p-1.5 rounded-lg transition ${
            activeTab === 'find_players' ? 'text-indigo-600 font-bold' : 'text-slate-500'
          }`}
        >
          <Users className="w-5 h-5" />
          <span>{t('findPlayers')}</span>
        </button>

        <button
          onClick={() => setActiveTab('deals')}
          className={`flex flex-col items-center gap-1 p-1.5 rounded-lg transition ${
            activeTab === 'deals' ? 'text-amber-600 font-bold' : 'text-slate-500'
          }`}
        >
          <Flame className="w-5 h-5 text-amber-500" />
          <span>{t('flashDeals')}</span>
        </button>

        <button
          onClick={() => setActiveTab('my_bookings')}
          className={`flex flex-col items-center gap-1 p-1.5 rounded-lg transition ${
            activeTab === 'my_bookings' ? 'text-indigo-600 font-bold' : 'text-slate-500'
          }`}
        >
          <Calendar className="w-5 h-5" />
          <span>{t('myBookings')}</span>
        </button>

        {currentRole === 'VENUE_OWNER' && (
          <button
            onClick={() => setActiveTab('owner_portal')}
            className={`flex flex-col items-center gap-1 p-1.5 rounded-lg transition ${
              activeTab === 'owner_portal' ? 'text-indigo-600 font-bold' : 'text-slate-500'
            }`}
          >
            <Building2 className="w-5 h-5" />
            <span>Owner</span>
          </button>
        )}

        {currentRole === 'ADMIN' && (
          <button
            onClick={() => setActiveTab('admin_portal')}
            className={`flex flex-col items-center gap-1 p-1.5 rounded-lg transition ${
              activeTab === 'admin_portal' ? 'text-amber-600 font-bold' : 'text-slate-500'
            }`}
          >
            <ShieldAlert className="w-5 h-5 text-amber-500" />
            <span>Admin</span>
          </button>
        )}
      </div>
    </header>
  );
};
