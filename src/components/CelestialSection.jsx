import { useEffect, useRef, useState } from 'react';
import { getTimeBreakdown, toPersianDigits } from '../utils/persian';

const STARS = [
  { name: 'Betelgeuse', fa: 'ابط‌الجوزا', ra: 5.92, dec: 7.41, mag: 0.45 },
  { name: 'Rigel', fa: 'رجل‌الجبار', ra: 5.24, dec: -8.2, mag: 0.18 },
  { name: 'Bellatrix', fa: 'ناجد', ra: 5.42, dec: 6.35, mag: 1.64 },
  { name: 'Alnilam', fa: 'نظام', ra: 5.6, dec: -1.2, mag: 1.69 },
  { name: 'Alnitak', fa: 'نطاق', ra: 5.68, dec: -1.94, mag: 1.74 },
  { name: 'Mintaka', fa: 'منطقه', ra: 5.53, dec: -0.3, mag: 2.25 },
  { name: 'Saiph', fa: 'سیف', ra: 5.8, dec: -9.67, mag: 2.07 },
  { name: 'Dubhe', fa: 'دبه', ra: 11.06, dec: 61.75, mag: 1.81 },
  { name: 'Merak', fa: 'مراق', ra: 11.03, dec: 56.38, mag: 2.34 },
  { name: 'Phecda', fa: 'فخذ', ra: 11.9, dec: 53.69, mag: 2.41 },
  { name: 'Megrez', fa: 'مغرز', ra: 12.26, dec: 57.03, mag: 3.32 },
  { name: 'Alioth', fa: 'جون', ra: 12.9, dec: 55.96, mag: 1.76 },
  { name: 'Mizar', fa: 'عناق', ra: 13.4, dec: 54.93, mag: 2.23 },
  { name: 'Alkaid', fa: 'قائد', ra: 13.79, dec: 49.31, mag: 1.85 },
  { name: 'Schedar', fa: 'صدر', ra: 0.68, dec: 56.54, mag: 2.24 },
  { name: 'Caph', fa: 'کف‌الخضیب', ra: 0.15, dec: 59.15, mag: 2.28 },
  { name: 'Navi', fa: 'ناوی', ra: 0.94, dec: 60.72, mag: 2.15 },
  { name: 'Ruchbah', fa: 'رکبه', ra: 1.43, dec: 60.24, mag: 2.66 },
  { name: 'Segin', fa: 'سجین', ra: 1.91, dec: 63.67, mag: 3.35 },
  { name: 'Vega', fa: 'نسرِ واقع', ra: 18.62, dec: 38.78, mag: 0.03 },
  { name: 'Deneb', fa: 'ذنب‌الدجاجه', ra: 20.69, dec: 45.28, mag: 1.25 },
  { name: 'Altair', fa: 'نسرِ طائر', ra: 19.85, dec: 8.87, mag: 0.76 },
  { name: 'Polaris', fa: 'ستاره‌یِ قطبی', ra: 2.53, dec: 89.26, mag: 1.97 },
  { name: 'Sirius', fa: 'شعرایِ یمانی', ra: 6.75, dec: -16.72, mag: -1.46 },
  { name: 'Procyon', fa: 'شعرایِ شامی', ra: 7.65, dec: 5.22, mag: 0.4 },
  { name: 'Capella', fa: 'عیوق', ra: 5.28, dec: 46.0, mag: 0.08 },
  { name: 'Aldebaran', fa: 'دبران', ra: 4.6, dec: 16.51, mag: 0.87 },
  { name: 'Arcturus', fa: 'سماکِ رامح', ra: 14.26, dec: 19.18, mag: -0.05 },
  { name: 'Spica', fa: 'سماکِ اعزل', ra: 13.42, dec: -11.16, mag: 0.98 },
  { name: 'Antares', fa: 'قلب‌العقرب', ra: 16.49, dec: -26.43, mag: 1.06 },
  { name: 'Regulus', fa: 'قلب‌الاسد', ra: 10.14, dec: 11.97, mag: 1.36 },
  { name: 'Fomalhaut', fa: 'فم‌الحوت', ra: 22.96, dec: -29.62, mag: 1.17 },
  { name: 'Castor', fa: 'رأس‌التوأم', ra: 7.58, dec: 31.89, mag: 1.58 },
  { name: 'Pollux', fa: 'مؤخرِ توأم', ra: 7.76, dec: 28.03, mag: 1.16 }
];

