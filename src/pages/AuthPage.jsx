import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { auth } from '../firebase';
import {
  initializeSession,
  isSessionValid,
  LOVE_SECRET,
  sha256,
} from '../utils/authSession';
import '../styles/auth.css';

function PasswordInput({ id, value, onChange, placeholder, autoComplete }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="input-group" style={{ position: 'relative' }}>
      <i className="fas fa-lock" />
      <input
        type={visible ? 'text' : 'password'}
        id={id}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required
        autoComplete={autoComplete}
      />
      <button
        type="button"
        className="password-toggle"
        aria-label={visible ? 'Hide password' : 'Show password'}
        onClick={() => setVisible((prev) => !prev)}
      >
        <i className={`fa-regular ${visible ? 'fa-eye' : 'fa-eye-slash'}`} />
      </button>
    </div>
  );
}

export default function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('signIn'); // 'signIn' | 'signUp'

  // Sign In fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Sign Up fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  // Message banner state
  const [signInMsg, setSignInMsg] = useState(null);
  const [signUpMsg, setSignUpMsg] = useState(null);
  const msgTimerRef = useRef(null);

  useEffect(() => {
    document.title = 'Auth | Modern Register & Login';
    let cancelled = false;

    async function checkSession() {
      if (isSessionValid()) {
        const userId = localStorage.getItem('loggedInUserId');
        const hash = await sha256(userId + LOVE_SECRET);
        if (!cancelled) {
          navigate(
            `/love?uid=${encodeURIComponent(userId)}&hash=${hash}`,
            { replace: true }
          );
        }
      }
    }

    checkSession();
    return () => {
      cancelled = true;
      if (msgTimerRef.current) window.clearTimeout(msgTimerRef.current);
    };
  }, [navigate]);

  const showTempMessage = (setter, text, variant = 'error', duration = 4000) => {
    if (msgTimerRef.current) window.clearTimeout(msgTimerRef.current);
    setter({ text, variant });
    msgTimerRef.current = window.setTimeout(() => {
      setter(null);
    }, duration);
  };

  const triggerRipple = (e) => {
    const btn = e.currentTarget;
    const ripple = document.createElement('span');
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
    ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
    ripple.style.position = 'absolute';
    ripple.style.borderRadius = '50%';
    ripple.style.backgroundColor = 'rgba(255,255,255,0.4)';
    ripple.style.pointerEvents = 'none';
    ripple.style.transform = 'scale(0)';
    ripple.style.transition = 'transform 0.5s ease, opacity 0.5s ease';
    btn.appendChild(ripple);
    window.setTimeout(() => {
      ripple.style.transform = 'scale(4)';
      ripple.style.opacity = '0';
    }, 10);
    window.setTimeout(() => {
      ripple.remove();
    }, 500);
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      showTempMessage(
        setSignInMsg,
        'Please enter both email and password',
        'error'
      );
      return;
    }

    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        trimmedEmail,
        password
      );
      const user = userCredential.user;
      initializeSession(user.uid);
      const hash = await sha256(user.uid + LOVE_SECRET);
      navigate(`/love?uid=${encodeURIComponent(user.uid)}&hash=${hash}`);
    } catch (error) {
      if (error.code === 'auth/invalid-credential') {
        showTempMessage(
          setSignInMsg,
          '❌ Incorrect email or password',
          'error'
        );
      } else {
        showTempMessage(setSignInMsg, `Login failed: ${error.message}`, 'error');
      }
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    const fName = firstName.trim();
    const lName = lastName.trim();
    const rEmail = regEmail.trim();

    if (!rEmail || !regPassword || !fName || !lName) {
      showTempMessage(setSignUpMsg, 'Please fill in all fields', 'error');
      return;
    }
    if (regPassword.length < 6) {
      showTempMessage(
        setSignUpMsg,
        'Password must be at least 6 characters',
        'error'
      );
      return;
    }

    try {
      await createUserWithEmailAndPassword(auth, rEmail, regPassword);
      showTempMessage(
        setSignUpMsg,
        `✨ Account created successfully! Welcome ${fName}!`,
        'success'
      );
      setFirstName('');
      setLastName('');
      setRegEmail('');
      setRegPassword('');
      window.setTimeout(() => {
        setMode('signIn');
        setSignUpMsg(null);
      }, 1500);
    } catch (error) {
      if (error.code === 'auth/email-already-in-use') {
        showTempMessage(
          setSignUpMsg,
          '❌ Email already exists. Try logging in.',
          'error'
        );
      } else {
        showTempMessage(
          setSignUpMsg,
          `Unable to create account. ${error.message}`,
          'error'
        );
      }
    }
  };

  const handleRecoverClick = (e) => {
    e.preventDefault();
    showTempMessage(
      setSignInMsg,
      '📧 Recovery link sent to your registered email (demo).',
      'info',
      3000
    );
  };

  return (
    <div className="auth-page">
      {mode === 'signUp' ? (
        <div className="container" id="signup">
          <h1 className="form-title">✨ Register</h1>
          <form onSubmit={handleSignUp} noValidate>
            {signUpMsg && (
              <div
                id="signUpMessage"
                className={`messageDiv ${signUpMsg.variant}`}
              >
                {signUpMsg.text}
              </div>
            )}
            <div className="input-group">
              <i className="fas fa-user" />
              <input
                type="text"
                id="fName"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="First Name"
                required
                autoComplete="given-name"
              />
            </div>
            <div className="input-group">
              <i className="fas fa-user" />
              <input
                type="text"
                id="lName"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Last Name"
                required
                autoComplete="family-name"
              />
            </div>
            <div className="input-group">
              <i className="fas fa-envelope" />
              <input
                type="email"
                id="rEmail"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="Email address"
                required
                autoComplete="email"
              />
            </div>
            <PasswordInput
              id="rPassword"
              value={regPassword}
              onChange={(e) => setRegPassword(e.target.value)}
              placeholder="Create password"
              autoComplete="new-password"
            />
            <button
              className="btn"
              id="submitSignUp"
              type="submit"
              onClick={triggerRipple}
            >
              Create account →
            </button>
          </form>
          <div className="links">
            <p>Already have an account?</p>
            <button
              id="signInButton"
              type="button"
              onClick={() => {
                setMode('signIn');
                setSignUpMsg(null);
              }}
            >
              Sign in
            </button>
          </div>
          <div className="brand-note">
            Secure • Modern
            <br />
            <Link className="back-home-link" to="/">
              ← Back to Portfolio
            </Link>
          </div>
        </div>
      ) : (
        <div className="container" id="signIn">
          <h1 className="form-title">🔐 Welcome back</h1>
          <form onSubmit={handleSignIn} noValidate>
            {signInMsg && (
              <div
                id="signInMessage"
                className={`messageDiv ${signInMsg.variant}`}
              >
                {signInMsg.text}
              </div>
            )}
            <div className="input-group">
              <i className="fas fa-envelope" />
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                required
                autoComplete="email"
              />
            </div>
            <PasswordInput
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              autoComplete="current-password"
            />
            <p className="recover">
              <a href="#recover" id="recoverLink" onClick={handleRecoverClick}>
                Forgot password?
              </a>
            </p>
            <button
              className="btn"
              id="submitSignIn"
              type="submit"
              onClick={triggerRipple}
            >
              Log in →
            </button>
          </form>
          <div className="links">
            <p>Don&apos;t have an account?</p>
            <button
              id="signUpButton"
              type="button"
              onClick={() => {
                setMode('signUp');
                setSignInMsg(null);
              }}
            >
              Create free account
            </button>
          </div>
          <div className="brand-note">
            Fast • Seamless
            <br />
            <Link className="back-home-link" to="/">
              ← Back to Portfolio
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
