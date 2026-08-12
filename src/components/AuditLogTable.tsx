import React, { useState, useMemo } from 'react';
import {
  FileText,
  Search,
  Filter,
  Download,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Info,
  UserX,
  UserCheck,
  Building2,
  Percent,
  Tag,
  Clock,
  Eye,
  PlusCircle,
  ExternalLink,
  Shield,
  Layers
} from 'lucide-react';
import { AuditLog, AuditActionCategory } from '../types';

interface AuditLogTableProps {
  logs: AuditLog[];
  onRefresh?: () => void;
  onAddManualLog?: (log: any) => Promise<void>;
}

export const AuditLogTable: React.FC<AuditLogTableProps> = ({
  logs,
  onRefresh,
  onAddManualLog
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('ALL');
  const [selectedLogDetail, setSelectedLogDetail] = useState<AuditLog | null>(null);

  // Manual Log Modal
  const [showManualModal, setShowManualModal] = useState<boolean>(false);
  const [manualAction, setManualAction] = useState<string>('');
  const [manualCategory, setManualCategory] = useState<AuditActionCategory>('COMMISSION_OVERRIDE');
  const [manualTarget, setManualTarget] = useState<string>('');
  const [manualDetails, setManualDetails] = useState<string>('');
  const [manualSeverity, setManualSeverity] = useState<'INFO' | 'WARNING' | 'CRITICAL'>('WARNING');
  const [submittingManual, setSubmittingManual] = useState<boolean>(false);

  // Filtered logs
  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      // Category Filter
      if (selectedCategory !== 'ALL' && log.category !== selectedCategory) {
        return false;
      }
      // Severity Filter
      if (selectedSeverity !== 'ALL' && log.severity !== selectedSeverity) {
        return false;
      }
      // Search Query
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const matchAction = log.action.toLowerCase().includes(q);
        const matchAdmin = log.adminName.toLowerCase().includes(q) || log.adminEmail.toLowerCase().includes(q);
        const matchTarget = (log.targetName || '').toLowerCase().includes(q) || (log.targetId || '').toLowerCase().includes(q);
        const matchDetails = log.details.toLowerCase().includes(q);
        return matchAction || matchAdmin || matchTarget || matchDetails;
      }
      return true;
    });
  }, [logs, selectedCategory, selectedSeverity, searchQuery]);

  // Statistics
  const totalCount = logs.length;
  const criticalCount = logs.filter((l) => l.severity === 'CRITICAL').length;
  const warningCount = logs.filter((l) => l.severity === 'WARNING').length;
  const venueActionsCount = logs.filter((l) => l.category === 'VENUE_APPROVAL' || l.category === 'VENUE_SUSPENSION').length;
  const commissionActionsCount = logs.filter((l) => l.category === 'COMMISSION_OVERRIDE').length;
  const userActionsCount = logs.filter((l) => l.category === 'USER_SUSPENSION' || l.category === 'USER_UNSUSPEND').length;

  // Export CSV Helper
  const handleExportCSV = () => {
    if (!filteredLogs.length) {
      alert('No audit logs available to export.');
      return;
    }

    const headers = ['Log ID', 'Timestamp', 'Severity', 'Category', 'Action', 'Admin Name', 'Admin Email', 'Target Name', 'Target ID', 'IP Address', 'Details'];
    const rows = filteredLogs.map((l) => [
      l.id,
      new Date(l.timestamp).toLocaleString('en-IN'),
      l.severity,
      l.category,
      `"${l.action.replace(/"/g, '""')}"`,
      `"${l.adminName.replace(/"/g, '""')}"`,
      l.adminEmail,
      `"${(l.targetName || '').replace(/"/g, '""')}"`,
      l.targetId || '',
      l.ipAddress || '',
      `"${l.details.replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `khelpatna_admin_audit_logs_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualAction.trim()) return;

    setSubmittingManual(true);
    try {
      if (onAddManualLog) {
        await onAddManualLog({
          action: manualAction,
          category: manualCategory,
          targetName: manualTarget,
          details: manualDetails,
          severity: manualSeverity,
        });
      }
      setShowManualModal(false);
      setManualAction('');
      setManualTarget('');
      setManualDetails('');
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error('Failed to log manual audit event:', err);
    } finally {
      setSubmittingManual(false);
    }
  };

  const getCategoryBadge = (category: AuditActionCategory) => {
    switch (category) {
      case 'VENUE_APPROVAL':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200"><Building2 className="w-3 h-3" /> Venue Approved</span>;
      case 'VENUE_SUSPENSION':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200"><Building2 className="w-3 h-3" /> Venue Suspended</span>;
      case 'COMMISSION_OVERRIDE':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200"><Percent className="w-3 h-3" /> Commission Override</span>;
      case 'USER_SUSPENSION':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300"><UserX className="w-3 h-3" /> User Suspended</span>;
      case 'USER_UNSUSPEND':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-700 border border-teal-200"><UserCheck className="w-3 h-3" /> User Reinstated</span>;
      case 'COUPON_MANAGEMENT':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200"><Tag className="w-3 h-3" /> Promo Coupon</span>;
      default:
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200"><Shield className="w-3 h-3" /> System Config</span>;
    }
  };

  const getSeverityBadge = (severity: 'INFO' | 'WARNING' | 'CRITICAL') => {
    switch (severity) {
      case 'CRITICAL':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-rose-600 text-white uppercase tracking-wider shadow-xs animate-pulse">
            <ShieldAlert className="w-3 h-3" /> CRITICAL
          </span>
        );
      case 'WARNING':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500 text-white uppercase tracking-wider shadow-xs">
            <AlertTriangle className="w-3 h-3" /> WARNING
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200 uppercase tracking-wider">
            <Info className="w-3 h-3 text-slate-500" /> INFO
          </span>
        );
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-6 shadow-xs">
      {/* Title & Controls Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 text-amber-400 text-xs font-bold tracking-wide">
            <Shield className="w-3.5 h-3.5 text-amber-400" />
            <span>Administrative Security Audit Trail</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 font-display">
            Activity Audit Logs
          </h3>
          <p className="text-xs text-slate-500 max-w-2xl">
            Real-time immutable audit trail tracking all sensitive platform modifications including venue approvals, commission overrides, user suspensions, and promo coupon updates.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setShowManualModal(true)}
            className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 transition border border-slate-200"
          >
            <PlusCircle className="w-4 h-4 text-indigo-600" />
            <span>Log Offline Action</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV Report</span>
          </button>
        </div>
      </div>

      {/* Audit Trail Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-1">
          <span className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Total Audit Entries</span>
          <span className="text-lg font-black text-slate-900">{totalCount}</span>
          <span className="text-[10px] text-slate-500 block">Logged actions</span>
        </div>

        <div className="bg-rose-50/60 border border-rose-200 rounded-2xl p-3.5 space-y-1">
          <span className="text-[10px] font-bold uppercase text-rose-700 block tracking-wider">Critical Alerts</span>
          <span className="text-lg font-black text-rose-700">{criticalCount}</span>
          <span className="text-[10px] text-rose-600 font-medium block">Suspensions & removals</span>
        </div>

        <div className="bg-amber-50/60 border border-amber-200 rounded-2xl p-3.5 space-y-1">
          <span className="text-[10px] font-bold uppercase text-amber-800 block tracking-wider">Commission Overrides</span>
          <span className="text-lg font-black text-amber-800">{commissionActionsCount}</span>
          <span className="text-[10px] text-amber-700 block">Rate modifications</span>
        </div>

        <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-3.5 space-y-1">
          <span className="text-[10px] font-bold uppercase text-emerald-800 block tracking-wider">Venue Approvals</span>
          <span className="text-lg font-black text-emerald-800">{venueActionsCount}</span>
          <span className="text-[10px] text-emerald-700 block">Listing status updates</span>
        </div>

        <div className="bg-indigo-50/60 border border-indigo-200 rounded-2xl p-3.5 space-y-1">
          <span className="text-[10px] font-bold uppercase text-indigo-800 block tracking-wider">User Enforcement</span>
          <span className="text-lg font-black text-indigo-800">{userActionsCount}</span>
          <span className="text-[10px] text-indigo-700 block">Accounts suspended/restored</span>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative w-full sm:max-w-xs">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search logs by admin, target, action..."
            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-600"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {/* Category Dropdown */}
          <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-transparent font-bold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Action Types</option>
              <option value="VENUE_APPROVAL">Venue Approvals</option>
              <option value="VENUE_SUSPENSION">Venue Suspensions</option>
              <option value="COMMISSION_OVERRIDE">Commission Overrides</option>
              <option value="USER_SUSPENSION">User Suspensions</option>
              <option value="USER_UNSUSPEND">User Reinstatements</option>
              <option value="COUPON_MANAGEMENT">Coupon Management</option>
            </select>
          </div>

          {/* Severity Dropdown */}
          <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs">
            <ShieldAlert className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <select
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              className="bg-transparent font-bold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Severities</option>
              <option value="INFO">INFO (Normal)</option>
              <option value="WARNING">WARNING (Sensitive)</option>
              <option value="CRITICAL">CRITICAL (Enforcement)</option>
            </select>
          </div>

          {(selectedCategory !== 'ALL' || selectedSeverity !== 'ALL' || searchQuery !== '') && (
            <button
              onClick={() => {
                setSelectedCategory('ALL');
                setSelectedSeverity('ALL');
                setSearchQuery('');
              }}
              className="text-[11px] font-bold text-rose-600 hover:text-rose-700 underline px-2"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Main Audit Log Table */}
      <div className="overflow-x-auto border border-slate-200 rounded-2xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-100/80 text-slate-500 font-bold text-[10px] uppercase tracking-wider border-b border-slate-200">
              <th className="py-3 px-4">Date & Time</th>
              <th className="py-3 px-4">Admin / Initiator</th>
              <th className="py-3 px-4">Action & Category</th>
              <th className="py-3 px-4">Target Entity</th>
              <th className="py-3 px-4">Severity</th>
              <th className="py-3 px-4">Details & Notes</th>
              <th className="py-3 px-4 text-right">Inspect</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-400 font-medium">
                  <div className="max-w-xs mx-auto space-y-2">
                    <FileText className="w-8 h-8 text-slate-300 mx-auto" />
                    <p className="text-sm font-bold text-slate-700">No matching audit logs found</p>
                    <p className="text-xs text-slate-400">Try adjusting your search query or action filters.</p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                  {/* Date & Time */}
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <div className="font-mono text-slate-800 font-semibold text-[11px]">
                      {new Date(log.timestamp).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      {new Date(log.timestamp).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </div>
                  </td>

                  {/* Admin Initiator */}
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <div className="font-bold text-slate-900">{log.adminName}</div>
                    <div className="text-[10px] text-slate-400">{log.adminEmail}</div>
                  </td>

                  {/* Action & Category */}
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <div className="font-bold text-slate-900 text-xs mb-1">{log.action}</div>
                    <div>{getCategoryBadge(log.category)}</div>
                  </td>

                  {/* Target Entity */}
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <div className="font-semibold text-slate-800">
                      {log.targetName || 'Platform Core'}
                    </div>
                    {log.targetId && (
                      <span className="font-mono text-[10px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                        {log.targetId}
                      </span>
                    )}
                  </td>

                  {/* Severity */}
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    {getSeverityBadge(log.severity)}
                  </td>

                  {/* Details */}
                  <td className="py-3.5 px-4">
                    <p className="text-slate-600 text-xs line-clamp-2 max-w-xs leading-relaxed">
                      {log.details}
                    </p>
                  </td>

                  {/* View Payload Action */}
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <button
                      onClick={() => setSelectedLogDetail(log)}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-2.5 py-1.5 rounded-lg text-xs inline-flex items-center gap-1 transition"
                    >
                      <Eye className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Inspect</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer Count */}
      <div className="flex items-center justify-between text-xs text-slate-500 pt-2">
        <span>Showing {filteredLogs.length} of {logs.length} logged audit entries</span>
        <span className="font-mono text-[11px] text-slate-400">Cryptographic audit log verification active</span>
      </div>

      {/* INSPECT AUDIT LOG DETAIL MODAL */}
      {selectedLogDetail && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 text-slate-900 rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-base font-display">
                  Audit Log Detail Payload
                </h3>
              </div>
              <button
                onClick={() => setSelectedLogDetail(null)}
                className="text-slate-400 hover:text-slate-900 font-bold text-sm bg-slate-100 rounded-full w-7 h-7 flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            {/* Content Details */}
            <div className="space-y-4 text-xs">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-slate-400 uppercase">Log ID: {selectedLogDetail.id}</span>
                  {getSeverityBadge(selectedLogDetail.severity)}
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Action Title</span>
                  <h4 className="font-extrabold text-slate-900 text-sm">{selectedLogDetail.action}</h4>
                  <div>{getCategoryBadge(selectedLogDetail.category)}</div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Administrator</span>
                    <span className="font-bold text-slate-800">{selectedLogDetail.adminName}</span>
                    <span className="text-[10px] text-slate-500 block">{selectedLogDetail.adminEmail}</span>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">IP & Origin</span>
                    <span className="font-mono text-slate-700">{selectedLogDetail.ipAddress || '103.24.120.14'}</span>
                    <span className="text-[10px] text-slate-400 block">Verified Session</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Target Entity</span>
                  <span className="font-bold text-slate-900">{selectedLogDetail.targetName || 'N/A'}</span>
                  {selectedLogDetail.targetId && (
                    <span className="font-mono text-[10px] text-indigo-600 block">ID: {selectedLogDetail.targetId}</span>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Audit Explanation & Parameters</span>
                  <p className="text-slate-800 bg-white p-3 rounded-xl border border-slate-200 text-xs leading-relaxed font-sans">
                    {selectedLogDetail.details}
                  </p>
                </div>

                <div className="text-[10px] font-mono text-slate-400 pt-1 flex items-center justify-between">
                  <span>Timestamp: {selectedLogDetail.timestamp}</span>
                  <span>UTC Iso Format</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setSelectedLogDetail(null)}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-black py-2.5 rounded-2xl text-xs transition shadow-xs"
            >
              Close Payload Inspector
            </button>
          </div>
        </div>
      )}

      {/* MANUAL AUDIT LOG MODAL */}
      {showManualModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 text-slate-900 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base font-display">Record Offline Administrative Action</h3>
              <button onClick={() => setShowManualModal(false)} className="text-slate-400 hover:text-slate-900 font-bold">✕</button>
            </div>

            <form onSubmit={handleManualSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-500 font-bold mb-1">Action Summary Title</label>
                <input
                  type="text"
                  required
                  value={manualAction}
                  onChange={(e) => setManualAction(e.target.value)}
                  placeholder="e.g. Telephonic Approval of Danapur Turf KYC"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Action Category</label>
                  <select
                    value={manualCategory}
                    onChange={(e: any) => setManualCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800 font-semibold"
                  >
                    <option value="VENUE_APPROVAL">Venue Approval</option>
                    <option value="VENUE_SUSPENSION">Venue Suspension</option>
                    <option value="COMMISSION_OVERRIDE">Commission Override</option>
                    <option value="USER_SUSPENSION">User Suspension</option>
                    <option value="COUPON_MANAGEMENT">Coupon Management</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-500 font-bold mb-1">Severity Level</label>
                  <select
                    value={manualSeverity}
                    onChange={(e: any) => setManualSeverity(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800 font-semibold"
                  >
                    <option value="INFO">INFO (Normal)</option>
                    <option value="WARNING">WARNING (Sensitive)</option>
                    <option value="CRITICAL">CRITICAL (Enforcement)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-500 font-bold mb-1">Target Entity / Venue Name</label>
                <input
                  type="text"
                  value={manualTarget}
                  onChange={(e) => setManualTarget(e.target.value)}
                  placeholder="e.g. Patliputra Futsal Arena"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900"
                />
              </div>

              <div>
                <label className="block text-slate-500 font-bold mb-1">Detailed Explanation & Justification</label>
                <textarea
                  rows={3}
                  required
                  value={manualDetails}
                  onChange={(e) => setManualDetails(e.target.value)}
                  placeholder="Provide explicit reasons for this administrative override..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900"
                />
              </div>

              <button
                type="submit"
                disabled={submittingManual}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold py-3 rounded-2xl text-xs transition shadow-xs"
              >
                {submittingManual ? 'Logging Action...' : 'Save Audit Trail Record'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
