import { useEffect, useRef, useState } from 'react';
import { audioEngine } from '../utils/audioEngine';
import { formatTimecode } from '../utils/persian';

const STORY_VOICE_LINES = [
  { s: 0, e: 9.5, t: '«قصه‌یِ علیرضا و فاطمه...»' },
  { s: 9.5, e: 17.5, t: '«قصه‌ای که از کودکی شروع نشد، اما به کودکی رسید...»' },
  { s: 17.5, e: 26, t: '«می‌خوام براتون قصه‌یِ دو نفر رو تعریف کنم...»' },
  { s: 26, e: 34.8, t: '«یکی پسربچه‌ای با موهایِ مشکی و شیطنتِ نگاهش...»' },
  { s: 34.8, e: 43.8, t: '«و اون یکی دختر کوچولویی با دنیایِ معصوم و قشنگش...»' },
  { s: 43.8, e: 59.5, t: '«اونا نمی‌دونستن روزی قراره عکس‌هاشون کنار هم بشینه و قشنگ‌ترین بهانه برای لبخند امروزشون بشه...»' },
  { s: 59.5, e: 74, t: '«و بالاخره یک روز، مسیرِ زندگیِ این دو نفر به هم رسید...»' },
  { s: 74, e: 87, t: '«برای علیرضا، فاطمه کم‌کم تبدیل شد به یک آدمِ عزیز...»' },
  { s: 87, e: 100.5, t: '«دختری که دوست داشت بیشتر بشناسدش و کنارش آروم باشه...»' },
  { s: 100.5, e: 113, t: '«عشق یعنی وقتی دلش گرفت، لازم نباشه همیشه توضیح بده چرا...»' },
  { s: 113, e: 122.5, t: '«حالا به این دو تا عکس نگاه کن، که چطور زمان رو به سخره گرفتن...»' },
  { s: 122.5, e: 133.5, t: '«کودکیِ دیروز و نگاهِ امروزتون در قابِ این آینه‌یِ جادوییِ عکس‌ها...»' },
  { s: 133.5, e: 144.8, t: '«من نمی‌تونم قول بدم که تمامِ روزهایِ آینده همیشه آفتابی باشن...»' },
  { s: 144.8, e: 155.5, t: '«اما می‌تونم آرزو کنم که بلد باشیم در آفتاب و بارون کنار هم بمونیم...»' },
  { s: 155.5, e: 165, t: '«این داستان برای توئه، از طرف پسری که روزی خودش هم یک کودک بود...»' },
  { s: 165, e: 220, t: '«دوستت دارم فاطمه — این تازه شروعِ قصه‌یِ ماست...»' }
];

const FULL_LETTER = `فاطمه‌یِ عزیزم،

نمی‌دونم از کجا شروع کنم؛ چون هر بار که می‌خوام حرفِ دلم رو بزنم، حس می‌کنم کلمه‌ها جلویِ احساسم کم میارن. ولی این بار می‌خوام سعی کنم، چون تو لایقِ شنیدنِ این حرفایی.

از وقتی تو رو شناختم، همه‌چیز یه جور دیگه شده. روزهام معنا پیدا کردن، شب‌هام آروم‌تر شدن و دلم یاد گرفته چطور بدونِ دلیل، فقط با فکر کردن به تو لبخند بزنه. یه وقتایی وسطِ یه روز معمولی یهو یادت میافتم و حالم خوب می‌شه. این یعنی حضورت فقط توی لحظه‌هایی که کنارمی نیست؛ همیشه با منه.

لبخندت برای من یه دنیا ارزش داره. صدات آرامشه، نگاهت امنیته و حرف زدن باهات بهترین بخشِ هر روزمه. کنارِ تو لازم نیست خودم رو بزرگ‌تر یا بهتر از اونی که هستم نشون بدم؛ همین‌طوری که هستم کافیه. این حس رو کمتر کسی بهم داده و من قدرش رو می‌دونم.

تو فقط یه آدمِ دوست‌داشتنی نیستی، تو دلیلِ این هستی که می‌خوام بهتر بشم، صبورتر باشم، بیشتر بخندم و بیشتر قدر لحظه‌ها رو بدونم. دلم می‌خواد توی خوشی‌هات شریک باشم، وقتی خسته‌ای تکیه‌گاهت بشم و وقتی دلت می‌گیره، فقط کنارت بمونم، حتی بدونِ اینکه چیزی بگم.

حالا که از شبِ ۷ مهر رسیده‌ایم به آستانه‌یِ ۳۰ دی، می‌دونم هر جا که باشه، دلم می‌خواد تو هم اونجا باشی. دوستت دارم فاطمه؛ نه برای یه روز یا یه لحظه، بلکه با تمامِ وجودم.`;

