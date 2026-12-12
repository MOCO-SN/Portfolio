import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { formatVisitorSummary } from './visitorFormat';

let channelReady = false;
let audioCtx = null;

export function playChime() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }

    const now = audioCtx.currentTime;
    const notes = [880, 1174.66]; // A5 -> D6 chime
    notes.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);
      gain.gain.setValueAtTime(0.001, now + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.11 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.28);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.3);
    });
  } catch {
    // ignore audio restrictions
  }
}

export async function ensureNotificationPermission() {
  if (window.electronAPI?.notifyVisitor) {
    return 'granted';
  }

  if (Capacitor.isNativePlatform()) {
    try {
      const status = await LocalNotifications.checkPermissions();
      if (status.display !== 'granted') {
        const req = await LocalNotifications.requestPermissions();
        if (req.display !== 'granted') return 'denied';
      }
      if (!channelReady) {
        await LocalNotifications.createChannel({
          id: 'visitors',
          name: 'Visitor Push Alerts',
          description: 'Instant alerts for new visitors on mocosn.in',
          importance: 4,
          visibility: 1,
          vibration: true,
        });
        channelReady = true;
      }
      return 'granted';
    } catch {
      return 'denied';
    }
  }

  if (typeof Notification !== 'undefined') {
    if (Notification.permission === 'default') {
      try {
        return await Notification.requestPermission();
      } catch {
        return 'denied';
      }
    }
    return Notification.permission;
  }

  return 'unsupported';
}

export async function sendVisitorPushNotification(visitor, { sound = true, onSelect } = {}) {
  const summary = formatVisitorSummary(visitor);
  const title = `New Visitor: ${summary.location}`;
  const body = `${summary.primaryIp} • ${summary.platform} (${summary.screen})\nISP: ${summary.isp} • ${summary.timestamp}`;

  if (sound) {
    playChime();
  }

  if (window.electronAPI?.notifyVisitor) {
    window.electronAPI.notifyVisitor({
      id: visitor.id,
      title,
      body,
      mapUrl: summary.mapUrl,
    });
    return { channel: 'electron' };
  }

  if (Capacitor.isNativePlatform()) {
    const perm = await ensureNotificationPermission();
    if (perm !== 'granted') return { channel: 'denied' };
    const notifId = Math.floor(Date.now() % 2147483000);
    await LocalNotifications.schedule({
      notifications: [
        {
          id: notifId,
          title,
          body,
          channelId: 'visitors',
          extra: {
            visitorId: visitor.id,
            mapUrl: summary.mapUrl || '',
          },
        },
      ],
    });
    return { channel: 'capacitor' };
  }

  if (typeof Notification !== 'undefined') {
    const perm = await ensureNotificationPermission();
    if (perm === 'granted') {
      const notif = new Notification(title, {
        body,
        icon: './icon.png',
        tag: visitor.id || String(Date.now()),
      });
      notif.onclick = () => {
        window.focus();
        if (onSelect) onSelect(visitor.id);
        notif.close();
      };
      return { channel: 'web' };
    }
  }

  return { channel: 'in-app' };
}

export function openExternalLink(url) {
  if (!url) return;
  if (window.electronAPI?.openExternal) {
    window.electronAPI.openExternal(url);
  } else {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}
