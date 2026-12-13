import { useRef, useState } from 'react';
import { detectTelegramChatId, sendTelegramNotification } from '../utils/telegram';

function compressImageToDataUrl(file, maxWidth = 1280) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function AdminStudio({ state, onUpdateState, onClose, onNotify }) {
  const [pinInput, setPinInput] = useState('');
  const [authed, setAuthed] = useState(false);
  const [tab, setTab] = useState('profile');

  // Voice Recorder
  const [recordingForId, setRecordingForId] = useState(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);

  // New Capsule form
  const [capTitle, setCapTitle] = useState('');
  const [capDate, setCapDate] = useState('2027-05-14T20:00');
  const [capBody, setCapBody] = useState('');

  if (!authed) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-card" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
          <h2 style={{ fontFamily: "'Noto Naskh Arabic', serif", marginBottom: 10 }}>استودیویِ صاحبِ اثر</h2>
          <p style={{ color: 'var(--muted)', fontSize: '0.88rem', marginBottom: 18 }}>
            برای ویرایشِ عکس‌ها، ضبطِ صدا و اتصالِ رباتِ تلگرام، پینِ ادمین را وارد کنید (پیش‌فرض: 0000).
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (pinInput === String(state.profile.adminPin)) {
                setAuthed(true);
              } else {
                onNotify('پین ادمین اشتباه است.');
              }
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
          >
            <input
              type="password"
              className="field-input"
              placeholder="پین ادمین"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              autoFocus
            />
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="submit" className="btn-solid" style={{ flex: 1 }}>
                ورود
              </button>
              <button type="button" className="btn-outline" onClick={onClose}>
                بستن
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const updateProfile = (field, val) => {
    onUpdateState((prev) => ({
      ...prev,
      profile: { ...prev.profile, [field]: val }
    }));
  };

  const updateTelegram = (field, val) => {
    onUpdateState((prev) => ({
      ...prev,
      telegram: { ...prev.telegram, [field]: val }
    }));
  };

  const handleSceneImage = async (sceneId, file) => {
    if (!file) return;
    const dataUrl = await compressImageToDataUrl(file);
    onUpdateState((prev) => ({
      ...prev,
      scenes: prev.scenes.map((s) => (s.id === sceneId ? { ...s, imageData: dataUrl } : s))
    }));
    onNotify('تصویرِ صحنه با موفقیت ذخیره شد.');
  };

  const handleGalleryImage = async (galId, file) => {
    if (!file) return;
    const dataUrl = await compressImageToDataUrl(file);
    onUpdateState((prev) => ({
      ...prev,
      gallery: prev.gallery.map((g) => (g.id === galId ? { ...g, imageData: dataUrl } : g))
    }));
    onNotify('تصویرِ نگارخانه ذخیره شد.');
  };

  const handleCompareImage = async (which, file) => {
    if (!file) return;
    const dataUrl = await compressImageToDataUrl(file);
    onUpdateState((prev) => ({
      ...prev,
      comparison: { ...prev.comparison, [which]: dataUrl }
    }));
    onNotify('تصویرِ مقایسه به‌روزرسانی شد.');
  };

  const handleTrackFile = async (trackId, file) => {
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    onUpdateState((prev) => ({
      ...prev,
      tracks: prev.tracks.map((t) => (t.id === trackId ? { ...t, audioData: dataUrl } : t))
    }));
    onNotify('فایلِ صوتیِ آهنگ ذخیره شد.');
  };

  const toggleVoiceRecording = async (voiceId) => {
    if (recordingForId === voiceId && recorderRef.current) {
      recorderRef.current.stop();
      setRecordingForId(null);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const dataUrl = await readFileAsDataUrl(blob);
        onUpdateState((prev) => ({
          ...prev,
          voiceNotes: prev.voiceNotes.map((v) => (v.id === voiceId ? { ...v, audioData: dataUrl } : v))
        }));
        onNotify('صدای ضبط‌شده‌یِ شما روی ویس ذخیره شد.');
      };
      recorderRef.current = rec;
      rec.start();
      setRecordingForId(voiceId);
    } catch {
      onNotify('دسترسی به میکروفون در دسترس نیست یا مجوز داده نشد.');
    }
  };

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `fatemeh-sanctuary-backup.json`;
    a.click();
  };

  const importBackup = async (file) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      onUpdateState(() => parsed);
      onNotify('پشتیبان با موفقیت بازیابی شد.');
    } catch {
      onNotify('فایلِ پشتیبان معتبر نیست.');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ fontFamily: "'Noto Naskh Arabic', serif" }}>تنظیمات و شخصی‌سازیِ سایت</h2>
          <button className="btn-outline" onClick={onClose}>
            بستن
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
          {[
            { id: 'profile', label: 'هویت و تلگرام' },
            { id: 'media', label: 'عکس‌ها و سکانس‌ها' },
            { id: 'audio', label: 'موزیک و ضبط ویس' },
            { id: 'capsules', label: 'کپسول و پشتیبان' }
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={tab === t.id ? 'btn-solid' : 'btn-outline'}
              style={{ padding: '7px 14px', fontSize: '0.84rem' }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'profile' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="grid-2" style={{ gap: 12 }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--rose)', fontWeight: 600 }}>نامِ مخاطب</label>
                <input
                  className="field-input"
                  value={state.profile.partnerName}
                  onChange={(e) => updateProfile('partnerName', e.target.value)}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--rose)', fontWeight: 600 }}>رمزِ ورودِ سایت</label>
                <input
                  className="field-input"
                  value={state.profile.passcode}
                  onChange={(e) => updateProfile('passcode', e.target.value)}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--rose)', fontWeight: 600 }}>شبِ اولین دیدار (۷ مهر)</label>
                <input
                  type="datetime-local"
                  className="field-input"
                  value={state.profile.startDate.slice(0, 16)}
                  onChange={(e) => updateProfile('startDate', e.target.value)}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--rose)', fontWeight: 600 }}>تاریخِ عقد (۳۰ دی)</label>
                <input
                  type="datetime-local"
                  className="field-input"
                  value={(state.profile.aghdDate || '2027-01-20T18:00').slice(0, 16)}
                  onChange={(e) => updateProfile('aghdDate', e.target.value)}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--rose)', fontWeight: 600 }}>نامِ شهر (برای نقشه‌یِ آسمان)</label>
                <input
                  className="field-input"
                  value={state.profile.city}
                  onChange={(e) => updateProfile('city', e.target.value)}
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--rose)', fontWeight: 600 }}>تیترِ اصلیِ صفحه</label>
              <input
                className="field-input"
                value={state.profile.heroTitle}
                onChange={(e) => updateProfile('heroTitle', e.target.value)}
              />
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16, marginTop: 8 }}>
              <div style={{ color: 'var(--rose)', fontWeight: 600, fontSize: '0.9rem', marginBottom: 10 }}>
                اتصال به رباتِ تلگرام (برای دریافتِ «به یادتم»، دعوت‌نامه‌ها و پیام‌های فاطمه)
              </div>
              <div className="grid-2" style={{ gap: 12, marginBottom: 12 }}>
                <input
                  className="field-input"
                  placeholder="Telegram Bot Token"
                  value={state.telegram.botToken}
                  onChange={(e) => updateTelegram('botToken', e.target.value)}
                />
                <input
                  className="field-input"
                  placeholder="Your Telegram Chat ID"
                  value={state.telegram.chatId}
                  onChange={(e) => updateTelegram('chatId', e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  className="btn-outline"
                  onClick={async () => {
                    const found = await detectTelegramChatId(state.telegram.botToken);
                    if (found) {
                      updateTelegram('chatId', found);
                      onNotify(`Chat ID خودکار پیدا و ثبت شد: ${found}`);
                    } else {
                      onNotify('ابتدا در تلگرام وارد ربات @ovefatemebeyki_bot شو و Start را بزن.');
                    }
                  }}
                >
                  دریافتِ خودکارِ Chat ID
                </button>
                <button
                  className="btn-solid"
                  onClick={async () => {
                    const res = await sendTelegramNotification(
                      state.telegram,
                      `اتصالِ دنیایِ عاشقانه‌یِ ${state.profile.partnerName} با موفقیت برقرار شد.`
                    );
                    if (res.discoveredChatId) updateTelegram('chatId', res.discoveredChatId);
                    onNotify(res.ok ? 'پیامِ تست با موفقیت به تلگرام ارسال شد.' : res.reason);
                  }}
                >
                  ارسالِ پیامِ تست به تلگرام
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === 'media' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="grid-2" style={{ gap: 14 }}>
              <div style={{ border: '1px solid var(--border)', padding: 14 }}>
                <div style={{ marginBottom: 8, fontSize: '0.88rem' }}>عکسِ «اولین روز» (مقایسه)</div>
                <input type="file" accept="image/*" onChange={(e) => handleCompareImage('beforeImage', e.target.files[0])} />
              </div>
              <div style={{ border: '1px solid var(--border)', padding: 14 }}>
                <div style={{ marginBottom: 8, fontSize: '0.88rem' }}>عکسِ «امروز» (مقایسه)</div>
                <input type="file" accept="image/*" onChange={(e) => handleCompareImage('afterImage', e.target.files[0])} />
              </div>
            </div>

            {state.scenes.map((sc) => (
              <div key={sc.id} style={{ border: '1px solid var(--border)', padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <span>{sc.num} — {sc.title}</span>
                <input type="file" accept="image/*" onChange={(e) => handleSceneImage(sc.id, e.target.files[0])} />
              </div>
            ))}

            {state.gallery.map((g) => (
              <div key={g.id} style={{ border: '1px solid var(--border)', padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <span>نگارخانه: {g.title}</span>
                <input type="file" accept="image/*" onChange={(e) => handleGalleryImage(g.id, e.target.files[0])} />
              </div>
            ))}
          </div>
        )}

        {tab === 'audio' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ color: 'var(--rose)', fontWeight: 600, fontSize: '0.9rem' }}>آپلودِ فایلِ آهنگ (MP3 / M4A)</div>
            {state.tracks.map((tr) => (
              <div key={tr.id} style={{ border: '1px solid var(--border)', borderRadius: 12, padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, background: '#fff' }}>
                <span>{tr.title}</span>
                <input type="file" accept="audio/*" onChange={(e) => handleTrackFile(tr.id, e.target.files[0])} />
              </div>
            ))}

            <div style={{ color: 'var(--rose)', fontWeight: 600, fontSize: '0.9rem', marginTop: 8 }}>ضبطِ مستقیمِ ویس با میکروفون</div>
            {state.voiceNotes.map((vn) => (
              <div key={vn.id} style={{ border: '1px solid var(--border)', borderRadius: 12, padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, background: '#fff' }}>
                <span>{vn.mood}: {vn.title}</span>
                <button className={recordingForId === vn.id ? 'btn-solid' : 'btn-outline'} onClick={() => toggleVoiceRecording(vn.id)}>
                  {recordingForId === vn.id ? 'توقف و ذخیره ضبط' : 'ضبطِ صدای جدید'}
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === 'capsules' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!capTitle.trim() || !capBody.trim()) return;
                onUpdateState((prev) => ({
                  ...prev,
                  capsules: [
                    ...prev.capsules,
                    { id: 'cap-' + Date.now(), title: capTitle.trim(), unlockAt: capDate, body: capBody.trim() }
                  ]
                }));
                setCapTitle('');
                setCapBody('');
                onNotify('کپسول زمان جدید اضافه شد.');
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: 10, borderBottom: '1px solid var(--border)', paddingBottom: 18 }}
            >
              <div style={{ color: 'var(--rose)', fontWeight: 600, fontSize: '0.9rem' }}>ساختِ کپسولِ زمانِ جدید</div>
              <input className="field-input" placeholder="عنوانِ کپسول" value={capTitle} onChange={(e) => setCapTitle(e.target.value)} />
              <input type="datetime-local" className="field-input" value={capDate} onChange={(e) => setCapDate(e.target.value)} />
              <textarea className="field-textarea" rows={3} placeholder="متنِ نامه" value={capBody} onChange={(e) => setCapBody(e.target.value)} />
              <button type="submit" className="btn-solid">ذخیره‌یِ کپسول</button>
            </form>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              <button className="btn-outline" onClick={exportBackup}>دانلودِ فایلِ پشتیبان (JSON)</button>
              <label className="btn-outline" style={{ cursor: 'pointer' }}>
                بازیابیِ فایلِ پشتیبان
                <input type="file" accept=".json" style={{ display: 'none' }} onChange={(e) => importBackup(e.target.files[0])} />
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

