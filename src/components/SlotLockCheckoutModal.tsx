import React, { useState, useEffect } from 'react';
import {
  X,
  Lock,
  Clock,
  ShieldCheck,
  Zap,
  CheckCircle2,
  Tag,
  CreditCard,
  QrCode,
  Smartphone,
  Building,
  ArrowRight,
  Download,
  Printer,
  Sparkles,
  AlertTriangle
} from 'lucide-react';
import { Venue, Court, TimeSlot, Booking } from '../types';
import { processCheckout, validateCoupon, releaseSlot } from '../lib/api';

interface SlotLockCheckoutModalProps {
  venue: Venue;
  court: Court;
  slot: TimeSlot;
  pricingBreakdown: {
    courtPrice: number;
    platformFeePercent: number;
    platformFeeAmount: number;
    total: number;
  };
  lockDurationSeconds: number;
  onClose: () => void;
  onBookingSuccess: (booking: Booking) => void;
  currentUserId: string;
  currentUserName: string;
  currentUserEmail: string;
  currentUserPhone: string;
}

export const SlotLockCheckoutModal: React.FC<SlotLockCheckoutModalProps> = ({
  venue,
  court,
  slot,
  pricingBreakdown,
  lockDurationSeconds = 300,
  onClose,
  onBookingSuccess,
  currentUserId,
  currentUserName,
  currentUserEmail,
  currentUserPhone,
}) => {
  // Timer State
  const [timeLeft, setTimeLeft] = useState<number>(lockDurationSeconds);
  const [timerExpired, setTimerExpired] = useState<boolean>(false);

  // Form State
  const [userName, setUserName] = useState<string>(currentUserName || 'Priya Sharma');
  const [userEmail, setUserEmail] = useState<string>(currentUserEmail || 'priya@gmail.com');
  const [userPhone, setUserPhone] = useState<string>(currentUserPhone || '+91 98765 43210');

  // Coupon State
  const [couponCode, setCouponCode] = useState<string>('PATNA50');
  const [discountAmount, setDiscountAmount] = useState<number>(50); // Auto-apply PATNA50 for smooth demo!
  const [appliedCoupon, setAppliedCoupon] = useState<string>('PATNA50');
  const [couponMessage, setCouponMessage] = useState<string>('PATNA50 applied! Saved ₹50');
  const [couponError, setCouponError] = useState<string>('');
  const [validatingCoupon, setValidatingCoupon] = useState<boolean>(false);

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'CARD' | 'NETBANKING' | 'WALLET'>('UPI');
  const [upiId, setUpiId] = useState<string>('priya@okaxis');
  const [processing, setProcessing] = useState<boolean>(false);
  const [createdBooking, setCreatedBooking] = useState<Booking | null>(null);

  // Countdown timer effect
  useEffect(() => {
    if (timeLeft <= 0) {
      setTimerExpired(true);
      releaseSlot(slot.id, currentUserId);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, slot.id, currentUserId]);

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleApplyCoupon = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!couponCode.trim()) return;

    setValidatingCoupon(true);
    setCouponError('');
    setCouponMessage('');

    try {
      const res = await validateCoupon(couponCode, pricingBreakdown.courtPrice);
      if (res.success) {
        setDiscountAmount(res.discountAmount);
        setAppliedCoupon(res.coupon.code);
        setCouponMessage(`${res.coupon.code} applied! Saved ₹${res.discountAmount}`);
      } else {
        setCouponError(res.error || 'Invalid coupon code');
        setDiscountAmount(0);
        setAppliedCoupon('');
      }
    } catch (err: any) {
      setCouponError('Error validating coupon');
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleConfirmCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (timerExpired) return;

    setProcessing(true);
    try {
      const res = await processCheckout({
        slotId: slot.id,
        userId: currentUserId,
        userName,
        userEmail,
        userPhone,
        venueId: venue.id,
        courtId: court.id,
        couponCode: appliedCoupon || undefined,
        paymentMethod,
      });

      if (res.success && res.booking) {
        setCreatedBooking(res.booking);
        onBookingSuccess(res.booking);
      } else {
        alert(res.error || 'Checkout failed. Please try again.');
      }
    } catch (err) {
      console.error('Checkout error:', err);
      alert('Payment processing failed. Slot released.');
    } finally {
      setProcessing(false);
    }
  };

  const totalPayable = Math.max(0, pricingBreakdown.courtPrice + pricingBreakdown.platformFeeAmount - discountAmount);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 text-slate-900 rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl my-8 relative">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-white/90">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
            <span className="font-bold text-slate-900 text-sm font-display">Atomic Slot Lock Active</span>
          </div>

          <button
            onClick={() => {
              releaseSlot(slot.id, currentUserId);
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 5-Minute Checkout Timer Bar */}
        {!createdBooking && (
          <div className={`px-6 py-2.5 flex items-center justify-between text-xs font-bold border-b transition ${
            timerExpired ? 'bg-rose-50 text-rose-800 border-rose-200' : 'bg-amber-50 text-amber-800 border-amber-200'
          }`}>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 animate-spin" />
              <span>
                {timerExpired
                  ? 'Slot lock expired! Slot released back to public availability.'
                  : 'Time remaining to complete booking before slot auto-releases:'}
              </span>
            </div>
            <span className="font-mono text-base font-extrabold px-2.5 py-0.5 rounded bg-white border border-amber-300 shadow-xs">
              {timerExpired ? '00:00' : formatTimer(timeLeft)}
            </span>
          </div>
        )}

        {/* Modal Body */}
        <div className="p-6 space-y-6 text-slate-800">
          {/* SUCCESS TICKET VIEW */}
          {createdBooking ? (
            <div className="space-y-6 text-center py-4">
              <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200 animate-bounce">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 block">
                  Payment Verified • Razorpay
                </span>
                <h2 className="text-2xl font-black text-slate-900 font-display mt-1">
                  Booking Confirmed!
                </h2>
                <p className="text-xs text-slate-500">
                  Your court slot in Patna is secured. Digital QR pass generated below.
                </p>
              </div>

              {/* Digital Ticket Pass Card */}
              <div className="bg-slate-50 border-2 border-dashed border-emerald-300 rounded-3xl p-6 text-left space-y-4 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-emerald-600 text-white text-[10px] font-black uppercase px-3 py-1 rounded-bl-xl">
                  CONFIRMED
                </div>

                <div className="border-b border-slate-200 pb-3">
                  <span className="text-[10px] text-slate-500 font-bold uppercase block">Booking Reference ID</span>
                  <span className="text-xl font-black text-indigo-600 font-mono tracking-wider">
                    {createdBooking.id}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Venue</span>
                    <span className="font-bold text-slate-900">{createdBooking.venueName}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Court</span>
                    <span className="font-bold text-slate-900">{createdBooking.courtName}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Date & Time</span>
                    <span className="font-bold text-indigo-600">
                      {createdBooking.date} • {createdBooking.startTime} - {createdBooking.endTime}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Player</span>
                    <span className="font-bold text-slate-900">{createdBooking.userName}</span>
                  </div>
                </div>

                {/* QR Code & Total Paid */}
                <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase font-bold">Total Paid</span>
                    <span className="text-lg font-black text-slate-900">₹{createdBooking.totalAmount}</span>
                  </div>

                  <div className="flex items-center gap-3 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs">
                    <QrCode className="w-12 h-12 text-indigo-600" />
                    <div className="text-[10px] text-slate-500 leading-tight">
                      <span className="block font-bold text-slate-900">Venue QR Check-in</span>
                      <span>Show at court entrance</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 justify-center pt-2">
                <button
                  onClick={onClose}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-3 rounded-xl text-xs flex items-center gap-2 shadow-xs"
                >
                  <span>Done & View My Bookings</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : timerExpired ? (
            /* EXPIRED STATE */
            <div className="text-center py-12 space-y-4">
              <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto" />
              <h3 className="text-xl font-bold text-slate-900">Slot Reservation Timed Out</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                The 5-minute checkout timer expired to prevent holding courts indefinitely. You can select another available time slot.
              </p>
              <button
                onClick={onClose}
                className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold px-6 py-2.5 rounded-xl text-xs"
              >
                Return to Courts Grid
              </button>
            </div>
          ) : (
            /* ACTIVE CHECKOUT FORM */
            <form onSubmit={handleConfirmCheckout} className="space-y-5">
              {/* Slot Summary Banner */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider block">
                      Selected Slot Details
                    </span>
                    <h3 className="font-bold text-slate-900 text-base">{venue.name}</h3>
                    <p className="text-xs text-slate-500">{court.name} • {court.sportName}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-mono font-bold bg-white border border-slate-200 px-2.5 py-1 rounded-lg text-indigo-600 block shadow-xs">
                      {slot.date}
                    </span>
                    <span className="text-xs font-bold text-slate-900 block mt-1">
                      {slot.startTime} - {slot.endTime}
                    </span>
                  </div>
                </div>
              </div>

              {/* Player Contact Details */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Player Contact Information
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] text-slate-500 font-semibold mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 font-semibold mb-1">Phone Number</label>
                    <input
                      type="tel"
                      required
                      value={userPhone}
                      onChange={(e) => setUserPhone(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 font-semibold mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={userEmail}
                      onChange={(e) => setUserEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
                    />
                  </div>
                </div>
              </div>

              {/* Coupon Code Section */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Promotional Coupon / Discount Code
                </h4>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Enter code (e.g. PATNA50)"
                      value={couponCode}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleApplyCoupon();
                        }
                      }}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 uppercase focus:outline-none focus:border-indigo-600 font-semibold"
                    />
                  </div>
                  {appliedCoupon ? (
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedCoupon('');
                        setDiscountAmount(0);
                        setCouponMessage('');
                        setCouponError('');
                        setCouponCode('');
                      }}
                      className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold px-4 py-2 rounded-xl text-xs transition"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      disabled={validatingCoupon || !couponCode.trim()}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold px-4 py-2 rounded-xl text-xs transition disabled:opacity-50"
                    >
                      {validatingCoupon ? 'Checking...' : 'Apply'}
                    </button>
                  )}
                </div>
                {couponMessage && (
                  <p className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{couponMessage}</span>
                  </p>
                )}
                {couponError && <p className="text-xs text-rose-600 font-semibold">{couponError}</p>}
              </div>

              {/* Price Breakdown */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
                <h4 className="font-bold text-slate-900 text-xs border-b border-slate-200 pb-2">
                  Transparent Price Breakdown
                </h4>
                <div className="flex justify-between text-slate-600">
                  <span>Court Price ({court.name})</span>
                  <span>₹{pricingBreakdown.courtPrice}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Platform Service Fee ({pricingBreakdown.platformFeePercent}%)</span>
                  <span>₹{pricingBreakdown.platformFeeAmount}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Coupon Discount ({appliedCoupon})</span>
                    <span>-₹{discountAmount}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-slate-200 flex justify-between items-center text-sm font-black text-slate-900">
                  <span>Total Amount Payable</span>
                  <span className="text-lg text-indigo-600 font-bold">₹{totalPayable}</span>
                </div>
              </div>

              {/* Payment Method Selector (Indian Gateway Simulation) */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Select Payment Method (Razorpay India)
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('UPI')}
                    className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition ${
                      paymentMethod === 'UPI'
                        ? 'bg-indigo-50 border-indigo-600 text-indigo-700 shadow-xs'
                        : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Smartphone className="w-5 h-5" />
                    <span>UPI / QR</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('CARD')}
                    className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition ${
                      paymentMethod === 'CARD'
                        ? 'bg-indigo-50 border-indigo-600 text-indigo-700 shadow-xs'
                        : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <CreditCard className="w-5 h-5" />
                    <span>Cards</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('NETBANKING')}
                    className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition ${
                      paymentMethod === 'NETBANKING'
                        ? 'bg-indigo-50 border-indigo-600 text-indigo-700 shadow-xs'
                        : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Building className="w-5 h-5" />
                    <span>Net Banking</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('WALLET')}
                    className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition ${
                      paymentMethod === 'WALLET'
                        ? 'bg-indigo-50 border-indigo-600 text-indigo-700 shadow-xs'
                        : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Zap className="w-5 h-5" />
                    <span>Wallets</span>
                  </button>
                </div>

                {paymentMethod === 'UPI' && (
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-2">
                    <label className="block text-[10px] text-slate-500 font-semibold">
                      Enter GPay / PhonePe / Paytm / BHIM UPI ID:
                    </label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="username@upi"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-900 font-mono text-xs focus:outline-none focus:border-indigo-600"
                    />
                  </div>
                )}
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={processing}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-3.5 rounded-2xl text-sm flex items-center justify-center gap-2 shadow-sm transition active:scale-98"
              >
                {processing ? (
                  <span>Securing Court & Processing Razorpay...</span>
                ) : (
                  <>
                    <ShieldCheck className="w-5 h-5" />
                    <span>Pay ₹{totalPayable} & Confirm Booking</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
