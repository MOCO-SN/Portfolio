
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth';

import { auth } from '../firebase';

import {
  initializeSession,
  isSessionValid,
  LOVE_SECRET,
  sha256,
} from '../utils/authSession';

import '../styles/auth.css';

export default function AuthPage() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [signInMsg, setSignInMsg] = useState(null);

  const msgTimerRef = useRef(null);

  useEffect(() => {
    document.title = 'Sign in with Google';

    let cancelled = false;

    async function checkSession() {
      const userId = localStorage.getItem('loggedInUserId');

      if (!userId || !isSessionValid(userId)) {
        return;
      }

      // Verify Firebase auth state matches session
      const hash = await sha256(userId + LOVE_SECRET);

      if (!cancelled) {
        navigate(
          `/love?uid=${encodeURIComponent(userId)}&hash=${hash}`,
          { replace: true }
        );
      }
    }

    checkSession();

    return () => {
      cancelled = true;

      if (msgTimerRef.current) {
        window.clearTimeout(msgTimerRef.current);
      }
    };
  }, [navigate]);

  const showMessage = (text, variant = 'error') => {
    if (msgTimerRef.current) {
      window.clearTimeout(msgTimerRef.current);
    }

    setSignInMsg({ text, variant });

    msgTimerRef.current = window.setTimeout(() => {
      setSignInMsg(null);
    }, 4000);
  };

  const handleGoogleSignIn = async () => {
    if (loading) return;

    setLoading(true);
    setSignInMsg(null);

    try {
      const provider = new GoogleAuthProvider();

      provider.setCustomParameters({
        prompt: 'select_account',
      });

      const result = await signInWithPopup(auth, provider);

      const user = result.user;

      if (!user || !user.uid) {
        throw new Error('Unable to retrieve Google account.');
      }

      // Initialize application session
      initializeSession(user.uid);

      // Generate secure session hash
      const hash = await sha256(user.uid + LOVE_SECRET);

      // Redirect to protected page
      navigate(
        `/love?uid=${encodeURIComponent(user.uid)}&hash=${hash}`,
        { replace: true }
      );

    } catch (error) {
      console.error('Google Sign-In Error:', error);

      switch (error.code) {
        case 'auth/popup-closed-by-user':
          showMessage('Google sign-in was cancelled.', 'info');
          break;

        case 'auth/popup-blocked':
          showMessage(
            'Popup blocked. Please allow popups and try again.'
          );
          break;

        case 'auth/network-request-failed':
          showMessage('Network error. Please check your internet.');
          break;

        case 'auth/unauthorized-domain':
          showMessage(
            'This domain is not authorized in Firebase.'
          );
          break;

        case 'auth/account-exists-with-different-credential':
          showMessage(
            'An account already exists with another sign-in method.'
          );
          break;

        default:
          showMessage(
            error.message || 'Google sign-in failed. Please try again.'
          );
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="container" id="signIn">

        <h1 className="form-title">
          Welcome back
        </h1>

        <p className="auth-description">
          Sign in securely using your Google account.
        </p>

        {signInMsg && (
          <div
            id="signInMessage"
            className={`messageDiv ${signInMsg.variant}`}
            role="alert"
          >
            {signInMsg.text}
          </div>
        )}

        <button
          className="btn google-signin-btn"
          id="googleSignIn"
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
        >
          {loading ? (
            <>
              <i className="fas fa-spinner fa-spin" />
              &nbsp; Connecting...
            </>
          ) : (
            <>
              <i className="fab fa-google" />
              &nbsp; Continue with Google
            </>
          )}
        </button>

        <div className="brand-note">
          Secure • Modern • Seamless
          <br />

          <Link className="back-home-link" to="/">
            ← Back to Portfolio
          </Link>
        </div>

      </div>
    </div>
  );
}
