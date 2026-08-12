import React from 'react';
import { MapPin, Navigation, Trophy } from 'lucide-react';
import { Area, Venue } from '../types';

interface PatnaAreaMapProps {
  areas: Area[];
  venues: Venue[];
  selectedArea: string;
  onSelectArea: (areaId: string) => void;
}

export const PatnaAreaMap: React.FC<PatnaAreaMapProps> = ({
  areas,
  venues,
  selectedArea,
  onSelectArea,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 max-w-7xl mx-auto shadow-xs">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] text-indigo-600 font-bold uppercase tracking-wider block">
            Patna Location Hub
          </span>
          <h3 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
            <Navigation className="w-4 h-4 text-indigo-600" />
            <span>Explore Sports Venues by Patna Area</span>
          </h3>
        </div>

        <button
          onClick={() => onSelectArea('')}
          className={`text-xs font-bold px-3 py-1.5 rounded-xl transition ${
            selectedArea === '' ? 'bg-indigo-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          View All Patna Areas
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {areas.map((area) => {
          const areaVenueCount = venues.filter((v) => v.areaId === area.id && v.status === 'APPROVED').length;
          const isSelected = selectedArea === area.id;

          return (
            <button
              key={area.id}
              onClick={() => onSelectArea(isSelected ? '' : area.id)}
              className={`p-3.5 rounded-2xl border text-left transition-all relative flex flex-col justify-between ${
                isSelected
                  ? 'bg-indigo-50 border-indigo-600 text-indigo-900 shadow-xs'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-indigo-200 hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <MapPin className={`w-4 h-4 ${isSelected ? 'text-indigo-600' : 'text-slate-400'}`} />
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                  {areaVenueCount} {areaVenueCount === 1 ? 'venue' : 'venues'}
                </span>
              </div>

              <div className="mt-3">
                <span className="font-bold text-xs text-slate-900 block line-clamp-1">{area.name}</span>
                <span className="text-[10px] text-slate-500 block mt-0.5">Patna, Bihar</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