const HAFEZ_ORACLES = [
  {
    couplet: '«شبِ تاریک و بیمِ موج و گردابی چنین هایل / کجا دانند حالِ ما سبکبارانِ ساحل‌ها»',
    meaning: 'تعبیرِ علیرضا: حتی اگر روزهایِ پیشِ رو پر از شلوغی و برنامه‌ریزیِ ۳۰ دی باشه، کنارِ هم از هر موجی به سلامت رد می‌شیم و آرامشِ ساحلِ همیم.'
  },
  {
    couplet: '«آن کیست کز رویِ کرم با ما وفاداری کند / بر جایِ بدکاری چو من یک دم نکوکاری کند»',
    meaning: 'تعبیرِ علیرضا: نیتت روشنه فاطمه‌م؛ از شبِ ۷ مهر تا امروز، بودنِ تو قشنگ‌ترین وفاداریِ دنیا به قلبِ من بوده و تا همیشه قدردانشم.'
  },
  {
    couplet: '«دوش دیدم که ملائک درِ میخانه زدند / گلِ آدم بسرشتند و به پیمانه زدند»',
    meaning: 'تعبیرِ علیرضا: این پیوند و ۳۰ دیِ ما اتفاقی نیست؛ از همان ۲۲ اردیبهشت که به دنیا آمدی تا لحظه‌ای که در یزد دیدمت، تقدیرِ قشنگِ ما نوشته شده بود.'
  },
  {
    couplet: '«در ازل پرتوِ حسنت ز تجلی دم زد / عشق پیدا شد و آتش به همه عالم زد»',
    meaning: 'تعبیرِ علیرضا: اولین بار که شبِ ۷ مهر دیدمت، همه‌چیز با یک نگاه تغییر کرد؛ نیتت برایِ آینده‌یِ مشترک‌مون کاملاً فرخنده‌ست.'
  },
  {
    couplet: '«خوشا شیراز و وضعِ بی‌مثالش / خداوندا نگه دار از زوالش»',
    meaning: 'تعبیرِ علیرضا: چه در کوچه‌هایِ آرامِ یزد و چه در سفرهایِ پیشِ رو، هر کجا کنارِ هم باشیم بهشتِ ما همونجاست.'
  }
];

const MOODS = [
  {
    id: 'miss',
    label: 'دلتنگتم',
    response: 'منم همین الان که این دکمه رو زدی به فکرت بودم. چشمات رو ببند؛ خیلی زود حضوری می‌بینمت و تمام این دلتنگی رو جبران می‌کنم.',
    telegramTip: 'فاطمه الان دکمه‌ی «دلتنگتم» رو زد؛ یه پیامِ صوتی یا تماسِ کوتاه غافلگیرش می‌کنه!'
  },
  {
    id: 'tired',
    label: 'خسته‌ام',
    response: 'امروز خودت رو به خاطر هیچ‌چیز سرزنش نکن. یک لیوان آب یا چای بریز، به «صدای قصه‌ی ما» گوش بده و بذار بقیه کارها منتظر بمونن.',
    telegramTip: 'فاطمه الان احساسِ خستگی می‌کنه؛ یه دلگرمیِ کوتاه براش بفرست.'
  },
  {
    id: 'sad',
    label: 'دلم گرفته',
    response: 'لازم نیست همیشه دلیلِ دل‌گرفتگی رو توضیح بدی. هر وقت حوصله داشتی فقط بهم زنگ بزن؛ حتی اگه بخوای ساکت بشینی و من حرف بزنم.',
    telegramTip: 'فاطمه الان نوشت «دلم گرفته»؛ حواست به حالش باشه.'
  },
  {
    id: 'happy',
    label: 'حالم عالیه',
    response: 'خنده‌یِ تو بهترین خبرِ روزِ منه! همین حالِ خوب رو برایِ روزهایِ نزدیک به ۳۰ دی نگه دار که کلی خاطره پیشِ رومونه.',
    telegramTip: 'خبرِ خوب: فاطمه الان حالش عالیه!'
  }
];

