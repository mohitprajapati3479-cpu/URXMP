/* URXMP — Astronomical Indian Panchang & Hijri Engine (2000–2100) */
window.URXMPPanchang = (() => {
  const DEG = Math.PI / 180;
  const norm360 = (x) => ((x % 360) + 360) % 360;
  const HINDU_MONTHS = ['Chaitra','Vaishakha','Jyeshtha','Ashadha','Shravana','Bhadrapada','Ashwin','Kartika','Margashirsha','Pausha','Magha','Phalguna'];
  const TITHI_NAMES = ['Pratipada','Dwitiya','Tritiya','Chaturthi','Panchami','Shashthi','Saptami','Ashtami','Navami','Dashami','Ekadashi','Dwadashi','Trayodashi','Chaturdashi','Purnima','Pratipada','Dwitiya','Tritiya','Chaturthi','Panchami','Shashthi','Saptami','Ashtami','Navami','Dashami','Ekadashi','Dwadashi','Trayodashi','Chaturdashi','Amavasya'];
  const NAKSHATRAS = ['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishta','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
  const HIJRI_MONTHS = ['Muharram','Safar',"Rabi' al-Awwal","Rabi' al-Thani",'Jumada al-Ula','Jumada al-Thani','Rajab',"Sha'ban",'Ramadan','Shawwal',"Dhu al-Qi'dah",'Dhu al-Hijjah'];

  function julianDay(year, month, day, hourUtc = 0) {
    let y = year, m = month;
    if (m <= 2) { y -= 1; m += 12; }
    const A = Math.floor(y / 100);
    const B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + hourUtc / 24 - 1524.5 + B;
  }
  function sunLonTropical(jd) {
    const T = (jd - 2451545) / 36525;
    const L0 = norm360(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
    const M = norm360(357.52911 + 35999.05029 * T - 0.0001537 * T * T) * DEG;
    const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M) + (0.019993 - 0.000101 * T) * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M);
    return norm360(L0 + C - 0.00569 - 0.00478 * Math.sin((125.04 - 1934.136 * T) * DEG));
  }
  function moonLonTropical(jd) {
    const T = (jd - 2451545) / 36525;
    const Lp = norm360(218.3164477 + 481267.88123421 * T - 0.0015786 * T * T);
    const D = norm360(297.8501921 + 445267.1114034 * T - 0.0018819 * T * T) * DEG;
    const M = norm360(357.5291092 + 35999.0502909 * T - 0.0001536 * T * T) * DEG;
    const Mp = norm360(134.9633964 + 477198.8675055 * T + 0.0087414 * T * T) * DEG;
    const F = norm360(93.272095 + 483202.0175233 * T - 0.0036539 * T * T) * DEG;
    const s = 6.288774 * Math.sin(Mp) + 1.274027 * Math.sin(2 * D - Mp) + 0.658314 * Math.sin(2 * D)
      + 0.213618 * Math.sin(2 * Mp) - 0.185116 * Math.sin(M) - 0.114332 * Math.sin(2 * F)
      + 0.058793 * Math.sin(2 * D - 2 * Mp) + 0.057066 * Math.sin(2 * D - M - Mp) + 0.053322 * Math.sin(2 * D + Mp)
      + 0.045758 * Math.sin(2 * D - M) - 0.040923 * Math.sin(M - Mp) - 0.03472 * Math.sin(D)
      - 0.030383 * Math.sin(M + Mp) + 0.015327 * Math.sin(2 * D - 2 * F) - 0.012528 * Math.sin(Mp + 2 * F)
      + 0.01098 * Math.sin(Mp - 2 * F) + 0.010675 * Math.sin(4 * D - Mp) + 0.010034 * Math.sin(3 * Mp);
    return norm360(Lp + s);
  }
  const lahiri = (jd) => { const T = (jd - 2451545) / 36525; return 23.853056 + 1.396042 * T + 0.000308 * T * T; };
  const sunSid = (jd) => norm360(sunLonTropical(jd) - lahiri(jd));
  const moonSid = (jd) => norm360(moonLonTropical(jd) - lahiri(jd));
  const moonDiff = (jd) => norm360(moonLonTropical(jd) - sunLonTropical(jd));
  const tithiAt = (jd) => Math.floor(moonDiff(jd) / 12) + 1;

  function refineNM(lo, hi) {
    for (let i = 0; i < 22; i++) {
      const mid = (lo + hi) * 0.5;
      if (moonDiff(mid) > 180) lo = mid; else hi = mid;
    }
    return hi;
  }
  function prevNM(jd) {
    let d = jd, p = moonDiff(d);
    for (let i = 0; i < 32; i++) {
      const dn = d - 1, c = moonDiff(dn);
      if (c > p + 180) return refineNM(dn, d);
      p = c; d = dn;
    }
    return jd - 14.76;
  }
  function nextNM(nm) {
    let d = nm + 28, p = moonDiff(d);
    for (let i = 0; i < 5; i++) {
      const dn = d + 1, c = moonDiff(dn);
      if (p > c + 180) return refineNM(d, dn);
      p = c; d = dn;
    }
    return nm + 29.53;
  }
  const nmCache = new Map();
  function amanta(jd) {
    const nm = prevNM(jd);
    const k = Math.round(nm * 10);
    if (nmCache.has(k)) return nmCache.get(k);
    const r1 = Math.floor(sunSid(nm) / 30);
    const r2 = Math.floor(sunSid(nextNM(nm)) / 30);
    const res = { idx: (r1 + 1) % 12, isAdhik: r1 === r2 };
    if (nmCache.size > 4000) nmCache.clear();
    nmCache.set(k, res);
    return res;
  }
  function toHijri(y, m, d) {
    const jd = Math.floor(julianDay(y, m, d, 12) + 0.5);
    const l = jd - 1948440 + 10632;
    const n = Math.floor((l - 1) / 10631);
    const l1 = l - 10631 * n + 354;
    const j = Math.floor((10985 - l1) / 5316) * Math.floor((50 * l1) / 17719) + Math.floor(l1 / 5670) * Math.floor((43 * l1) / 15238);
    const l2 = l1 - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) - Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
    const hm = Math.floor((24 * l2) / 709);
    const hd = l2 - Math.floor((709 * hm) / 24);
    const hy = 30 * n + j - 30;
    return { year: hy, month: hm, day: hd, monthName: HIJRI_MONTHS[(hm - 1 + 12) % 12] };
  }
  const moonIcon = (t) => t === 15 ? '🌕' : t === 30 ? '🌑' : t <= 3 ? '🌒' : t <= 9 ? '🌓' : t <= 14 ? '🌔' : t <= 19 ? '🌖' : t <= 25 ? '🌗' : '🌘';

  const dayCache = new Map();
  function getDay(year, month, day) {
    const k = `${year}-${month}-${day}`;
    if (dayCache.has(k)) return dayCache.get(k);
    const jdSR = julianDay(year, month, day, 0.5);
    const jdNoon = julianDay(year, month, day, 6.5);
    const jdEve = julianDay(year, month, day, 13.5);
    const jdNight = julianDay(year, month, day, 18.0);
    const tithi = tithiAt(jdSR);
    const paksha = tithi <= 15 ? 'Shukla' : 'Krishna';
    const am = amanta(jdSR);
    const pmIdx = tithi > 15 ? (am.idx + 1) % 12 : am.idx;
    const beforeNY = month <= 4 && (am.idx >= 9 || (am.idx === 0 && tithi > 15));
    const ss = sunSid(jdSR);
    const res = {
      tithi, tithiNoon: tithiAt(jdNoon), tithiEve: tithiAt(jdEve), tithiNight: tithiAt(jdNight),
      tithiName: TITHI_NAMES[tithi - 1],
      shortTithi: `${paksha[0]}${tithi <= 15 ? tithi : tithi - 15}`,
      paksha, amantaIdx: am.idx, pmIdx, isAdhik: am.isAdhik,
      monthLabel: (am.isAdhik ? 'Adhik ' : '') + HINDU_MONTHS[pmIdx],
      vikramSamvat: beforeNY ? year + 56 : year + 57,
      sakaSamvat: beforeNY ? year - 79 : year - 78,
      nakIdx: Math.floor(moonSid(jdSR) / (360 / 27)),
      nakshatra: NAKSHATRAS[Math.floor(moonSid(jdSR) / (360 / 27))],
      sunSid: ss, sunRashiIdx: Math.floor(ss / 30),
      moonEmoji: moonIcon(tithi),
      isPurnima: tithi === 15, isAmavasya: tithi === 30, isEkadashi: tithi === 11 || tithi === 26,
      hijri: toHijri(year, month, day)
    };
    if (dayCache.size > 15000) dayCache.clear();
    dayCache.set(k, res);
    return res;
  }

  return { HINDU_MONTHS, getDay };
})();
