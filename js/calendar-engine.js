/* URXMP — Indian & Gujarat Calendar Engine (Every Year 2000–2100)
   - Official verified DoPT 2027 + Gujarat GAD/RBI 2027 holidays
   - Astronomical Lahiri Panchang + Computus Easter + Hijri estimates for 2000–2100 */
window.URXMPCalendar = (() => {
  const P = window.URXMPPanchang;
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const MONTHS_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const pad2 = (n) => String(n).padStart(2, '0');
  const toISO = (y, m, d) => `${y}-${pad2(m)}-${pad2(d)}`;
  const daysInMonth = (y, m) => new Date(y, m, 0).getDate();
  const addDays = (y, m, d, delta) => {
    const dt = new Date(Date.UTC(y, m - 1, d + delta));
    return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate(), iso: toISO(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate()) };
  };

  function easter(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
    const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    return { y, m: Math.floor((h + l - 7 * m + 114) / 31), d: ((h + l - 7 * m + 114) % 31) + 1 };
  }

  /* Verified Official 2027 (DoPT + Gujarat GAD/RBI Ahmedabad) */
  const OFFICIAL_2027 = [
    ['2027-01-01',"New Year's Day",'cultural','Restricted Holiday',false,'First day of 2027 (DoPT Restricted).'],
    ['2027-01-13','Lohri','cultural','Cultural Observance',false,'Harvest bonfire evening across North India.'],
    ['2027-01-14','Uttarayan / Makar Sankranti','gujarat','Gujarat Public & Bank Holiday',false,'Official Gujarat holiday (Kite Festival) & DoPT Restricted.'],
    ['2027-01-15','Vasi Uttarayan / Pongal / Guru Gobind Singh Jayanti','gujarat','Optional / Restricted Holiday',false,'Gujarat optional holiday; Pongal & Prakash Parv.'],
    ['2027-01-23','Netaji Subhas Chandra Bose Jayanti','cultural','National Observance',false,'Parakram Diwas.'],
    ['2027-01-26','Republic Day','national','Official Public Holiday',false,'78th Republic Day — National & Gujarat Public Holiday.'],
    ['2027-02-11','Vasant Panchami (Saraswati Puja)','religious','Restricted Holiday',true,'Magha Shukla Panchami — Maa Saraswati Puja.'],
    ['2027-02-19','Shivaji Maharaj Jayanti','cultural','Restricted Holiday',false,'Birth anniversary of Chhatrapati Shivaji Maharaj.'],
    ['2027-02-20','Guru Ravidas Jayanti','religious','Restricted Holiday',true,'Magha Purnima observance.'],
    ['2027-03-05','Jamat-ul-Vida','religious','Restricted Holiday',true,'Last Friday of Ramadan (moon sighting provisional).'],
    ['2027-03-06','Maha Shivaratri','gujarat','Gujarat Public & Bank Holiday',false,'Maha Vad-13 — Gujarat Public Holiday (DoPT Restricted).'],
    ['2027-03-10','Ramzan Eid (Eid-ul-Fitr)','religious','Official Public Holiday',true,'Gazetted & Gujarat Holiday (subject to moon sighting).'],
    ['2027-03-22','Holika Dahan / Dol Yatra','religious','Restricted Holiday',true,'Phalguna Purnima bonfire observance.'],
    ['2027-03-23','Holi (2nd Day) / Dhuleti','gujarat','Official Public Holiday',false,'Gazetted & Gujarat Public/Bank Holiday.'],
    ['2027-03-26','Good Friday','religious','Official Public Holiday',false,'Long Weekend (Fri–Sun) — Gazetted & Gujarat Holiday.'],
    ['2027-03-28','Easter Sunday','religious','Restricted Holiday',false,'Easter Sunday celebration.'],
    ['2027-04-01','Annual Closing of Bank Accounts','gujarat','Bank Holiday Only',false,'Gujarat RBI/Treasury annual closing (banks only).'],
    ['2027-04-07','Gudi Padwa / Ugadi / Chaitra Navratri','religious','Restricted Holiday',true,'Chaitra Shukla Pratipada — Cheti Chand & 1st Navratri.'],
    ['2027-04-14','Dr. B. R. Ambedkar Jayanti / Vaisakhi / Vishu','gujarat','Gujarat Public & Bank Holiday',false,'Official Gujarat Public Holiday + Solar New Years.'],
    ['2027-04-15','Ram Navami / Poila Baisakh / Bohag Bihu','religious','Official Public Holiday',false,'Gazetted & Gujarat Public Holiday.'],
    ['2027-04-19','Mahavir Janma Kalyanak (Mahavir Jayanti)','religious','Official Public Holiday',false,'Long Weekend (Sat–Mon) — Gazetted & Gujarat Holiday.'],
    ['2027-04-21','Hanuman Jayanti','religious','Religious Observance',true,'Chaitra Purnima observance.'],
    ['2027-05-01','Gujarat Foundation Day / Labour Day','gujarat','State Observance',false,'Gujarat & Maharashtra Day (1960) + May Day.'],
    ['2027-05-08','Parshuram Jayanti','gujarat','Gujarat Weekend Observance',true,'Vaishakh Sud-2/3; falls on 2nd Saturday.'],
    ['2027-05-09','Akshaya Tritiya / Tagore Jayanti','religious','Restricted Holiday',true,'Auspicious beginning & Rabindra Jayanti.'],
    ['2027-05-17','Bakri-Eid (Eid-ul-Adha)','religious','Official Public Holiday',true,'Long Weekend (Sat–Mon) — moon sighting provisional.'],
    ['2027-05-20','Buddha Purnima','religious','Official Public Holiday',false,'DoPT Gazetted Holiday.'],
    ['2027-06-16','Muharram (Ashura)','religious','Official Public Holiday',true,'Gazetted & Gujarat Holiday (moon sighting provisional).'],
    ['2027-06-21','International Yoga Day','cultural','Global Observance',false,'Annual celebration of Yoga.'],
    ['2027-07-05','Rath Yatra','religious','Restricted Holiday',true,'Ashadha Shukla Dwitiya — Puri & Ahmedabad.'],
    ['2027-07-18','Guru Purnima','religious','Religious Observance',true,'Ashadha Purnima — honoring mentors & teachers.'],
    ['2027-08-06','Hariyali Teej','cultural','Cultural Observance',true,'Shravana Shukla Tritiya.'],
    ['2027-08-07','Nag Panchami','religious','Religious Observance',true,'Shravana Shukla Panchami.'],
    ['2027-08-15','Independence Day','national','Official Public Holiday',false,'81st Independence Day (Sunday).'],
    ['2027-08-15','Parsi New Year (Pateti) & Milad-un-Nabi*','gujarat','Weekend Observance',true,'Pateti + Id-e-Milad* (moon sighting provisional).'],
    ['2027-08-17','Raksha Bandhan','gujarat','Gujarat Public & Bank Holiday',false,'Shravana Purnima — Gujarat Public Holiday & DoPT Restricted.'],
    ['2027-08-25','Janmashtami (Shravan Vad-8)','gujarat','Official Public Holiday',false,'Gazetted & Gujarat Public/Bank Holiday.'],
    ['2027-09-04','Samvatsari & Ganesh Chaturthi','gujarat','Gujarat Public & Bank Holiday',false,'Gujarat Public Holiday (Samvatsari) + DoPT Restricted (Ganesh Chaturthi).'],
    ['2027-09-05',"Teachers' Day",'cultural','National Observance',false,'Dr. S. Radhakrishnan Jayanti.'],
    ['2027-09-12','Onam (Thiruvonam)','cultural','Restricted Holiday',true,'Kerala harvest festival.'],
    ['2027-09-14','Anant Chaturdashi / Ganesh Visarjan','religious','Religious Observance',true,'End of 10-day Ganeshotsav.'],
    ['2027-09-30','Sharad Navratri Begins','gujarat','Cultural / Religious Festival',true,'9 nights of Maa Durga & Garba season begins!'],
    ['2027-10-02','Mahatma Gandhi Jayanti','national','Official Public Holiday',false,'National & Gujarat Public Holiday (Saturday).'],
    ['2027-10-07','Durga Ashtami (Maha Ashtami)','religious','Restricted Holiday',true,'8th day of Navratri / Durga Puja.'],
    ['2027-10-08','Maha Navami','religious','Restricted Holiday',true,'9th day of Navratri.'],
    ['2027-10-09','Dussehra (Vijaya Dashami)','religious','Official Public Holiday',false,'DoPT Gazetted Holiday (2nd Saturday).'],
    ['2027-10-15','Sharad Purnima / Valmiki Jayanti','religious','Restricted Holiday',true,'Ashwin Purnima / Sharad Poonam.'],
    ['2027-10-18','Karwa Chauth','religious','Restricted Holiday',true,'Kartika Krishna Chaturthi.'],
    ['2027-10-27','Vagh Baras / Dhanteras','gujarat','Festival Observance',true,'5-day Diwali week begins.'],
    ['2027-10-28','Kali Chaudas / Naraka Chaturdashi','religious','Restricted Holiday',true,'Chhoti Diwali / Kali Chaudas.'],
    ['2027-10-29','Diwali (Deepavali)','religious','Official Public Holiday',false,'Long Weekend (Fri–Sun) — Gazetted & Gujarat Holiday.'],
    ['2027-10-30','Bestu Varas (Gujarati New Year — VS 2084)','gujarat','Gujarat Public & Bank Holiday',false,'Kartak Sud-1 — Vikram Samvat 2084 New Year & Govardhan Puja.'],
    ['2027-10-31','Sardar Patel Jayanti & Bhai Bij','national','National Observance',false,'Rashtriya Ekta Diwas + Bhai Dooj (Sunday).'],
    ['2027-11-03','Labh Pancham','gujarat','Cultural Observance',true,'Kartak Sud-5 — Gujarat auspicious reopening day.'],
    ['2027-11-04','Chhath Puja (Surya Shashthi)','religious','Restricted Holiday',true,'Kartika Shukla Shashthi.'],
    ['2027-11-09','Devutthana Ekadashi / Tulsi Vivah','religious','Religious Observance',true,'End of Chaturmas.'],
    ['2027-11-14',"Guru Nanak Jayanti / Children's Day",'religious','Official Public Holiday',false,'Gurpurab (Kartik Purnima) + Bal Diwas (Sunday).'],
    ['2027-11-24',"Guru Tegh Bahadur's Martyrdom Day",'religious','Restricted Holiday',false,'DoPT Restricted Holiday.'],
    ['2027-12-24','Christmas Eve','religious','Restricted Holiday',false,'DoPT Restricted Holiday.'],
    ['2027-12-25','Christmas Day','religious','Official Public Holiday',false,'DoPT Gazetted Holiday (Saturday).'],
    ['2027-12-31',"New Year's Eve",'cultural','Cultural Observance',false,'Year-end review day!']
  ];

  const yearCache = new Map();
  function push(map, iso, obj) {
    if (!map.has(iso)) map.set(iso, []);
    map.get(iso).push(obj);
  }

  function buildYear(year) {
    if (yearCache.has(year)) return yearCache.get(year);
    const map = new Map();
    if (year === 2027) {
      OFFICIAL_2027.forEach(([date, title, category, status, provisional, desc]) => {
        push(map, date, { date, title, category, status, provisional, desc, official: status.includes('Public') || status.includes('Restricted') || status.includes('Bank') });
      });
    } else {
      const days = [];
      for (let m = 1; m <= 12; m++) {
        const dim = daysInMonth(year, m);
        for (let d = 1; d <= dim; d++) days.push({ y: year, m, d, iso: toISO(year, m, d), p: P.getDay(year, m, d) });
      }
      // Fixed National, Gujarat & Civic holidays
      [
        [1,1,"New Year's Day",'cultural','Restricted Holiday',false,'First day of the year.'],
        [1,23,'Netaji Subhas Chandra Bose Jayanti','cultural','National Observance',false,'Parakram Diwas.'],
        [1,26,'Republic Day','national','Official Public Holiday',false,'National & Gujarat Public Holiday.'],
        [2,19,'Shivaji Maharaj Jayanti','cultural','Restricted Holiday',false,'Birth anniversary of Shivaji Maharaj.'],
        [4,14,'Dr. B. R. Ambedkar Jayanti','gujarat','Gujarat Public Holiday',false,'National observance & Gujarat public holiday.'],
        [5,1,'Gujarat Foundation Day / Labour Day','gujarat','State Observance',false,'Gujarat Day & International Workers Day.'],
        [6,21,'International Yoga Day','cultural','Global Observance',false,'Annual celebration of Yoga.'],
        [8,15,'Independence Day','national','Official Public Holiday',false,'National Holiday of India.'],
        [9,5,"Teachers' Day",'cultural','National Observance',false,'Dr. S. Radhakrishnan Jayanti.'],
        [10,2,'Mahatma Gandhi Jayanti','national','Official Public Holiday',false,'National & Gujarat Public Holiday.'],
        [10,31,'Sardar Patel Jayanti','national','National Observance',false,'Rashtriya Ekta Diwas.'],
        [11,14,"Children's Day (Bal Diwas)",'cultural','National Observance',false,'Bal Diwas.'],
        [12,24,'Christmas Eve','religious','Restricted Holiday',false,'Christmas Eve.'],
        [12,25,'Christmas Day','religious','Official Public Holiday',false,'Official Gazetted Holiday.'],
        [12,31,"New Year's Eve",'cultural','Cultural Observance',false,'Final day of the year.']
      ].forEach(([m, d, title, category, status, provisional, desc]) => push(map, toISO(year, m, d), { date: toISO(year, m, d), title, category, status, provisional, desc, official: status.includes('Public') || status.includes('Restricted') }));

      // Makar Sankranti / Uttarayan (Sun sidereal crossing 270°)
      for (let i = 1; i < 32; i++) {
        if (days[i - 1].p.sunSid < 270 && days[i].p.sunSid >= 270) {
          push(map, days[i].iso, { date: days[i].iso, title: 'Uttarayan / Makar Sankranti / Pongal', category: 'gujarat', status: 'Gujarat Public Holiday', provisional: false, desc: 'Solar Capricorn transit (Uttarayan).', official: true });
          const lo = addDays(year, days[i].m, days[i].d, -1);
          push(map, lo.iso, { date: lo.iso, title: 'Lohri', category: 'cultural', status: 'Cultural Observance', provisional: false, desc: 'Harvest bonfire festival.', official: false });
          break;
        }
      }
      // Easter & Good Friday
      const ea = easter(year);
      const gf = addDays(ea.y, ea.m, ea.d, -2);
      push(map, gf.iso, { date: gf.iso, title: 'Good Friday', category: 'religious', status: 'Official Public Holiday', provisional: false, desc: 'Christian observance before Easter.', official: true });
      push(map, toISO(ea.y, ea.m, ea.d), { date: toISO(ea.y, ea.m, ea.d), title: 'Easter Sunday', category: 'religious', status: 'Restricted Holiday', provisional: false, desc: 'Easter Sunday.', official: true });

      const addLunar = (fn, title, category, status, desc, offset = 0) => {
        const hit = days.find((x) => !x.p.isAdhik && fn(x.p));
        if (!hit) return null;
        const target = offset ? addDays(hit.y, hit.m, hit.d, offset) : hit;
        push(map, target.iso, { date: target.iso, title, category, status, provisional: true, desc, official: status.includes('Public') || status.includes('Restricted') });
        return target;
      };
      addLunar((p) => p.amantaIdx === 10 && (p.tithi === 5 || p.tithiNoon === 5), 'Vasant Panchami', 'religious', 'Restricted Holiday', 'Magha Shukla Panchami.');
      addLunar((p) => p.pmIdx === 11 && p.tithiNight === 29, 'Maha Shivaratri', 'gujarat', 'Gujarat Public Holiday', 'Phalguna Krishna Chaturdashi (Nishita).');
      const holika = addLunar((p) => p.amantaIdx === 11 && (p.tithi === 15 || p.tithiEve === 15), 'Holika Dahan', 'religious', 'Restricted Holiday', 'Phalguna Purnima.');
      if (holika) { const hd = addDays(holika.y, holika.m, holika.d, 1); push(map, hd.iso, { date: hd.iso, title: 'Holi / Dhuleti', category: 'gujarat', status: 'Official Public Holiday', provisional: true, desc: 'Festival of colors.', official: true }); }
      addLunar((p) => p.amantaIdx === 0 && (p.tithi === 1 || p.tithiNoon === 1), 'Gudi Padwa / Ugadi / Chaitra Navratri', 'religious', 'Restricted Holiday', 'Hindu New Year.');
      addLunar((p) => p.amantaIdx === 0 && (p.tithi === 9 || p.tithiNoon === 9), 'Ram Navami', 'religious', 'Official Public Holiday', 'Chaitra Shukla Navami.');
      addLunar((p) => p.amantaIdx === 0 && (p.tithi === 13 || p.tithiNoon === 13), 'Mahavir Jayanti', 'religious', 'Official Public Holiday', 'Jain festival.');
      addLunar((p) => p.amantaIdx === 1 && p.tithi === 3, 'Akshaya Tritiya / Parshuram Jayanti', 'religious', 'Restricted Holiday', 'Vaishakha Shukla Tritiya.');
      addLunar((p) => p.amantaIdx === 1 && p.tithi === 15, 'Buddha Purnima', 'religious', 'Official Public Holiday', 'Vaishakha Purnima.');
      addLunar((p) => p.amantaIdx === 3 && p.tithi === 2, 'Rath Yatra', 'religious', 'Restricted Holiday', 'Ashadha Shukla Dwitiya.');
      addLunar((p) => p.amantaIdx === 3 && p.tithi === 15, 'Guru Purnima', 'religious', 'Religious Observance', 'Ashadha Purnima.');
      addLunar((p) => p.amantaIdx === 4 && (p.tithi === 15 || p.tithiEve === 15), 'Raksha Bandhan', 'gujarat', 'Gujarat Public Holiday', 'Shravana Purnima.');
      addLunar((p) => p.pmIdx === 5 && p.tithiNight === 23, 'Krishna Janmashtami', 'gujarat', 'Official Public Holiday', 'Bhadrapada Krishna Ashtami.');
      addLunar((p) => p.amantaIdx === 5 && p.tithi === 4, 'Ganesh Chaturthi / Samvatsari', 'gujarat', 'Gujarat Public Holiday', 'Bhadrapada Shukla Chaturthi.');
      addLunar((p) => p.amantaIdx === 6 && (p.tithi === 1 || p.tithiNoon === 1), 'Sharad Navratri Begins', 'gujarat', 'Cultural Festival', '9 nights of Garba & Durga Puja.');
      addLunar((p) => p.amantaIdx === 6 && (p.tithi === 10 || p.tithiEve === 10), 'Dussehra (Vijaya Dashami)', 'religious', 'Official Public Holiday', 'Ashwin Shukla Dashami.');
      addLunar((p) => p.pmIdx === 7 && p.tithiEve === 19, 'Karwa Chauth', 'religious', 'Restricted Holiday', 'Kartika Krishna Chaturthi.');
      const diw = addLunar((p) => p.pmIdx === 7 && p.tithiEve === 30, 'Diwali (Deepavali)', 'religious', 'Official Public Holiday', 'Kartika Amavasya — Festival of Lights.');
      if (diw) {
        const dt = addDays(diw.y, diw.m, diw.d, -2); push(map, dt.iso, { date: dt.iso, title: 'Dhanteras', category: 'gujarat', status: 'Festival Observance', provisional: true, desc: 'Diwali week begins.', official: false });
        const bv = addDays(diw.y, diw.m, diw.d, 1); push(map, bv.iso, { date: bv.iso, title: 'Bestu Varas / Govardhan Puja', category: 'gujarat', status: 'Gujarat Public Holiday', provisional: true, desc: 'Gujarati New Year (Kartak Sud-1).', official: true });
        const bb = addDays(diw.y, diw.m, diw.d, 2); push(map, bb.iso, { date: bb.iso, title: 'Bhai Bij / Bhai Dooj', category: 'gujarat', status: 'Restricted Holiday', provisional: true, desc: 'Kartak Sud-2.', official: true });
        const ch = addDays(diw.y, diw.m, diw.d, 6); push(map, ch.iso, { date: ch.iso, title: 'Chhath Puja', category: 'religious', status: 'Restricted Holiday', provisional: true, desc: 'Surya Shashthi.', official: true });
      }
      addLunar((p) => p.amantaIdx === 7 && p.tithi === 15, 'Guru Nanak Jayanti / Kartik Purnima', 'religious', 'Official Public Holiday', 'Gurpurab & Dev Diwali.');

      // Islamic Hijri (provisional)
      days.forEach(({ iso, p }) => {
        if (p.hijri.month === 1 && p.hijri.day === 10) push(map, iso, { date: iso, title: 'Muharram (Ashura)*', category: 'religious', status: 'Official Public Holiday', provisional: true, desc: 'Provisional Hijri estimate (moon sighting).', official: true });
        if (p.hijri.month === 3 && p.hijri.day === 12) push(map, iso, { date: iso, title: 'Milad-un-Nabi*', category: 'religious', status: 'Official Public Holiday', provisional: true, desc: 'Provisional Hijri estimate.', official: true });
        if (p.hijri.month === 10 && p.hijri.day === 1) push(map, iso, { date: iso, title: 'Eid-ul-Fitr*', category: 'religious', status: 'Official Public Holiday', provisional: true, desc: 'Provisional Hijri estimate (moon sighting).', official: true });
        if (p.hijri.month === 12 && p.hijri.day === 10) push(map, iso, { date: iso, title: 'Eid-ul-Zuha (Bakrid)*', category: 'religious', status: 'Official Public Holiday', provisional: true, desc: 'Provisional Hijri estimate (moon sighting).', official: true });
      });
    }
    if (yearCache.size > 30) yearCache.clear();
    yearCache.set(year, map);
    return map;
  }

  function getForDate(iso) {
    const y = Number(iso.slice(0, 4));
    return buildYear(y).get(iso) || [];
  }
  function getYearList(year) {
    const map = buildYear(year);
    const out = [];
    for (const list of map.values()) list.forEach((e) => out.push(e));
    return out.sort((a, b) => a.date.localeCompare(b.date));
  }
  function getUpcoming(fromISO, limit = 6) {
    const y = Number(fromISO.slice(0, 4));
    const list = [...getYearList(y), ...getYearList(Math.min(2100, y + 1))];
    return list.filter((e) => e.date >= fromISO).slice(0, limit);
  }
  const CAT_META = {
    national: { label: 'National Holiday', badge: 'badge-rose' },
    gujarat: { label: 'Gujarat State', badge: 'badge-green' },
    religious: { label: 'Religious Festival', badge: 'badge-violet' },
    cultural: { label: 'Cultural Event', badge: 'badge-sky' },
    personal: { label: 'Personal Event', badge: 'badge-indigo' }
  };
  return { MONTHS, MONTHS_SHORT, pad2, toISO, daysInMonth, buildYear, getForDate, getYearList, getUpcoming, CAT_META };
})();