const CONSTELLATION_LINES = [
  ['Betelgeuse', 'Bellatrix'],
  ['Bellatrix', 'Mintaka'],
  ['Mintaka', 'Alnilam'],
  ['Alnilam', 'Alnitak'],
  ['Alnitak', 'Saiph'],
  ['Saiph', 'Rigel'],
  ['Rigel', 'Mintaka'],
  ['Betelgeuse', 'Alnitak'],
  ['Dubhe', 'Merak'],
  ['Merak', 'Phecda'],
  ['Phecda', 'Megrez'],
  ['Megrez', 'Dubhe'],
  ['Megrez', 'Alioth'],
  ['Alioth', 'Mizar'],
  ['Mizar', 'Alkaid'],
  ['Caph', 'Schedar'],
  ['Schedar', 'Navi'],
  ['Navi', 'Ruchbah'],
  ['Ruchbah', 'Segin'],
  ['Vega', 'Deneb'],
  ['Deneb', 'Altair'],
  ['Altair', 'Vega']
];

function computeLocalSiderealHours(dateStr, lonDeg) {
  const d = new Date(dateStr);
  const jd = d.getTime() / 86400000 + 2440587.5;
  const gmst = 18.697374558 + 24.06570982441908 * (jd - 2451545.0);
  return (((gmst + lonDeg / 15) % 24) + 24) % 24;
}

function getMoonPhaseRatio(dateStr) {
  const d = new Date(dateStr);
  const synodic = 29.53058867;
  const refNewMoon = new Date('2000-01-06T18:14:00Z').getTime();
  const days = (d.getTime() - refNewMoon) / 86400000;
  return (((days % synodic) + synodic) % synodic) / synodic;
}

