import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Users,
  Building2,
  DollarSign,
  TrendingUp,
  CheckCircle2,
  XCircle,
  Tag,
  PlusCircle,
  Settings,
  Sliders,
  Check,
  UserX,
  UserCheck,
  Shield,
  FileText,
  AlertTriangle,
  Activity,
  Search,
  Filter,
  Lock
} from 'lucide-react';
import {
  fetchAdminOverview,
  updateAdminSettings,
  updateVenueStatus,
  createAdminCoupon,
  fetchAuditLogs,
  updateUserStatus,
  createManualAuditLog
} from '../lib/api';
import { AuditLogTable } from './AuditLogTable';
import { User, AuditLog } from '../types';
import { SkillBadge } from './SkillBadge';

export const AdminDashboard: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Active Admin View Tab
  const [activeTab, setActiveTab] = useState<'ALL' | 'AUDIT_LOGS' | 'VENUES' | 'USERS' | 'COMMISSIONS' | 'COUPONS'>('ALL');

  // Commission Config State
  const [globalCommission, setGlobalCommission] = useState<number>(7);
  const [savingCommission, setSavingCommission] = useState<boolean>(false);

  // New Coupon Form
  const [showCouponModal, setShowCouponModal] = useState<boolean>(false);
  const [code, setCode] = useState<string>('');
  const [discountType, setDiscountType] = useState<'PERCENTAGE' | 'FIXED'>('FIXED');
  const [discountValue, setDiscountValue] = useState<number>(50);
  const [minBookingValue, setMinBookingValue] = useState<number>(300);
  const [description, setDescription] = useState<string>('');

  // User Suspension Modal State
  const [showSuspendUserModal, setShowSuspendUserModal] = useState<boolean>(false);
  const [selectedUserToSuspend, setSelectedUserToSuspend] = useState<User | null>(null);
  const [suspendReason, setSuspendReason] = useState<string>('');
  const [userSearchQuery, setUserSearchQuery] = useState<string>('');
  const [userRoleFilter, setUserRoleFilter] = useState<string>('ALL');

  // Venue Status Reason Modal
  const [showVenueReasonModal, setShowVenueReasonModal] = useState<boolean>(false);
  const [venueStatusTarget, setVenueStatusTarget] = useState<{ id: string; name: string; status: string } | null>(null);
  const [venueReason, setVenueReason] = useState<string>('');

  useEffect(() => {
    loadOverview();
  }, []);

  const loadOverview = async () => {
    setLoading(true);
    try {
      const res = await fetchAdminOverview();
      setData(res);
      if (res.settings) {
        setGlobalCommission(res.settings.globalCommissionPercent);
      }
      if (res.auditLogs) {
        setAuditLogs(res.auditLogs);
      }
    } catch (err) {
      console.error('Error loading admin overview:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefreshAuditLogs = async () => {
    try {
      const res = await fetchAuditLogs();
      if (res.auditLogs) {
        setAuditLogs(res.auditLogs);
      }
    } catch (err) {
      console.error('Error fetching audit logs:', err);
    }
  };

  const handleUpdateCommission = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCommission(true);
    try {
      const res = await updateAdminSettings({
        globalCommissionPercent: Number(globalCommission),
        adminName: 'Rajesh Kumar (Super Admin)'
      });
      if (res.success) {
        alert('Global commission rate updated successfully! Action logged to Security Audit Trail.');
        await loadOverview();
      }
    } catch (err) {
      console.error('Error updating commission:', err);
    } finally {
      setSavingCommission(false);
    }
  };

  const triggerVenueStatusChange = (venueId: string, venueName: string, status: string) => {
    setVenueStatusTarget({ id: venueId, name: venueName, status });
    setVenueReason(status === 'SUSPENDED' ? 'Violation of partner facility SLAs & maintenance standards.' : 'KYC verified & inspected.');
    setShowVenueReasonModal(true);
  };

  const confirmVenueStatusChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!venueStatusTarget) return;

    try {
      const res = await updateVenueStatus(venueStatusTarget.id, venueStatusTarget.status, venueReason);
      if (res.success) {
        alert(`Venue listing status updated to ${venueStatusTarget.status}. Logged to Security Audit Trail.`);
        setShowVenueReasonModal(false);
        setVenueStatusTarget(null);
        await loadOverview();
      }
    } catch (err) {
      console.error('Error updating venue status:', err);
    }
  };

  const triggerUserSuspension = (user: User) => {
    setSelectedUserToSuspend(user);
    setSuspendReason(user.status === 'SUSPENDED' ? 'Account reinstated after administrative review.' : 'Abusive booking holds and payment chargebacks.');
    setShowSuspendUserModal(true);
  };

  const confirmUserStatusChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserToSuspend) return;

    const targetStatus = selectedUserToSuspend.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED';

    try {
      const res = await updateUserStatus(selectedUserToSuspend.id, targetStatus, suspendReason);
      if (res.success) {
        alert(`User account ${selectedUserToSuspend.name} is now ${targetStatus}. Action logged to Security Audit Trail.`);
        setShowSuspendUserModal(false);
        setSelectedUserToSuspend(null);
        await loadOverview();
      }
    } catch (err) {
      console.error('Error updating user status:', err);
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await createAdminCoupon({
        code,
        discountType,
        discountValue,
        minBookingValue,
        description,
        adminName: 'Rajesh Kumar (Super Admin)'
      });

      if (res.success) {
        alert(`Coupon ${code} created & logged to Security Audit Trail!`);
        setShowCouponModal(false);
        setCode('');
        await loadOverview();
      }
    } catch (err) {
      console.error('Error creating coupon:', err);
    }
  };

  const handleAddManualLog = async (logData: any) => {
    try {
      await createManualAuditLog({
        ...logData,
        adminName: 'Rajesh Kumar (Super Admin)'
      });
      await handleRefreshAuditLogs();
    } catch (err) {
      console.error('Failed to add manual audit log:', err);
    }
  };

  if (loading) {
    return <div className="text-center py-16 text-slate-400 text-xs">Loading KhelPatna Security & Marketplace Controls...</div>;
  }

  // Filter Users
  const filteredUsers = (data?.users || []).filter((u: User) => {
    if (userRoleFilter !== 'ALL' && u.role !== userRoleFilter) return false;
    if (userSearchQuery.trim()) {
      const q = userSearchQuery.toLowerCase();
      return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.phone.includes(q);
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Admin Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-xl text-white">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-semibold">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
            <span>Platform Administrator Dashboard</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white font-display">
            KhelPatna Governance & Operations
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            Audit sensitive administrative actions, manage user suspensions, configure court commissions, and approve venue onboarding.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-800/80 p-1.5 rounded-2xl border border-slate-700/60 shrink-0">
          <span className="text-[10px] uppercase font-bold text-slate-400 px-2">Security Clearance</span>
          <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-black px-2.5 py-1 rounded-xl">SUPER ADMIN</span>
        </div>
      </div>

      {/* Navigation Pills bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => setActiveTab('ALL')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
            activeTab === 'ALL'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          All Admin Controls
        </button>

        <button
          onClick={() => setActiveTab('AUDIT_LOGS')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'AUDIT_LOGS'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Shield className="w-3.5 h-3.5 text-amber-400" />
          <span>Security Audit Logs ({auditLogs.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('VENUES')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'VENUES'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>Venue Approvals ({data?.pendingVenues ? `${data.pendingVenues} Pending` : 'Managed'})</span>
        </button>

        <button
          onClick={() => setActiveTab('USERS')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'USERS'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>User Account Enforcement</span>
        </button>

        <button
          onClick={() => setActiveTab('COMMISSIONS')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'COMMISSIONS'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Commission Rates</span>
        </button>

        <button
          onClick={() => setActiveTab('COUPONS')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'COUPONS'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Tag className="w-3.5 h-3.5" />
          <span>Promo Coupons</span>
        </button>
      </div>

      {/* Platform Summary Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1 shadow-xs">
          <span className="text-[10px] text-slate-500 font-bold uppercase block">Total Users</span>
          <span className="text-xl font-black text-slate-900">{data?.totalUsers}</span>
          <span className="text-[10px] text-emerald-600 font-semibold block">Patna region</span>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1 shadow-xs">
          <span className="text-[10px] text-slate-500 font-bold uppercase block">Active Venues</span>
          <span className="text-xl font-black text-slate-900">{data?.totalVenues}</span>
          <span className="text-[10px] text-amber-600 font-semibold block">{data?.pendingVenues} pending approval</span>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1 shadow-xs">
          <span className="text-[10px] text-slate-500 font-bold uppercase block">Total Bookings</span>
          <span className="text-xl font-black text-slate-900">{data?.totalBookings}</span>
          <span className="text-[10px] text-emerald-600 font-semibold block">100% verified</span>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1 shadow-xs">
          <span className="text-[10px] text-slate-500 font-bold uppercase block">Gross Booking Value</span>
          <span className="text-xl font-black text-slate-900">₹{data?.grossBookingValue}</span>
          <span className="text-[10px] text-slate-500 block">Total GMV</span>
        </div>

        <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 space-y-1 shadow-xs">
          <span className="text-[10px] text-amber-800 font-bold uppercase block">Platform Revenue</span>
          <span className="text-xl font-black text-amber-700">₹{data?.platformRevenue}</span>
          <span className="text-[10px] text-amber-700 block">Commission earnings</span>
        </div>
      </div>

      {/* SECTION 1: ACTIVITY AUDIT LOG TABLE */}
      {(activeTab === 'ALL' || activeTab === 'AUDIT_LOGS') && (
        <AuditLogTable
          logs={auditLogs}
          onRefresh={handleRefreshAuditLogs}
          onAddManualLog={handleAddManualLog}
        />
      )}

      {/* SECTION 2: USER ACCOUNT ENFORCEMENT & SUSPENSION */}
      {(activeTab === 'ALL' || activeTab === 'USERS') && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-indigo-600" />
                <h3 className="text-lg font-bold text-slate-900 font-display">User Account Enforcement & Suspensions</h3>
              </div>
              <p className="text-xs text-slate-500">
                Monitor registered players and venue owners. Suspend accounts for policy violations, fake slots, or fraudulent bookings.
              </p>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-48">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={userSearchQuery}
                  onChange={(e) => setUserSearchQuery(e.target.value)}
                  placeholder="Search user..."
                  className="w-full pl-8 pr-2 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                />
              </div>

              <select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-700 focus:outline-none"
              >
                <option value="ALL">All Roles</option>
                <option value="PLAYER">Players</option>
                <option value="VENUE_OWNER">Venue Owners</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredUsers.map((u: User) => (
              <div key={u.id} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3 relative">
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border ${
                    u.status === 'SUSPENDED'
                      ? 'bg-rose-100 text-rose-800 border-rose-300 font-extrabold'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  }`}>
                    {u.status || 'ACTIVE'}
                  </span>

                  <span className="text-[10px] font-bold text-slate-500 uppercase bg-slate-200/60 px-2 py-0.5 rounded-md">
                    {u.role}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <img
                    src={u.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${u.name}`}
                    alt={u.name}
                    className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                  />
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h4 className="font-bold text-slate-900 text-sm">{u.name}</h4>
                      {u.role === 'PLAYER' && <SkillBadge level={u.skillLevel} size="xs" />}
                    </div>
                    <p className="text-xs text-slate-500">{u.email}</p>
                    <p className="text-[10px] font-mono text-slate-400">{u.phone}</p>
                  </div>
                </div>

                {u.status === 'SUSPENDED' && u.suspendedReason && (
                  <div className="bg-rose-50 border border-rose-200 rounded-xl p-2 text-[11px] text-rose-800">
                    <span className="font-bold block">Suspension Reason:</span>
                    {u.suspendedReason}
                  </div>
                )}

                <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs">
                  <span className="text-slate-500 text-[10px]">Location: {u.area}, {u.city}</span>

                  {u.status === 'SUSPENDED' ? (
                    <button
                      onClick={() => triggerUserSuspension(u)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1 rounded-lg text-xs flex items-center gap-1 shadow-xs"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>Reinstate</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => triggerUserSuspension(u)}
                      className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold px-3 py-1 rounded-lg text-xs flex items-center gap-1"
                    >
                      <UserX className="w-3.5 h-3.5" />
                      <span>Suspend User</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 3: VENUE APPROVALS & STATUS CONTROL */}
      {(activeTab === 'ALL' || activeTab === 'VENUES') && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-indigo-600" />
              <h3 className="text-lg font-bold text-slate-900 font-display">Manage & Approve Patna Venues</h3>
            </div>
            <span className="text-xs text-slate-500 font-medium">Status & Safety Approval</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data?.venues?.map((v: any) => (
              <div key={v.id} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border ${
                    v.status === 'APPROVED'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : v.status === 'PENDING'
                      ? 'bg-amber-50 text-amber-700 border-amber-200 animate-pulse'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}>
                    {v.status}
                  </span>
                  <span className="text-xs text-slate-500">{v.areaName}, Patna</span>
                </div>

                <h4 className="font-bold text-slate-900 text-base">{v.name}</h4>
                <p className="text-xs text-slate-500">{v.address}</p>

                <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-indigo-600">Starting ₹{v.startingPrice}/hr</span>

                  <div className="flex gap-2">
                    {v.status !== 'APPROVED' && (
                      <button
                        onClick={() => triggerVenueStatusChange(v.id, v.name, 'APPROVED')}
                        className="bg-emerald-600 text-white font-bold px-3 py-1 rounded-lg text-xs hover:bg-emerald-700 shadow-xs flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Approve Listing</span>
                      </button>
                    )}
                    {v.status !== 'SUSPENDED' && (
                      <button
                        onClick={() => triggerVenueStatusChange(v.id, v.name, 'SUSPENDED')}
                        className="bg-rose-50 text-rose-700 border border-rose-200 font-bold px-3 py-1 rounded-lg text-xs hover:bg-rose-100 flex items-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Suspend</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 4: COMMISSION RATE CONFIGURATION */}
      {(activeTab === 'ALL' || activeTab === 'COMMISSIONS') && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-indigo-600" />
            <h3 className="text-lg font-bold text-slate-900 font-display">Configurable Platform Commission</h3>
          </div>

          <form onSubmit={handleUpdateCommission} className="flex flex-col sm:flex-row items-end gap-4 max-w-lg">
            <div className="flex-1 w-full">
              <label className="block text-slate-600 font-semibold text-xs mb-1">
                Global Platform Commission Percentage (%)
              </label>
              <input
                type="number"
                min={1}
                max={30}
                value={globalCommission}
                onChange={(e) => setGlobalCommission(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 font-bold text-sm focus:outline-none focus:border-indigo-600"
              />
            </div>

            <button
              type="submit"
              disabled={savingCommission}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-5 py-2.5 rounded-xl text-xs shadow-xs shrink-0"
            >
              {savingCommission ? 'Saving...' : 'Update Commission Rate'}
            </button>
          </form>
        </div>
      )}

      {/* SECTION 5: PROMO COUPON MANAGEMENT */}
      {(activeTab === 'ALL' || activeTab === 'COUPONS') && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Tag className="w-5 h-5 text-amber-500" />
              <h3 className="text-lg font-bold text-slate-900 font-display">Promotional Coupons & Offers</h3>
            </div>

            <button
              onClick={() => setShowCouponModal(true)}
              className="bg-amber-500 hover:bg-amber-600 text-white font-extrabold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-xs"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create New Coupon</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {data?.coupons?.map((c: any) => (
              <div key={c.id} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-black text-amber-700 text-sm">{c.code}</span>
                  <span className="text-[10px] text-slate-500">{c.usesCount} uses</span>
                </div>
                <p className="text-xs text-slate-700">{c.description}</p>
                <span className="text-[10px] text-slate-400 block">Min Booking: ₹{c.minBookingValue}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL: USER SUSPENSION */}
      {showSuspendUserModal && selectedUserToSuspend && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 text-slate-900 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <UserX className="w-5 h-5 text-rose-600" />
                <h3 className="font-bold text-slate-900 text-base font-display">
                  {selectedUserToSuspend.status === 'SUSPENDED' ? 'Reinstate User Account' : 'Suspend User Account'}
                </h3>
              </div>
              <button onClick={() => setShowSuspendUserModal(false)} className="text-slate-400 hover:text-slate-900 font-bold">✕</button>
            </div>

            <form onSubmit={confirmUserStatusChange} className="space-y-3 text-xs">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">User Target</span>
                <span className="font-bold text-slate-900 text-sm block">{selectedUserToSuspend.name}</span>
                <span className="text-xs text-slate-500 block">{selectedUserToSuspend.email}</span>
              </div>

              <div>
                <label className="block text-slate-500 font-bold mb-1">
                  Enforcement Justification & Audit Note
                </label>
                <textarea
                  rows={3}
                  required
                  value={suspendReason}
                  onChange={(e) => setSuspendReason(e.target.value)}
                  placeholder="Explain why this account is being suspended/reinstated..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 font-medium"
                />
              </div>

              <button
                type="submit"
                className={`w-full font-extrabold py-3 rounded-2xl text-xs transition shadow-xs ${
                  selectedUserToSuspend.status === 'SUSPENDED'
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-rose-600 hover:bg-rose-700 text-white'
                }`}
              >
                {selectedUserToSuspend.status === 'SUSPENDED' ? 'Confirm Reinstatement' : 'Confirm Account Suspension'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: VENUE STATUS CHANGE REASON */}
      {showVenueReasonModal && venueStatusTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 text-slate-900 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-base font-display">
                  Update Venue Status ({venueStatusTarget.status})
                </h3>
              </div>
              <button onClick={() => setShowVenueReasonModal(false)} className="text-slate-400 hover:text-slate-900 font-bold">✕</button>
            </div>

            <form onSubmit={confirmVenueStatusChange} className="space-y-3 text-xs">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Patna Facility Target</span>
                <span className="font-bold text-slate-900 text-sm block">{venueStatusTarget.name}</span>
              </div>

              <div>
                <label className="block text-slate-500 font-bold mb-1">
                  Status Change Justification & Audit Log Explanation
                </label>
                <textarea
                  rows={3}
                  required
                  value={venueReason}
                  onChange={(e) => setVenueReason(e.target.value)}
                  placeholder="Provide explicit reasons for this status update..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 font-medium"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-3 rounded-2xl text-xs transition shadow-xs"
              >
                Save & Log Venue Status Change
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CREATE COUPON */}
      {showCouponModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 text-slate-900 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-bold text-slate-900 text-base font-display">Create Promotional Coupon</h3>
              <button onClick={() => setShowCouponModal(false)} className="text-slate-400 hover:text-slate-900">✕</button>
            </div>

            <form onSubmit={handleCreateCoupon} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-500 font-bold mb-1">Coupon Code</label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="e.g. MONSOON100"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 font-mono font-bold uppercase"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Discount Type</label>
                  <select
                    value={discountType}
                    onChange={(e: any) => setDiscountType(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800"
                  >
                    <option value="FIXED">Fixed (₹)</option>
                    <option value="PERCENTAGE">Percentage (%)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Discount Value</label>
                  <input
                    type="number"
                    required
                    value={discountValue}
                    onChange={(e) => setDiscountValue(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-500 font-bold mb-1">Min Booking Court Price (₹)</label>
                <input
                  type="number"
                  required
                  value={minBookingValue}
                  onChange={(e) => setMinBookingValue(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900"
                />
              </div>

              <div>
                <label className="block text-slate-500 font-bold mb-1">Description</label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Flat ₹100 OFF on Football & Cricket"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-amber-500 hover:bg-amber-600 text-white font-black py-3 rounded-2xl text-xs transition shadow-xs"
              >
                Activate Coupon
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
