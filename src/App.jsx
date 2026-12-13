import { useEffect, useState } from 'react';
import AccessGate from './components/AccessGate';
import AdminStudio from './components/AdminStudio';
import AghdSection from './components/AghdSection';
import AtlasSection from './components/AtlasSection';
import CelestialSection from './components/CelestialSection';
import CinemaSection from './components/CinemaSection';
import IntimateSection from './components/IntimateSection';
import RomanceStudioSection from './components/RomanceStudioSection';
import SilkBackdrop from './components/SilkBackdrop';
import SoundSection from './components/SoundSection';
import { DEFAULT_SANCTUARY } from './data/defaultSanctuary';
import { audioEngine } from './utils/audioEngine';
import { toPersianDigits } from './utils/persian';
import { loadSanctuaryState, saveSanctuaryState } from './utils/storage';
import { sendTelegramNotification, sendTelegramPhoto } from './utils/telegram';

const NAV_ITEMS = [
  { id: 'celestial', label: 'آسمانِ یزد و زمان' },
  { id: 'aghd', label: 'تا ۳۰ دی (ویژه عقد)' },
  { id: 'romance', label: 'قصه، حافظ و حالِ دل' },
  { id: 'cinema', label: 'سینما و قاب‌ها' },
  { id: 'atlas', label: 'اطلسِ خاطرات' },
  { id: 'sound', label: 'دنیایِ صدا' },
  { id: 'intimate', label: 'فضایِ مشترک' }
];