const PEACE_ENVELOPES = [
  {
    id: 'pe-1',
    title: 'وقتی از دستم دلخوری',
    body: 'اگر حرفی زدم یا رفتاری کردم که ناراحتت کرد، هیچ غروری برایِ من از آرامشِ تو مهم‌تر نیست. حتی وسطِ بحث هم یادت باشه من هم‌تیمِ توام نه رقیبت.'
  },
  {
    id: 'pe-2',
    title: 'وقتی استرسِ روزهایِ عقد داری',
    body: 'مراسم و جزئیاتِ ۳۰ دی هر چقدر هم شلوغ باشن، هیچ‌کدومشون از لبخند و سلامتِ تو مهم‌تر نیستن. هر جا فشار اومد، همه‌چیز رو بسپار به من.'
  },
  {
    id: 'pe-3',
    title: 'وقتی حس می‌کنی کم حرف می‌زنم',
    body: 'بعضی وقت‌ها ذهنم درگیرِ کار و ساختنِ آینده‌ست و سکوتم از کم‌علاقگی نیست. دستم رو بگیر و بگو؛ همون لحظه همه‌چیز رو می‌ذارم کنار.'
  }
];

const WALLPAPER_PHOTOS = [
  { id: 'heart', label: 'قلبِ من و تو', src: './assets/real/heart-silhouette.jpg' },
  { id: 'adult', label: 'در آینه — کنارِ هم', src: './assets/real/adult.jpg' },
  { id: 'childhood', label: 'کودکیِ علیرضا و فاطمه', src: './assets/real/childhood.jpg' },
  { id: 'golden', label: 'نورِ طلایی', src: './assets/real/photo_golden.jpg' },
  { id: 'sea', label: 'کنارِ دریا', src: './assets/real/photo_sea.jpg' },
  { id: 'mirror', label: 'قابِ آینه', src: './assets/real/photo_mirror.jpg' },
  { id: 'bw', label: 'سیاه‌وسفید', src: './assets/real/photo_bw.jpg' }
];

const DESTINATIONS = ['شمالِ بارانی و کلبه', 'جزیره و ساحلِ آرام', 'شیرازِ بهاری', 'سفرِ خارجی (استانبول/دبی)'];

