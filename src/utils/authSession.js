import { signOut } from 'firebase/auth';
import { auth } from '../firebase';

export const SESSION_DURATION = 15 * 60 * 1000; // 15 minutes
export const LOVE_SECRET = 'MocoSecretLove2025';

export async function sha256(message) {
  const encoder = new TextEncoder();
  const data = encoder.encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function initializeSession(userId) {
  const now = Date.now();
  const sessionExpiry = now + SESSION_DURATION;
  localStorage.setItem('loggedInUserId', userId);
  localStorage.setItem('sessionExpiry', String(sessionExpiry));
  localStorage.setItem('lastActivityTime', String(now));
}

export function isSessionValid(expectedUid = null) {
  const userId = localStorage.getItem('loggedInUserId');
  const sessionExpiry = localStorage.getItem('sessionExpiry');
  const lastActivity = localStorage.getItem('lastActivityTime');

  if (!userId || !sessionExpiry) return false;
  if (expectedUid && userId !== expectedUid) return false;

  const now = Date.now();
  const expiryTime = parseInt(sessionExpiry, 10);
  const lastActivityTime = parseInt(lastActivity, 10);

  if (now > expiryTime) return false;
  if (lastActivityTime && now - lastActivityTime > SESSION_DURATION) return false;

  return true;
}

export function updateActivity() {
  if (localStorage.getItem('loggedInUserId')) {
    localStorage.setItem('lastActivityTime', String(Date.now()));
  }
}

export function setupActivityListeners() {
  const events = ['mousedown', 'keydown', 'touchstart', 'scroll', 'click'];
  events.forEach((event) => document.addEventListener(event, updateActivity));
  return () => {
    events.forEach((event) => document.removeEventListener(event, updateActivity));
  };
}

export async function clearSessionAndLogout() {
  localStorage.removeItem('loggedInUserId');
  localStorage.removeItem('sessionExpiry');
  localStorage.removeItem('lastActivityTime');
  try {
    await signOut(auth);
  } catch (error) {
    console.warn('SignOut error', error);
  }
}
