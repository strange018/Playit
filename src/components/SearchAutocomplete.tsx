import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  X,
  MapPin,
  Trophy,
  Building2,
  Star,
  Sparkles,
  ChevronRight,
  Flame,
  ArrowRight
} from 'lucide-react';
import { Sport, Area, Venue } from '../types';

interface SearchAutocompleteProps {
  sports: Sport[];
  areas: Area[];
  venues: Venue[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedSport: string;
  setSelectedSport: (sportId: string) => void;
  selectedArea: string;
  setSelectedArea: (areaId: string) => void;
  onSelectVenue?: (venue: Venue) => void;
  onSearchSubmit?: () => void;
  placeholder?: string;
  className?: string;
}

export const SearchAutocomplete: React.FC<SearchAutocompleteProps> = ({
  sports,
  areas,
  venues,
  searchQuery,
  setSearchQuery,
  selectedSport,
  setSelectedSport,
  selectedArea,
  setSelectedArea,
  onSelectVenue,
  onSearchSubmit,
  placeholder = 'Search venue, sport (e.g. Badminton), or area (e.g. Kankarbagh)...',
  className = '',
}) => {
  const [inputValue, setInputValue] = useState(searchQuery);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Sync internal input value if external searchQuery changes
  useEffect(() => {
    setInputValue(searchQuery);
  }, [searchQuery]);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const queryTrimmed = inputValue.trim().toLowerCase();

  // Filter Suggestions
  const matchedSports = sports.filter((s) => {
    if (!queryTrimmed) return false;
    return (
      s.name.toLowerCase().includes(queryTrimmed) ||
      s.category.toLowerCase().includes(queryTrimmed)
    );
  });

  const matchedAreas = areas.filter((a) => {
    if (!queryTrimmed) return false;
    return a.name.toLowerCase().includes(queryTrimmed);
  });

  const matchedVenues = venues.filter((v) => {
    if (!queryTrimmed) return false;
    return (
      v.name.toLowerCase().includes(queryTrimmed) ||
      v.areaName.toLowerCase().includes(queryTrimmed) ||
      v.address.toLowerCase().includes(queryTrimmed) ||
      v.description.toLowerCase().includes(queryTrimmed)
    );
  });

  const totalMatches = matchedSports.length + matchedAreas.length + matchedVenues.length;

  // Selected Filter Names for Active Badges
  const activeSportObj = sports.find((s) => s.id === selectedSport);
  const activeAreaObj = areas.find((a) => a.id === selectedArea);

  const handleSelectSport = (sport: Sport) => {
    setSelectedSport(sport.id);
    setInputValue('');
    setSearchQuery('');
    setIsOpen(false);
    if (onSearchSubmit) onSearchSubmit();
  };

  const handleSelectArea = (area: Area) => {
    setSelectedArea(area.id);
    setInputValue('');
    setSearchQuery('');
    setIsOpen(false);
    if (onSearchSubmit) onSearchSubmit();
  };

  const handleSelectVenue = (venue: Venue) => {
    setInputValue(venue.name);
    setSearchQuery(venue.name);
    setIsOpen(false);
    if (onSelectVenue) {
      onSelectVenue(venue);
    } else if (onSearchSubmit) {
      onSearchSubmit();
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(inputValue);
    setIsOpen(false);
    if (onSearchSubmit) onSearchSubmit();
  };

  const handleClearAll = () => {
    setInputValue('');
    setSearchQuery('');
    setSelectedSport('');
    setSelectedArea('');
  };

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {/* Search Input Bar */}
      <form onSubmit={handleFormSubmit} className="relative flex items-center">
        <div className="absolute left-3.5 text-indigo-600 pointer-events-none flex items-center justify-center">
          <Search className="w-5 h-5" />
        </div>

        <input
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setSearchQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          className="w-full bg-slate-50 hover:bg-slate-100/80 focus:bg-white text-slate-900 font-medium text-xs sm:text-sm pl-11 pr-24 py-3 rounded-xl border border-slate-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition-all focus:outline-none placeholder:text-slate-400 shadow-2xs"
        />

        {/* Clear & Submit Buttons inside Search Input */}
        <div className="absolute right-2 flex items-center gap-1.5">
          {inputValue && (
            <button
              type="button"
              onClick={() => {
                setInputValue('');
                setSearchQuery('');
              }}
              className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60 transition cursor-pointer"
              title="Clear text"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-3 py-1.5 rounded-lg shadow-xs transition flex items-center gap-1 cursor-pointer"
          >
            <span>Search</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>

      {/* Active Filter Chips */}
      {(activeSportObj || activeAreaObj || searchQuery) && (
        <div className="flex flex-wrap items-center gap-1.5 mt-2 text-xs">
          <span className="text-[11px] text-slate-400 font-medium">Active Filters:</span>

          {activeSportObj && (
            <span className="bg-indigo-50 border border-indigo-200 text-indigo-700 font-semibold px-2 py-0.5 rounded-md flex items-center gap-1 text-[11px]">
              <Trophy className="w-3 h-3" />
              <span>{activeSportObj.name}</span>
              <button
                type="button"
                onClick={() => setSelectedSport('')}
                className="hover:text-indigo-900 ml-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {activeAreaObj && (
            <span className="bg-emerald-50 border border-emerald-200 text-emerald-700 font-semibold px-2 py-0.5 rounded-md flex items-center gap-1 text-[11px]">
              <MapPin className="w-3 h-3" />
              <span>{activeAreaObj.name}</span>
              <button
                type="button"
                onClick={() => setSelectedArea('')}
                className="hover:text-emerald-900 ml-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {searchQuery && (
            <span className="bg-amber-50 border border-amber-200 text-amber-800 font-semibold px-2 py-0.5 rounded-md flex items-center gap-1 text-[11px]">
              <span>"{searchQuery}"</span>
              <button
                type="button"
                onClick={() => {
                  setInputValue('');
                  setSearchQuery('');
                }}
                className="hover:text-amber-950 ml-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          <button
            type="button"
            onClick={handleClearAll}
            className="text-[11px] text-slate-500 hover:text-slate-800 underline ml-1 cursor-pointer"
          >
            Reset All
          </button>
        </div>
      )}

      {/* AUTOCOMPLETE DROPDOWN OVERLAY */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl border border-slate-200 shadow-2xl z-50 overflow-hidden divide-y divide-slate-100 max-h-[75vh] overflow-y-auto animate-in fade-in duration-150">
          {/* EMPTY QUERY: Popular Searches in Patna */}
          {!queryTrimmed && (
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Popular Sports & Locations in Patna</span>
                </span>
                <span className="text-[10px] text-slate-400 font-semibold">Start typing to filter</span>
              </div>

              {/* Popular Sports */}
              <div className="space-y-1.5">
                <p className="text-[11px] text-slate-500 font-medium">Popular Sports:</p>
                <div className="flex flex-wrap gap-1.5">
                  {sports.slice(0, 5).map((sport) => (
                    <button
                      key={sport.id}
                      type="button"
                      onClick={() => handleSelectSport(sport)}
                      className="bg-indigo-50/80 hover:bg-indigo-100 text-indigo-900 border border-indigo-200/60 font-semibold text-xs px-2.5 py-1 rounded-lg flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Trophy className="w-3.5 h-3.5 text-indigo-600" />
                      <span>{sport.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Popular Patna Areas */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <p className="text-[11px] text-slate-500 font-medium">Top Patna Areas:</p>
                <div className="flex flex-wrap gap-1.5">
                  {areas.slice(0, 6).map((area) => (
                    <button
                      key={area.id}
                      type="button"
                      onClick={() => handleSelectArea(area)}
                      className="bg-slate-100 hover:bg-slate-200/80 text-slate-800 border border-slate-200/80 font-semibold text-xs px-2.5 py-1 rounded-lg flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{area.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Featured Venues Quick Access */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <p className="text-[11px] text-slate-500 font-medium">Featured Venues:</p>
                <div className="space-y-1">
                  {venues.slice(0, 3).map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => handleSelectVenue(v)}
                      className="w-full text-left p-2 rounded-xl hover:bg-slate-50 flex items-center justify-between transition group cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-indigo-600 shrink-0" />
                        <div>
                          <p className="font-bold text-xs text-slate-800 group-hover:text-indigo-600">
                            {v.name}
                          </p>
                          <p className="text-[11px] text-slate-500">{v.areaName}, Patna</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-mono font-bold text-emerald-600">₹{v.startingPrice}/hr</span>
                        <div className="flex items-center text-[10px] text-amber-500 justify-end">
                          <Star className="w-3 h-3 fill-amber-400" />
                          <span className="font-bold ml-0.5">{v.rating}</span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ACTIVE MATCHING RESULTS */}
          {queryTrimmed && totalMatches === 0 && (
            <div className="p-6 text-center space-y-2">
              <Search className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="font-bold text-xs text-slate-700">
                No matching venues, areas, or sports found for "{inputValue}"
              </p>
              <p className="text-[11px] text-slate-500">
                Try searching for popular terms like "Badminton", "Cricket", "Kankarbagh", or "Patliputra".
              </p>
            </div>
          )}

          {queryTrimmed && totalMatches > 0 && (
            <div className="py-2 divide-y divide-slate-100">
              {/* Category 1: Sports */}
              {matchedSports.length > 0 && (
                <div className="p-2">
                  <div className="px-2 py-1 flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <Trophy className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Sports ({matchedSports.length})</span>
                  </div>
                  {matchedSports.map((sport) => (
                    <button
                      key={sport.id}
                      type="button"
                      onClick={() => handleSelectSport(sport)}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-indigo-50/60 flex items-center justify-between transition cursor-pointer group"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs group-hover:bg-indigo-600 group-hover:text-white transition">
                          <Trophy className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <p className="font-bold text-xs text-slate-900 group-hover:text-indigo-600">
                            {sport.name}
                          </p>
                          <span className="text-[10px] text-slate-400 font-medium">Category: {sport.category}</span>
                        </div>
                      </div>
                      <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-200 flex items-center gap-1">
                        <span>Filter Sport</span>
                        <ArrowRight className="w-3 h-3" />
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {/* Category 2: Areas in Patna */}
              {matchedAreas.length > 0 && (
                <div className="p-2">
                  <div className="px-2 py-1 flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Patna Areas ({matchedAreas.length})</span>
                  </div>
                  {matchedAreas.map((area) => {
                    const venueCountInArea = venues.filter((v) => v.areaId === area.id).length;
                    return (
                      <button
                        key={area.id}
                        type="button"
                        onClick={() => handleSelectArea(area)}
                        className="w-full text-left px-3 py-2 rounded-xl hover:bg-emerald-50/60 flex items-center justify-between transition cursor-pointer group"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs group-hover:bg-emerald-600 group-hover:text-white transition">
                            <MapPin className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <p className="font-bold text-xs text-slate-900 group-hover:text-emerald-700">
                              {area.name}
                            </p>
                            <span className="text-[10px] text-slate-400 font-medium">Patna, Bihar</span>
                          </div>
                        </div>
                        <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full">
                          {venueCountInArea} {venueCountInArea === 1 ? 'Venue' : 'Venues'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Category 3: Venues */}
              {matchedVenues.length > 0 && (
                <div className="p-2">
                  <div className="px-2 py-1 flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <Building2 className="w-3.5 h-3.5 text-amber-600" />
                    <span>Venues & Sports Arenas ({matchedVenues.length})</span>
                  </div>
                  {matchedVenues.map((venue) => (
                    <button
                      key={venue.id}
                      type="button"
                      onClick={() => handleSelectVenue(venue)}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-amber-50/50 flex items-center justify-between transition cursor-pointer group"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xs group-hover:bg-amber-500 group-hover:text-white transition">
                          <Building2 className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <p className="font-bold text-xs text-slate-900 group-hover:text-amber-800">
                            {venue.name}
                          </p>
                          <p className="text-[10px] text-slate-500 flex items-center gap-1">
                            <MapPin className="w-2.5 h-2.5 text-slate-400" />
                            <span>{venue.areaName}, Patna</span>
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="flex items-center justify-end gap-1">
                          <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                          <span className="font-bold text-xs text-slate-800">{venue.rating}</span>
                        </div>
                        <span className="text-[11px] font-mono font-bold text-emerald-600">
                          ₹{venue.startingPrice}/hr
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
