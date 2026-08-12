import React from 'react';
import {
  Star,
  MapPin,
  Flame,
  Check,
  ChevronRight,
  Sparkles,
  Zap,
  Car,
  DoorOpen,
  Sun,
  ShowerHead,
  Droplets,
  Wind,
  ShoppingBag,
  Wifi
} from 'lucide-react';
import { Venue } from '../types';

interface VenueCardProps {
  venue: Venue;
  onSelectVenue: (venue: Venue) => void;
  onSelectSlotDirectly?: (venue: Venue) => void;
}

interface FacilityConfig {
  icon: React.ReactNode;
  label: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
}

const getFacilityConfig = (facility: string): FacilityConfig => {
  const lower = facility.toLowerCase();

  if (lower.includes('park')) {
    return {
      icon: <Car className="w-3 h-3 text-indigo-600 shrink-0" />,
      label: facility,
      bgClass: 'bg-indigo-50/80',
      textClass: 'text-indigo-900 font-semibold',
      borderClass: 'border-indigo-200/80',
    };
  }

  if (lower.includes('chang') || lower.includes('locker')) {
    return {
      icon: <DoorOpen className="w-3 h-3 text-emerald-600 shrink-0" />,
      label: facility,
      bgClass: 'bg-emerald-50/80',
      textClass: 'text-emerald-900 font-semibold',
      borderClass: 'border-emerald-200/80',
    };
  }

  if (lower.includes('light') || lower.includes('flood')) {
    return {
      icon: <Sun className="w-3 h-3 text-amber-600 shrink-0" />,
      label: facility,
      bgClass: 'bg-amber-50/80',
      textClass: 'text-amber-900 font-semibold',
      borderClass: 'border-amber-200/80',
    };
  }

  if (lower.includes('shower')) {
    return {
      icon: <ShowerHead className="w-3 h-3 text-cyan-600 shrink-0" />,
      label: facility,
      bgClass: 'bg-cyan-50/80',
      textClass: 'text-cyan-900 font-semibold',
      borderClass: 'border-cyan-200/80',
    };
  }

  if (lower.includes('water') || lower.includes('drink')) {
    return {
      icon: <Droplets className="w-3 h-3 text-blue-600 shrink-0" />,
      label: facility,
      bgClass: 'bg-blue-50/80',
      textClass: 'text-blue-900 font-semibold',
      borderClass: 'border-blue-200/80',
    };
  }

  if (lower.includes('ac') || lower.includes('lounge') || lower.includes('air')) {
    return {
      icon: <Wind className="w-3 h-3 text-sky-600 shrink-0" />,
      label: facility,
      bgClass: 'bg-sky-50/80',
      textClass: 'text-sky-900 font-semibold',
      borderClass: 'border-sky-200/80',
    };
  }

  if (lower.includes('shop') || lower.includes('equipment') || lower.includes('rental')) {
    return {
      icon: <ShoppingBag className="w-3 h-3 text-purple-600 shrink-0" />,
      label: facility,
      bgClass: 'bg-purple-50/80',
      textClass: 'text-purple-900 font-semibold',
      borderClass: 'border-purple-200/80',
    };
  }

  if (lower.includes('wifi') || lower.includes('internet')) {
    return {
      icon: <Wifi className="w-3 h-3 text-teal-600 shrink-0" />,
      label: facility,
      bgClass: 'bg-teal-50/80',
      textClass: 'text-teal-900 font-semibold',
      borderClass: 'border-teal-200/80',
    };
  }

  return {
    icon: <Check className="w-3 h-3 text-slate-500 shrink-0" />,
    label: facility,
    bgClass: 'bg-slate-100',
    textClass: 'text-slate-700 font-medium',
    borderClass: 'border-slate-200',
  };
};

const sortKeyFacilitiesFirst = (facilities: string[]) => {
  const priorityKeys = ['park', 'chang', 'light', 'flood', 'shower', 'water', 'ac', 'lounge'];
  return [...facilities].sort((a, b) => {
    const aLower = a.toLowerCase();
    const bLower = b.toLowerCase();

    const aIndex = priorityKeys.findIndex((k) => aLower.includes(k));
    const bIndex = priorityKeys.findIndex((k) => bLower.includes(k));

    if (aIndex !== -1 && bIndex === -1) return -1;
    if (aIndex === -1 && bIndex !== -1) return 1;
    if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
    return 0;
  });
};

export const VenueCard: React.FC<VenueCardProps> = ({
  venue,
  onSelectVenue,
  onSelectSlotDirectly,
}) => {
  const sortedFacilities = sortKeyFacilitiesFirst(venue.facilities);
  const visibleFacilities = sortedFacilities.slice(0, 4);
  const remainingCount = venue.facilities.length - visibleFacilities.length;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-300 flex flex-col group">
      {/* Image & Badges */}
      <div className="relative aspect-[16/9] overflow-hidden bg-slate-100">
        <img
          src={venue.photos[0]}
          alt={venue.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Featured Tag */}
        {venue.isFeatured && (
          <div className="absolute top-3 left-3 bg-indigo-600 text-white text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-md flex items-center gap-1">
            <Sparkles className="w-3 h-3 fill-white" />
            <span>Featured Venue</span>
          </div>
        )}

        {/* Last Minute Deals Tag */}
        {venue.hasLastMinuteDeals && (
          <div className="absolute top-3 right-3 bg-amber-500 text-white text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-md flex items-center gap-1">
            <Flame className="w-3 h-3" />
            <span>Last-Minute Deal</span>
          </div>
        )}

        {/* Area Badge */}
        <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-xs text-slate-800 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-lg border border-slate-200 shadow-xs">
          <MapPin className="w-3.5 h-3.5 text-indigo-600" />
          <span className="font-semibold">{venue.areaName}, Patna</span>
        </div>
      </div>

      {/* Content Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
        <div>
          {/* Title & Rating */}
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-bold text-base sm:text-lg text-slate-900 group-hover:text-indigo-600 transition-colors font-display line-clamp-1">
              {venue.name}
            </h3>
            <div className="flex items-center gap-1 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-lg text-amber-800 text-xs font-bold shrink-0">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span>{venue.rating}</span>
              <span className="text-slate-400 text-[10px]">({venue.reviewCount})</span>
            </div>
          </div>

          <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
            {venue.description}
          </p>

          {/* Facility Visual Icons & Chips */}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {visibleFacilities.map((facility, idx) => {
              const cfg = getFacilityConfig(facility);
              return (
                <span
                  key={idx}
                  className={`text-[10px] ${cfg.textClass} ${cfg.bgClass} border ${cfg.borderClass} px-2 py-0.5 rounded-md flex items-center gap-1 shadow-2xs`}
                >
                  {cfg.icon}
                  <span>{cfg.label}</span>
                </span>
              );
            })}
            {remainingCount > 0 && (
              <span className="text-[10px] text-slate-400 font-medium px-1.5 py-0.5 self-center">
                +{remainingCount} more
              </span>
            )}
          </div>
        </div>

        {/* Price & Action */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <div>
            <span className="text-[10px] text-slate-400 font-medium block uppercase tracking-wider">
              Starting from
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-black text-indigo-600">
                ₹{venue.startingPrice}
              </span>
              <span className="text-xs text-slate-400">/ hour</span>
            </div>
          </div>

          <button
            onClick={() => onSelectVenue(venue)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1 transition shadow-md shadow-indigo-100 active:scale-95"
          >
            <span>Book Court</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

