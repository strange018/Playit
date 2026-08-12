import React, { useState, useEffect } from 'react';
import {
  Bell,
  CheckCheck,
  X,
  Clock,
  UserPlus,
  CreditCard,
  Radio,
  ShieldCheck,
  Sparkles,
  Zap,
  CheckCircle2,
  AlertCircle,
  Trash2,
  BellRing
} from 'lucide-react';
import {
  AppNotification,
  getNotificationHistory,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  requestNotificationPermission,
  getNotificationPermissionStatus,
  triggerBookingReminder,
  triggerGameJoinRequest,
  triggerPaymentConfirmation
} from '../lib/notifications';

interface NotificationCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationCenterModal: React.FC<NotificationCenterModalProps> = ({
  isOpen,
  onClose
}) => {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>(getNotificationPermissionStatus());
  const [filter, setFilter] = useState<'ALL' | 'UNREAD' | 'REMINDERS' | 'GAMES' | 'PAYMENTS'>('ALL');
  const [requesting, setRequesting] = useState<boolean>(false);
  const [swActive, setSwActive] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadNotifications();
      checkSwStatus();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleNewNotif = () => loadNotifications();
    const handleNotifUpdate = () => loadNotifications();

    window.addEventListener('khelpatna_new_notification', handleNewNotif);
    window.addEventListener('khelpatna_notifications_updated', handleNotifUpdate);

    return () => {
      window.removeEventListener('khelpatna_new_notification', handleNewNotif);
      window.removeEventListener('khelpatna_notifications_updated', handleNotifUpdate);
    };
  }, []);

  const loadNotifications = () => {
    setNotifications(getNotificationHistory());
    setPermissionStatus(getNotificationPermissionStatus());
  };

  const checkSwStatus = async () => {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      setSwActive(!!reg);
    }
  };

  const handleEnablePush = async () => {
    setRequesting(true);
    const status = await requestNotificationPermission();
    setPermissionStatus(status);
    setRequesting(false);
    checkSwStatus();

    if (status === 'granted') {
      showToast('Push notifications enabled successfully!');
      // Trigger welcome test push
      triggerBookingReminder('Patna Sports Arena', 'Badminton Court 1', '07:00 PM', 'KP-TEST-01');
    } else {
      showToast('Browser blocked push notifications in this context.');
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  if (!isOpen) return null;

  const unreadCount = notifications.filter(n => !n.read).length;

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'UNREAD') return !n.read;
    if (filter === 'REMINDERS') return n.type === 'BOOKING_REMINDER';
    if (filter === 'GAMES') return n.type === 'GAME_JOIN_REQUEST';
    if (filter === 'PAYMENTS') return n.type === 'PAYMENT_CONFIRMATION';
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-md relative">
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white rounded-full text-[10px] font-black flex items-center justify-center animate-pulse">
                  {unreadCount}
                </span>
              )}
            </div>
            <div>
              <h3 className="text-lg font-black font-display text-white flex items-center gap-2">
                <span>Real-time Notifications</span>
                <span className="text-[10px] bg-indigo-500/30 border border-indigo-400/40 text-indigo-200 px-2 py-0.5 rounded-full font-mono">
                  Service Worker SW
                </span>
              </h3>
              <p className="text-xs text-slate-300">
                Push alerts for booking reminders, join requests & payments
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Toast alert */}
        {toastMessage && (
          <div className="bg-emerald-600 text-white text-xs font-bold px-4 py-2 flex items-center justify-between animate-in slide-in-from-top duration-150">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              {toastMessage}
            </span>
          </div>
        )}

        {/* Service Worker Status Banner */}
        <div className="bg-slate-50 border-b border-slate-200 p-4 space-y-3 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${permissionStatus === 'granted' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
              <span className="text-slate-800">
                Browser Permission: <strong className="uppercase">{permissionStatus}</strong>
              </span>
              <span className="text-slate-400">|</span>
              <span className="text-slate-600">
                SW State: <strong className="text-indigo-600">{swActive ? 'Active' : 'Standby'}</strong>
              </span>
            </div>

            {permissionStatus !== 'granted' && (
              <button
                onClick={handleEnablePush}
                disabled={requesting}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition active:scale-95"
              >
                <BellRing className="w-3.5 h-3.5 animate-bounce" />
                <span>Enable Push Notifications</span>
              </button>
            )}
          </div>

          {/* Quick Simulation Trigger Buttons */}
          <div className="space-y-1.5 pt-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-500" />
              <span>Simulate Real-time Push Events</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
              <button
                onClick={() => {
                  triggerBookingReminder('Patliputra Sports Complex', 'Court 2', '06:30 PM', 'KP-4902');
                  showToast('Booking reminder push notification dispatched!');
                }}
                className="bg-white hover:bg-amber-50 text-slate-800 hover:text-amber-900 border border-slate-200 hover:border-amber-300 p-2 rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition text-left"
              >
                <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span className="truncate">⏰ Booking Reminder</span>
              </button>

              <button
                onClick={() => {
                  triggerGameJoinRequest('Vikram Singh', 'Sunday Night Football', 'Football', 'GM-302');
                  showToast('Game join request push notification dispatched!');
                }}
                className="bg-white hover:bg-indigo-50 text-slate-800 hover:text-indigo-900 border border-slate-200 hover:border-indigo-300 p-2 rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition text-left"
              >
                <UserPlus className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span className="truncate">⚽ Join Request</span>
              </button>

              <button
                onClick={() => {
                  triggerPaymentConfirmation(750, 'KP-9981', 'Kankarbagh Turf');
                  showToast('Payment confirmation push notification dispatched!');
                }}
                className="bg-white hover:bg-emerald-50 text-slate-800 hover:text-emerald-900 border border-slate-200 hover:border-emerald-300 p-2 rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition text-left"
              >
                <CreditCard className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="truncate">✅ Payment Confirmed</span>
              </button>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="px-5 py-2.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 shrink-0 overflow-x-auto">
          <div className="flex items-center gap-1">
            {(['ALL', 'UNREAD', 'REMINDERS', 'GAMES', 'PAYMENTS'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  filter === tab
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-200/60'
                }`}
              >
                {tab === 'ALL' && 'All'}
                {tab === 'UNREAD' && `Unread (${unreadCount})`}
                {tab === 'REMINDERS' && 'Reminders'}
                {tab === 'GAMES' && 'Game Requests'}
                {tab === 'PAYMENTS' && 'Payments'}
              </button>
            ))}
          </div>

          {unreadCount > 0 && (
            <button
              onClick={() => {
                markAllNotificationsAsRead();
                loadNotifications();
              }}
              className="text-[11px] text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 shrink-0 ml-2"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark all read</span>
            </button>
          )}
        </div>

        {/* Notification List */}
        <div className="p-4 overflow-y-auto space-y-2.5 flex-1 bg-slate-50/30">
          {filteredNotifications.length === 0 ? (
            <div className="py-12 text-center text-slate-400 space-y-2">
              <Bell className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-extrabold text-slate-700">No notifications found</p>
              <p className="text-xs text-slate-400">
                Try triggering one of the test push events above!
              </p>
            </div>
          ) : (
            filteredNotifications.map((notif) => {
              let icon = Clock;
              let iconBg = 'bg-amber-100 text-amber-800 border-amber-200';

              if (notif.type === 'GAME_JOIN_REQUEST') {
                icon = UserPlus;
                iconBg = 'bg-indigo-100 text-indigo-800 border-indigo-200';
              } else if (notif.type === 'PAYMENT_CONFIRMATION') {
                icon = CreditCard;
                iconBg = 'bg-emerald-100 text-emerald-800 border-emerald-200';
              }

              const IconComponent = icon;

              return (
                <div
                  key={notif.id}
                  onClick={() => {
                    if (!notif.read) {
                      markNotificationAsRead(notif.id);
                      loadNotifications();
                    }
                  }}
                  className={`p-3.5 rounded-2xl border transition flex items-start gap-3 cursor-pointer ${
                    notif.read
                      ? 'bg-white border-slate-200 opacity-80'
                      : 'bg-white border-indigo-200 shadow-xs ring-1 ring-indigo-500/10'
                  }`}
                >
                  <div className={`p-2 rounded-xl border shrink-0 ${iconBg}`}>
                    <IconComponent className="w-4 h-4" />
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className={`text-xs font-bold ${notif.read ? 'text-slate-800' : 'text-slate-900 font-extrabold'}`}>
                        {notif.title}
                      </h4>
                      <span className="text-[10px] text-slate-400 shrink-0 font-mono">
                        {new Date(notif.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {notif.body}
                    </p>
                  </div>

                  {!notif.read && (
                    <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0 self-center" />
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-200 bg-white text-center text-[11px] text-slate-400 font-medium shrink-0">
          Powered by Service Worker <code className="text-indigo-600 font-mono">sw.js</code> & Web Push API
        </div>
      </div>
    </div>
  );
};
