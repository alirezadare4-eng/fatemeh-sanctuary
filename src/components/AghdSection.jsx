import { useEffect, useRef, useState } from 'react';
import { toPersianDigits } from '../utils/persian';

// Build 39 daily advent messages from 22 Azar 1405 (2026-12-13) through 30 Dey 1405 (2027-01-20)
const DAILY_POETIC_NOTES = [
  'از امروز تا ۳۰ دی، هر صبح یک یادآوری کوچک اینجاست تا بدانی چقدر برای آغازِ رسمیِ ما ذوق دارم.',
  'یادِ شبِ ۷ مهر هنوز توی ذهنم زنده است؛ همان لحظه‌ای که آرامشِ واقعی را کنارِ تو پیدا کردم.',
  'شهرِ یزد با تمامِ کوچه‌هایِ قدیمی‌اش، کنارِ قدم زدن‌هایِ تو برایم زیباترین جایِ دنیاست.',
  'هر تصمیمی که برای ۳۰ دی می‌گیریم، بخشی از خانه‌ای است که با سلیقه‌یِ تو روشن می‌شود.',
  'امیدوارم امروز وسطِ شلوغی‌هایِ روز، با خواندنِ همین خط یک لبخندِ آرام روی لبت بنشیند.',
  'تو آن تکیه‌گاهِ لطیفی هستی که آدم کنارش می‌تواند بدونِ نقاب خودش باشد.',
  'به ۲۲ اردیبهشت‌هایِ آینده فکر می‌کنم؛ جشن‌هایی که دیگر در خانه‌یِ مشترکِ خودمان می‌گیریم.',
  'گاهی فقط کافی است صدایت را بشنوم تا خستگیِ تمامِ هفته از دوشم برداشته شود.',
  'کم‌کم به دی‌ماه نزدیک می‌شویم؛ فصلی که قرار است گرم‌ترین خاطره‌یِ عمرِ من را بسازد.',
  'قول می‌دهم همیشه شنونده‌یِ صبورِ تمامِ حرف‌ها و دغدغه‌هایت بمانم فاطمه جانم.',
  'چیزهایِ کوچکِ تو — از نحوه‌یِ چای خوردنت تا لحنِ خندیدنت — برایم ارزشمندترین عادت‌هایند.',
  'اگر امروز هوا سرد است، یادت باشد دلی هست که با فکرِ تو همیشه گرم می‌تپد.',
  'روزهایِ پیش از عقد، تمرینِ صبوری و همراهیِ قشنگِ ما دو نفر است.',
  'هر وقت دلت تنگ شد، بخشِ ویس‌ها یا رصدِ آسمانِ شبِ ۷ مهر را باز کن.',
  'من به ۳۰ دی فقط به چشمِ یک جشن نگاه نمی‌کنم؛ به چشمِ شروعِ تمامِ آرامش‌هایِ زندگی‌مان می‌بینمش.',
  'امروز از آن روزهایی است که دلم می‌خواهد بی‌مناسبت بگویم: خوشحالم که تو را دارم.',
  'یزد زیرِ آسمانِ زمستانی‌اش با حضورِ تو از همیشه دل‌نشین‌تر شده است.',
  'هیچ‌چیز به اندازه‌یِ برقِ شادی در چشم‌هایِ تو برایم انگیزه نمی‌سازد.',
  'بابتِ تمامِ مهربانی‌هایی که بی‌منت تویِ این مدت نثارم کردی، ممنونم فاطمه.',
  'نصفِ مسیرِ انتظارِ دی‌ماه را با هم آمده‌ایم؛ روزِ موعود خیلی نزدیک است.',
  'یک عمر فرصت داریم که کنار هم کتاب بخوانیم، سفر برویم و شهرهایِ تازه کشف کنیم.',
  'اگر خسته‌ای، امروز حق داری کمی آهسته‌تر حرکت کنی؛ من هوایت را دارم.',
  'تلاقیِ ۷ مهرِ ما، زیباترین تصادفِ تقویم بود که به ۳۰ دی ختم می‌شود.',
  'هر قدر هم برنامه‌هایِ عقد زیاد باشد، فراموش نکن اصلِ ماجرا فقط بودنِ من و توست.',
  'دلم برایِ یک عصرِ آرامِ دونفره و قهوه‌یِ بی‌عجله کنارِ تو تنگ شده.',
  'چند روزِ دیگر باقی مانده تا اسممان برایِ همیشه کنارِ هم ثبت شود.',
  'لبخندت هنوز همان قدرتِ روزِ اول را دارد که دنیایم را از نو مرتب کند.',
  'به تو افتخار می‌کنم؛ به وقار، هوش و قلبِ بزرگی که داری.',
  'هفته‌یِ آخرِ انتظار؛ ذوقی که الان دارم را هیچ کلمه‌ای نمی‌تواند توضیح دهد.',
  'وقتی به آینده نگاه می‌کنم، هیچ ترسی ندارم چون دستِ تو تویِ دستِ من است.',
  'امروز برایِ آرامشِ دلت و روشن بودنِ راهمان دعا می‌کنم.',
  'کمتر از یک هفته تا ۳۰ دی؛ قلبم تندتر از همیشه برایِ دیدنت می‌تپد.',
  'قرار است زیباترین روزهایِ جوانی‌مان را کنارِ هم زندگی کنیم.',
  'سه روزِ دیگر؛ همه‌چیز آماده است برایِ قشنگ‌ترین «بله»‌یِ زندگی.',
  'دو روزِ دیگر؛ نفسِ عمیق بکش، بهترین روزهایمان پشتِ در ایستاده‌اند.',
  'فردا شبِ قبلِ عقد است؛ یادِ شبِ ۷ مهر بخیر که همه‌چیز از آن آغاز شد.',
  'فقط یک روز تا ۳۰ دی؛ امشب زودتر بخواب تا فردا درخشان‌ترین لبخندت را ببینم.',
  'ساعاتِ آخرِ پیش از ۳۰ دی؛ آماده‌ام برایِ پیمانی که تا ابد پایش می‌ایستم.',
  '۳۰ دیِ ۱۴۰۵ — مبارکمان باشد! از امروز تا همیشه، همسفرِ همیشگیِ توام فاطمه‌یِ من.'
];

