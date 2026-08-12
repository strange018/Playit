import React, { useState } from 'react';
import { Building2, X, CheckCircle2, ShieldCheck, Upload, MapPin } from 'lucide-react';
import { Area } from '../types';
import { onboardVenue } from '../lib/api';

interface VenueOnboardingModalProps {
  areas: Area[];
  onClose: () => void;
  onSuccess: () => void;
}

export const VenueOnboardingModal: React.FC<VenueOnboardingModalProps> = ({
  areas,
  onClose,
  onSuccess,
}) => {
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [venueName, setVenueName] = useState('');
  const [address, setAddress] = useState('');
  const [areaId, setAreaId] = useState(areas[0]?.id || 'boring_road');
  const [startingPrice, setStartingPrice] = useState(400);
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await onboardVenue({
        ownerName,
        phone,
        email,
        venueName,
        address,
        areaId,
        startingPrice,
        description,
        facilities: ['Parking', 'Lighting', 'Changing Room', 'Drinking Water', 'Equipment Rental'],
      });

      if (res.success) {
        setSubmitted(true);
        setTimeout(() => {
          onSuccess();
          onClose();
        }, 2000);
      }
    } catch (err) {
      console.error('Error onboarding venue:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 text-slate-900 rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative my-8">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-indigo-600" />
            <h3 className="text-xl font-bold text-slate-900 font-display">List Your Venue on KhelPatna</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-900">
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="text-center py-8 space-y-3">
            <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto animate-bounce" />
            <h3 className="text-xl font-bold text-slate-900 font-display">Listing Request Submitted!</h3>
            <p className="text-xs text-slate-600">
              Your venue details have been submitted for verification. The admin will review and approve your venue shortly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-600 font-bold mb-1">Owner Name</label>
                <input
                  type="text"
                  required
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="e.g. Rameshwar Singh"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">Contact Phone</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98350 12345"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-indigo-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-600 font-bold mb-1">Contact Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@sportsvenue.in"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-indigo-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-600 font-bold mb-1">Sports Facility Name</label>
                <input
                  type="text"
                  required
                  value={venueName}
                  onChange={(e) => setVenueName(e.target.value)}
                  placeholder="e.g. Patliputra Smash & Turf"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">Patna Area Location</label>
                <select
                  value={areaId}
                  onChange={(e) => setAreaId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-indigo-600 font-semibold"
                >
                  {areas.map((a) => (
                    <option key={a.id} value={a.id}>{a.name}, Patna</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-600 font-bold mb-1">Full Address & Landmark</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Plot No, Near Landmark, Boring Road, Patna, Bihar"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-indigo-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-600 font-bold mb-1">Starting Court Rate (₹/hr)</label>
                <input
                  type="number"
                  required
                  value={startingPrice}
                  onChange={(e) => setStartingPrice(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 font-bold focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">Commission Plan</label>
                <input
                  type="text"
                  disabled
                  value="Standard Platform 7%"
                  className="w-full bg-slate-50 border border-slate-200 text-indigo-700 font-bold rounded-xl p-2.5 opacity-80"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-600 font-bold mb-1">Venue Description & Amenities</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe court surface types, lighting, parking, showers..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-indigo-600"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-3 rounded-2xl text-xs shadow-xs transition"
            >
              {submitting ? 'Submitting Venue Request...' : 'Submit Venue for Verification'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