function renderStarChartToCanvas(canvas, size, profile, viewState = {}, includePosterFrame = false) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const { azOffset = 0, tiltOffset = 0, zoom = 1, hoverPoint = null, time = 0 } = viewState;

  ctx.fillStyle = '#fbf7f2';
  ctx.fillRect(0, 0, W, H);

  const cx = W / 2;
  const cy = includePosterFrame ? H * 0.42 : H / 2;
  const radius = includePosterFrame ? W * 0.37 : size * 0.42;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#271a1e';
  ctx.fill();
  ctx.clip();

  const diskGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, radius);
  diskGrad.addColorStop(0, '#3a242b');
  diskGrad.addColorStop(1, '#1f1317');
  ctx.fillStyle = diskGrad;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

  // Subtle background starfield rotating gently with azimuth offset
  let seed = new Date(profile.startDate).getTime() % 100000 || 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 320; i++) {
    const baseAngle = rand() * Math.PI * 2 + azOffset * 0.6;
    const dist = Math.sqrt(rand()) * radius * zoom;
    const sx = cx + Math.cos(baseAngle) * dist;
    const sy = cy + Math.sin(baseAngle) * dist + tiltOffset * 40;
    const twinkle = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * 0.002 + i));
    ctx.fillStyle = `rgba(251, 247, 242, ${twinkle})`;
    ctx.beginPath();
    ctx.arc(sx, sy, rand() * 1.1 + 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Projection of real stars over Yazd (or configured lat/lon)
  const lst = computeLocalSiderealHours(profile.startDate, profile.longitude || 54.3569);
  const latRad = ((profile.latitude || 31.8974) * Math.PI) / 180 + tiltOffset * 0.35;
  const projected = {};
  let hoveredStar = null;

  STARS.forEach((st) => {
    const haRad = ((lst - st.ra) * 15 * Math.PI) / 180 + azOffset;
    const decRad = (st.dec * Math.PI) / 180;
    const sinAlt = Math.sin(decRad) * Math.sin(latRad) + Math.cos(decRad) * Math.cos(latRad) * Math.cos(haRad);
    const alt = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
    if (alt < -0.18) return;

    const cosAz =
      (Math.sin(decRad) - Math.sin(alt) * Math.sin(latRad)) / (Math.cos(alt) * Math.cos(latRad) + 1e-6);
    const sinAz = (-Math.cos(decRad) * Math.sin(haRad)) / (Math.cos(alt) + 1e-6);
    const az = Math.atan2(sinAz, cosAz);
    const rNorm = ((Math.PI / 2 - alt) / (Math.PI / 2 + 0.18)) * zoom;
    const px = cx + rNorm * radius * Math.sin(az);
    const py = cy - rNorm * radius * Math.cos(az);
    projected[st.name] = { x: px, y: py, mag: st.mag, fa: st.fa };

    if (hoverPoint && !includePosterFrame) {
      const d = Math.hypot(px - hoverPoint.x, py - hoverPoint.y);
      if (d < 22) hoveredStar = { x: px, y: py, fa: st.fa };
    }
  });

  ctx.strokeStyle = 'rgba(222, 192, 149, 0.5)';
  ctx.lineWidth = includePosterFrame ? 1.6 : 1.1;
  CONSTELLATION_LINES.forEach(([a, b]) => {
    if (projected[a] && projected[b]) {
      ctx.beginPath();
      ctx.moveTo(projected[a].x, projected[a].y);
      ctx.lineTo(projected[b].x, projected[b].y);
      ctx.stroke();
    }
  });

  Object.values(projected).forEach((p) => {
    const starR = Math.max(1.6, (3.3 - p.mag * 0.55) * (includePosterFrame ? 1.5 : 1));
    ctx.fillStyle = '#fff8ee';
    ctx.beginPath();
    ctx.arc(p.x, p.y, starR, 0, Math.PI * 2);
    ctx.fill();
  });

  if (hoveredStar) {
    ctx.strokeStyle = '#f2c98a';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(hoveredStar.x, hoveredStar.y, 10, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(251, 247, 242, 0.94)';
    ctx.font = '600 13px Vazirmatn, Tahoma';
    ctx.textAlign = 'center';
    ctx.fillText(hoveredStar.fa, hoveredStar.x, hoveredStar.y - 14);
  }

  ctx.restore();

  // Brass horizon rings
  ctx.strokeStyle = '#b88d58';
  ctx.lineWidth = includePosterFrame ? 2.5 : 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(184, 141, 88, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + (includePosterFrame ? 14 : 11), 0, Math.PI * 2);
  ctx.stroke();

  // Compass directions on horizon
  const dirs = [
    { label: 'شمال', ang: 0 },
    { label: 'شرق', ang: Math.PI / 2 },
    { label: 'جنوب', ang: Math.PI },
    { label: 'غرب', ang: (3 * Math.PI) / 2 }
  ];
  ctx.fillStyle = '#9c4155';
  ctx.font = includePosterFrame ? '600 22px Vazirmatn, Tahoma' : '600 11px Vazirmatn, Tahoma';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  dirs.forEach((d) => {
    const a = d.ang + azOffset;
    const dist = radius + (includePosterFrame ? 32 : 22);
    ctx.fillText(d.label, cx + Math.sin(a) * dist, cy - Math.cos(a) * dist);
  });

  if (includePosterFrame) {
    ctx.strokeStyle = 'rgba(184, 141, 88, 0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(48, 48, W - 96, H - 96);

    ctx.fillStyle = '#271a1e';
    ctx.textAlign = 'center';
    ctx.font = '700 50px "Noto Naskh Arabic", serif';
    ctx.fillText(`آسمانِ شبِ ۷ مهرِ ${profile.city} — برای ${profile.partnerName}`, W / 2, H * 0.8);

    ctx.fillStyle = '#9c4155';
    ctx.font = '500 28px Vazirmatn, Tahoma';
    ctx.fillText(`اولین دیدار: ۷ مهر  |  روزِ عقد: ۳۰ دی`, W / 2, H * 0.86);

    ctx.fillStyle = '#756267';
    ctx.font = '400 24px Vazirmatn, Tahoma';
    ctx.fillText(
      `${Number(profile.latitude).toFixed(2)}° N  ·  ${Number(profile.longitude).toFixed(2)}° E`,
      W / 2,
      H * 0.905
    );
  }
}

export default function CelestialSection({ state }) {
  const { profile, capsules, observations } = state;
  const [timer, setTimer] = useState(() => getTimeBreakdown(profile.startDate));
  const [aghdTimer, setAghdTimer] = useState(() =>
    getTimeBreakdown(profile.startDate, profile.aghdDate || '2027-01-20T18:00:00')
  );
  const [deckIdx, setDeckIdx] = useState(0);
  const [peeling, setPeeling] = useState(false);

  // Interactive movable Yazd star chart controls
  const [autoRotate, setAutoRotate] = useState(true);
  const [skyZoom, setSkyZoom] = useState(1);
  const skyViewRef = useRef({ azOffset: 0, tiltOffset: 0, zoom: 1, dragging: false, lastX: 0, lastY: 0, hover: null });
  const skyCanvasRef = useRef(null);

  useEffect(() => {
    skyViewRef.current.zoom = skyZoom;
  }, [skyZoom]);

  useEffect(() => {
    const id = setInterval(() => {
      setTimer(getTimeBreakdown(profile.startDate));
      setAghdTimer(getTimeBreakdown(profile.startDate, profile.aghdDate || '2027-01-20T18:00:00'));
    }, 1000);
    return () => clearInterval(id);
  }, [profile.startDate, profile.aghdDate]);

  useEffect(() => {
    const canvas = skyCanvasRef.current;
    if (!canvas) return;
    canvas.width = 480;
    canvas.height = 480;
    let animId;

    const loop = (time) => {
      if (autoRotate && !skyViewRef.current.dragging) {
        skyViewRef.current.azOffset += 0.0016;
      }
      renderStarChartToCanvas(
        canvas,
        480,
        profile,
        {
          azOffset: skyViewRef.current.azOffset,
          tiltOffset: skyViewRef.current.tiltOffset,
          zoom: skyViewRef.current.zoom,
          hoverPoint: skyViewRef.current.hover,
          time
        },
        false
      );
      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [profile, autoRotate]);

  const handleSkyPointerDown = (clientX, clientY) => {
    skyViewRef.current.dragging = true;
    skyViewRef.current.lastX = clientX;
    skyViewRef.current.lastY = clientY;
  };

  const handleSkyPointerMove = (clientX, clientY, rect) => {
    const rx = ((clientX - rect.left) / rect.width) * 480;
    const ry = ((clientY - rect.top) / rect.height) * 480;
    skyViewRef.current.hover = { x: rx, y: ry };

    if (!skyViewRef.current.dragging) return;
    const dx = clientX - skyViewRef.current.lastX;
    const dy = clientY - skyViewRef.current.lastY;
    skyViewRef.current.azOffset += dx * 0.008;
    skyViewRef.current.tiltOffset = Math.max(-0.9, Math.min(0.9, skyViewRef.current.tiltOffset + dy * 0.004));
    skyViewRef.current.lastX = clientX;
    skyViewRef.current.lastY = clientY;
  };

  const handleSkyPointerUp = () => {
    skyViewRef.current.dragging = false;
  };

  const resetSkyView = () => {
    skyViewRef.current.azOffset = 0;
    skyViewRef.current.tiltOffset = 0;
    setSkyZoom(1);
    setAutoRotate(false);
  };

  const downloadPoster = () => {
    const off = document.createElement('canvas');
    off.width = 1200;
    off.height = 1600;
    renderStarChartToCanvas(
      off,
      1200,
      profile,
      { azOffset: skyViewRef.current.azOffset, tiltOffset: skyViewRef.current.tiltOffset, zoom: skyZoom },
      true
    );
    const link = document.createElement('a');
    link.download = `sky-${profile.city}-for-${profile.partnerName}.png`;
    link.href = off.toDataURL('image/png');
    link.click();
  };

  const nextDeckCard = () => {
    if (!observations.length || peeling) return;
    setPeeling(true);
    setTimeout(() => {
      setDeckIdx((i) => (i + 1) % observations.length);
      setPeeling(false);
    }, 240);
  };

  const moonPhase = getMoonPhaseRatio(profile.startDate);
  const moonName =
    moonPhase < 0.12 || moonPhase > 0.88
      ? 'ماه نو'
      : moonPhase < 0.38
        ? 'هلالِ رو به رشد'
        : moonPhase < 0.62
          ? 'ماه کامل'
          : 'هلالِ رو به افول';

  return (
    <div>
      {/* Iconic Morning Silk Arch Hero */}
      <section className="editorial-hero">
        <div>
          <div className="section-kicker">از شبِ ۷ مهر تا ۳۰ دیِ ۱۴۰۵ — برایِ {profile.partnerName}</div>
          <h1 className="section-title" style={{ marginBottom: 18 }}>
            {profile.heroTitle}
          </h1>
          <p className="section-desc" style={{ marginBottom: 24 }}>
            {profile.heroSubtitle}
          </p>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 26 }}>
            {[
              { date: 'شبِ ۷ مهر', sub: 'اولین دیدار' },
              { date: '۳۰ دی', sub: 'روزِ عقدِ ما' },
              { date: '۲۲ اردیبهشت', sub: 'زادروزِ فاطمه' }
            ].map((m) => (
              <div
                key={m.date}
                style={{
                  background: '#fff',
                  border: '1px solid rgba(184, 141, 88, 0.35)',
                  borderRadius: 14,
                  padding: '8px 16px'
                }}
              >
                <div style={{ color: 'var(--rose)', fontWeight: 700, fontSize: '0.9rem' }}>{m.date}</div>
                <div style={{ color: 'var(--muted)', fontSize: '0.78rem' }}>{m.sub}</div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button className="btn-solid" onClick={nextDeckCard}>
              ورق زدنِ کارت یادداشت ←
            </button>
            <button className="btn-outline" onClick={downloadPoster}>
              دانلودِ پوسترِ آسمانِ {profile.city}
            </button>
          </div>
        </div>

        <div className="arch-frame">
          <img src="./assets/editorial-roses.jpg" alt="رزهای روشن و حریر" />
        </div>
      </section>

      {/* Tactile Peelable Card Stack + Dual Milestone Counters */}
      <section className="panel">
        <div className="grid-2" style={{ alignItems: 'center', gap: 40 }}>
          <div>
            <div className="section-kicker">تقویمِ دلِ ما</div>
            <h2 className="panel-title" style={{ marginBottom: 10 }}>
              از شبِ ۷ مهر تا روزِ عقدِ ۳۰ دی
            </h2>
            <p style={{ color: 'var(--muted)', marginBottom: 18, fontSize: '0.93rem' }}>
              زمانِ گذشته از اولین شبی که دیدمت و روزشمارِ رسیدن به ۳۰ دی:
            </p>

            <div style={{ fontSize: '0.82rem', color: 'var(--brass)', fontWeight: 600, marginBottom: 8 }}>
              گذشته از شبِ ۷ مهر (اولین دیدار):
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, textAlign: 'center', marginBottom: 18 }}>
              {[
                { val: timer.days, label: 'روز' },
                { val: timer.hours, label: 'ساعت' },
                { val: timer.minutes, label: 'دقیقه' },
                { val: timer.seconds, label: 'ثانیه' }
              ].map((u) => (
                <div key={u.label} style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 16, padding: '10px 6px' }}>
                  <div style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--ink)' }}>{toPersianDigits(u.val)}</div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>{u.label}</div>
                </div>
              ))}
            </div>

            <div style={{ fontSize: '0.82rem', color: 'var(--rose)', fontWeight: 600, marginBottom: 8 }}>
              {aghdTimer.unlocked ? 'گذشته از ۳۰ دی (عقدِ ما):' : 'روزشمار تا ۳۰ دی (روزِ عقدِ ما):'}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, textAlign: 'center' }}>
              {[
                { val: aghdTimer.days, label: 'روز' },
                { val: aghdTimer.hours, label: 'ساعت' },
                { val: aghdTimer.minutes, label: 'دقیقه' },
                { val: aghdTimer.seconds, label: 'ثانیه' }
              ].map((u) => (
                <div
                  key={u.label}
                  style={{
                    background: 'rgba(242, 228, 224, 0.55)',
                    border: '1px solid rgba(156, 65, 85, 0.28)',
                    borderRadius: 16,
                    padding: '10px 6px'
                  }}
                >
                  <div style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--rose)' }}>{toPersianDigits(u.val)}</div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>{u.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="deck-stack" onClick={nextDeckCard}>
            {[2, 1, 0].map((offset) => {
              if (!observations.length) return null;
              const item = observations[(deckIdx + offset) % observations.length];
              const rot = offset === 0 ? 0 : offset === 1 ? -2.2 : 2.6;
              const ty = offset * 10;
              const scale = 1 - offset * 0.04;
              const transform =
                offset === 0 && peeling
                  ? 'translateX(-110px) rotate(-9deg) scale(0.95)'
                  : `translateY(${ty}px) rotate(${rot}deg) scale(${scale})`;

              return (
                <div
                  key={item.id + '-' + offset}
                  className="note-card"
                  style={{
                    transform,
                    zIndex: 10 - offset,
                    opacity: offset === 0 && peeling ? 0 : offset === 0 ? 1 : 0.72
                  }}
                >
                  <div style={{ color: 'var(--brass)', fontSize: '0.84rem', fontWeight: 600 }}>
                    {item.category} · یادداشت {toPersianDigits(((deckIdx + offset) % observations.length) + 1)}
                  </div>
                  <div style={{ fontFamily: "'Noto Naskh Arabic', serif", fontSize: '1.26rem', lineHeight: 1.9 }}>
                    {item.text}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--muted)', textAlign: 'left' }}>
                    کلیک کن تا ورق بخوره ←
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Movable Astronomical Star Chart for Yazd */}
      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">رصدِ متحرکِ آسمانِ {profile.city} — شبِ ۷ مهر</h2>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className={autoRotate ? 'btn-solid' : 'btn-outline'} onClick={() => setAutoRotate((v) => !v)}>
              {autoRotate ? 'چرخشِ آرام: روشن' : 'چرخشِ آرام: خاموش'}
            </button>
            <button className="btn-outline" onClick={resetSkyView}>
              لحظه‌یِ دقیقِ ۷ مهر
            </button>
            <button className="btn-solid" onClick={downloadPoster}>
              دانلودِ پوستر (PNG)
            </button>
          </div>
        </div>

        <div className="grid-2" style={{ alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
            <canvas
              ref={skyCanvasRef}
              onMouseDown={(e) => handleSkyPointerDown(e.clientX, e.clientY)}
              onMouseMove={(e) => handleSkyPointerMove(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect())}
              onMouseUp={handleSkyPointerUp}
              onMouseLeave={() => {
                handleSkyPointerUp();
                skyViewRef.current.hover = null;
              }}
              onTouchStart={(e) => e.touches[0] && handleSkyPointerDown(e.touches[0].clientX, e.touches[0].clientY)}
              onTouchMove={(e) => {
                if (e.touches[0]) {
                  handleSkyPointerMove(e.touches[0].clientX, e.touches[0].clientY, e.currentTarget.getBoundingClientRect());
                }
              }}
              onTouchEnd={handleSkyPointerUp}
              style={{
                width: '100%',
                maxWidth: 400,
                aspectRatio: '1 / 1',
                cursor: 'grab',
                touchAction: 'none'
              }}
            />

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', maxWidth: 320 }}>
              <span style={{ fontSize: '0.82rem', color: 'var(--muted)', whiteSpace: 'nowrap' }}>بزرگ‌نمایی:</span>
              <input
                type="range"
                min="0.85"
                max="1.85"
                step="0.05"
                value={skyZoom}
                onChange={(e) => setSkyZoom(parseFloat(e.target.value))}
                style={{ width: '100%', accentColor: '#9c4155', cursor: 'pointer' }}
              />
              <span style={{ fontSize: '0.82rem', color: 'var(--rose)', fontWeight: 600 }}>
                {toPersianDigits(skyZoom.toFixed(1))}x
              </span>
            </div>
          </div>

          <div>
            <div style={{ color: 'var(--rose)', fontSize: '0.94rem', fontWeight: 600, marginBottom: 10 }}>
              مختصاتِ رصدِ {profile.city}: {toPersianDigits(Number(profile.latitude).toFixed(2))}° N ·{' '}
              {toPersianDigits(Number(profile.longitude).toFixed(2))}° E
            </div>
            <p style={{ color: 'var(--muted)', marginBottom: 18 }}>
              آسمانِ بالایِ سرِ یزد را با دست یا موس بچرخان و تکان بده؛ روی ستاره‌های درخشان مکث کنی نامِ فارسی‌شان دیده می‌شود. این نقشه بر اساسِ موقعیتِ جغرافیاییِ یزد در شبِ ۷ مهر محاسبه شده است.
            </p>
            <div
              style={{
                borderTop: '1px solid var(--border)',
                paddingTop: 14,
                display: 'flex',
                justifyContent: 'space-between',
                color: 'var(--muted)',
                fontSize: '0.88rem'
              }}
            >
              <span>فازِ ماه در آن شب: {moonName}</span>
              <span>جهتِ جابه‌جایی: بکش و بچرخان</span>
            </div>
          </div>
        </div>
      </section>

      {/* Locked Time Capsules */}
      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">کپسول‌هایِ زمان</h2>
          <span style={{ color: 'var(--muted)', fontSize: '0.86rem' }}>
            نامه‌هایی که فقط در تاریخِ مشخص‌شده باز می‌شوند
          </span>
        </div>

        <div className="grid-3">
          {capsules.map((cap) => {
            const tb = getTimeBreakdown(profile.startDate, cap.unlockAt);
            return (
              <article
                key={cap.id}
                style={{
                  border: `1px solid ${tb.unlocked ? 'rgba(156, 65, 85, 0.35)' : 'var(--border)'}`,
                  borderRadius: 18,
                  padding: 22,
                  background: tb.unlocked ? '#fff' : 'rgba(242, 228, 224, 0.28)'
                }}
              >
                <div
                  style={{
                    color: tb.unlocked ? 'var(--rose)' : 'var(--brass)',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    marginBottom: 8
                  }}
                >
                  {tb.unlocked ? 'گشوده شده' : 'قفل‌شده تا زمانِ موعود'}
                </div>
                <h3 style={{ fontFamily: "'Noto Naskh Arabic', serif", fontSize: '1.16rem', marginBottom: 10 }}>
                  {cap.title}
                </h3>
                {tb.unlocked ? (
                  <p style={{ color: 'var(--ink)', fontSize: '0.94rem' }}>{cap.body}</p>
                ) : (
                  <div style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>
                    باقی‌مانده: {toPersianDigits(tb.days)} روز و {toPersianDigits(tb.hours)} ساعت و{' '}
                    {toPersianDigits(tb.minutes)} دقیقه
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