const VOWS = [
  'قول می‌دهم در روزهایِ شلوغ و خسته، همیشه پناهِ آرامِ تو بمانم نه دلیلِ نگرانی‌ات.',
  'قول می‌دهم احترام، صداقت و شنیدنِ واقعیِ حرف‌هایت را بر هر چیزِ دیگری مقدم بدانم.',
  'قول می‌دهم ۲۲ اردیبهشت‌ها و ۷ مهرها را هیچ‌وقت به عادت نسپارم و ذوقِ کنارت بودن را تازه نگه دارم.',
  'قول می‌دهم در شادی‌ها شریکِ خنده‌هایت و در سختی‌ها شانه‌یِ محکمِ کنارت باشم.'
];

const WHEEL_OPTIONS = [
  'قدم زدن در بافتِ قدیمِ یزد',
  'کافه‌گردیِ بی‌عجله',
  'شامِ آرام بدونِ موبایل',
  'رانندگیِ شبانه با موزیک',
  'چای و شیرینی در حیاط',
  'سورپرایزِ انتخابیِ تو'
];

const MEMORY_QUIZ = [
  {
    q: 'شبِ ۷ مهر، دقیقاً چه حسی از اولین نگاهمان توی ذهنِ من ماند؟',
    a: 'یک آرامشِ عجیب و مطمئن؛ انگار سال‌ها بود که تو را می‌شناختم.'
  },
  {
    q: 'چرا ۳۰ دی را به عنوانِ نقطه‌یِ عطفِ زندگی‌مان انتخاب کردیم؟',
    a: 'چون از این روز به بعد، تمامِ فرداها رسماً با اسمِ مشترکِ ما شروع می‌شود.'
  },
  {
    q: 'قشنگ‌ترین بهانه‌یِ فصلِ بهار در تقویمِ ما چه روزی است؟',
    a: '۲۲ اردیبهشت؛ روزی که به دنیا آمدی تا دنیایِ من کامل شود.'
  },
  {
    q: 'بهترین تفریحِ ما در شب‌هایِ آرامِ یزد چیست؟',
    a: 'قدم زدنِ آرام در کوچه‌ها و حرف زدن درباره‌یِ تمامِ برنامه‌هایِ آینده.'
  }
];

