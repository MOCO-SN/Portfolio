import { push, ref, set } from 'firebase/database';
import { database } from '../firebase';

function getISTTimestamp() {
  return new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
}

function getDeviceInfo() {
  return {
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    language: navigator.language,
    screenWidth: window.screen.width,
    screenHeight: window.screen.height,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    referrer: document.referrer || 'Direct',
    pageURL: window.location.href,
  };
}

async function getIP() {
  try {
    const res = await fetch('https://ipapi.co/json/');
    const data = await res.json();
    if (data.ip) return data;

    const res2 = await fetch(
      'https://ip-api.com/json/?fields=query,version,status,country,region,city,lat,lon,org,asn,timezone,currency,languages'
    );
    if (res2.ok) {
      const d = await res2.json();
      if (d.status === 'success') {
        return {
          ip: d.query,
          version: d.version,
          country_name: d.country,
          region: d.region,
          city: d.city,
          latitude: d.lat,
          longitude: d.lon,
          org: d.org,
          asn: d.asn,
          timezone: d.timezone,
          currency: d.currency,
          languages: d.languages,
        };
      }
    }
    return { ip: null, version: null };
  } catch {
    return { ip: null, version: null };
  }
}

async function getIPv6FromWebRTC() {
  return new Promise((resolve) => {
    const ips = [];
    if (typeof RTCPeerConnection === 'undefined') {
      resolve(ips);
      return;
    }
    try {
      const pc = new RTCPeerConnection({ iceServers: [] });
      pc.createDataChannel('');
      pc.createOffer().then((offer) => pc.setLocalDescription(offer)).catch(() => {});
      pc.onicecandidate = (ice) => {
        if (!ice || !ice.candidate || !ice.candidate.candidate) {
          pc.close();
          resolve(ips);
          return;
        }
        const line = ice.candidate.candidate;
        const match = line.match(/([0-9a-f]{1,}:[0-9a-f:]+)/i);
        if (match) {
          const ip = match[1];
          if (ip.split(':').length >= 3 && ip.length > 15 && !ips.includes(ip)) {
            ips.push(ip);
          }
        }
      };
      window.setTimeout(() => {
        try {
          pc.close();
        } catch {
          // ignore
        }
        resolve(ips);
      }, 1500);
    } catch {
      resolve(ips);
    }
  });
}

async function getIPv6() {
  try {
    const res = await fetch('https://ipapi.co/ipv6/');
    if (res.ok) {
      const text = await res.text();
      const ip = text.trim();
      const isIPv6 = /^[0-9a-fA-F:]+$/.test(ip) && ip.length > 15;
      if (isIPv6) {
        return ip;
      }
    }
    const webrtcIPs = await getIPv6FromWebRTC();
    return webrtcIPs.length > 0 ? webrtcIPs[0] : null;
  } catch {
    try {
      const webrtcIPs = await getIPv6FromWebRTC();
      return webrtcIPs.length > 0 ? webrtcIPs[0] : null;
    } catch {
      return null;
    }
  }
}

async function getAllIPs() {
  return new Promise((resolve) => {
    const ips = { ipv4: [], ipv6: [] };
    if (typeof RTCPeerConnection === 'undefined') {
      resolve(ips);
      return;
    }
    try {
      const pc = new RTCPeerConnection({ iceServers: [] });
      pc.createDataChannel('');
      pc.createOffer().then((offer) => pc.setLocalDescription(offer)).catch(() => {});
      pc.onicecandidate = (ice) => {
        if (!ice || !ice.candidate || !ice.candidate.candidate) {
          pc.close();
          resolve(ips);
          return;
        }
        const line = ice.candidate.candidate;
        const ipv6Match = line.match(/([0-9a-f]{1,}:[0-9a-f:]+)/i);
        const ipv4Match = line.match(/(\d+\.\d+\.\d+\.\d+)/);
        if (ipv6Match) {
          const ip = ipv6Match[1];
          if (ip.split(':').length >= 3 && ip !== 'e:3906311943' && !ips.ipv6.includes(ip)) {
            ips.ipv6.push(ip);
          }
        } else if (ipv4Match) {
          const ip = ipv4Match[1];
          if (!ips.ipv4.includes(ip)) {
            ips.ipv4.push(ip);
          }
        }
      };
      window.setTimeout(() => {
        try {
          pc.close();
        } catch {
          // ignore
        }
        resolve(ips);
      }, 1500);
    } catch {
      resolve(ips);
    }
  });
}

function requestGPS() {
  return new Promise((resolve) => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          resolve({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
          }),
        () => resolve({ latitude: null, longitude: null, accuracy: null }),
        { enableHighAccuracy: true, timeout: 10000 }
      );
    } else {
      resolve({ latitude: null, longitude: null, accuracy: null });
    }
  });
}

export async function saveClientInfo(withGPS) {
  const deviceInfo = getDeviceInfo();
  const [ipInfo, ipv6, webRTCIPs, gps] = await Promise.all([
    getIP(),
    getIPv6(),
    getAllIPs(),
    withGPS ? requestGPS() : Promise.resolve({ latitude: null, longitude: null, accuracy: null }),
  ]);

  const finalData = {
    deviceInfo,
    ipInfo,
    ipv6,
    webRTCIPs,
    gps,
    timestamp: getISTTimestamp(),
    createdAt: Date.now(),
  };

  try {
    const deviceRef = push(ref(database, 'sachinpro_visitors'));
    await set(deviceRef, finalData);
  } catch (err) {
    console.warn('Firebase visitor log error:', err);
  }
}
