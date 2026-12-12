import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  clearSessionAndLogout,
  isSessionValid,
  LOVE_SECRET,
  setupActivityListeners,
  sha256,
} from '../utils/authSession';
import '../styles/love.css';

export default function LovePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [status, setStatus] = useState('verifying'); // 'verifying' | 'authorized' | 'error'
  const [errorInfo, setErrorInfo] = useState({ title: '', message: '' });
  const [loaderHidden, setLoaderHidden] = useState(false);
  const [sessionWarningTimer, setSessionWarningTimer] = useState(null);

  const uid = searchParams.get('uid');
  const hash = searchParams.get('hash');

  useEffect(() => {
    document.title = 'Moco · still us';
    let cancelled = false;
    const timeouts = [];

    async function verifyAndInit() {
      const failWith = (title, message) => {
        if (cancelled) return;
        setStatus('error');
        setErrorInfo({ title, message });
        const t = window.setTimeout(() => {
          navigate('/login', { replace: true });
        }, 3000);
        timeouts.push(t);
      };

      if (!uid || !hash) {
        failWith(
          '🔒 Unauthorized Access',
          'Please log in first to view our memories.'
        );
        return;
      }

      const expectedHash = await sha256(uid + LOVE_SECRET);
      if (hash !== expectedHash) {
        failWith(
          '⛔ Invalid Token',
          'The verification failed. Please log in again.'
        );
        return;
      }

      if (!isSessionValid(uid)) {
        failWith(
          '⏰ Session Expired',
          'Your session has ended. Please log in again.'
        );
        return;
      }

      if (cancelled) return;
      const t = window.setTimeout(() => {
        if (!cancelled) {
          setLoaderHidden(true);
          setStatus('authorized');
        }
      }, 500);
      timeouts.push(t);
    }

    verifyAndInit();

    return () => {
      cancelled = true;
      timeouts.forEach((id) => window.clearTimeout(id));
    };
  }, [uid, hash, navigate]);

  // Session monitoring + falling hearts & ice crystals when authorized
  useEffect(() => {
    if (status !== 'authorized' || !uid) return undefined;

    const cleanupListeners = setupActivityListeners();
    const spawnedNodes = new Set();
    const timers = [];

    const logoutAndRedirect = async () => {
      await clearSessionAndLogout();
      navigate('/login', { replace: true });
    };

    const sessionCheckInterval = window.setInterval(() => {
      if (!isSessionValid(uid)) {
        window.clearInterval(sessionCheckInterval);
        logoutAndRedirect();
      }
    }, 30000);

    const warningInterval = window.setInterval(() => {
      const expiry = localStorage.getItem('sessionExpiry');
      if (!expiry) return;
      const timeLeft = parseInt(expiry, 10) - Date.now();
      if (timeLeft <= 60000 && timeLeft > 0) {
        const seconds = Math.floor(timeLeft / 1000);
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        setSessionWarningTimer(`${mins}:${secs.toString().padStart(2, '0')}`);
      } else if (timeLeft <= 0) {
        setSessionWarningTimer(null);
      }
    }, 1000);

    const createFallingHeart = () => {
      const heart = document.createElement('div');
      heart.className = 'falling-heart';
      heart.innerHTML = '<i class="fas fa-heart"></i>';
      const size = Math.random() * 1.2 + 0.6;
      const duration = Math.random() * 4 + 5;
      const delay = Math.random() * 5;
      const pinkHues = ['#f9a8d4', '#f472b6', '#ec4899', '#fbcfe8', '#fda4af'];
      heart.style.fontSize = `${size}rem`;
      heart.style.left = `${Math.random() * 100}vw`;
      heart.style.animationDuration = `${duration}s`;
      heart.style.animationDelay = `${delay}s`;
      heart.style.color = pinkHues[Math.floor(Math.random() * pinkHues.length)];
      document.body.appendChild(heart);
      spawnedNodes.add(heart);

      const t = window.setTimeout(() => {
        heart.remove();
        spawnedNodes.delete(heart);
      }, (duration + delay) * 1000 + 500);
      timers.push(t);
    };

    const createIceCrystal = () => {
      const crystal = document.createElement('div');
      crystal.className = 'ice-crystal';
      const icons = ['❄', '❅', '❆', '✧', '✦'];
      crystal.innerHTML = icons[Math.floor(Math.random() * icons.length)];
      const size = Math.random() * 1.4 + 0.5;
      const duration = Math.random() * 5 + 6;
      const delay = Math.random() * 8;
      const iceColors = [
        'rgba(173, 216, 230, 0.7)',
        'rgba(200, 230, 255, 0.8)',
        'rgba(176, 224, 230, 0.6)',
        'rgba(220, 240, 255, 0.75)',
        'rgba(135, 206, 250, 0.55)',
      ];
      crystal.style.fontSize = `${size}rem`;
      crystal.style.left = `${Math.random() * 100}vw`;
      crystal.style.animationDuration = `${duration}s`;
      crystal.style.animationDelay = `${delay}s`;
      crystal.style.color = iceColors[Math.floor(Math.random() * iceColors.length)];
      document.body.appendChild(crystal);
      spawnedNodes.add(crystal);

      const t = window.setTimeout(() => {
        crystal.remove();
        spawnedNodes.delete(crystal);
      }, (duration + delay) * 1000 + 500);
      timers.push(t);
    };

    for (let i = 0; i < 8; i += 1) {
      timers.push(window.setTimeout(createFallingHeart, i * 300));
    }
    for (let i = 0; i < 6; i += 1) {
      timers.push(window.setTimeout(createIceCrystal, i * 500));
    }

    const heartInterval = window.setInterval(createFallingHeart, 1200);
    const crystalInterval = window.setInterval(createIceCrystal, 2000);

    return () => {
      cleanupListeners();
      window.clearInterval(sessionCheckInterval);
      window.clearInterval(warningInterval);
      window.clearInterval(heartInterval);
      window.clearInterval(crystalInterval);
      timers.forEach((id) => window.clearTimeout(id));
      spawnedNodes.forEach((node) => node.remove());
      spawnedNodes.clear();
    };
  }, [status, uid, navigate]);

  const handleManualLogout = async () => {
    await clearSessionAndLogout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="love-page">
      {!loaderHidden && (
        <div
          className="loading-screen"
          id="loadingScreen"
          style={{ opacity: status === 'authorized' ? 0 : 1 }}
        >
          {status === 'error' ? (
            <div className="unauthorized">
              <i
                className="fas fa-exclamation-triangle"
                style={{ fontSize: '3rem', color: '#e85d8a' }}
              />
              <h2>{errorInfo.title}</h2>
              <p>{errorInfo.message}</p>
              <p>
                Redirecting to login page in 3 seconds...
                <br />
                <Link to="/login">
                  ← Click here if not redirected
                </Link>
              </p>
            </div>
          ) : (
            <div className="loading-content">
              <div className="loading-heart">
                <i className="fas fa-heart" />
              </div>
              <h2>Verifying access 🔐</h2>
              <p>Please wait...</p>
            </div>
          )}
        </div>
      )}

      <div
        className={`main-content${status === 'authorized' ? ' visible' : ''}`}
        id="mainContent"
      >
        <div className="container">
          <div className="hero">
            <h1>
              <i className="fas fa-heart" /> Moco &amp; Us{' '}
              <i className="fas fa-heart" />
            </h1>
            <div className="sub">✨ still here, still us ✨</div>
          </div>

          <div className="sorry-card">
            <h2>
              <i className="fa-regular fa-face-sad-tear" /> Sorry my Moco{' '}
              <i className="fa-regular fa-heart" />
            </h2>
            <div className="sorry-text">
              Your boy is failed at &quot;Everything&quot; <br /> i can&apos;t
              make you feel.. &quot;Special&quot; <br /> i can&apos;t may you
              &quot;Happy&quot; <br /> A Sorry for &quot;Everything&quot;
            </div>
            <div className="sorry-meta">
              <i className="fa-regular fa-heart" /> — but Sorry....{' '}
              <i className="fa-regular fa-heart" />
            </div>
          </div>

          <div className="love-actions">
            <Link className="love-action-btn" to="/">
              ← Back to Portfolio
            </Link>
            <button
              type="button"
              className="love-action-btn"
              onClick={handleManualLogout}
            >
              Logout
            </button>
          </div>

          <footer>
            <i className="fas fa-infinity" /> Moco &nbsp;|&nbsp; Even when you
            fail, you&apos;re my favourite Moco{' '}
            <i className="fas fa-infinity" />
          </footer>
        </div>
      </div>

      {sessionWarningTimer && (
        <div id="sessionWarning" className="session-warning">
          ⚠️ Session expires in{' '}
          <span id="sessionTimer">{sessionWarningTimer}</span>
        </div>
      )}
    </div>
  );
}