function buildCountdownCalendar() {
  const start = new Date('2026-12-13T00:00:00');
  const end = new Date('2027-01-20T00:00:00');
  const days = [];
  let cur = new Date(start);
  let idx = 0;

  while (cur <= end) {
    const label = cur.toLocaleDateString('fa-IR', { month: 'long', day: 'numeric' });
    days.push({
      index: idx,
      iso: cur.toISOString(),
      label,
      note: DAILY_POETIC_NOTES[idx % DAILY_POETIC_NOTES.length]
    });
    cur.setDate(cur.getDate() + 1);
    idx++;
  }
  return days;
}

export default function AghdSection({ state, onSaveSignature, onSaveSketchToGallery, onSendSketchTelegram, onNotify }) {
  const { profile, vowSignature } = state;

  // 1. 30 Dey Daily Advent Calendar
  const [adventDays] = useState(() => buildCountdownCalendar());
  const [previewAllDays, setPreviewAllDays] = useState(false);
  const [selectedDay, setSelectedDay] = useState(adventDays[0]);

  // 2. Signature Pad for Vows
  const sigCanvasRef = useRef(null);
  const sigDrawingRef = useRef(false);

  // 3. Freehand Sketchbook
  const sketchCanvasRef = useRef(null);
  const sketchDrawingRef = useRef(false);
  const [inkColor, setInkColor] = useState('#9c4155');
  const [brushSize, setBrushSize] = useState(3);
  const [sketchCaption, setSketchCaption] = useState('');

  // 4. Brass Decision Wheel
  const wheelCanvasRef = useRef(null);
  const wheelAngleRef = useRef(0);
  const [spinning, setSpinning] = useState(false);
  const [wheelResult, setWheelResult] = useState('');

  // 5. Memory Flip Cards
  const [flippedMap, setFlippedMap] = useState({});

  // Init signature & sketch canvases
  useEffect(() => {
    const sc = sigCanvasRef.current;
    if (sc) {
      sc.width = sc.offsetWidth || 500;
      sc.height = 170;
      const ctx = sc.getContext('2d');
      ctx.fillStyle = '#fffdfb';
      ctx.fillRect(0, 0, sc.width, sc.height);
      if (vowSignature) {
        const img = new Image();
        img.onload = () => ctx.drawImage(img, 0, 0, sc.width, sc.height);
        img.src = vowSignature;
      }
    }

    const sk = sketchCanvasRef.current;
    if (sk) {
      sk.width = sk.offsetWidth || 560;
      sk.height = 280;
      const ctx = sk.getContext('2d');
      ctx.fillStyle = '#fffdfb';
      ctx.fillRect(0, 0, sk.width, sk.height);
    }
  }, [vowSignature]);

  // Draw Brass Wheel
  useEffect(() => {
    drawWheel(wheelAngleRef.current);
  }, []);

  function drawWheel(rotation) {
    const canvas = wheelCanvasRef.current;
    if (!canvas) return;
    const size = 340;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const cx = size / 2;
    const cy = size / 2;
    const r = size * 0.44;
    const slice = (Math.PI * 2) / WHEEL_OPTIONS.length;

    ctx.clearRect(0, 0, size, size);

    WHEEL_OPTIONS.forEach((label, i) => {
      const a0 = rotation + i * slice;
      const a1 = a0 + slice;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, a0, a1);
      ctx.closePath();

      ctx.fillStyle = i % 3 === 0 ? '#fbf7f2' : i % 3 === 1 ? '#f2e4e0' : '#ead8c5';
      ctx.fill();
      ctx.strokeStyle = '#b88d58';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a0 + slice / 2);
      ctx.direction = 'rtl';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#271a1e';
      ctx.font = '600 12px Vazirmatn, Tahoma';
      ctx.fillText(label, r - 14, 0);
      ctx.restore();
    });

    // Outer brass rim
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#b88d58';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Center hub
    ctx.beginPath();
    ctx.arc(cx, cy, 20, 0, Math.PI * 2);
    ctx.fillStyle = '#271a1e';
    ctx.fill();
    ctx.strokeStyle = '#b88d58';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Top Pointer Triangle
    ctx.beginPath();
    ctx.moveTo(cx - 10, 6);
    ctx.lineTo(cx + 10, 6);
    ctx.lineTo(cx, 26);
    ctx.closePath();
    ctx.fillStyle = '#9c4155';
    ctx.fill();
  }

  const spinWheel = () => {
    if (spinning) return;
    setSpinning(true);
    setWheelResult('');
    const startRot = wheelAngleRef.current;
    const extra = Math.PI * 6 + Math.random() * Math.PI * 4;
    const duration = 3400;
    const t0 = performance.now();

    const step = (now) => {
      const elapsed = now - t0;
      const t = Math.min(1, elapsed / duration);
      const easeOut = 1 - Math.pow(1 - t, 3);
      wheelAngleRef.current = startRot + extra * easeOut;
      drawWheel(wheelAngleRef.current);

      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        setSpinning(false);
        const slice = (Math.PI * 2) / WHEEL_OPTIONS.length;
        // Pointer is at top (-PI/2)
        const norm = (((-Math.PI / 2 - wheelAngleRef.current) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const idx = Math.floor(norm / slice) % WHEEL_OPTIONS.length;
        setWheelResult(WHEEL_OPTIONS[idx]);
      }
    };
    requestAnimationFrame(step);
  };

  // Generic smooth drawing helper for Signature & Sketch
  const startStroke = (canvas, drawingRef, e, color, size) => {
    drawingRef.current = true;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const ctx = canvas.getContext('2d');
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  };

  const moveStroke = (canvas, drawingRef, e) => {
    if (!drawingRef.current) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const ctx = canvas.getContext('2d');
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const clearCanvas = (canvas) => {
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fffdfb';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  // Download signed 30 Dey Vows Poster
  const downloadVowCertificate = () => {
    const off = document.createElement('canvas');
    off.width = 1200;
    off.height = 1600;
    const ctx = off.getContext('2d');

    ctx.fillStyle = '#fbf7f2';
    ctx.fillRect(0, 0, 1200, 1600);
    ctx.strokeStyle = '#b88d58';
    ctx.lineWidth = 3;
    ctx.strokeRect(56, 56, 1088, 1488);
    ctx.strokeStyle = 'rgba(156, 65, 85, 0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(72, 72, 1056, 1456);

    ctx.fillStyle = '#9c4155';
    ctx.textAlign = 'center';
    ctx.font = '600 30px Vazirmatn, Tahoma';
    ctx.fillText('عهدنامه‌یِ رسمیِ قلبی — یزد', 600, 170);

    ctx.fillStyle = '#271a1e';
    ctx.font = '700 58px "Noto Naskh Arabic", serif';
    ctx.fillText(`پیمانِ ۳۰ دیِ ۱۴۰۵ — برای ${profile.partnerName}`, 600, 260);

    ctx.fillStyle = '#756267';
    ctx.font = '400 26px Vazirmatn, Tahoma';
    ctx.fillText('از شبِ ۷ مهرِ اولین دیدار، تا همیشه کنارِ هم', 600, 330);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#271a1e';
    ctx.font = '400 30px "Noto Naskh Arabic", serif';
    VOWS.forEach((v, idx) => {
      const y = 470 + idx * 130;
      ctx.fillStyle = '#b88d58';
      ctx.fillText(`۰${toPersianDigits(idx + 1)} —`, 1040, y);
      ctx.fillStyle = '#271a1e';
      ctx.fillText(v.slice(0, 56), 960, y);
      if (v.length > 56) ctx.fillText(v.slice(56), 960, y + 48);
    });

    // Draw signature
    if (sigCanvasRef.current) {
      ctx.drawImage(sigCanvasRef.current, 320, 1060, 560, 200);
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#9c4155';
    ctx.font = '600 28px Vazirmatn, Tahoma';
    ctx.fillText(`امضایِ ${profile.partnerName}`, 600, 1320);

    ctx.fillStyle = '#756267';
    ctx.font = '400 22px Vazirmatn, Tahoma';
    ctx.fillText('۷ مهر · ۳۰ دی · ۲۲ اردیبهشت  |  یزد', 600, 1430);

    const a = document.createElement('a');
    a.download = `ahdnameh-30-dey-${profile.partnerName}.png`;
    a.href = off.toDataURL('image/png');
    a.click();
  };

  // Download Three Golden Dates Museum Poster
  const downloadThreeDatesPoster = () => {
    const off = document.createElement('canvas');
    off.width = 1200;
    off.height = 1600;
    const ctx = off.getContext('2d');

    ctx.fillStyle = '#fbf7f2';
    ctx.fillRect(0, 0, 1200, 1600);
    ctx.strokeStyle = '#b88d58';
    ctx.lineWidth = 3;
    ctx.strokeRect(56, 56, 1088, 1488);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#b88d58';
    ctx.font = '600 28px Vazirmatn, Tahoma';
    ctx.fillText(`تقدیم به ${profile.partnerName} — ${profile.city}`, 600, 190);

    ctx.fillStyle = '#271a1e';
    ctx.font = '700 66px "Noto Naskh Arabic", serif';
    ctx.fillText('سه تاریخِ طلاییِ ما', 600, 290);

    const milestones = [
      { d: 'شبِ ۷ مهر', s: 'اولین باری که دیدمت و همه‌چیز معنا گرفت' },
      { d: '۳۰ دیِ ۱۴۰۵', s: 'روزِ عقدِ ما و آغازِ همیشگیِ یک خانه' },
      { d: '۲۲ اردیبهشت', s: 'زادروزِ بهاریِ تو — قشنگ‌ترین اتفاقِ دنیا' }
    ];

    milestones.forEach((m, i) => {
      const y = 520 + i * 280;
      ctx.strokeStyle = 'rgba(156, 65, 85, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(220, y - 95, 760, 190);

      ctx.fillStyle = '#9c4155';
      ctx.font = '700 52px "Noto Naskh Arabic", serif';
      ctx.fillText(m.d, 600, y - 10);

      ctx.fillStyle = '#271a1e';
      ctx.font = '400 28px Vazirmatn, Tahoma';
      ctx.fillText(m.s, 600, y + 52);
    });

    ctx.fillStyle = '#756267';
    ctx.font = '400 24px Vazirmatn, Tahoma';
    ctx.fillText(
      `${profile.city} · ${Number(profile.latitude).toFixed(2)}° N · ${Number(profile.longitude).toFixed(2)}° E`,
      600,
      1430
    );

    const a = document.createElement('a');
    a.download = `three-golden-dates-${profile.partnerName}.png`;
    a.href = off.toDataURL('image/png');
    a.click();
  };

  return (
    <div>
      <header className="section-hero">
        <div>
          <div className="section-kicker">ویژه‌نامه‌یِ عقد — تا ۳۰ دیِ ۱۴۰۵</div>
          <h1 className="section-title">عهدنامه، روزشمار و یادگاری‌ها</h1>
        </div>
        <p className="section-desc">
          تقویمِ روزانه تا ۳۰ دی، پیمانِ قابلِ امضا، دفترِ دست‌خطِ آزاد، گردونه‌یِ یزد و خاطره‌بازیِ دونفره.
        </p>
      </header>

      {/* 1. 39-Day Advent Calendar to 30 Dey */}
      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">تقویمِ روزشمارِ تا ۳۰ دی (روزی یک برگه)</h2>
            <span style={{ color: 'var(--muted)', fontSize: '0.84rem' }}>
              هر روزِ جدید، یک جمله‌یِ تازه خودکار برای فاطمه باز می‌شود
            </span>
          </div>
          <button
            className={previewAllDays ? 'btn-solid' : 'btn-outline'}
            style={{ padding: '7px 16px', fontSize: '0.82rem' }}
            onClick={() => setPreviewAllDays((v) => !v)}
          >
            {previewAllDays ? 'حالتِ واقعیِ تاریخ' : 'پیش‌نمایشِ همه روزها'}
          </button>
        </div>

        <div
          style={{
            background: '#fff',
            border: '1px solid rgba(156, 65, 85, 0.3)',
            borderRadius: 18,
            padding: 24,
            marginBottom: 22
          }}
        >
          <div style={{ color: 'var(--rose)', fontSize: '0.86rem', fontWeight: 600, marginBottom: 8 }}>
            برگه‌یِ روزِ {toPersianDigits(selectedDay.index + 1)} — {selectedDay.label}
          </div>
          <p style={{ fontFamily: "'Noto Naskh Arabic', serif", fontSize: '1.28rem', lineHeight: 1.9 }}>
            {selectedDay.note}
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(105px, 1fr))',
            gap: 10
          }}
        >
          {adventDays.map((d) => {
            const isUnlocked = previewAllDays || Date.now() >= new Date(d.iso).getTime();
            const isSelected = selectedDay.index === d.index;
            return (
              <button
                key={d.index}
                disabled={!isUnlocked}
                onClick={() => setSelectedDay(d)}
                style={{
                  padding: '10px 8px',
                  borderRadius: 12,
                  border: `1px solid ${isSelected ? 'var(--rose)' : 'var(--border)'}`,
                  background: isSelected ? 'var(--blush)' : isUnlocked ? '#fff' : 'rgba(39,26,30,0.03)',
                  opacity: isUnlocked ? 1 : 0.48,
                  cursor: isUnlocked ? 'pointer' : 'not-allowed',
                  textAlign: 'center'
                }}
              >
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: isUnlocked ? 'var(--rose)' : 'var(--muted)' }}>
                  {d.label}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>{isUnlocked ? 'باز شده' : 'قفل'}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. 30 Dey Vows & Real Signature Pad + Three Golden Dates Poster */}
      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">عهدنامه‌یِ ۳۰ دی (با امضایِ دست‌خطیِ فاطمه)</h2>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn-outline" onClick={downloadThreeDatesPoster}>
              پوسترِ سه تاریخِ طلایی (PNG)
            </button>
            <button className="btn-solid" onClick={downloadVowCertificate}>
              دانلودِ عهدنامه‌یِ امضاشده (PNG)
            </button>
          </div>
        </div>

        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {VOWS.map((v, i) => (
              <div
                key={i}
                style={{
                  background: '#fff',
                  border: '1px solid var(--border)',
                  borderRadius: 14,
                  padding: '14px 18px',
                  display: 'flex',
                  gap: 12,
                  alignItems: 'flex-start'
                }}
              >
                <span style={{ color: 'var(--brass)', fontWeight: 700 }}>۰{toPersianDigits(i + 1)}</span>
                <span style={{ fontSize: '0.96rem' }}>{v}</span>
              </div>
            ))}
          </div>

          <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 18, padding: 20 }}>
            <div style={{ color: 'var(--rose)', fontSize: '0.86rem', fontWeight: 600, marginBottom: 10 }}>
              امضایِ {profile.partnerName} پایِ عهدنامه (با انگشت یا موس امضا کن):
            </div>
            <canvas
              ref={sigCanvasRef}
              onMouseDown={(e) => startStroke(sigCanvasRef.current, sigDrawingRef, e, '#271a1e', 2.6)}
              onMouseMove={(e) => moveStroke(sigCanvasRef.current, sigDrawingRef, e)}
              onMouseUp={() => (sigDrawingRef.current = false)}
              onMouseLeave={() => (sigDrawingRef.current = false)}
              onTouchStart={(e) => startStroke(sigCanvasRef.current, sigDrawingRef, e, '#271a1e', 2.6)}
              onTouchMove={(e) => moveStroke(sigCanvasRef.current, sigDrawingRef, e)}
              onTouchEnd={() => (sigDrawingRef.current = false)}
              style={{
                width: '100%',
                height: 170,
                border: '1px dashed rgba(184, 141, 88, 0.6)',
                borderRadius: 12,
                cursor: 'crosshair',
                touchAction: 'none',
                marginBottom: 14
              }}
            />
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                className="btn-solid"
                onClick={() => {
                  const dataUrl = sigCanvasRef.current.toDataURL('image/png');
                  onSaveSignature(dataUrl);
                }}
              >
                ثبتِ امضا در پناهگاه
              </button>
              <button
                className="btn-outline"
                onClick={() => {
                  clearCanvas(sigCanvasRef.current);
                  onSaveSignature('');
                }}
              >
                پاک کردن
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Brass & Silk Decision Wheel (Yazd Nights) + 4. Memory Flip Cards */}
      <div className="grid-2">
        <section className="panel" style={{ textAlign: 'center' }}>
          <div className="panel-header">
            <h2 className="panel-title">گردونه‌یِ برنجیِ «امشب در یزد»</h2>
          </div>
          <canvas ref={wheelCanvasRef} style={{ maxWidth: 320, width: '100%', height: 'auto', margin: '0 auto 16px', display: 'block' }} />
          <div style={{ minHeight: 34, color: 'var(--rose)', fontWeight: 700, fontSize: '1.05rem', marginBottom: 14 }}>
            {wheelResult ? `انتخابِ امشب: ${wheelResult}` : 'گردونه را بچرخان تا برنامه‌ی امشب مشخص شود'}
          </div>
          <button className="btn-solid" onClick={spinWheel} disabled={spinning}>
            {spinning ? 'در حالِ چرخش...' : 'چرخاندنِ گردونه'}
          </button>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h2 className="panel-title">خاطره‌بازی: «کی یادشه؟»</h2>
            <span style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>روی هر کارت بزن تا ورق بخورد</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {MEMORY_QUIZ.map((item, i) => {
              const flipped = Boolean(flippedMap[i]);
              return (
                <button
                  key={i}
                  onClick={() => setFlippedMap((prev) => ({ ...prev, [i]: !prev[i] }))}
                  style={{
                    textAlign: 'right',
                    padding: 18,
                    borderRadius: 16,
                    border: `1px solid ${flipped ? 'var(--rose)' : 'var(--border)'}`,
                    background: flipped ? 'rgba(242, 228, 224, 0.55)' : '#fff',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                >
                  <div style={{ color: 'var(--brass)', fontSize: '0.78rem', fontWeight: 600, marginBottom: 6 }}>
                    {flipped ? 'پاسخِ من:' : `خاطره ۰${toPersianDigits(i + 1)}`}
                  </div>
                  <div style={{ fontSize: '0.96rem', fontWeight: flipped ? 600 : 500, color: flipped ? 'var(--rose)' : 'var(--ink)' }}>
                    {flipped ? item.a : item.q}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* 5. Freehand Silk Sketchbook */}
      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">دفترِ دست‌خطِ آزاد</h2>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            {[
              { color: '#9c4155', label: 'رز' },
              { color: '#271a1e', label: 'جوهر' },
              { color: '#b88d58', label: 'طلایی' }
            ].map((c) => (
              <button
                key={c.color}
                onClick={() => setInkColor(c.color)}
                className={inkColor === c.color ? 'btn-solid' : 'btn-outline'}
                style={{ padding: '5px 12px', fontSize: '0.8rem' }}
              >
                {c.label}
              </button>
            ))}
            <input
              type="range"
              min="2"
              max="8"
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
              style={{ width: 80, accentColor: '#9c4155' }}
            />
          </div>
        </div>

        <canvas
          ref={sketchCanvasRef}
          onMouseDown={(e) => startStroke(sketchCanvasRef.current, sketchDrawingRef, e, inkColor, brushSize)}
          onMouseMove={(e) => moveStroke(sketchCanvasRef.current, sketchDrawingRef, e)}
          onMouseUp={() => (sketchDrawingRef.current = false)}
          onMouseLeave={() => (sketchDrawingRef.current = false)}
          onTouchStart={(e) => startStroke(sketchCanvasRef.current, sketchDrawingRef, e, inkColor, brushSize)}
          onTouchMove={(e) => moveStroke(sketchCanvasRef.current, sketchDrawingRef, e)}
          onTouchEnd={() => (sketchDrawingRef.current = false)}
          style={{
            width: '100%',
            height: 280,
            border: '1px solid var(--border)',
            borderRadius: 16,
            cursor: 'crosshair',
            touchAction: 'none',
            marginBottom: 14
          }}
        />

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            className="field-input"
            style={{ flex: '1 1 180px', minWidth: 0 }}
            placeholder="عنوانی برایِ این دست‌نوشته بنویس..."
            value={sketchCaption}
            onChange={(e) => setSketchCaption(e.target.value)}
          />
          <button
            className="btn-solid"
            onClick={() => {
              const dataUrl = sketchCanvasRef.current.toDataURL('image/png');
              onSaveSketchToGallery({
                id: 'gal-sketch-' + Date.now(),
                title: sketchCaption.trim() || `دست‌نوشته‌یِ ${profile.partnerName}`,
                date: new Date().toLocaleDateString('fa-IR'),
                note: 'کشیده و ثبت‌شده در دفترِ دست‌خطِ آزاد',
                imageData: dataUrl
              });
              setSketchCaption('');
            }}
          >
            ذخیره در نگارخانه
          </button>
          <button
            className="btn-outline"
            onClick={() => {
              const dataUrl = sketchCanvasRef.current.toDataURL('image/png');
              onSendSketchTelegram(dataUrl, sketchCaption.trim() || `دست‌خطی از طرف ${profile.partnerName}`);
            }}
          >
            ارسال به تلگرام
          </button>
          <button
            className="btn-outline"
            onClick={() => {
              clearCanvas(sketchCanvasRef.current);
              onNotify('صفحه پاک شد.');
            }}
          >
            پاک کردنِ صفحه
          </button>
        </div>
      </section>
    </div>
  );
}

