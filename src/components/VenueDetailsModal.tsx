import React, { useState, useEffect } from 'react';
import {
  X,
  Star,
  MapPin,
  Clock,
  ShieldCheck,
  Phone,
  Mail,
  Calendar,
  Flame,
  CheckCircle2,
  Lock,
  MessageSquare,
  Sparkles,
  ChevronRight,
  Info,
  Camera,
  Upload,
  Trash2,
  Image as ImageIcon,
  Maximize2
} from 'lucide-react';
import { Venue, Court, TimeSlot, Review } from '../types';
import { fetchSlots, fetchVenueDetails, addReview } from '../lib/api';
import { BookingCalendar } from './BookingCalendar';
import { VenueRealtimeChat } from './VenueRealtimeChat';

interface VenueDetailsModalProps {
  venue: Venue;
  onClose: () => void;
  onLockAndProceed: (venue: Venue, court: Court, slot: TimeSlot) => void;
  currentUserId: string;
  currentUserName: string;
}

export const VenueDetailsModal: React.FC<VenueDetailsModalProps> = ({
  venue,
  onClose,
  onLockAndProceed,
  currentUserId,
  currentUserName,
}) => {
  const [courts, setCourts] = useState<Court[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [selectedCourt, setSelectedCourt] = useState<Court | null>(null);
  
  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState<boolean>(false);
  const [activePhoto, setActivePhoto] = useState<string>(venue.photos[0] || '');

  // Review Form state
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [attachedPhotos, setAttachedPhotos] = useState<string[]>([]);
  const [selectedLightboxPhoto, setSelectedLightboxPhoto] = useState<string | null>(null);
  const [submittingReview, setSubmittingReview] = useState(false);

  const sampleCourtPhotos = [
    'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=800&q=80',
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files: File[] = Array.from(e.target.files);
    const remainingSlots = 3 - attachedPhotos.length;
    if (remainingSlots <= 0) return;

    const filesToProcess = files.slice(0, remainingSlots);
    filesToProcess.forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        if (uploadEvent.target?.result) {
          setAttachedPhotos((prev) => {
            if (prev.length >= 3) return prev;
            return [...prev, uploadEvent.target!.result as string];
          });
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemovePhoto = (index: number) => {
    setAttachedPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddPresetPhoto = (url: string) => {
    if (attachedPhotos.length >= 3) return;
    if (attachedPhotos.includes(url)) return;
    setAttachedPhotos((prev) => [...prev, url]);
  };

  useEffect(() => {
    async function loadDetails() {
      try {
        const data = await fetchVenueDetails(venue.id);
        if (data.courts && data.courts.length) {
          setCourts(data.courts);
          setSelectedCourt(data.courts[0]);
        }
        if (data.reviews) {
          setReviews(data.reviews);
        }
      } catch (err) {
        console.error('Error loading venue details:', err);
      }
    }
    loadDetails();
  }, [venue.id]);

  useEffect(() => {
    if (!selectedCourt) return;

    async function loadCourtSlots() {
      setLoadingSlots(true);
      try {
        const data = await fetchSlots(venue.id, selectedCourt!.id, selectedDate);
        if (data.slots) {
          setSlots(data.slots);
        }
      } catch (err) {
        console.error('Error loading slots:', err);
      } finally {
        setLoadingSlots(false);
      }
    }

    loadCourtSlots();
  }, [venue.id, selectedCourt, selectedDate]);

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setSubmittingReview(true);
    try {
      const res = await addReview({
        venueId: venue.id,
        userId: currentUserId,
        userName: currentUserName,
        rating,
        comment,
        photos: attachedPhotos,
      });

      if (res.success && res.review) {
        setReviews([res.review, ...reviews]);
        setComment('');
        setAttachedPhotos([]);
        setShowReviewForm(false);
      }
    } catch (err) {
      console.error('Error adding review:', err);
    } finally {
      setSubmittingReview(false);
    }
  };

  const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 text-slate-900 rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl my-8 relative flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-white/90 sticky top-0 z-20 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span className="bg-indigo-50 text-indigo-700 font-bold px-2.5 py-1 rounded-full text-xs border border-indigo-200">
              Patna Venue
            </span>
            <span className="text-slate-500 text-xs hidden sm:inline">• {venue.areaName}</span>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-6 flex-1 text-slate-800">
          {/* Main Photo Gallery */}
          <div className="space-y-3">
            <div className="aspect-[21/9] sm:aspect-[2/1] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 relative">
              <img
                src={activePhoto || venue.photos[0]}
                alt={venue.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-white font-display">
                    {venue.name}
                  </h2>
                  <p className="text-xs text-slate-200 flex items-center gap-1.5 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    <span>{venue.address}</span>
                  </p>
                </div>
                <div className="bg-amber-500 text-slate-950 px-3 py-1 rounded-xl text-xs font-black flex items-center gap-1 shadow-md shrink-0">
                  <Star className="w-4 h-4 fill-slate-950" />
                  <span>{venue.rating}</span>
                </div>
              </div>
            </div>

            {/* Thumbnail Gallery */}
            {venue.photos.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {venue.photos.map((photo, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActivePhoto(photo)}
                    className={`w-20 h-14 rounded-xl overflow-hidden border-2 transition shrink-0 ${
                      activePhoto === photo ? 'border-indigo-600 ring-2 ring-indigo-200' : 'border-slate-200 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={photo} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Quick Info Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Timings</span>
              <span className="font-semibold text-slate-900 flex items-center gap-1 mt-0.5">
                <Clock className="w-3.5 h-3.5 text-indigo-600" />
                {venue.timing}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Contact</span>
              <span className="font-semibold text-slate-900 flex items-center gap-1 mt-0.5">
                <Phone className="w-3.5 h-3.5 text-indigo-600" />
                {venue.contactPhone}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Landmark</span>
              <span className="font-semibold text-slate-900 truncate block mt-0.5">
                {venue.landmark}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Cancellation</span>
              <span className="font-semibold text-indigo-600 truncate block mt-0.5">
                Flexible terms
              </span>
            </div>
          </div>

          {/* Facilities */}
          <div>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Available Amenities & Facilities
            </h3>
            <div className="flex flex-wrap gap-2">
              {venue.facilities.map((fac, idx) => (
                <span
                  key={idx}
                  className="bg-slate-100 text-slate-700 border border-slate-200 px-3 py-1 rounded-xl text-xs font-medium flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />
                  <span>{fac}</span>
                </span>
              ))}
            </div>
          </div>

          {/* REALTIME FIREBASE MESSAGING WITH VENUE OWNER */}
          <VenueRealtimeChat
            venueId={venue.id}
            venueName={venue.name}
            currentUserId={currentUserId}
            currentUserName={currentUserName}
            currentUserRole="PLAYER"
          />

          {/* COURT SELECTION & REAL-TIME TIME SLOTS GRID */}
          <div className="bg-slate-50 border border-slate-200 rounded-3xl p-4 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
                  <span>Select Court & Slot</span>
                  <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] px-2 py-0.5 rounded-full font-bold">
                    Real-time Lock
                  </span>
                </h3>
                <p className="text-xs text-slate-500">
                  Tap an available time slot to reserve it instantly for 5 minutes.
                </p>
              </div>

              {/* Interactive Calendar Date Picker */}
              <BookingCalendar
                selectedDate={selectedDate}
                onSelectDate={(newDate) => setSelectedDate(newDate)}
                minDate={todayStr}
              />
            </div>

            {/* Courts Tabs */}
            {courts.length > 0 ? (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {courts.map((court) => (
                  <button
                    key={court.id}
                    onClick={() => setSelectedCourt(court)}
                    className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition flex flex-col items-start gap-1 border shrink-0 ${
                      selectedCourt?.id === court.id
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <span>{court.name}</span>
                    <span className="text-[10px] opacity-80 font-normal">
                      {court.sportName} • {court.surfaceType} • {court.isIndoor ? 'Indoor' : 'Outdoor'}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="p-4 bg-white rounded-xl text-xs text-slate-500 border border-slate-200">Loading courts...</div>
            )}

            {/* Time Slot Status Legend */}
            <div className="flex items-center gap-4 text-[11px] text-slate-500 pt-2">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-indigo-600" />
                <span>Available</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-amber-500 animate-pulse" />
                <span>Locked (5 min)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-slate-300" />
                <span>Booked</span>
              </div>
              <div className="flex items-center gap-1.5 ml-auto text-amber-600 font-semibold">
                <Flame className="w-3.5 h-3.5 text-amber-500" />
                <span>Last-Minute Discount</span>
              </div>
            </div>

            {/* Time Slots Grid */}
            {loadingSlots ? (
              <div className="py-12 text-center text-slate-500 text-xs">
                Checking Patna court real-time availability...
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 pt-2">
                {slots.map((slot) => {
                  const isAvailable = slot.status === 'AVAILABLE';
                  const isHeld = slot.status === 'HELD';
                  const isConfirmed = slot.status === 'CONFIRMED' || slot.status === 'BLOCKED';

                  return (
                    <button
                      key={slot.id}
                      disabled={!isAvailable}
                      onClick={() => selectedCourt && onLockAndProceed(venue, selectedCourt, slot)}
                      className={`p-3 rounded-2xl text-left border transition-all relative flex flex-col justify-between h-20 ${
                        isAvailable
                          ? 'bg-white hover:bg-indigo-50/50 border-slate-200 hover:border-indigo-400 active:scale-95 text-slate-900 cursor-pointer shadow-xs group'
                          : isHeld
                          ? 'bg-amber-50 border-amber-200 text-amber-800 cursor-not-allowed opacity-80'
                          : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="font-bold text-xs sm:text-sm font-mono">
                          {slot.startTime} - {slot.endTime}
                        </span>
                        {isAvailable && (
                          <ChevronRight className="w-4 h-4 text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                        )}
                        {isHeld && <Lock className="w-3.5 h-3.5 text-amber-500 animate-pulse" />}
                        {isConfirmed && <span className="text-[10px] font-bold uppercase text-slate-400">Booked</span>}
                      </div>

                      <div className="flex items-center justify-between w-full mt-1">
                        <div>
                          {slot.isLastMinute ? (
                            <div className="flex items-center gap-1">
                              <span className="text-xs font-black text-amber-600">₹{slot.price}</span>
                              <span className="text-[10px] text-slate-400 line-through">
                                ₹{selectedCourt?.hourlyPrice}
                              </span>
                            </div>
                          ) : (
                            <span className={`text-xs font-bold ${isAvailable ? 'text-indigo-600' : 'text-slate-400'}`}>
                              ₹{slot.price}
                            </span>
                          )}
                        </div>

                        {slot.isLastMinute && isAvailable && (
                          <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded font-extrabold border border-amber-200">
                            DEAL
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Verified User Reviews Section */}
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 font-display flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-indigo-600" />
                  <span>Verified Player Reviews</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Only players with completed court bookings in Patna can post verified reviews.
                </p>
              </div>

              <button
                onClick={() => setShowReviewForm(!showReviewForm)}
                className="text-xs text-indigo-600 hover:text-indigo-700 font-bold underline"
              >
                {showReviewForm ? 'Cancel' : '+ Write Review'}
              </button>
            </div>

            {/* Write Review Form */}
            {showReviewForm && (
              <form onSubmit={handleAddReview} className="bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-700">Your Overall Rating:</span>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          className="text-amber-400 hover:scale-110 transition cursor-pointer"
                        >
                          <Star className={`w-5 h-5 ${rating >= star ? 'fill-amber-400' : 'text-slate-300'}`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                    Verified Booking Review
                  </span>
                </div>

                <textarea
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share details of your experience (court surface condition, lighting, ventilation, amenities, staff behaviour)..."
                  className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs text-slate-800 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
                  required
                />

                {/* Photo Attachments Section (Max 3 Photos) */}
                <div className="space-y-2.5 bg-white p-3 rounded-xl border border-slate-200/80">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Camera className="w-4 h-4 text-indigo-600" />
                      <span className="text-xs font-bold text-slate-800">Attach Court / Venue Photos</span>
                      <span className="text-[11px] text-slate-400 font-normal">(Up to 3 photos)</span>
                    </div>
                    <span className="text-[11px] font-mono font-bold text-indigo-600">
                      {attachedPhotos.length} / 3 selected
                    </span>
                  </div>

                  {/* Upload Trigger & Thumbnail Previews */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    {/* File Upload Button */}
                    {attachedPhotos.length < 3 && (
                      <label className="flex flex-col items-center justify-center w-20 h-20 bg-slate-50 border-2 border-dashed border-slate-300 hover:border-indigo-500 hover:bg-indigo-50/50 rounded-xl cursor-pointer transition group">
                        <Upload className="w-5 h-5 text-slate-400 group-hover:text-indigo-600 mb-1" />
                        <span className="text-[10px] font-bold text-slate-600 group-hover:text-indigo-600">Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleFileUpload}
                          disabled={attachedPhotos.length >= 3}
                          className="hidden"
                        />
                      </label>
                    )}

                    {/* Thumbnail Previews */}
                    {attachedPhotos.map((photo, index) => (
                      <div key={index} className="relative w-20 h-20 rounded-xl overflow-hidden border border-slate-200 shadow-xs group">
                        <img
                          src={photo}
                          alt={`Uploaded court photo ${index + 1}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(index)}
                          className="absolute top-1 right-1 bg-slate-900/80 hover:bg-rose-600 text-white p-1 rounded-full backdrop-blur-xs transition"
                          title="Remove photo"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Preset Quick Add Photos for Testing */}
                  {attachedPhotos.length < 3 && (
                    <div className="pt-2 border-t border-slate-100">
                      <span className="text-[10px] text-slate-400 font-semibold block mb-1.5">
                        Or add sample court photos:
                      </span>
                      <div className="flex gap-2">
                        {sampleCourtPhotos.map((url, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleAddPresetPhoto(url)}
                            disabled={attachedPhotos.includes(url)}
                            className={`flex items-center gap-1.5 text-[10px] px-2.5 py-1 rounded-lg border font-semibold transition ${
                              attachedPhotos.includes(url)
                                ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                                : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
                            }`}
                          >
                            <ImageIcon className="w-3 h-3" />
                            <span>Sample {idx + 1}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setShowReviewForm(false);
                      setAttachedPhotos([]);
                    }}
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-xs transition flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{submittingReview ? 'Posting...' : 'Post Verified Review'}</span>
                  </button>
                </div>
              </form>
            )}

            {/* Reviews List */}
            <div className="space-y-3">
              {reviews.map((rev) => (
                <div key={rev.id} className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-slate-900">{rev.userName}</span>
                      {rev.verifiedBookingId && (
                        <span className="text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.2 rounded-full font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          <span>Verified Player</span>
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 text-amber-600 text-xs font-bold">
                      <Star className="w-3.5 h-3.5 fill-amber-400" />
                      <span>{rev.rating}.0</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed">{rev.comment}</p>

                  {/* Display Attached Court / Venue Photos */}
                  {rev.photos && rev.photos.length > 0 && (
                    <div className="pt-1">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5 flex items-center gap-1">
                        <Camera className="w-3 h-3 text-indigo-600" />
                        <span>Attached Player Photos ({rev.photos.length})</span>
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {rev.photos.map((p, pIdx) => (
                          <button
                            key={pIdx}
                            onClick={() => setSelectedLightboxPhoto(p)}
                            className="relative w-20 h-20 rounded-xl overflow-hidden border border-slate-200 hover:border-indigo-500 transition group cursor-pointer shadow-2xs"
                          >
                            <img
                              src={p}
                              alt={`Review attachment ${pIdx + 1}`}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute inset-0 bg-slate-900/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                              <Maximize2 className="w-4 h-4 text-white drop-shadow-md" />
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <span className="text-[10px] text-slate-400 block pt-0.5">{rev.createdAt}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox Modal for Enlarged Review Photo Preview */}
      {selectedLightboxPhoto && (
        <div className="fixed inset-0 z-60 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="relative max-w-3xl w-full max-h-[85vh] bg-slate-900 rounded-3xl overflow-hidden border border-slate-800 shadow-2xl flex flex-col items-center justify-center p-2">
            <button
              onClick={() => setSelectedLightboxPhoto(null)}
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-slate-800/80 hover:bg-slate-700 text-white flex items-center justify-center transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={selectedLightboxPhoto}
              alt="Enlarged review photo"
              referrerPolicy="no-referrer"
              className="max-w-full max-h-[80vh] object-contain rounded-2xl"
            />
          </div>
        </div>
      )}
    </div>
  );
};