export default function RomanceStudioSection({
  state,
  onSaveHoneymoon,
  onMoodPing,
  onPeaceRequest,
  onNotify
}) {
  const { profile, honeymoonPick } = state;

  // 1. Synced story.mp3 & Letter Typewriter
  const audioRef = useRef(null);
  const [storyPlaying, setStoryPlaying] = useState(false);
  const [storyTime, setStoryTime] = useState(0);
  const [storyDuration, setStoryDuration] = useState(185);
  const [currentWhisper, setCurrentWhisper] = useState(STORY_VOICE_LINES[0].t);
  const [showFullLetter, setShowFullLetter] = useState(false);
  const [typedChars, setTypedChars] = useState(40);

  // 2. Hafez Oracle
  const [oracleIdx, setOracleIdx] = useState(0);
  const [oracleRevealed, setOracleRevealed] = useState(false);

  // 3. Mood Check-in
  const [activeMood, setActiveMood] = useState(null);

  // 4. Honeymoon Boarding Pass
  const [customDest, setCustomDest] = useState('');

  // 5. Peace Envelopes
  const [openPeaceId, setOpenPeaceId] = useState('pe-1');

  // 6. Wallpaper Generator
  const [wallPhoto, setWallPhoto] = useState(WALLPAPER_PHOTOS[0].src);

  useEffect(() => {
    if (showFullLetter) return;
    if (typedChars >= FULL_LETTER.length) return;
    const t = setTimeout(() => setTypedChars((c) => Math.min(FULL_LETTER.length, c + 3)), 55);
    return () => clearTimeout(t);
  }, [typedChars, showFullLetter]);

  const toggleStory = () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      audioEngine.stopTrack();
      a.play().then(() => setStoryPlaying(true)).catch(() => {});
    } else {
      a.pause();
      setStoryPlaying(false);
    }
  };

  const handleStoryTimeUpdate = () => {
    const a = audioRef.current;
    if (!a) return;
    const t = a.currentTime;
    setStoryTime(t);
    if (a.duration) setStoryDuration(a.duration);
    const match = STORY_VOICE_LINES.find((l) => t >= l.s && t < l.e);
    if (match && match.t !== currentWhisper) {
      setCurrentWhisper(match.t);
    }
  };

  const drawHafez = () => {
    setOracleRevealed(false);
    setTimeout(() => {
      setOracleIdx((i) => (i + 1 + Math.floor(Math.random() * (HAFEZ_ORACLES.length - 1))) % HAFEZ_ORACLES.length);
      setOracleRevealed(true);
    }, 220);
  };

  const downloadMobileWallpaper = () => {
    const img = new Image();
    if (window.location.protocol.startsWith('http')) {
      img.crossOrigin = 'anonymous';
    }
    img.onerror = () => {
      onNotify('بارگذاری عکس برای ساخت والپیپر انجام نشد.');
    };
    img.onload = () => {
      try {
        const off = document.createElement('canvas');
        off.width = 1080;
        off.height = 1920;
        const ctx = off.getContext('2d');

        ctx.fillStyle = '#fbf7f2';
        ctx.fillRect(0, 0, 1080, 1920);

        const scale = Math.max(1080 / img.width, 1920 / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        const dx = (1080 - dw) / 2;
        const dy = (1920 - dh) * 0.25;
        ctx.drawImage(img, dx, dy, dw, dh);

        const topGrad = ctx.createLinearGradient(0, 0, 0, 520);
        topGrad.addColorStop(0, 'rgba(39, 26, 30, 0.55)');
        topGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = topGrad;
        ctx.fillRect(0, 0, 1080, 520);

        const botGrad = ctx.createLinearGradient(0, 1340, 0, 1920);
        botGrad.addColorStop(0, 'transparent');
        botGrad.addColorStop(0.65, 'rgba(39, 26, 30, 0.78)');
        botGrad.addColorStop(1, 'rgba(28, 17, 20, 0.92)');
        ctx.fillStyle = botGrad;
        ctx.fillRect(0, 1340, 1080, 580);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#fbf7f2';
        ctx.font = '700 66px "Noto Naskh Arabic", serif';
        ctx.fillText(profile.partnerName, 540, 1620);

        ctx.fillStyle = '#dec095';
        ctx.font = '500 32px Vazirmatn, Tahoma';
        ctx.fillText(`۷ مهر  ·  ۳۰ دیِ ۱۴۰۵  ·  ${profile.city}`, 540, 1700);

        ctx.fillStyle = 'rgba(251, 247, 242, 0.72)';
        ctx.font = '400 26px Vazirmatn, Tahoma';
        ctx.fillText('همیشه کنارِ هم', 540, 1765);

        const a = document.createElement('a');
        a.download = `wallpaper-${profile.partnerName}.png`;
        a.href = off.toDataURL('image/png');
        a.click();
        onNotify('والپیپرِ گوشی با سایز ۱۰۸۰×۱۹۲۰ آماده و دانلود شد.');
      } catch {
        onNotify('برای دانلودِ والپیپر، صفحه را از طریق آدرس لوکال (http://127.0.0.1:5173) باز کنید.');
      }
    };
    img.src = wallPhoto;
  };

  return (
    <div>
      <header className="section-hero">
        <div>
          <div className="section-kicker">بخشِ ویژه — دل‌نوشته، فال و حالِ دل</div>
          <h1 className="section-title">قصه‌یِ زنده، حافظ و سفرِ آینده</h1>
        </div>
        <p className="section-desc">
          هم‌زمان با صدایِ واقعیِ علیرضا نامه را بخوان، فالِ حافظ بگیر، حسِ لحظه‌ای‌ات را بگو یا والپیپرِ گوشیت را بساز.
        </p>
      </header>

      {/* 1. Synced Voiceover Story + Full Personal Letter */}
      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">قصه‌یِ ما هم‌زمان با «صدایِ قصه»</h2>
            <span style={{ color: 'var(--muted)', fontSize: '0.84rem' }}>
              جمله‌ها همراه با ثانیه‌هایِ فایل صوتی تغییر می‌کنند
            </span>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <button className="btn-solid" onClick={toggleStory}>
              {storyPlaying ? 'توقفِ صدا' : 'پخشِ صدایِ قصه'}
            </button>
            <button
              className="btn-outline"
              onClick={() => {
                if (showFullLetter || typedChars >= FULL_LETTER.length) {
                  setShowFullLetter(false);
                  setTypedChars(12);
                  onNotify('نوشتنِ نامه از ابتدا شروع شد.');
                } else {
                  setShowFullLetter(true);
                  setTypedChars(FULL_LETTER.length);
                  onNotify('متنِ کاملِ نامه نمایش داده شد.');
                }
              }}
            >
              {showFullLetter || typedChars >= FULL_LETTER.length ? 'نوشتنِ دوباره‌یِ نامه ↺' : 'نمایشِ کاملِ نامه'}
            </button>
          </div>
        </div>

        <audio
          ref={audioRef}
          src="./assets/real/story.mp3"
          preload="metadata"
          onTimeUpdate={handleStoryTimeUpdate}
          onEnded={() => setStoryPlaying(false)}
        />

        {/* Live Subtitle Ribbon */}
        <div
          style={{
            background: 'rgba(242, 228, 224, 0.5)',
            border: '1px solid rgba(156, 65, 85, 0.25)',
            borderRadius: 16,
            padding: '18px 22px',
            marginBottom: 20,
            textAlign: 'center'
          }}
        >
          <div style={{ fontFamily: "'Noto Naskh Arabic', serif", fontSize: '1.26rem', color: 'var(--rose)', marginBottom: 12 }}>
            {currentWhisper}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{formatTimecode(storyTime)}</span>
            <input
              type="range"
              min="0"
              max={storyDuration || 185}
              value={storyTime}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (audioRef.current) audioRef.current.currentTime = v;
                setStoryTime(v);
              }}
              style={{ flex: 1, accentColor: '#9c4155', cursor: 'pointer' }}
            />
            <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{formatTimecode(storyDuration)}</span>
          </div>
        </div>

        <article
          style={{
            background: '#fff',
            border: '1px solid var(--border)',
            borderRadius: 18,
            padding: 26,
            whiteSpace: 'pre-line',
            fontFamily: "'Noto Naskh Arabic', serif",
            fontSize: '1.08rem',
            lineHeight: 2.1,
            color: 'var(--ink)'
          }}
        >
          {showFullLetter ? FULL_LETTER : FULL_LETTER.slice(0, typedChars)}
        </article>
      </section>

      {/* 2. Hafez Oracle + 3. Mood Check-in */}
      <div className="grid-2">
        <section className="panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="panel-header">
              <h2 className="panel-title">فالِ حافظ با تعبیرِ علیرضا</h2>
            </div>
            <p style={{ color: 'var(--muted)', fontSize: '0.92rem', marginBottom: 18 }}>
              چشمات رو ببند، یک نیتِ قلبی کن و دکمه رو بزن تا غزل و تعبیرِ اختصاصیِ خودمون باز بشه.
            </p>

            {oracleRevealed ? (
              <div
                style={{
                  background: '#fff',
                  border: '1px solid rgba(184, 141, 88, 0.4)',
                  borderRadius: 18,
                  padding: 22,
                  marginBottom: 20
                }}
              >
                <div
                  style={{
                    fontFamily: "'Noto Naskh Arabic', serif",
                    fontSize: '1.16rem',
                    lineHeight: 2,
                    color: 'var(--ink)',
                    marginBottom: 14,
                    textAlign: 'center'
                  }}
                >
                  {HAFEZ_ORACLES[oracleIdx].couplet}
                </div>
                <div
                  style={{
                    borderTop: '1px solid var(--border)',
                    paddingTop: 12,
                    color: 'var(--rose)',
                    fontSize: '0.94rem'
                  }}
                >
                  {HAFEZ_ORACLES[oracleIdx].meaning}
                </div>
              </div>
            ) : (
              <div
                style={{
                  border: '1px dashed rgba(184, 141, 88, 0.5)',
                  borderRadius: 18,
                  padding: '38px 20px',
                  textAlign: 'center',
                  color: 'var(--muted)',
                  marginBottom: 20
                }}
              >
                نیت کن و دکمه‌یِ پایین را بزن...
              </div>
            )}
          </div>

          <button className="btn-solid" onClick={drawHafez}>
            {oracleRevealed ? 'نیتِ تازه و فالِ دیگر' : 'گرفتنِ فالِ حافظ'}
          </button>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h2 className="panel-title">الان چه حسی داری؟</h2>
          </div>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: 16 }}>
            حالت رو انتخاب کن تا هم نسخه‌یِ آرامشِ لحظه‌ای رو ببینی و هم بی‌صدا به من خبر بده:
          </p>

          <div className="grid-2" style={{ gap: 10, marginBottom: 18 }}>
            {MOODS.map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  setActiveMood(m);
                  onMoodPing(m);
                }}
                className={activeMood?.id === m.id ? 'btn-solid' : 'btn-outline'}
                style={{ padding: '12px 14px' }}
              >
                {m.label}
              </button>
            ))}
          </div>

          {activeMood && (
            <div
              style={{
                background: 'rgba(242, 228, 224, 0.48)',
                border: '1px solid rgba(156, 65, 85, 0.25)',
                borderRadius: 16,
                padding: 20
              }}
            >
              <div style={{ color: 'var(--rose)', fontWeight: 700, fontSize: '0.88rem', marginBottom: 8 }}>
                پیامِ فوری برایِ حالتِ الانِت:
              </div>
              <p style={{ color: 'var(--ink)', fontSize: '0.95rem' }}>{activeMood.response}</p>
            </div>
          )}
        </section>
      </div>

      {/* 4. Honeymoon Boarding Pass */}
      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">کارتِ پروازِ سفرِ بعد از ۳۰ دی</h2>
          <span style={{ color: 'var(--brass)', fontSize: '0.86rem', fontWeight: 600 }}>
            مبدأ: {profile.city} — مسافر: {profile.partnerName}
          </span>
        </div>

        <div
          style={{
            background: '#fff',
            border: '1px solid rgba(184, 141, 88, 0.45)',
            borderRadius: 20,
            padding: 24,
            marginBottom: 18
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, marginBottom: 18 }}>
            <div>
              <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>مسیرِ پیشنهادیِ بعد از عقد</div>
              <div style={{ fontFamily: "'Noto Naskh Arabic', serif", fontSize: '1.5rem', color: 'var(--rose)' }}>
                {profile.city} ← {honeymoonPick || 'مقصدِ رویایی‌ات را انتخاب کن'}
              </div>
            </div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>تاریخِ اعتبار</div>
              <div style={{ fontWeight: 700, color: 'var(--ink)' }}>بلافاصله بعد از ۳۰ دیِ ۱۴۰۵</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
            {DESTINATIONS.map((d) => (
              <button
                key={d}
                onClick={() => onSaveHoneymoon(d)}
                className={honeymoonPick === d ? 'btn-solid' : 'btn-outline'}
                style={{ padding: '7px 14px', fontSize: '0.84rem' }}
              >
                {d}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!customDest.trim()) return;
              onSaveHoneymoon(customDest.trim());
              setCustomDest('');
            }}
            style={{ display: 'flex', gap: 10 }}
          >
            <input
              className="field-input"
              placeholder="یا اسمِ شهرِ دلخواهِ خودت رو بنویس..."
              value={customDest}
              onChange={(e) => setCustomDest(e.target.value)}
            />
            <button type="submit" className="btn-outline" style={{ whiteSpace: 'nowrap' }}>
              ثبتِ مقصد
            </button>
          </form>
        </div>
      </section>

      {/* 5. Peace Envelopes & 6. Mobile Wallpaper Generator */}
      <div className="grid-2">
        <section className="panel">
          <div className="panel-header">
            <h2 className="panel-title">بسته‌یِ آرامشِ زندگیِ مشترک</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
            {PEACE_ENVELOPES.map((pe) => {
              const open = openPeaceId === pe.id;
              return (
                <div
                  key={pe.id}
                  style={{
                    border: `1px solid ${open ? 'var(--rose)' : 'var(--border)'}`,
                    borderRadius: 14,
                    background: '#fff',
                    overflow: 'hidden'
                  }}
                >
                  <button
                    onClick={() => setOpenPeaceId(open ? '' : pe.id)}
                    style={{
                      width: '100%',
                      textAlign: 'right',
                      padding: '13px 16px',
                      background: 'none',
                      border: 'none',
                      fontWeight: 600,
                      color: open ? 'var(--rose)' : 'var(--ink)',
                      cursor: 'pointer'
                    }}
                  >
                    {pe.title}
                  </button>
                  {open && <div style={{ padding: '0 16px 16px', color: 'var(--muted)', fontSize: '0.92rem' }}>{pe.body}</div>}
                </div>
              );
            })}
          </div>

          <button className="btn-outline" style={{ width: '100%' }} onClick={onPeaceRequest}>
            درخواستِ گفت‌وگو و آشتیِ فوری (ارسال به تلگرام)
          </button>
        </section>

        <section className="panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="panel-header">
              <h2 className="panel-title">والپیپرِ قفلِ گوشیِ {profile.partnerName}</h2>
            </div>
            <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: 16 }}>
              یکی از عکس‌های خودمون رو انتخاب کن تا با سایزِ استانداردِ موبایل (`۱۰۸۰×۱۹۲۰`) و تاریخِ ۷ مهر و ۳۰ دی برات آماده بشه:
            </p>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
              {WALLPAPER_PHOTOS.map((wp) => (
                <button
                  key={wp.id}
                  onClick={() => setWallPhoto(wp.src)}
                  className={wallPhoto === wp.src ? 'btn-solid' : 'btn-outline'}
                  style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                >
                  {wp.label}
                </button>
              ))}
            </div>

            <div
              style={{
                width: 140,
                height: 240,
                margin: '0 auto 18px',
                borderRadius: 20,
                overflow: 'hidden',
                border: '2px solid rgba(184, 141, 88, 0.5)',
                position: 'relative',
                boxShadow: '0 16px 32px rgba(39,26,30,0.14)'
              }}
            >
              <img
                src={wallPhoto}
                alt="پیش‌نمایش والپیپر"
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 25%' }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to top, rgba(39,26,30,0.82), transparent 45%)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                  padding: 12,
                  color: '#fff'
                }}
              >
                <div style={{ fontFamily: "'Noto Naskh Arabic', serif", fontSize: '0.95rem' }}>{profile.partnerName}</div>
                <div style={{ fontSize: '0.62rem', color: '#dec095' }}>۷ مهر · ۳۰ دی · {profile.city}</div>
              </div>
            </div>
          </div>

          <button className="btn-solid" onClick={downloadMobileWallpaper}>
            دانلودِ والپیپرِ موبایل (PNG)
          </button>
        </section>
      </div>
    </div>
  );
}

