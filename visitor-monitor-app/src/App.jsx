import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { get, onValue, ref, remove } from 'firebase/database';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import {
  BarChart3,
  Bell,
  BellOff,
  Crosshair,
  Globe,
  Laptop,
  Lock,
  MapPin,
  Radio,
  RefreshCw,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Smartphone,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { database } from './firebase';
import {
  ensureNotificationPermission,
  openExternalLink,
  sendVisitorPushNotification,
} from './utils/notify';
import { formatVisitorSummary, isVisitorToday } from './utils/visitorFormat';
import './App.css';

const PAGE_SIZE = 100;

function DetailRow({ label, value, highlight = false }) {
  const empty = !value || value === 'N/A' || value === 'null';
  return (
    <tr>
      <td className="detail-label">{label}</td>
      <td className={`detail-value${highlight ? ' highlight' : ''}`}>
        {empty ? <span className="muted-na">Not Available</span> : String(value)}
      </td>
    </tr>
  );
}

export default function App() {
  const [visitors, setVisitors] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [connected, setConnected] = useState(false);
  const [activeTab, setActiveTab] = useState('feed'); // 'feed' | 'gps' | 'analytics' | 'settings'
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [deletingId, setDeletingId] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [actionBanner, setActionBanner] = useState(null);

  const [pushEnabled, setPushEnabled] = useState(
    () => localStorage.getItem('monitorPushEnabled') !== 'false'
  );
  const [soundEnabled, setSoundEnabled] = useState(
    () => localStorage.getItem('monitorSoundEnabled') !== 'false'
  );
  const [permState, setPermState] = useState('default');
  const [toast, setToast] = useState(null);

  // Optional 4-6 digit PIN lock (unlocked by default for direct access)
  const [savedPin, setSavedPin] = useState(
    () => localStorage.getItem('monitorPin') || ''
  );
  const [locked, setLocked] = useState(() =>
    Boolean(localStorage.getItem('monitorPin'))
  );
  const [pinEntry, setPinEntry] = useState('');
  const [pinInput, setPinInput] = useState(
    () => localStorage.getItem('monitorPin') || ''
  );
  const [pinStatus, setPinStatus] = useState({ text: '', error: false });

  const knownKeysRef = useRef(new Set());
  const initializedRef = useRef(false);
  const pushRef = useRef(pushEnabled);
  const soundRef = useRef(soundEnabled);
  const toastTimerRef = useRef(null);
  const bannerTimerRef = useRef(null);

  useEffect(() => {
    pushRef.current = pushEnabled;
    localStorage.setItem('monitorPushEnabled', String(pushEnabled));
  }, [pushEnabled]);

  useEffect(() => {
    soundRef.current = soundEnabled;
    localStorage.setItem('monitorSoundEnabled', String(soundEnabled));
  }, [soundEnabled]);

  const showToast = useCallback((summary) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast(summary);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 6000);
  }, []);

  const showBanner = useCallback((text, isError = false) => {
    if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
    setActionBanner({ text, isError });
    bannerTimerRef.current = window.setTimeout(() => {
      setActionBanner(null);
    }, 3500);
  }, []);

  const applySnapshot = useCallback(
    (snapshot, allowNotify = true) => {
      const list = [];
      const newArrivals = [];

      snapshot.forEach((childSnap) => {
        const id = childSnap.key;
        const val = childSnap.val() || {};
        const item = { id, ...val };
        list.push(item);

        if (allowNotify && initializedRef.current && !knownKeysRef.current.has(id)) {
          newArrivals.push(item);
        }
        knownKeysRef.current.add(id);
      });

      list.reverse();
      setVisitors(list);
      setConnected(true);

      if (!initializedRef.current) {
        initializedRef.current = true;
        if (list.length > 0) {
          setSelectedId((prev) => prev || list[0].id);
        }
        return;
      }

      if (newArrivals.length > 0) {
        const latest = newArrivals[newArrivals.length - 1];
        setSelectedId(latest.id);
        const summary = formatVisitorSummary(latest);
        showToast(summary);

        if (pushRef.current) {
          newArrivals.forEach((visitor) => {
            sendVisitorPushNotification(visitor, {
              sound: soundRef.current,
              onSelect: (id) => {
                setSelectedId(id);
                setActiveTab('feed');
              },
            });
          });
        }
      }
    },
    [showToast]
  );

  const handleTestNotification = useCallback(async () => {
    const sample = visitors[0] || {
      id: `test-${Date.now()}`,
      ipInfo: {
        ip: '203.0.113.10',
        city: 'Katihar',
        region: 'Bihar',
        country_name: 'India',
        country_code: 'IN',
        org: 'Test Network',
        latitude: 25.54,
        longitude: 87.57,
      },
      deviceInfo: {
        platform: navigator.platform || 'Desktop',
        screenWidth: window.screen.width,
        screenHeight: window.screen.height,
        referrer: 'Test Trigger',
      },
      timestamp: new Date().toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
      }),
    };

    const summary = formatVisitorSummary(sample);
    showToast(summary);
    const result = await sendVisitorPushNotification(sample, {
      sound: soundRef.current,
      onSelect: () => {
        if (visitors[0]) {
          setSelectedId(visitors[0].id);
          setActiveTab('feed');
        }
      },
    });
    const perm = await ensureNotificationPermission();
    setPermState(perm);
    if (result.channel === 'denied') {
      showBanner('Notification permission blocked in OS/Browser settings', true);
    }
  }, [visitors, showToast, showBanner]);

  useEffect(() => {
    ensureNotificationPermission().then(setPermState);

    let capListener = null;
    if (Capacitor.isNativePlatform()) {
      LocalNotifications.addListener(
        'localNotificationActionPerformed',
        (action) => {
          const visitorId = action?.notification?.extra?.visitorId;
          if (visitorId) {
            setSelectedId(visitorId);
            setActiveTab('feed');
          }
        }
      ).then((handle) => {
        capListener = handle;
      });
    }

    const offSelect = window.electronAPI?.onSelectVisitor?.((id) => {
      setSelectedId(id);
      setActiveTab('feed');
    });

    const offTrayTest = window.electronAPI?.onTriggerTestNotification?.(() => {
      handleTestNotification();
    });

    return () => {
      capListener?.remove?.();
      offSelect?.();
      offTrayTest?.();
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
    };
  }, [handleTestNotification]);

  // Real-time Firebase RTDB listener on full sachinpro_visitors node for exact counts & instant delete/add sync
  useEffect(() => {
    const visitorsRef = ref(database, 'sachinpro_visitors');

    const unsubscribe = onValue(
      visitorsRef,
      (snapshot) => {
        applySnapshot(snapshot, true);
      },
      (error) => {
        console.error('Firebase listener error:', error);
        setConnected(false);
        showBanner(`Firebase sync error: ${error.message}`, true);
      }
    );

    return () => unsubscribe();
  }, [applySnapshot, showBanner]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const snap = await get(ref(database, 'sachinpro_visitors'));
      applySnapshot(snap, false);
      showBanner(`Synced ${snap.size} visitors from Firebase`);
    } catch (err) {
      showBanner(`Refresh failed: ${err.message}`, true);
    } finally {
      setRefreshing(false);
    }
  };

  const handleDeleteVisitor = async (id) => {
    if (!id || deletingId) return;
    setDeletingId(id);
    try {
      await remove(ref(database, `sachinpro_visitors/${id}`));
      knownKeysRef.current.delete(id);
      setVisitors((prev) => {
        const nextList = prev.filter((v) => v.id !== id);
        if (selectedId === id) {
          setSelectedId(nextList[0]?.id || null);
        }
        return nextList;
      });
      showBanner('Visitor log deleted from Firebase');
    } catch (err) {
      console.error('Delete error:', err);
      showBanner(`Delete failed: ${err.message}`, true);
    } finally {
      setDeletingId(null);
    }
  };

  const gpsOnly = activeTab === 'gps';

  const filteredVisitors = useMemo(() => {
    const q = search.trim().toLowerCase();
    return visitors.filter((v) => {
      const s = formatVisitorSummary(v);
      if (gpsOnly && !s.hasGps) return false;
      if (!q) return true;
      const haystack = [
        s.city,
        s.region,
        s.country,
        s.primaryIp,
        s.isp,
        s.platform,
        s.referrer,
        v.ipv6 || '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [visitors, search, gpsOnly]);

  const displayedVisitors = useMemo(
    () => filteredVisitors.slice(0, visibleCount),
    [filteredVisitors, visibleCount]
  );

  const selectedVisitor = useMemo(
    () =>
      filteredVisitors.find((v) => v.id === selectedId) ||
      filteredVisitors[0] ||
      null,
    [filteredVisitors, selectedId]
  );

  const selectedSummary = useMemo(
    () => (selectedVisitor ? formatVisitorSummary(selectedVisitor) : null),
    [selectedVisitor]
  );

  const stats = useMemo(() => {
    let gpsCount = 0;
    let todayCount = 0;
    const cityCounts = new Map();
    const platformCounts = new Map();
    const now = new Date();

    visitors.forEach((v) => {
      const s = formatVisitorSummary(v);
      if (s.hasGps) gpsCount += 1;
      if (isVisitorToday(v, now)) todayCount += 1;
      cityCounts.set(s.location, (cityCounts.get(s.location) || 0) + 1);
      platformCounts.set(s.platform, (platformCounts.get(s.platform) || 0) + 1);
    });

    const topLocations = Array.from(cityCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
    const topPlatforms = Array.from(platformCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    return {
      total: visitors.length,
      todayCount,
      gpsCount,
      topLocations,
      topPlatforms,
    };
  }, [visitors]);

  const handleUnlockSubmit = (e) => {
    e.preventDefault();
    if (pinEntry === savedPin) {
      setLocked(false);
      setPinEntry('');
      setPinStatus({ text: '', error: false });
    } else {
      setPinStatus({ text: 'Incorrect PIN', error: true });
    }
  };

  const handleSavePin = (e) => {
    e.preventDefault();
    const cleaned = pinInput.trim();
    if (!cleaned) {
      localStorage.removeItem('monitorPin');
      setSavedPin('');
      setPinInput('');
      setPinStatus({ text: 'PIN removed — app opens directly', error: false });
      return;
    }
    if (!/^\d{4,6}$/.test(cleaned)) {
      setPinStatus({
        text: 'Enter 4 to 6 digits (or leave empty to remove PIN)',
        error: true,
      });
      return;
    }
    localStorage.setItem('monitorPin', cleaned);
    setSavedPin(cleaned);
    setPinStatus({ text: 'PIN saved successfully', error: false });
  };

  if (locked) {
    return (
      <>
        <div className="liquid-scene" aria-hidden="true">
          <div className="liquid-orb orb-1" />
          <div className="liquid-orb orb-2" />
          <div className="liquid-orb orb-3" />
        </div>
        <div className="pin-screen">
          <form
            className="pin-card glass-surface"
            onSubmit={handleUnlockSubmit}
          >
            <img src="./icon.png" alt="Logo" className="pin-logo" />
            <h1>Moco Visitor Alert</h1>
            <p>Enter your PIN to view live visitor logs</p>
            <input
              type="password"
              inputMode="numeric"
              value={pinEntry}
              onChange={(e) => setPinEntry(e.target.value)}
              placeholder="••••"
              autoFocus
            />
            {pinStatus.text && (
              <div className="pin-error">{pinStatus.text}</div>
            )}
            <button type="submit" className="primary-btn icon-btn">
              <Lock size={15} />
              <span>Unlock Monitor</span>
            </button>
          </form>
        </div>
      </>
    );
  }

  const tabs = [
    { id: 'feed', Icon: Radio, label: 'Live Feed', badge: stats.total },
    { id: 'gps', Icon: Crosshair, label: 'GPS Visits', badge: stats.gpsCount },
    { id: 'analytics', Icon: BarChart3, label: 'Analytics', badge: stats.todayCount },
    { id: 'settings', Icon: Settings, label: 'Alerts & PIN' },
  ];

  return (
    <>
      <div className="liquid-scene" aria-hidden="true">
        <div className="liquid-orb orb-1" />
        <div className="liquid-orb orb-2" />
        <div className="liquid-orb orb-3" />
      </div>

      <div className="shell-layout">
        {/* LEFT SIDEBAR: Side Tabs + Status */}
        <aside className="side-rail glass-surface">
          <div className="rail-brand">
            <div className="brand-icon-wrap">
              <img src="./icon.png" alt="Moco" className="brand-icon" />
            </div>
            <div className="rail-brand-text">
              <h1>Moco Alert</h1>
              <div className="status-row">
                <span className={`live-dot${connected ? ' on' : ''}`} />
                <span>{connected ? 'Firebase Live' : 'Connecting...'}</span>
              </div>
            </div>
          </div>

          <nav className="side-tabs" aria-label="Monitor Tabs">
            {tabs.map(({ id, Icon, label, badge }) => (
              <button
                key={id}
                type="button"
                className={`side-tab${activeTab === id ? ' active' : ''}`}
                onClick={() => {
                  setActiveTab(id);
                  setVisibleCount(PAGE_SIZE);
                }}
              >
                <span className="tab-left">
                  <Icon size={17} className="tab-icon" />
                  <span>{label}</span>
                </span>
                {typeof badge === 'number' && (
                  <span className="tab-badge">{badge}</span>
                )}
              </button>
            ))}
          </nav>

          <div className="rail-footer">
            <div className="perm-pill">
              Push: {window.electronAPI ? 'Desktop OS' : permState}
            </div>
            <button
              type="button"
              className="primary-btn full-btn icon-btn"
              onClick={handleTestNotification}
            >
              <Send size={14} />
              <span>Test Push</span>
            </button>
            <div className="rail-mini-row">
              <button
                type="button"
                className={`toggle-btn compact icon-btn${pushEnabled ? ' active' : ''}`}
                onClick={() => setPushEnabled((p) => !p)}
              >
                {pushEnabled ? <Bell size={14} /> : <BellOff size={14} />}
                <span>{pushEnabled ? 'On' : 'Muted'}</span>
              </button>
              <button
                type="button"
                className={`toggle-btn compact icon-btn${soundEnabled ? ' active' : ''}`}
                onClick={() => setSoundEnabled((s) => !s)}
              >
                {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
                <span>{soundEnabled ? 'Sound' : 'Off'}</span>
              </button>
            </div>
            {savedPin && (
              <button
                type="button"
                className="toggle-btn full-btn icon-btn"
                onClick={() => {
                  setPinStatus({ text: '', error: false });
                  setLocked(true);
                }}
              >
                <Lock size={14} />
                <span>Lock App</span>
              </button>
            )}
          </div>
        </aside>

        {/* RIGHT SIDE: Active Tab Content */}
        <main className="main-stage">
          {actionBanner && (
            <div
              className={`action-banner${actionBanner.isError ? ' error' : ''}`}
            >
              <span>{actionBanner.text}</span>
            </div>
          )}

          {toast && (
            <div className="live-toast">
              <div className="toast-lead">
                <Bell size={18} />
                <div>
                  <strong>
                    New Visitor: {toast.location} ({toast.countryCode})
                  </strong>
                  <div className="toast-sub">
                    {toast.primaryIp} • {toast.platform} • {toast.timestamp}
                  </div>
                </div>
              </div>
              {toast.mapUrl && (
                <button
                  type="button"
                  className="map-mini-btn icon-btn"
                  onClick={() => openExternalLink(toast.mapUrl)}
                >
                  <MapPin size={14} />
                  <span>Open Map</span>
                </button>
              )}
            </div>
          )}

          {(activeTab === 'feed' || activeTab === 'gps') && (
            <div className="feed-stage">
              <div className="stage-topbar glass-surface">
                <div className="stage-title-wrap">
                  {activeTab === 'gps' ? (
                    <Crosshair size={18} className="stage-title-icon" />
                  ) : (
                    <Radio size={18} className="stage-title-icon" />
                  )}
                  <h2>
                    {activeTab === 'gps'
                      ? 'Exact GPS Visitors'
                      : 'Live Visitor Stream'}
                  </h2>
                  <span className="count-chip">
                    {filteredVisitors.length} total
                  </span>
                </div>
                <div className="topbar-controls">
                  <div className="search-wrap">
                    <Search size={15} className="search-icon" />
                    <input
                      type="search"
                      value={search}
                      onChange={(e) => {
                        setSearch(e.target.value);
                        setVisibleCount(PAGE_SIZE);
                      }}
                      placeholder="Search city, IP, ISP, device..."
                      className="search-input"
                    />
                  </div>
                  <button
                    type="button"
                    className="toggle-btn icon-btn"
                    onClick={handleRefresh}
                    disabled={refreshing}
                    title="Sync with Firebase"
                  >
                    <RefreshCw
                      size={14}
                      className={refreshing ? 'spin-icon' : ''}
                    />
                    <span>Sync</span>
                  </button>
                </div>
              </div>

              <div className="split-content">
                <section className="feed-panel glass-surface">
                  <div className="visitor-list">
                    {displayedVisitors.length === 0 ? (
                      <div className="empty-state">
                        No matching visitors yet. Keep this app running to
                        receive live push alerts.
                      </div>
                    ) : (
                      <>
                        {displayedVisitors.map((v) => {
                          const s = formatVisitorSummary(v);
                          const active = selectedVisitor?.id === v.id;
                          return (
                            <button
                              type="button"
                              key={v.id}
                              className={`visitor-card${active ? ' selected' : ''}`}
                              onClick={() => setSelectedId(v.id)}
                            >
                              <div className="card-top">
                                <span className="card-loc">
                                  <span className="country-code">
                                    {s.countryCode}
                                  </span>
                                  <span>{s.location}</span>
                                </span>
                                {s.hasGps && (
                                  <span className="gps-badge">
                                    <Crosshair size={10} />
                                    <span>GPS</span>
                                  </span>
                                )}
                              </div>
                              <div className="card-ip">{s.primaryIp}</div>
                              <div className="card-meta">
                                <span>{s.platform}</span>
                                <span>{s.timestamp}</span>
                              </div>
                            </button>
                          );
                        })}
                        {filteredVisitors.length > displayedVisitors.length && (
                          <button
                            type="button"
                            className="toggle-btn full-btn"
                            onClick={() =>
                              setVisibleCount((c) => c + PAGE_SIZE)
                            }
                          >
                            Load More ({filteredVisitors.length - displayedVisitors.length} remaining)
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </section>

                <section className="detail-panel glass-surface">
                  {!selectedVisitor || !selectedSummary ? (
                    <div className="empty-state">
                      Select a visitor to inspect details
                    </div>
                  ) : (
                    <div className="detail-card">
                      <div className="detail-banner">
                        <div>
                          <div className="banner-kicker">VISITOR TELEMETRY</div>
                          <h2 className="banner-heading">
                            <span className="country-code lg">
                              {selectedSummary.countryCode}
                            </span>
                            <span>{selectedSummary.fullLocation}</span>
                          </h2>
                          <p className="banner-time">
                            {selectedSummary.timestamp}
                          </p>
                        </div>
                        <div className="banner-buttons">
                          {selectedSummary.mapUrl && (
                            <button
                              type="button"
                              className="map-btn icon-btn"
                              onClick={() =>
                                openExternalLink(selectedSummary.mapUrl)
                              }
                            >
                              <MapPin size={15} />
                              <span>{selectedSummary.mapLabel}</span>
                            </button>
                          )}
                          <button
                            type="button"
                            className="delete-btn icon-btn"
                            disabled={deletingId === selectedVisitor.id}
                            onClick={() =>
                              handleDeleteVisitor(selectedVisitor.id)
                            }
                          >
                            <Trash2 size={14} />
                            <span>
                              {deletingId === selectedVisitor.id
                                ? 'Deleting...'
                                : 'Delete'}
                            </span>
                          </button>
                        </div>
                      </div>

                      <div className="highlights-grid">
                        <div className="highlight-tile">
                          <span>Primary IP</span>
                          <strong className="mono">
                            {selectedSummary.primaryIp}
                          </strong>
                        </div>
                        <div className="highlight-tile">
                          <span>Device &amp; Screen</span>
                          <strong>
                            {selectedSummary.platform} •{' '}
                            {selectedSummary.screen}
                          </strong>
                        </div>
                      </div>

                      <div className="detail-group">
                        <h3 className="group-heading">
                          <Globe size={14} />
                          <span>Geolocation &amp; ISP</span>
                        </h3>
                        <table>
                          <tbody>
                            <DetailRow
                              label="City & Region"
                              value={`${selectedSummary.city}, ${selectedSummary.region} (${selectedVisitor.ipInfo?.region_code || 'N/A'})`}
                            />
                            <DetailRow
                              label="Country"
                              value={`${selectedSummary.country} (${selectedSummary.countryCode})`}
                            />
                            <DetailRow
                              label="Postal / PIN"
                              value={selectedVisitor.ipInfo?.postal}
                            />
                            <DetailRow
                              label="Coordinates (IP)"
                              value={
                                selectedVisitor.ipInfo?.latitude
                                  ? `${selectedVisitor.ipInfo.latitude}, ${selectedVisitor.ipInfo.longitude}`
                                  : null
                              }
                            />
                            <DetailRow
                              label="Exact GPS"
                              value={
                                selectedSummary.hasGps
                                  ? `${selectedVisitor.gps.latitude}, ${selectedVisitor.gps.longitude} (${selectedVisitor.gps.accuracy}m)`
                                  : null
                              }
                              highlight={selectedSummary.hasGps}
                            />
                            <DetailRow
                              label="ISP / Org"
                              value={selectedSummary.isp}
                              highlight
                            />
                            <DetailRow
                              label="Timezone"
                              value={selectedVisitor.ipInfo?.timezone}
                            />
                          </tbody>
                        </table>
                      </div>

                      <div className="detail-group">
                        <h3 className="group-heading">
                          <Smartphone size={14} />
                          <span>Device &amp; Network Trace</span>
                        </h3>
                        <table>
                          <tbody>
                            <DetailRow
                              label="Referrer"
                              value={selectedSummary.referrer}
                              highlight
                            />
                            <DetailRow
                              label="Visited URL"
                              value={selectedVisitor.deviceInfo?.pageURL}
                            />
                            <DetailRow
                              label="Language"
                              value={selectedVisitor.deviceInfo?.language}
                            />
                            <DetailRow
                              label="Client Timezone"
                              value={selectedVisitor.deviceInfo?.timezone}
                            />
                            <DetailRow
                              label="Client IPv6"
                              value={selectedVisitor.ipv6}
                              highlight={Boolean(selectedVisitor.ipv6)}
                            />
                            <DetailRow
                              label="WebRTC IPv4"
                              value={selectedVisitor.webRTCIPs?.ipv4?.join(', ')}
                            />
                            <DetailRow
                              label="WebRTC IPv6"
                              value={selectedVisitor.webRTCIPs?.ipv6?.join(', ')}
                            />
                          </tbody>
                        </table>
                        <div className="ua-box">
                          <span>User Agent</span>
                          <code>
                            {selectedVisitor.deviceInfo?.userAgent ||
                              'Not Available'}
                          </code>
                        </div>
                      </div>
                    </div>
                  )}
                </section>
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="tab-page">
              <div className="stage-topbar glass-surface">
                <div className="stage-title-wrap">
                  <BarChart3 size={18} className="stage-title-icon" />
                  <h2>Visitor Analytics</h2>
                  <span className="count-chip">Firebase RTDB</span>
                </div>
              </div>

              <section className="stats-strip">
                <div className="stat-box glass-surface">
                  <span className="stat-label">Tracked Visitors</span>
                  <strong className="stat-val">{stats.total}</strong>
                </div>
                <div className="stat-box glass-surface">
                  <span className="stat-label">Visits Today</span>
                  <strong className="stat-val cyan">{stats.todayCount}</strong>
                </div>
                <div className="stat-box glass-surface">
                  <span className="stat-label">Exact GPS Shared</span>
                  <strong className="stat-val cyan">{stats.gpsCount}</strong>
                </div>
              </section>

              <div className="analytics-grid">
                <div className="glass-card glass-surface">
                  <h3 className="group-heading">
                    <Globe size={15} />
                    <span>Top Locations</span>
                  </h3>
                  {stats.topLocations.length === 0 ? (
                    <p className="empty-mini">No visitor data yet.</p>
                  ) : (
                    <ul className="metric-list">
                      {stats.topLocations.map(([loc, count]) => (
                        <li key={loc}>
                          <span>{loc}</span>
                          <span className="tab-badge">{count}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="glass-card glass-surface">
                  <h3 className="group-heading">
                    <Laptop size={15} />
                    <span>Platforms</span>
                  </h3>
                  {stats.topPlatforms.length === 0 ? (
                    <p className="empty-mini">No device data yet.</p>
                  ) : (
                    <ul className="metric-list">
                      {stats.topPlatforms.map(([plat, count]) => (
                        <li key={plat}>
                          <span>{plat}</span>
                          <span className="tab-badge">{count}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="tab-page">
              <div className="stage-topbar glass-surface">
                <div className="stage-title-wrap">
                  <Settings size={18} className="stage-title-icon" />
                  <h2>Push Alerts &amp; Security</h2>
                  <span className="count-chip">
                    {window.electronAPI ? 'Electron Desktop' : 'Web / Android'}
                  </span>
                </div>
              </div>

              <div className="settings-grid">
                <div className="glass-card glass-surface">
                  <h3 className="group-heading">
                    <Bell size={15} />
                    <span>Notification Preferences</span>
                  </h3>
                  <p className="card-desc">
                    Instant OS / Android push alerts fire automatically whenever
                    a new visitor writes to Firebase Realtime Database.
                  </p>
                  <div className="settings-actions">
                    <button
                      type="button"
                      className={`toggle-btn icon-btn${pushEnabled ? ' active' : ''}`}
                      onClick={() => setPushEnabled((p) => !p)}
                    >
                      {pushEnabled ? <Bell size={15} /> : <BellOff size={15} />}
                      <span>
                        {pushEnabled ? 'Push Alerts Enabled' : 'Alerts Muted'}
                      </span>
                    </button>
                    <button
                      type="button"
                      className={`toggle-btn icon-btn${soundEnabled ? ' active' : ''}`}
                      onClick={() => setSoundEnabled((s) => !s)}
                    >
                      {soundEnabled ? (
                        <Volume2 size={15} />
                      ) : (
                        <VolumeX size={15} />
                      )}
                      <span>{soundEnabled ? 'Chime Enabled' : 'Chime Off'}</span>
                    </button>
                    <button
                      type="button"
                      className="primary-btn icon-btn"
                      onClick={handleTestNotification}
                    >
                      <Send size={14} />
                      <span>Send Test Notification</span>
                    </button>
                  </div>
                </div>

                <form
                  className="glass-card glass-surface"
                  onSubmit={handleSavePin}
                >
                  <h3 className="group-heading">
                    <ShieldCheck size={15} />
                    <span>Optional App PIN Lock</span>
                  </h3>
                  <p className="card-desc">
                    Opens directly by default. Set a 4–6 digit PIN to lock
                    visitor IP &amp; GPS logs, or clear it to disable PIN lock.
                  </p>
                  <input
                    type="password"
                    inputMode="numeric"
                    className="search-input pin-field"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder="4–6 digits (leave blank for none)"
                  />
                  {pinStatus.text && (
                    <div
                      className={pinStatus.error ? 'pin-error' : 'pin-success'}
                    >
                      {pinStatus.text}
                    </div>
                  )}
                  <div className="settings-actions">
                    <button type="submit" className="primary-btn icon-btn">
                      <ShieldCheck size={15} />
                      <span>Save PIN</span>
                    </button>
                    {savedPin && (
                      <button
                        type="button"
                        className="toggle-btn icon-btn"
                        onClick={() => setLocked(true)}
                      >
                        <Lock size={14} />
                        <span>Lock Monitor Now</span>
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>
    </>
  );
}
