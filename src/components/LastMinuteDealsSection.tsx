import React from 'react';
import { Flame, Clock, Zap, ArrowRight, MapPin, Tag } from 'lucide-react';
import { Venue } from '../types';

interface LastMinuteDealsSectionProps {
  venues: Venue[];
  onSelectVenue: (venue: Venue) => void;
}

export const LastMinuteDealsSection: React.FC<LastMinuteDealsSectionProps> = ({
  venues,
  onSelectVenue,
}) => {
  const dealVenues = venues.filter((v) => v.hasLastMinuteDeals && v.status === 'APPROVED');

  if (dealVenues.length === 0) return null;

  return (
    <div className="bg-amber-50/60 border border-amber-200/80 rounded-3xl p-6 sm:p-8 space-y-6 max-w-7xl mx-auto my-8 relative overflow-hidden shadow-xs">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-amber-200/60 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-black shadow-md shadow-amber-200">
            <Flame className="w-6 h-6 fill-white" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 font-display flex items-center gap-2">
              <span>🔥 Patna Last-Minute Deals</span>
              <span className="bg-amber-100 text-amber-800 text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full border border-amber-300">
                Up to 40% OFF
              </span>
            </h2>
            <p className="text-xs text-slate-600">
              Discounted court time slots for today & tomorrow in Patna. Book empty inventory at lower rates!
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {dealVenues.map((venue) => (
          <div
            key={venue.id}
            className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 hover:border-amber-300 transition flex flex-col justify-between group shadow-xs hover:shadow-md"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] bg-amber-100 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-md font-bold flex items-center gap-1">
                  <Tag className="w-3 h-3" />
                  <span>FLASH DEAL</span>
                </span>
                <span className="text-xs text-amber-700 font-bold">★ {venue.rating}</span>
              </div>

              <h3 className="font-bold text-slate-900 text-base group-hover:text-amber-700 transition-colors line-clamp-1">
                {venue.name}
              </h3>

              <p className="text-xs text-slate-500 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>{venue.areaName}, Patna</span>
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Deal Price From</span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-lg font-black text-amber-700">₹{venue.startingPrice - 120}</span>
                  <span className="text-xs text-slate-400 line-through">₹{venue.startingPrice}</span>
                </div>
              </div>

              <button
                onClick={() => onSelectVenue(venue)}
                className="bg-amber-500 hover:bg-amber-600 text-white font-extrabold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1 shadow-sm transition active:scale-95"
              >
                <span>Grab Deal</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