export default function App() {
  const [state, setState] = useState(DEFAULT_SANCTUARY);
  const [loaded, setLoaded] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [activeTab, setActiveTab] = useState('celestial');
  const [adminOpen, setAdminOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [installPrompt, setInstallPrompt] = useState(null);
  const [dockTrackIdx, setDockTrackIdx] = useState(0);
  const [audioSnap, setAudioSnap] = useState({ isPlaying: false, currentUrl: '', currentTime: 0, duration: 0 });
  const [bgPreset, setBgPreset] = useState('morningSilk');

  useEffect(() => {
    return audioEngine.subscribe(setAudioSnap);
  }, []);

  useEffect(() => {
    loadSanctuaryState(DEFAULT_SANCTUARY).then((saved) => {
      setState(saved);
      setLoaded(true);
    });

    const onBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);

    const onKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
        setAdminOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3600);
  };

  const updateState = (updater) => {
    setState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveSanctuaryState(next);
      return next;
    });
  };

  const saveDiscoveredChatId = (res) => {
    if (res?.discoveredChatId) {
      updateState((prev) => ({
        ...prev,
        telegram: { ...prev.telegram, chatId: res.discoveredChatId }
      }));
    }
  };

  const handleThinkingSignal = async () => {
    const stamp = new Date().toLocaleString('fa-IR');
    updateState((prev) => ({
      ...prev,
      thinkingSignals: [{ id: 'sig-' + Date.now(), at: stamp }, ...prev.thinkingSignals]
    }));

    const res = await sendTelegramNotification(
      state.telegram,
      `سیگنالِ لحظه‌ای: ${state.profile.partnerName} همین الان به یادت بود (${stamp})`
    );
    saveDiscoveredChatId(res);
    notify(res.ok ? 'سیگنالِ «به یادتم» با موفقیت به تلگرام ارسال شد.' : res.reason);
  };

  const handleSendInvite = async (invite) => {
    updateState((prev) => ({
      ...prev,
      sentInvites: [invite, ...prev.sentInvites]
    }));
    const res = await sendTelegramNotification(
      state.telegram,
      `دعوت‌نامه‌یِ قرار از طرف ${state.profile.partnerName}:\n${invite.title}\nزمان: ${invite.date}\nیادداشت: ${invite.note || '-'}`
    );
    saveDiscoveredChatId(res);
    notify(res.ok ? 'دعوت‌نامه ثبت و به تلگرام ارسال شد.' : res.reason);
  };

  const handleSendFatemehNote = async (text) => {
    const entry = {
      id: 'fn-' + Date.now(),
      text,
      date: new Date().toLocaleString('fa-IR')
    };
    updateState((prev) => ({
      ...prev,
      fatemehNotes: [entry, ...prev.fatemehNotes]
    }));
    const res = await sendTelegramNotification(
      state.telegram,
      `یادداشتِ جدید از ${state.profile.partnerName}:\n\n${text}`
    );
    saveDiscoveredChatId(res);
    notify(res.ok ? 'یادداشت ثبت و به تلگرام ارسال شد.' : res.reason);
  };

  const toggleDockAudio = (idx = dockTrackIdx) => {
    const safeIdx = ((idx % state.tracks.length) + state.tracks.length) % state.tracks.length;
    const tr = state.tracks[safeIdx];
    if (!tr) return;
    setDockTrackIdx(safeIdx);
    if (tr.audioData) {
      audioEngine.playAudioUrl(tr.audioData, () => toggleDockAudio(safeIdx + 1));
    } else {
      if (audioSnap.isPlaying) audioEngine.stopTrack();
      else audioEngine.playSynthTrack(tr.synthMode || 'nocturne');
    }
  };

  if (!loaded) return null;

  return (
    <div className="app-shell">
      <SilkBackdrop bgPreset={bgPreset} />

      {!unlocked ? (
        <AccessGate profile={state.profile} onUnlock={() => setUnlocked(true)} />
      ) : (
        <>
          <header className="top-header">
            <div className="header-inner">
              <div className="brand-mark">
                <div className="brand-seal" title="پناهگاهِ خصوصی">
                  {state.profile.partnerName.slice(0, 1)}
                </div>
                <div className="brand-title">پناهگاهِ {state.profile.partnerName}</div>
              </div>

              <nav className="nav-tabs" aria-label="بخش‌های پناهگاه">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    className={`nav-tab ${activeTab === item.id ? 'active' : ''}`}
                    onClick={() => {
                      setActiveTab(item.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </nav>

              <div className="header-actions">
                {installPrompt && (
                  <button
                    className="btn-outline"
                    style={{ padding: '7px 14px', fontSize: '0.8rem' }}
                    onClick={async () => {
                      installPrompt.prompt();
                      await installPrompt.userChoice;
                      setInstallPrompt(null);
                    }}
                  >
                    نصبِ اپ
                  </button>
                )}

                <button className="pulse-btn" onClick={handleThinkingSignal}>
                  <span className="pulse-dot" />
                  <span>همین الان به یادتم ({toPersianDigits(state.thinkingSignals.length)})</span>
                </button>
              </div>
            </div>
          </header>

          <main className="main-container">
            {activeTab === 'celestial' && <CelestialSection state={state} />}
            {activeTab === 'aghd' && (
              <AghdSection
                state={state}
                onSaveSignature={(dataUrl) => {
                  updateState((prev) => ({ ...prev, vowSignature: dataUrl }));
                  notify(dataUrl ? 'امضایِ عهدنامه در پناهگاه ثبت شد.' : 'امضا پاک شد.');
                }}
                onSaveSketchToGallery={(item) => {
                  updateState((prev) => ({ ...prev, gallery: [item, ...prev.gallery] }));
                  notify('دست‌نوشته در نگارخانه‌ی لحظه‌ها ذخیره شد.');
                }}
                onSendSketchTelegram={async (dataUrl, caption) => {
                  const res = await sendTelegramPhoto(state.telegram, dataUrl, caption);
                  saveDiscoveredChatId(res);
                  notify(
                    res.ok
                      ? 'دست‌نوشته با موفقیت به تلگرام ارسال شد.'
                      : res.reason || 'ربات تلگرام متصل نیست؛ می‌توانید با دکمه ذخیره در نگارخانه نگهش دارید.'
                  );
                }}
                onNotify={notify}
              />
            )}
            {activeTab === 'romance' && (
              <RomanceStudioSection
                state={state}
                onSaveHoneymoon={async (dest) => {
                  updateState((prev) => ({ ...prev, honeymoonPick: dest }));
                  const res = await sendTelegramNotification(
                    state.telegram,
                    `انتخابِ مقصدِ سفرِ بعد از ۳۰ دی توسط ${state.profile.partnerName}: ${dest}`
                  );
                  saveDiscoveredChatId(res);
                  notify(`مقصد «${dest}» برای سفرِ بعد از ۳۰ دی ثبت شد.`);
                }}
                onMoodPing={async (mood) => {
                  const res = await sendTelegramNotification(state.telegram, mood.telegramTip);
                  saveDiscoveredChatId(res);
                }}
                onPeaceRequest={async () => {
                  const res = await sendTelegramNotification(
                    state.telegram,
                    `درخواستِ گفت‌وگو و آشتی از طرف ${state.profile.partnerName} — همین الان بهترین زمان برای حرف زدن باهاشه.`
                  );
                  saveDiscoveredChatId(res);
                  notify(res.ok ? 'درخواستِ گفت‌وگو با عشق ارسال شد.' : 'ثبت شد.');
                }}
                onNotify={notify}
              />
            )}
            {activeTab === 'cinema' && <CinemaSection state={state} />}
            {activeTab === 'atlas' && (
              <AtlasSection
                state={state}
                onAddPin={(pin) => {
                  updateState((prev) => ({ ...prev, mapPins: [...prev.mapPins, pin] }));
                  notify('مقصدِ تازه روی اطلس ثبت شد.');
                }}
              />
            )}
            {activeTab === 'sound' && (
              <SoundSection
                state={state}
                activeTrackIdx={dockTrackIdx}
                onSelectTrack={(i) => setDockTrackIdx(i)}
              />
            )}
            {activeTab === 'intimate' && (
              <IntimateSection
                state={state}
                onSendInvite={handleSendInvite}
                onToggleBucket={(id) =>
                  updateState((prev) => ({
                    ...prev,
                    bucketList: prev.bucketList.map((b) => (b.id === id ? { ...b, done: !b.done } : b))
                  }))
                }
                onVoteBucket={(id) =>
                  updateState((prev) => ({
                    ...prev,
                    bucketList: prev.bucketList.map((b) => ({ ...b, priority: b.id === id }))
                  }))
                }
                onAddBucket={(text) => {
                  updateState((prev) => ({
                    ...prev,
                    bucketList: [...prev.bucketList, { id: 'b-' + Date.now(), text, done: false, priority: false }]
                  }));
                  notify('موردِ جدید به فهرست اضافه شد.');
                }}
                onAddCulture={(entry) => {
                  updateState((prev) => ({
                    ...prev,
                    culturalLog: [entry, ...prev.culturalLog]
                  }));
                  notify('در آرشیوِ سلیقه‌یِ مشترک ثبت شد.');
                }}
                onSendFatemehNote={handleSendFatemehNote}
              />
            )}
          </main>

          <footer className="app-footer">
            <span>ساخته‌شده برای {state.profile.partnerName} · {state.profile.senderName}</span>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.78rem' }}>پس‌زمینه:</span>
              {[
                { id: 'morningSilk', label: 'حریرِ صبح' },
                { id: 'rosegold', label: 'شفقِ رزگلد' },
                { id: 'goldenHour', label: 'نورِ طلایی' }
              ].map((b) => (
                <button
                  key={b.id}
                  onClick={() => setBgPreset(b.id)}
                  className={bgPreset === b.id ? 'btn-solid' : 'btn-outline'}
                  style={{ padding: '4px 12px', fontSize: '0.76rem' }}
                >
                  {b.label}
                </button>
              ))}
              <button className="admin-trigger" onClick={() => setAdminOpen(true)}>
                تنظیماتِ صاحبِ اثر
              </button>
            </div>
          </footer>

          {/* Luxury Morning Silk Floating Audio Dock */}
          {(() => {
            const curTrack = state.tracks[dockTrackIdx] || state.tracks[0];
            const isDockPlaying = audioSnap.isPlaying && curTrack && audioSnap.currentUrl === curTrack.audioData;
            const pct =
              isDockPlaying && audioSnap.duration > 0
                ? Math.min(100, (audioSnap.currentTime / audioSnap.duration) * 100)
                : 0;
            return (
              <div
                style={{
                  position: 'fixed',
                  bottom: 18,
                  left: 20,
                  zIndex: 45,
                  background: 'rgba(255, 255, 255, 0.92)',
                  backdropFilter: 'blur(18px)',
                  border: '1px solid rgba(184, 141, 88, 0.42)',
                  borderRadius: 999,
                  padding: '6px 14px 6px 8px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  boxShadow: '0 14px 36px rgba(39, 26, 30, 0.14)',
                  overflow: 'hidden'
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    height: 2,
                    width: `${pct}%`,
                    background: 'var(--rose)',
                    transition: 'width 0.3s linear'
                  }}
                />
                <img
                  src={curTrack?.cover || './assets/real/adult.jpg'}
                  alt=""
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '1px solid var(--brass)',
                    animation: isDockPlaying ? 'slowVinylSpin 12s linear infinite' : 'none'
                  }}
                />
                <div style={{ minWidth: 96, maxWidth: 160 }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {curTrack?.title}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>{curTrack?.artist}</div>
                </div>
                <button
                  className="btn-outline"
                  style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                  onClick={() => toggleDockAudio(dockTrackIdx - 1)}
                >
                  قبلی
                </button>
                <button
                  className="btn-solid"
                  style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                  onClick={() => toggleDockAudio(dockTrackIdx)}
                >
                  {isDockPlaying ? 'توقف' : 'پخش'}
                </button>
                <button
                  className="btn-outline"
                  style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                  onClick={() => toggleDockAudio(dockTrackIdx + 1)}
                >
                  بعدی
                </button>
              </div>
            );
          })()}
        </>
      )}

      {adminOpen && (
        <AdminStudio
          state={state}
          onUpdateState={updateState}
          onClose={() => setAdminOpen(false)}
          onNotify={notify}
        />
      )}

      {toast && <div className="toast-banner">{toast}</div>}
    </div>
  );
}

