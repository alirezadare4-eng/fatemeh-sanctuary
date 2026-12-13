import { useEffect, useRef, useState } from 'react';
import { audioEngine } from '../utils/audioEngine';
import { formatTimecode, toPersianDigits } from '../utils/persian';

export default function SoundSection({ state, activeTrackIdx, onSelectTrack }) {
  const { tracks, voiceNotes } = state;
  const [audioSnap, setAudioSnap] = useState({
    isPlaying: false,
    currentUrl: '',
    currentTime: 0,
    duration: 0,
    volume: 0.9
  });
  const [repeatOne, setRepeatOne] = useState(false);

  const [moodFilter, setMoodFilter] = useState('همه');
  const [activeVoice, setActiveVoice] = useState(voiceNotes[0] || null);
  const [isPlayingVoice, setIsPlayingVoice] = useState(false);

  const [ambient, setAmbient] = useState({ rain: 0, fire: 0, ocean: 0 });
  const waveCanvasRef = useRef(null);

  useEffect(() => {
    return audioEngine.subscribe(setAudioSnap);
  }, []);

  const currentTrack = tracks[activeTrackIdx] || tracks[0];
  const isCurrentTrackPlaying =
    audioSnap.isPlaying && currentTrack && audioSnap.currentUrl === currentTrack.audioData;

  const playTrackAt = (idx) => {
    const safeIdx = ((idx % tracks.length) + tracks.length) % tracks.length;
    const tr = tracks[safeIdx];
    if (!tr) return;

    onSelectTrack(safeIdx);
    setIsPlayingVoice(false);

    if (tr.audioData) {
      audioEngine.playAudioUrl(tr.audioData, () => {
        if (repeatOne) {
          audioEngine.playAudioUrl(tr.audioData);
        } else {
          playTrackAt(safeIdx + 1);
        }
      });
    } else {
      audioEngine.playSynthTrack(tr.synthMode || 'nocturne');
    }
  };

  const toggleVoice = (vn) => {
    if (activeVoice?.id === vn.id && isPlayingVoice) {
      audioEngine.stopTrack();
      setIsPlayingVoice(false);
      return;
    }
    setActiveVoice(vn);
    setIsPlayingVoice(true);

    if (vn.audioData) {
      audioEngine.playAudioUrl(vn.audioData, () => setIsPlayingVoice(false));
    } else {
      audioEngine.playWarmTone(vn.synthTone || 220);
      setTimeout(() => setIsPlayingVoice(false), 3200);
    }
  };

  const updateAmbient = (key, val) => {
    const num = parseFloat(val);
    setAmbient((prev) => ({ ...prev, [key]: num }));
    audioEngine.setAmbient(key, num);
  };

  useEffect(() => {
    const canvas = waveCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const drawWave = (time) => {
      const W = (canvas.width = canvas.offsetWidth);
      const H = (canvas.height = canvas.offsetHeight);
      ctx.clearRect(0, 0, W, H);

      const bars = 46;
      const gap = W / bars;
      for (let i = 0; i < bars; i++) {
        const amp = isPlayingVoice
          ? 0.25 + Math.abs(Math.sin(time * 0.006 + i * 0.45)) * 0.65
          : 0.14 + Math.abs(Math.sin(i * 0.6)) * 0.14;
        const barH = H * amp;
        const x = i * gap + gap * 0.25;
        const y = (H - barH) / 2;
        ctx.fillStyle = isPlayingVoice ? '#9c4155' : 'rgba(184, 141, 88, 0.35)';
        ctx.fillRect(x, y, Math.max(2, gap * 0.45), barH);
      }
      animId = requestAnimationFrame(drawWave);
    };
    animId = requestAnimationFrame(drawWave);
    return () => cancelAnimationFrame(animId);
  }, [isPlayingVoice]);

  const moods = ['همه', ...Array.from(new Set(voiceNotes.map((v) => v.mood)))];
  const filteredVoices = voiceNotes.filter((v) => (moodFilter === 'همه' ? true : v.mood === moodFilter));

  const trackDuration = isCurrentTrackPlaying || audioSnap.currentUrl === currentTrack?.audioData
    ? audioSnap.duration || currentTrack?.duration || 180
    : currentTrack?.duration || 180;
  const trackTime = audioSnap.currentUrl === currentTrack?.audioData ? audioSnap.currentTime : 0;

  return (
    <div>
      <header className="section-hero">
        <div>
          <div className="section-kicker">بخشِ چهارم — دنیایِ صدا</div>
          <h1 className="section-title">گرامافونِ ابریشمی، ویس‌ها و آرامش</h1>
        </div>
        <p className="section-desc">
          آهنگ‌هایِ اختصاصیِ ما با پلیرِ گرامافون، آرشیوِ ویس‌هایِ خصوصی و میکسرِ زنده‌یِ صدایِ طبیعت.
        </p>
      </header>

      {/* Luxury Morning Silk Vinyl & Album Player */}
      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">آلبومِ موسیقیِ اختصاصیِ ما</h2>
          <span style={{ color: 'var(--brass)', fontSize: '0.86rem', fontWeight: 600 }}>
            {toPersianDigits(tracks.length)} قطعه آماده برای پخش
          </span>
        </div>

        {currentTrack && (
          <div
            className="grid-2"
            style={{
              alignItems: 'center',
              background: 'linear-gradient(145deg, rgba(255,255,255,0.95), rgba(242,228,224,0.45))',
              border: '1px solid rgba(184, 141, 88, 0.35)',
              borderRadius: 24,
              padding: '28px 24px',
              marginBottom: 26,
              gap: 32
            }}
          >
            {/* Spinning Vinyl Cover Art */}
            <div style={{ textAlign: 'center' }}>
              <div className={`vinyl-platter ${isCurrentTrackPlaying ? 'playing' : ''}`}>
                <img
                  className="vinyl-cover"
                  src={currentTrack.cover || './assets/real/adult.jpg'}
                  alt={currentTrack.title}
                />
                <div className="vinyl-spindle" />
              </div>
            </div>

            {/* Track Info + Scrubber + Transport Controls */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ color: 'var(--rose)', fontSize: '0.86rem', fontWeight: 600 }}>
                  {currentTrack.artist}
                </span>
                <span style={{ color: 'var(--brass)', fontSize: '0.82rem' }}>
                  قطعه {toPersianDigits(activeTrackIdx + 1)} از {toPersianDigits(tracks.length)}
                </span>
              </div>

              <h3 style={{ fontFamily: "'Noto Naskh Arabic', serif", fontSize: '1.85rem', marginBottom: 8 }}>
                {currentTrack.title}
              </h3>

              <p style={{ color: 'var(--muted)', fontSize: '0.94rem', marginBottom: 14 }}>
                {currentTrack.story}
              </p>

              <div
                style={{
                  fontFamily: "'Noto Naskh Arabic', serif",
                  color: 'var(--rose)',
                  fontSize: '1.08rem',
                  padding: '10px 14px',
                  borderRight: '3px solid var(--brass)',
                  background: 'rgba(255,255,255,0.75)',
                  borderRadius: 10,
                  marginBottom: 20
                }}
              >
                {currentTrack.lyricCue}
              </div>

              {/* Scrubber */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--muted)', minWidth: 42 }}>
                  {formatTimecode(trackTime)}
                </span>
                <input
                  type="range"
                  min="0"
                  max={trackDuration}
                  value={trackTime}
                  onChange={(e) => {
                    if (audioSnap.currentUrl !== currentTrack.audioData) {
                      playTrackAt(activeTrackIdx);
                    }
                    audioEngine.seek(Number(e.target.value));
                  }}
                  style={{ flex: 1, accentColor: '#9c4155', cursor: 'pointer' }}
                />
                <span style={{ fontSize: '0.8rem', color: 'var(--muted)', minWidth: 42, textAlign: 'left' }}>
                  {formatTimecode(trackDuration)}
                </span>
              </div>

              {/* Transport & Volume */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <button
                    className="btn-outline"
                    style={{ padding: '8px 15px', fontSize: '0.84rem' }}
                    onClick={() => playTrackAt(activeTrackIdx - 1)}
                  >
                    قبلی
                  </button>
                  <button
                    className="btn-solid"
                    style={{ padding: '11px 28px', fontSize: '0.95rem' }}
                    onClick={() => playTrackAt(activeTrackIdx)}
                  >
                    {isCurrentTrackPlaying ? 'توقف' : 'پخشِ آهنگ'}
                  </button>
                  <button
                    className="btn-outline"
                    style={{ padding: '8px 15px', fontSize: '0.84rem' }}
                    onClick={() => playTrackAt(activeTrackIdx + 1)}
                  >
                    بعدی
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <button
                    className={repeatOne ? 'btn-solid' : 'btn-outline'}
                    style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                    onClick={() => setRepeatOne((r) => !r)}
                  >
                    {repeatOne ? 'تکرار: روشن' : 'تکرار'}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={audioSnap.volume}
                    onChange={(e) => audioEngine.setVolume(parseFloat(e.target.value))}
                    title="میزان صدا"
                    style={{ width: 76, accentColor: '#b88d58', cursor: 'pointer' }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Playlist Cards with Cover Thumbnails */}
        <div className="grid-3">
          {tracks.map((tr, i) => {
            const active = i === activeTrackIdx;
            const playingThis = active && isCurrentTrackPlaying;
            return (
              <button
                key={tr.id}
                onClick={() => playTrackAt(i)}
                style={{
                  textAlign: 'right',
                  padding: 14,
                  borderRadius: 18,
                  background: active ? 'rgba(242, 228, 224, 0.65)' : '#fff',
                  border: `1px solid ${active ? 'var(--rose)' : 'var(--border)'}`,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  transition: 'all 0.25s ease'
                }}
              >
                <img
                  src={tr.cover || './assets/real/adult.jpg'}
                  alt={tr.title}
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 12,
                    objectFit: 'cover',
                    objectPosition: 'center 20%',
                    flexShrink: 0
                  }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.76rem', color: playingThis ? 'var(--rose)' : 'var(--brass)', fontWeight: 600 }}>
                    {playingThis ? 'در حالِ پخش' : `قطعه ${toPersianDigits(i + 1)}`}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.96rem', color: 'var(--ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {tr.title}
                  </div>
                  <div style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>{tr.artist}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Private Voice Vault */}
      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">آرشیوِ ویس‌هایِ خصوصی</h2>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {moods.map((m) => (
              <button
                key={m}
                onClick={() => setMoodFilter(m)}
                className={moodFilter === m ? 'btn-solid' : 'btn-outline'}
                style={{ padding: '6px 14px', fontSize: '0.82rem' }}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div className="grid-2" style={{ alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filteredVoices.map((vn) => {
              const sel = activeVoice?.id === vn.id;
              return (
                <button
                  key={vn.id}
                  onClick={() => toggleVoice(vn)}
                  style={{
                    textAlign: 'right',
                    padding: 16,
                    borderRadius: 16,
                    background: sel ? 'rgba(242, 228, 224, 0.55)' : '#fff',
                    border: `1px solid ${sel ? 'var(--rose)' : 'var(--border)'}`,
                    cursor: 'pointer'
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.8rem',
                      color: sel ? 'var(--rose)' : 'var(--brass)',
                      fontWeight: 600,
                      marginBottom: 4
                    }}
                  >
                    <span>حال‌وهوا: {vn.mood}</span>
                    <span>{sel && isPlayingVoice ? 'در حال پخش...' : vn.audioData ? 'صدای ضبط‌شده' : 'پخش'}</span>
                  </div>
                  <div style={{ fontSize: '1rem', fontWeight: 600 }}>{vn.title}</div>
                </button>
              );
            })}
          </div>

          {activeVoice && (
            <div style={{ border: '1px solid var(--border)', borderRadius: 18, padding: 24, background: '#fff' }}>
              <div style={{ color: 'var(--brass)', fontSize: '0.82rem', fontWeight: 600, marginBottom: 8 }}>
                {activeVoice.date}
              </div>
              <h3 style={{ fontFamily: "'Noto Naskh Arabic', serif", fontSize: '1.3rem', marginBottom: 14 }}>
                {activeVoice.title}
              </h3>
              <canvas ref={waveCanvasRef} style={{ width: '100%', height: 68, marginBottom: 16, display: 'block' }} />
              <p style={{ color: 'var(--muted)', fontSize: '0.94rem', marginBottom: 18 }}>
                «{activeVoice.transcript}»
              </p>
              <button className="btn-outline" onClick={() => toggleVoice(activeVoice)}>
                {isPlayingVoice ? 'توقفِ صدا' : 'شنیدنِ یادداشتِ صوتی'}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Ambient Soundscape Mixer */}
      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">میکسرِ صدایِ آرامش‌بخش (زنده)</h2>
          <span style={{ color: 'var(--muted)', fontSize: '0.84rem' }}>
            صدای محیط‌ها را هم‌زمان با هم ترکیب کنید
          </span>
        </div>

        <div className="grid-3">
          {[
            { key: 'rain', title: 'بارانِ پشتِ پنجره', desc: 'تولیدِ زنده‌یِ صدای بارانِ نرم' },
            { key: 'fire', title: 'گرمایِ شومینه', desc: 'بافتِ بم و آرامِ آتش' },
            { key: 'ocean', title: 'موجِ شبانه‌یِ دریا', desc: 'ریتمِ آهسته‌یِ جزر و مد' }
          ].map((item) => (
            <div key={item.key} style={{ border: '1px solid var(--border)', borderRadius: 16, padding: 20, background: '#fff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontWeight: 600 }}>{item.title}</span>
                <span style={{ color: 'var(--rose)', fontSize: '0.86rem', fontWeight: 600 }}>
                  {toPersianDigits(Math.round(ambient[item.key] * 100))}%
                </span>
              </div>
              <div style={{ color: 'var(--muted)', fontSize: '0.82rem', marginBottom: 14 }}>{item.desc}</div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.02"
                value={ambient[item.key]}
                onChange={(e) => updateAmbient(item.key, e.target.value)}
                style={{ width: '100%', accentColor: '#9c4155', cursor: 'pointer' }}
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
