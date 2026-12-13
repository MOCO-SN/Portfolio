
import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import YZhanWeather from "yzhanweather";
import { auth } from "../firebase";

import {
  clearSessionAndLogout,
  initializeSession,
  isSessionValid,
  LOVE_SECRET,
  sha256,
} from "../utils/authSession";
import { signOut, onAuthStateChanged } from "firebase/auth";

import '../styles/love.css';


export default function LovePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const uid = searchParams.get("uid");
  const hash = searchParams.get("hash");

  const [status, setStatus] = useState("checking");
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");

  const [showMessage, setShowMessage] = useState(false);

  // --------------------------------------------------
  // Verify URL and application session
  // --------------------------------------------------

  useEffect(() => {
    let isMounted = true;
    const sakura = new YZhanWeather();

    sakura.run("sakura", {
      maxDuration: 10
    });

    return () => {
      sakura.clear();
    };

    const verifySession = async () => {
      try {
        if (!uid || !hash) {
          navigate("/login", { replace: true });
          return;
        }

        const expectedHash = await sha256(uid + LOVE_SECRET);

        if (!isMounted) return;

        const hashValid = hash === expectedHash;
        const sessionValid = isSessionValid(uid);

        if (!hashValid) {
          clearSessionAndLogout();
          navigate("/login", { replace: true });
          return;
        }

        if (hashValid && !sessionValid) {
          initializeSession(uid);
        }

        setStatus("authorized");
      } catch (error) {
        console.error("Session verification failed:", error);

        if (isMounted) {
          clearSessionAndLogout();
          navigate("/login", { replace: true });
        }
      }
    };

    verifySession();

    return () => {
      isMounted = false;
    };
  }, [uid, hash, navigate]);

  // --------------------------------------------------
  // Firebase Google profile listener
  // --------------------------------------------------

  useEffect(() => {
    if (status !== "authorized" || !uid) return;

    let isMounted = true;

    setProfileLoading(true);
    setProfileError("");

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!isMounted) return;

      try {
        if (!user || user.uid !== uid) {
          clearSessionAndLogout();
          navigate("/login", { replace: true });
          return;
        }

        // Confirm Google provider
        const googleProvider = user.providerData?.find(
          (provider) => provider.providerId === "google.com"
        );

        if (!googleProvider) {
          clearSessionAndLogout();
          navigate("/login", { replace: true });
          return;
        }

        const userProfile = {
          uid: user.uid,
          displayName: user.displayName || "Google User",
          email: user.email || "Email unavailable",
          photoURL: user.photoURL || "",
          emailVerified: user.emailVerified,
          provider: "Google",
          createdAt:
            user.metadata?.creationTime || "Unavailable",
          lastSignIn:
            user.metadata?.lastSignInTime || "Unavailable",
        };

        if (!isMounted) return;

        setProfile(userProfile);
        setProfileLoading(false);
        setProfileError("");
      } catch (error) {
        console.error("Profile loading error:", error);

        if (isMounted) {
          setProfileError("Unable to load your Google profile.");
          setProfileLoading(false);
        }
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [uid, status, navigate]);

  // --------------------------------------------------
  // Logout
  // --------------------------------------------------

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      clearSessionAndLogout();
      navigate("/login", { replace: true });
    }
  };

  // --------------------------------------------------
  // Loading screen
  // --------------------------------------------------

  if (status === "checking") {
    return (
      <div className="love-loading">
        <div className="loading-heart">❤️</div>
        <h2>Checking your session...</h2>
        <p>Please wait a moment.</p>
      </div>
    );
  }

  if (status !== "authorized") {
    return null;
  }

  // --------------------------------------------------
  // Main page
  // --------------------------------------------------

  return (
    <div className="love-page">

      {/* Background decorations */}
      <div className="love-background">
        {Array.from({ length: 15 }).map((_, index) => (
          <span
            key={`heart-${index}`}
            className="falling-heart"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 8}s`,
              animationDuration: `${6 + Math.random() * 8}s`,
            }}
          >
            ❤️
          </span>
        ))}

        {Array.from({ length: 10 }).map((_, index) => (
          <span
            key={`ice-${index}`}
            className="ice-crystal"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 8}s`,
              animationDuration: `${7 + Math.random() * 8}s`,
            }}
          >
            ❄️
          </span>
        ))}
      </div>

      <main className="love-container">

        {/* Google Profile Card */}
        <section className="profile-card">

          <div className="profile-header">

            <div className="profile-avatar">
              {profileLoading ? (
                <div className="profile-fallback">...</div>
              ) : profile?.photoURL ? (
                <img
                  src={profile.photoURL}
                  alt="Google profile"
                  referrerPolicy="no-referrer"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <div className="profile-fallback">
                  {profile?.displayName?.charAt(0)?.toUpperCase() || "U"}
                </div>
              )}
            </div>

            <div className="profile-heading">
              <span className="profile-label">
                YOUR ACCOUNT
              </span>

              <h2>
                {profileLoading
                  ? "Loading profile..."
                  : profile?.displayName}
              </h2>

              <p>{profile?.email || ""}</p>

              <span className="google-badge">
                <span>G</span> Google Account
              </span>
            </div>

          </div>

          <div className="profile-divider" />

          {profileLoading ? (
            <div className="profile-loading">
              Loading your account information...
            </div>
          ) : profileError ? (
            <div className="profile-error">
              {profileError}
            </div>
          ) : profile ? (
            <div className="profile-details">

              <div className="profile-detail">
                <span>Email verification</span>
                <strong
                  className={
                    profile.emailVerified
                      ? "verified"
                      : "unverified"
                  }
                >
                  {profile.emailVerified
                    ? "Verified ✓"
                    : "Not verified"}
                </strong>
              </div>

              <div className="profile-detail">
                <span>Login provider</span>
                <strong>{profile.provider}</strong>
              </div>

              <div className="profile-detail">
                <span>Account created</span>
                <strong>{profile.createdAt}</strong>
              </div>

              <div className="profile-detail">
                <span>Last sign in</span>
                <strong>{profile.lastSignIn}</strong>
              </div>

            </div>
          ) : null}

          {profile && (
            <div className="profile-uid">
              <span>Firebase UID</span>
              <code>{profile.uid}</code>
            </div>
          )}

          <button
            className="logout-button"
            onClick={handleLogout}
          >
            Sign out
          </button>

        </section>

        {/* Main Hero Section */}
        <section className="love-hero">

          <div className="hero-heart">❤️</div>

          <p className="hero-subtitle">
            A little message from my heart
          </p>

          <h1>
            Welcome to My
            <span> Little World ❤️</span>
          </h1>

          <p className="hero-description">
            Some people make ordinary moments special.
            This little space is made with love, care,
            and a thousand beautiful feelings.
          </p>

          <button
            className="love-button"
            onClick={() => setShowMessage(!showMessage)}
          >
            {showMessage ? "Hide Message ❤️" : "Open Your Message 💌"}
          </button>

          {showMessage && (
            <div className="love-message">
              <h2>A Message From My Heart ❤️</h2>

              <p>
                No matter how many words I write,
                they will never be enough to express
                how special you are.
              </p>

              <p>
                I hope this little corner brings
                a smile to your face.
              </p>
            </div>
          )}

        </section>

        {/* Sorry Card */}
        <section className="sorry-card">

          <div className="sorry-icon">🥺</div>

          <h2>I'm Sorry ❤️</h2>

          <p>
            If I ever made you feel sad, ignored,
            or hurt, I am truly sorry.
          </p>

          <p>
            Sometimes words are not enough,
            but I hope this small effort
            can express how much I care.
          </p>

          <div className="sorry-heart">
            ❤️
          </div>

        </section>

        {/* Footer */}
        <footer className="love-footer">
          <p>Made with ❤️ and lots of feelings.</p>
          <p>Always keep smiling ✨</p>
        </footer>

      </main>
    </div>
  );
}
