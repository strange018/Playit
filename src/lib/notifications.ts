// Notification Utility & Service Worker Manager for KhelPatna

export interface AppNotification {
  id: string;
  type: 'BOOKING_REMINDER' | 'GAME_JOIN_REQUEST' | 'PAYMENT_CONFIRMATION' | 'GENERAL';
  title: string;
  body: string;
  timestamp: string;
  read: boolean;
  data?: any;
}

let swRegistration: ServiceWorkerRegistration | null = null;
const NOTIFICATION_STORAGE_KEY = 'khelpatna_notifications_history';

// Register Service Worker
export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if ('serviceWorker' in navigator) {
    try {
      const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
      swRegistration = reg;
      console.log('KhelPatna Service Worker registered with scope:', reg.scope);
      return reg;
    } catch (err) {
      console.warn('Service Worker registration failed or restricted in context:', err);
      return null;
    }
  }
  return null;
}

// Check Notification Permission
export function getNotificationPermissionStatus(): NotificationPermission {
  if ('Notification' in window) {
    return Notification.permission;
  }
  return 'denied';
}

// Request Notification Permission
export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) {
    console.warn('This browser does not support desktop notifications.');
    return 'denied';
  }

  try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      await registerServiceWorker();
    }
    return permission;
  } catch (err) {
    console.warn('Permission request error (likely inside restricted iframe):', err);
    return Notification.permission || 'denied';
  }
}

// Get saved notification history
export function getNotificationHistory(): AppNotification[] {
  try {
    const stored = localStorage.getItem(NOTIFICATION_STORAGE_KEY);
    return stored ? JSON.parse(stored) : getInitialDefaultNotifications();
  } catch (e) {
    return getInitialDefaultNotifications();
  }
}

// Save notification to local history
export function saveNotificationToHistory(notification: Omit<AppNotification, 'id' | 'timestamp' | 'read'>): AppNotification {
  const newNotif: AppNotification = {
    id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    timestamp: new Date().toISOString(),
    read: false,
    ...notification
  };

  const history = getNotificationHistory();
  const updated = [newNotif, ...history].slice(0, 50); // keep last 50
  try {
    localStorage.setItem(NOTIFICATION_STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to save notification history:', e);
  }

  // Dispatch custom event for real-time UI updates across components
  window.dispatchEvent(new CustomEvent('khelpatna_new_notification', { detail: newNotif }));

  return newNotif;
}

// Mark notification as read
export function markNotificationAsRead(id: string): AppNotification[] {
  const history = getNotificationHistory();
  const updated = history.map(n => n.id === id ? { ...n, read: true } : n);
  localStorage.setItem(NOTIFICATION_STORAGE_KEY, JSON.stringify(updated));
  window.dispatchEvent(new CustomEvent('khelpatna_notifications_updated'));
  return updated;
}

// Mark all as read
export function markAllNotificationsAsRead(): AppNotification[] {
  const history = getNotificationHistory();
  const updated = history.map(n => ({ ...n, read: true }));
  localStorage.setItem(NOTIFICATION_STORAGE_KEY, JSON.stringify(updated));
  window.dispatchEvent(new CustomEvent('khelpatna_notifications_updated'));
  return updated;
}

// Core Trigger Notification Function using Service Worker
export async function triggerPushNotification(
  title: string,
  body: string,
  type: 'BOOKING_REMINDER' | 'GAME_JOIN_REQUEST' | 'PAYMENT_CONFIRMATION' | 'GENERAL',
  extraData?: any
) {
  // 1. Save to history
  const savedNotif = saveNotificationToHistory({ type, title, body, data: extraData });

  // 2. Try Service Worker Notification
  if ('serviceWorker' in navigator) {
    try {
      if (!swRegistration) {
        swRegistration = await navigator.serviceWorker.getRegistration();
      }

      if (swRegistration && Notification.permission === 'granted') {
        swRegistration.showNotification(title, {
          body,
          icon: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=120&auto=format&fit=crop&q=80',
          badge: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=80&auto=format&fit=crop&q=80',
          tag: type,
          vibrate: [200, 100, 200],
          data: { type, extraData, id: savedNotif.id }
        } as any);
        return savedNotif;
      }
    } catch (e) {
      console.warn('SW showNotification failed, attempting direct Notification API:', e);
    }
  }

  // 3. Fallback to standard Notification API if available
  if ('Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(title, {
        body,
        icon: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=120&auto=format&fit=crop&q=80',
        tag: type
      });
    } catch (err) {
      console.warn('Standard Web Notification fallback error:', err);
    }
  }

  return savedNotif;
}

// Specialized Trigger Functions
export function triggerBookingReminder(venueName: string, courtName: string, slotTime: string, bookingId: string) {
  return triggerPushNotification(
    '⏰ Booking Reminder: Match Starting Soon!',
    `Your booking at ${venueName} (${courtName}) is scheduled for ${slotTime}. Get ready!`,
    'BOOKING_REMINDER',
    { venueName, courtName, slotTime, bookingId }
  );
}

export function triggerGameJoinRequest(applicantName: string, gameTitle: string, sportName: string, gameId: string) {
  return triggerPushNotification(
    '⚽ Game Join Request Received!',
    `${applicantName} requested to join your ${sportName} game "${gameTitle}". Tap to accept or view profile.`,
    'GAME_JOIN_REQUEST',
    { applicantName, gameTitle, sportName, gameId }
  );
}

export function triggerPaymentConfirmation(amount: number, bookingId: string, venueName: string) {
  return triggerPushNotification(
    '✅ Payment Confirmed!',
    `₹${amount} paid successfully for Booking #${bookingId} at ${venueName}. Instant slot locked.`,
    'PAYMENT_CONFIRMATION',
    { amount, bookingId, venueName }
  );
}

function getInitialDefaultNotifications(): AppNotification[] {
  return [
    {
      id: 'notif_default_1',
      type: 'BOOKING_REMINDER',
      title: '⏰ Upcoming Slot Reminder',
      body: 'Your Badminton Court 1 booking at Patliputra Sports Complex is tomorrow at 06:00 PM.',
      timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
      read: false
    },
    {
      id: 'notif_default_2',
      type: 'GAME_JOIN_REQUEST',
      title: '🏏 New Game Join Request',
      body: 'Amit Kumar requested to join your Sunday Turf Cricket match at Kankarbagh.',
      timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
      read: false
    },
    {
      id: 'notif_default_3',
      type: 'PAYMENT_CONFIRMATION',
      title: '✅ Payment Confirmed (₹600)',
      body: 'Slot Lock Payment of ₹600 received for Booking #KP-8921.',
      timestamp: new Date(Date.now() - 3600000 * 12).toISOString(),
      read: true
    }
  ];
}
