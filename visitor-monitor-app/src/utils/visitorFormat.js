export function getCountryBadge(countryCode) {
  if (!countryCode || typeof countryCode !== 'string' || countryCode.length !== 2) {
    return 'GL';
  }
  return countryCode.toUpperCase();
}

function getISTParts(dateObj) {
  const parts = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(dateObj);

  const map = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = Number(p.value);
  }
  return { day: map.day, month: map.month, year: map.year };
}

export function isVisitorToday(visitor, nowDate = new Date()) {
  const today = getISTParts(nowDate);

  if (typeof visitor?.createdAt === 'number') {
    const d = getISTParts(new Date(visitor.createdAt));
    return d.day === today.day && d.month === today.month && d.year === today.year;
  }

  const ts = String(visitor?.timestamp || '').trim();
  const match = ts.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (match) {
    const [, dayStr, monthStr, yearStr] = match;
    return (
      Number(dayStr) === today.day &&
      Number(monthStr) === today.month &&
      Number(yearStr) === today.year
    );
  }

  return false;
}

export function formatVisitorSummary(visitor) {
  const ipInfo = visitor?.ipInfo || {};
  const deviceInfo = visitor?.deviceInfo || {};
  const gps = visitor?.gps || {};

  const city = ipInfo.city || 'Unknown City';
  const region = ipInfo.region || 'N/A';
  const country = ipInfo.country_name || 'Unknown Country';
  const countryCode = getCountryBadge(ipInfo.country_code || '');

  const location =
    city !== 'Unknown City' ? `${city}, ${country}` : country;
  const fullLocation =
    city !== 'Unknown City' ? `${city}, ${region}, ${country}` : country;
  const primaryIp = ipInfo.ip || 'Unknown IP';
  const platform = deviceInfo.platform || 'Unknown Device';
  const screen = `${deviceInfo.screenWidth ?? '?'}×${deviceInfo.screenHeight ?? '?'}`;
  const hasGps = Boolean(gps.latitude && gps.longitude);

  let mapUrl = null;
  let mapLabel = null;
  if (hasGps) {
    mapUrl = `https://www.google.com/maps?q=${gps.latitude},${gps.longitude}`;
    mapLabel = `Exact GPS (${gps.accuracy ?? 'N/A'}m accuracy)`;
  } else if (ipInfo.latitude && ipInfo.longitude) {
    mapUrl = `https://www.google.com/maps?q=${ipInfo.latitude},${ipInfo.longitude}`;
    mapLabel = `Estimated Location (${city})`;
  }

  return {
    countryCode,
    city,
    region,
    country,
    location,
    fullLocation,
    primaryIp,
    platform,
    screen,
    hasGps,
    mapUrl,
    mapLabel,
    isp: ipInfo.org || 'N/A',
    referrer: deviceInfo.referrer || 'Direct',
    timestamp: visitor?.timestamp || 'Just now',
  };
}
