import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Wallet,
  Share2,
  QrCode,
  MapPin,
  Clock,
  CheckCircle2,
  XCircle,
  Copy,
  User,
  ShieldCheck,
  Trophy,
  Gift,
  Bell,
  MessageSquare,
  Mail,
  Smartphone,
  Check,
  Plus,
  CreditCard,
  Building,
  Zap,
  ArrowUpRight,
  X,
  History,
  Sparkles
} from 'lucide-react';
import { Booking, User as UserType, SkillLevel } from '../types';
import { fetchUserBookings, cancelBooking } from '../lib/api';
import { SkillBadge } from './SkillBadge';

interface PlayerDashboardProps {
  currentUser: UserType;
  onOpenTicketModal?: (booking: Booking) => void;
  onUpdateWalletBalance?: (newBalance: number) => void;
}

export const PlayerDashboard: React.FC<PlayerDashboardProps> = ({
  currentUser,
  onOpenTicketModal,
  onUpdateWalletBalance,
}) => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'bookings' | 'wallet' | 'profile'>('bookings');
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  // Wallet Balance State
  const [walletBalance, setWalletBalance] = useState<number>(currentUser.walletBalance || 250);
  const [userSkillLevel, setUserSkillLevel] = useState<SkillLevel>(currentUser.skillLevel || 'Intermediate');

  // Top Up Modal & Payment State
  const [showTopUpModal, setShowTopUpModal] = useState<boolean>(false);
  const [topUpAmount, setTopUpAmount] = useState<number>(500);
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'CARD' | 'NETBANKING'>('UPI');
  const [upiId, setUpiId] = useState<string>('player@upi');
  const [processingTopUp, setProcessingTopUp] = useState<boolean>(false);
  const [topUpSuccessMsg, setTopUpSuccessMsg] = useState<string | null>(null);

  // Wallet Transaction Log State
  const [transactions, setTransactions] = useState<
    Array<{
      id: string;
      title: string;
      amount: number;
      date: string;
      type: 'TOP_UP' | 'REFERRAL' | 'BOOKING';
      paymentMethod?: string;
      status: string;
    }>
  >([
    {
      id: 'TXN-9021',
      title: 'Welcome Bonus Credit',
      amount: 200,
      date: '2026-08-10',
      type: 'REFERRAL',
      status: 'SUCCESS',
    },
    {
      id: 'TXN-9018',
      title: 'Sign-up Referral Bonus',
      amount: 50,
      date: '2026-08-08',
      type: 'REFERRAL',
      status: 'SUCCESS',
    },
  ]);

  // Sync with prop changes if any
  useEffect(() => {
    setWalletBalance(currentUser.walletBalance || 250);
  }, [currentUser.walletBalance]);

  // Notification Preferences State (Persisted in localStorage)
  const storageKey = `khelpatna_notif_prefs_${currentUser.id}`;
  const savedNotifs = (() => {
    try {
      const item = localStorage.getItem(storageKey);
      return item ? JSON.parse(item) : null;
    } catch {
      return null;
    }
  })();

  const [whatsappBooking, setWhatsappBooking] = useState<boolean>(savedNotifs?.whatsappBooking ?? true);
  const [whatsappInvites, setWhatsappInvites] = useState<boolean>(savedNotifs?.whatsappInvites ?? true);
  const [emailReceipts, setEmailReceipts] = useState<boolean>(savedNotifs?.emailReceipts ?? true);
  const [emailPromos, setEmailPromos] = useState<boolean>(savedNotifs?.emailPromos ?? false);
  const [saveToast, setSaveToast] = useState<boolean>(false);

  const toggleNotif = (setter: React.Dispatch<React.SetStateAction<boolean>>, currentVal: boolean) => {
    setter(!currentVal);
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2000);
  };

  useEffect(() => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          whatsappBooking,
          whatsappInvites,
          emailReceipts,
          emailPromos,
        })
      );
    } catch (e) {
      console.error('Failed to save notification settings:', e);
    }
  }, [whatsappBooking, whatsappInvites, emailReceipts, emailPromos, storageKey]);

  useEffect(() => {
    loadBookings();
  }, [currentUser.id]);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const data = await fetchUserBookings(currentUser.id);
      if (data.bookings) {
        setBookings(data.bookings);
      }
    } catch (err) {
      console.error('Error fetching bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (bookingId: string) => {
    if (!window.confirm('Are you sure you want to cancel this booking? Refund will be credited based on venue cancellation policy.')) {
      return;
    }

    try {
      const res = await cancelBooking(bookingId, currentUser.id);
      if (res.success) {
        alert('Booking cancelled. Refund initiated to original payment method.');
        loadBookings();
      }
    } catch (err) {
      console.error('Error cancelling booking:', err);
    }
  };

  const handleTopUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topUpAmount <= 0) return;

    setProcessingTopUp(true);
    setTopUpSuccessMsg(null);

    setTimeout(() => {
      const newBalance = walletBalance + topUpAmount;
      setWalletBalance(newBalance);
      if (onUpdateWalletBalance) {
        onUpdateWalletBalance(newBalance);
      }

      const newTxn = {
        id: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
        title: 'Razorpay Wallet Top-Up',
        amount: topUpAmount,
        date: new Date().toISOString().split('T')[0],
        type: 'TOP_UP' as const,
        paymentMethod: paymentMethod,
        status: 'SUCCESS',
      };

      setTransactions((prev) => [newTxn, ...prev]);
      setProcessingTopUp(false);
      setTopUpSuccessMsg(`Successfully added ₹${topUpAmount} to your KhelPatna wallet!`);
    }, 1200);
  };

  const copyReferral = () => {
    navigator.clipboard.writeText(currentUser.referralCode || 'PRIYA50PTN');
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Profile Header */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-indigo-600 flex items-center justify-center font-black text-white text-2xl font-display shadow-md shadow-indigo-100">
            {currentUser.name.charAt(0)}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 font-display">
                {currentUser.name}
              </h2>
              <span className="bg-indigo-50 text-indigo-700 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border border-indigo-200">
                Verified Player
              </span>
              <SkillBadge level={userSkillLevel} size="sm" />
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {currentUser.email} • {currentUser.phone} • {currentUser.city}
            </p>
          </div>
        </div>

        {/* Quick Stats & Wallet */}
        <div className="flex items-center gap-4 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
          <div className="pr-4 border-r border-slate-200 text-center flex flex-col items-center">
            <span className="text-[10px] text-slate-500 uppercase font-bold block">Wallet Balance</span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-lg font-black text-indigo-600">₹{walletBalance}</span>
              <button
                onClick={() => {
                  setShowTopUpModal(true);
                  setTopUpSuccessMsg(null);
                }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-xs transition active:scale-95"
              >
                <Plus className="w-3 h-3" />
                <span>Top Up</span>
              </button>
            </div>
          </div>
          <div className="text-center pl-2">
            <span className="text-[10px] text-slate-500 uppercase font-bold block">Total Bookings</span>
            <span className="text-lg font-black text-slate-900">{bookings.length}</span>
          </div>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex border-b border-slate-200 text-sm font-bold gap-6">
        <button
          onClick={() => setActiveTab('bookings')}
          className={`pb-3 flex items-center gap-2 transition ${
            activeTab === 'bookings'
              ? 'text-indigo-600 border-b-2 border-indigo-600'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>My Court Bookings</span>
        </button>

        <button
          onClick={() => setActiveTab('wallet')}
          className={`pb-3 flex items-center gap-2 transition ${
            activeTab === 'wallet'
              ? 'text-indigo-600 border-b-2 border-indigo-600'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Gift className="w-4 h-4 text-amber-500" />
          <span>Wallet & Referral Program</span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`pb-3 flex items-center gap-2 transition ${
            activeTab === 'profile'
              ? 'text-indigo-600 border-b-2 border-indigo-600'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <User className="w-4 h-4" />
          <span>Preferences & Profile</span>
        </button>
      </div>

      {/* TAB CONTENT: BOOKINGS */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-12 text-slate-500 text-xs">Loading your Patna court bookings...</div>
          ) : bookings.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center space-y-3 shadow-xs">
              <Calendar className="w-12 h-12 text-slate-400 mx-auto" />
              <h3 className="text-lg font-bold text-slate-900">No Bookings Yet</h3>
              <p className="text-xs text-slate-500">
                You haven't booked any sports courts in Patna yet. Search available slots and play!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {bookings.map((booking) => {
                const isConfirmed = booking.bookingStatus === 'CONFIRMED';
                const isCancelled = booking.bookingStatus === 'CANCELLED';

                return (
                  <div
                    key={booking.id}
                    className="bg-white border border-slate-200 rounded-3xl p-5 space-y-4 hover:border-slate-300 transition shadow-xs relative overflow-hidden"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-mono block">Booking Ref</span>
                        <span className="text-sm font-black text-indigo-600 font-mono">{booking.id}</span>
                      </div>

                      <span
                        className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full border ${
                          isConfirmed
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : isCancelled
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {booking.bookingStatus}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-bold text-slate-900 text-base">{booking.venueName}</h3>
                      <p className="text-xs text-slate-600 font-medium">{booking.courtName} • {booking.sportName}</p>

                      <div className="flex items-center gap-4 text-xs text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                          <span>{booking.date}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-indigo-600" />
                          <span>{booking.startTime} - {booking.endTime}</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-400 block uppercase">Paid Amount</span>
                        <span className="text-sm font-black text-slate-900">₹{booking.totalAmount}</span>
                      </div>

                      <div className="flex gap-2">
                        {isConfirmed && (
                          <button
                            onClick={() => handleCancel(booking.id)}
                            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-600 text-xs font-semibold transition border border-slate-200"
                          >
                            Cancel
                          </button>
                        )}
                        <div className="flex items-center gap-1 bg-indigo-50 border border-indigo-200 px-3 py-1.5 rounded-xl text-xs font-bold text-indigo-700">
                          <QrCode className="w-4 h-4" />
                          <span>Pass Active</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: WALLET & REFERRALS */}
      {activeTab === 'wallet' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Wallet & Top Up Card */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 space-y-6 shadow-md relative overflow-hidden">
              {/* Background Glow */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
                <div>
                  <div className="flex items-center gap-2">
                    <Wallet className="w-5 h-5 text-indigo-400" />
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-200">
                      KhelPatna Prepaid Wallet
                    </span>
                  </div>
                  <h3 className="text-3xl font-black text-white font-display mt-1">
                    ₹{walletBalance.toLocaleString('en-IN')}
                  </h3>
                  <p className="text-xs text-indigo-200/80 mt-1">
                    Use wallet balance for instant 1-click slot locks with zero payment failure risk.
                  </p>
                </div>

                <button
                  onClick={() => {
                    setShowTopUpModal(true);
                    setTopUpSuccessMsg(null);
                  }}
                  className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black px-5 py-3 rounded-2xl text-xs flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition active:scale-95"
                >
                  <Plus className="w-4 h-4" />
                  <span>Top Up Balance via Razorpay</span>
                </button>
              </div>

              {/* Quick Preset Top Up Options */}
              <div className="space-y-3">
                <span className="text-xs font-bold text-indigo-200 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-400" /> Quick Top-Up via Razorpay UPI / Cards
                </span>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[200, 500, 1000, 2000].map((amt) => (
                    <button
                      key={amt}
                      onClick={() => {
                        setTopUpAmount(amt);
                        setShowTopUpModal(true);
                        setTopUpSuccessMsg(null);
                      }}
                      className="bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl p-3 text-center transition group hover:border-indigo-400/50"
                    >
                      <span className="text-[10px] text-indigo-200 block">Add</span>
                      <span className="text-sm font-black text-white font-mono group-hover:text-amber-300 transition">
                        +₹{amt}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Wallet Transaction History */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-xs">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <History className="w-5 h-5 text-indigo-600" />
                  <h3 className="font-bold text-slate-900 text-base font-display">Wallet Activity History</h3>
                </div>
                <span className="text-[11px] font-bold text-slate-400">
                  {transactions.length} Transactions
                </span>
              </div>

              <div className="space-y-3">
                {transactions.map((txn) => (
                  <div
                    key={txn.id}
                    className="flex items-center justify-between bg-slate-50 border border-slate-200 p-3.5 rounded-2xl text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0 font-bold ${
                          txn.type === 'TOP_UP'
                            ? 'bg-emerald-600'
                            : txn.type === 'REFERRAL'
                            ? 'bg-amber-500'
                            : 'bg-indigo-600'
                        }`}
                      >
                        {txn.type === 'TOP_UP' ? (
                          <ArrowUpRight className="w-4 h-4" />
                        ) : (
                          <Sparkles className="w-4 h-4" />
                        )}
                      </div>

                      <div>
                        <span className="font-bold text-slate-900 block">{txn.title}</span>
                        <span className="text-[10px] text-slate-500">
                          {txn.date} • {txn.id} {txn.paymentMethod ? `via ${txn.paymentMethod}` : ''}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-sm font-black text-emerald-600 font-mono">
                        +₹{txn.amount}
                      </span>
                      <span className="block text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 mt-0.5">
                        {txn.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Referral Program Banner Column */}
          <div className="space-y-6">
            <div className="bg-amber-50/70 border border-amber-200 rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-3">
                <Gift className="w-8 h-8 text-amber-600 shrink-0" />
                <div>
                  <h3 className="text-lg font-black text-slate-900 font-display">Patna Referral Program</h3>
                  <p className="text-xs text-slate-600 mt-1">
                    Invite your friends to KhelPatna! They get ₹50 off their first booking, and you receive ₹50 wallet credit upon completion.
                  </p>
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col items-center justify-between gap-3 shadow-xs">
                <div className="text-center">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Your Unique Referral Code</span>
                  <span className="text-xl font-black text-amber-700 font-mono tracking-wider">
                    {currentUser.referralCode || 'PRIYA50PTN'}
                  </span>
                </div>

                <button
                  onClick={copyReferral}
                  className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-xs transition"
                >
                  <Copy className="w-4 h-4" />
                  <span>{copiedCode ? 'Copied Code!' : 'Copy Code'}</span>
                </button>
              </div>
            </div>

            {/* Wallet Benefits info box */}
            <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 space-y-3 text-xs text-slate-600">
              <h4 className="font-bold text-slate-900 flex items-center gap-1.5 text-sm">
                <ShieldCheck className="w-4 h-4 text-indigo-600" />
                Why use KhelPatna Wallet?
              </h4>
              <ul className="space-y-2 text-[11px] list-disc list-inside text-slate-600">
                <li>Instant 1-second checkout without waiting for bank OTP delays</li>
                <li>Guaranteed slot lock without timeout during peak booking hours</li>
                <li>Zero payment gateway processing fees on court bookings</li>
                <li>100% instant refund back to wallet on valid cancellations</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: PROFILE & PREFERENCES */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Sports Profile Card */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-xs">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <User className="w-5 h-5 text-indigo-600" />
              <h3 className="font-bold text-slate-900 text-base font-display">Sports Profile & Location</h3>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-500 font-semibold mb-1">Full Name</label>
                <input
                  type="text"
                  disabled
                  value={currentUser.name}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800 font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-500 font-semibold mb-1">Phone Number</label>
                  <input
                    type="text"
                    disabled
                    value={currentUser.phone}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 font-semibold mb-1">Email Address</label>
                  <input
                    type="text"
                    disabled
                    value={currentUser.email}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-500 font-semibold mb-1">Preferred Location</label>
                <input
                  type="text"
                  disabled
                  value={`${currentUser.area}, ${currentUser.city}`}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-700"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-slate-700 font-bold">Self-Reported Skill Level</label>
                  <SkillBadge level={userSkillLevel} size="sm" />
                </div>
                <select
                  value={userSkillLevel}
                  onChange={(e) => {
                    const newLvl = e.target.value as SkillLevel;
                    setUserSkillLevel(newLvl);
                    setSaveToast(true);
                    setTimeout(() => setSaveToast(false), 2000);
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 font-extrabold focus:outline-none focus:ring-2 focus:ring-indigo-600 transition"
                >
                  <option value="Beginner">🌱 Beginner (Level 1)</option>
                  <option value="Intermediate">🏆 Intermediate (Level 2)</option>
                  <option value="Advanced">⚡ Advanced (Level 3)</option>
                  <option value="Pro">👑 Professional (Level 4)</option>
                </select>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 flex items-center justify-between gap-3 text-xs">
                  <span className="text-slate-500 font-medium">Your Current Profile Badge:</span>
                  <SkillBadge level={userSkillLevel} size="md" />
                </div>
              </div>
            </div>
          </div>

          {/* Notification Settings Card */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-6 shadow-xs relative">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-base font-display">Notification Settings</h3>
              </div>
              {saveToast && (
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full animate-in fade-in flex items-center gap-1">
                  <Check className="w-3 h-3" /> Preferences Saved
                </span>
              )}
            </div>

            {/* WhatsApp Alerts Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <div className="w-6 h-6 rounded-lg bg-emerald-500 text-white flex items-center justify-center shrink-0">
                  <MessageSquare className="w-3.5 h-3.5" />
                </div>
                <span>WhatsApp Alerts (+91 {currentUser.phone})</span>
                <span className="bg-emerald-50 text-emerald-700 text-[10px] px-2 py-0.5 rounded-full font-bold ml-auto border border-emerald-200">
                  Active
                </span>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-4 text-xs">
                {/* Toggle 1: Booking Updates */}
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-0.5">
                    <span className="font-bold text-slate-900 block">Booking Updates & Digital Passes</span>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Receive instant WhatsApp confirmation, court venue address directions, and QR check-in passes right after booking.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleNotif(setWhatsappBooking, whatsappBooking)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      whatsappBooking ? 'bg-emerald-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                        whatsappBooking ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="border-t border-slate-200 pt-3" />

                {/* Toggle 2: Game Invitations */}
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-0.5">
                    <span className="font-bold text-slate-900 block">Game Invitations & Matchmaking</span>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Get WhatsApp alerts when local Patna players invite you to join open matches or need an extra teammate for badmintion/cricket.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleNotif(setWhatsappInvites, whatsappInvites)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      whatsappInvites ? 'bg-emerald-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                        whatsappInvites ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* Email Notifications Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
                  <Mail className="w-3.5 h-3.5" />
                </div>
                <span>Email Notifications ({currentUser.email})</span>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-4 text-xs">
                {/* Toggle 3: Email Receipts */}
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-0.5">
                    <span className="font-bold text-slate-900 block">Booking Receipts & Invoices</span>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Receive GST tax invoices and booking summary PDFs in your email inbox.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleNotif(setEmailReceipts, emailReceipts)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      emailReceipts ? 'bg-indigo-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                        emailReceipts ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="border-t border-slate-200 pt-3" />

                {/* Toggle 4: Promotional Offers */}
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-0.5">
                    <span className="font-bold text-slate-900 block">Promotional Offers & Discounts</span>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Occasional email alerts about promotional coupon codes (e.g. PATNA50) and venue tournament announcements.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleNotif(setEmailPromos, emailPromos)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      emailPromos ? 'bg-indigo-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                        emailPromos ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RAZORPAY TOP UP MODAL */}
      {showTopUpModal && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl relative overflow-hidden">
            {/* Razorpay Top Header */}
            <div className="bg-indigo-950 -mx-6 -mt-6 p-5 text-white flex items-center justify-between border-b border-indigo-800/50">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white font-black text-xs font-mono shadow-xs">
                  R
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white font-display">Razorpay Secure Checkout</h3>
                  <p className="text-[10px] text-indigo-300">256-Bit SSL Encrypted Wallet Top-Up</p>
                </div>
              </div>

              <button
                onClick={() => setShowTopUpModal(false)}
                className="text-indigo-200 hover:text-white p-1 rounded-lg hover:bg-white/10 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {topUpSuccessMsg ? (
              <div className="py-6 text-center space-y-4 animate-in zoom-in-95">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <div>
                  <h4 className="text-xl font-black text-slate-900 font-display">Top Up Successful!</h4>
                  <p className="text-xs text-slate-600 mt-1">{topUpSuccessMsg}</p>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs space-y-2">
                  <div className="flex justify-between text-slate-600">
                    <span>Added Amount:</span>
                    <span className="font-bold text-slate-900 font-mono">₹{topUpAmount}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Payment Method:</span>
                    <span className="font-bold text-slate-900 font-mono">Razorpay ({paymentMethod})</span>
                  </div>
                  <div className="flex justify-between text-slate-900 font-bold border-t border-slate-200 pt-2 text-sm">
                    <span>New Wallet Balance:</span>
                    <span className="text-indigo-600 font-black font-mono">₹{walletBalance}</span>
                  </div>
                </div>

                <button
                  onClick={() => setShowTopUpModal(false)}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-2xl text-xs shadow-md transition"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleTopUpSubmit} className="space-y-4">
                {/* Amount Selection */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Select Top-Up Amount (₹)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-2.5 text-slate-400 font-bold text-sm">₹</span>
                    <input
                      type="number"
                      min="50"
                      max="10000"
                      value={topUpAmount}
                      onChange={(e) => setTopUpAmount(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-4 py-2.5 text-slate-900 font-black text-base focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                      required
                    />
                  </div>

                  {/* Preset Amount Chips */}
                  <div className="flex gap-2 mt-2">
                    {[100, 200, 500, 1000, 2000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setTopUpAmount(amt)}
                        className={`flex-1 py-1 rounded-lg text-xs font-bold transition border ${
                          topUpAmount === amt
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        ₹{amt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Payment Method Selector */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Select Payment Method
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('UPI')}
                      className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition ${
                        paymentMethod === 'UPI'
                          ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <Smartphone className="w-4 h-4" />
                      <span>UPI / GPay</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('CARD')}
                      className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition ${
                        paymentMethod === 'CARD'
                          ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>Cards</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('NETBANKING')}
                      className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition ${
                        paymentMethod === 'NETBANKING'
                          ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <Building className="w-4 h-4" />
                      <span>NetBanking</span>
                    </button>
                  </div>
                </div>

                {/* Payment Input Details */}
                {paymentMethod === 'UPI' && (
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-500">
                      Enter UPI ID / VPA
                    </label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="e.g. mobile@upi or player@okicici"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none"
                    />
                  </div>
                )}

                {/* Razorpay Pay CTA */}
                <button
                  type="submit"
                  disabled={processingTopUp || topUpAmount <= 0}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-2xl text-xs shadow-md transition disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {processingTopUp ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Verifying Razorpay Gateway...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4 text-amber-300 fill-amber-300" />
                      <span>Proceed to Pay ₹{topUpAmount} via Razorpay</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
