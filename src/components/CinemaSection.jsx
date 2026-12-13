import { useState } from 'react';
import { toPersianDigits } from '../utils/persian';

export default function CinemaSection({ state }) {
  const { scenes, comparison, gallery } = state;
  const [sliderPos, setSliderPos] = useState(50);
  const [lightboxItem, setLightboxItem] = useState(null);

  const handleSliderMove = (clientX, rect) => {
    const ratio = ((clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.max(5, Math.min(95, ratio)));
  };

  return (
    <div>
      <header className="section-hero">
        <div>
          <div className="section-kicker">بخشِ دوم — روایت و تصویر</div>
          <h1 className="section-title">آلبومِ لحظه‌هایِ روشن</h1>
        </div>
        <p className="section-desc">
          مقایسه‌یِ مسیر از اولین روزها تا امروز، قاب‌هایِ داستانی و نگارخانه‌یِ عکس‌هایِ مشترک.
        </p>
      </header>

      {/* Before / After Comparison Slider (Portrait 3:4 proportion) */}
      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">مقایسه‌یِ «اولین روز / امروز»</h2>
          <span style={{ color: 'var(--muted)', fontSize: '0.86rem' }}>
            نوارِ میانی را بکشید تا دو قاب روی هم بلغزند
          </span>
        </div>

        <div
          className="compare-box"
          onMouseMove={(e) => {
            if (e.buttons === 1) handleSliderMove(e.clientX, e.currentTarget.getBoundingClientRect());
          }}
          onMouseDown={(e) => handleSliderMove(e.clientX, e.currentTarget.getBoundingClientRect())}
          onTouchMove={(e) => {
            if (e.touches[0]) handleSliderMove(e.touches[0].clientX, e.currentTarget.getBoundingClientRect());
          }}
        >
          <div className="compare-layer" style={{ background: '#f2e4e0' }}>
            {comparison.afterImage && <img src={comparison.afterImage} alt={comparison.afterLabel} />}
            <div
              style={{
                position: 'absolute',
                bottom: 16,
                right: 16,
                zIndex: 2,
                textAlign: 'right',
                background: 'rgba(251, 247, 242, 0.92)',
                borderRadius: 12,
                padding: '7px 12px'
              }}
            >
              <div style={{ color: 'var(--rose)', fontSize: '0.8rem', fontWeight: 600 }}>{comparison.afterLabel}</div>
              <div style={{ fontSize: '0.84rem', color: 'var(--ink)' }}>{comparison.afterCaption}</div>
            </div>
          </div>

          <div
            className="compare-layer"
            style={{
              clipPath: `inset(0 ${100 - sliderPos}% 0 0)`,
              background: '#ede3d6'
            }}
          >
            {comparison.beforeImage && <img src={comparison.beforeImage} alt={comparison.beforeLabel} />}
            <div
              style={{
                position: 'absolute',
                bottom: 16,
                left: 16,
                zIndex: 2,
                textAlign: 'left',
                background: 'rgba(251, 247, 242, 0.92)',
                borderRadius: 12,
                padding: '7px 12px'
              }}
            >
              <div style={{ color: 'var(--brass)', fontSize: '0.8rem', fontWeight: 600 }}>{comparison.beforeLabel}</div>
              <div style={{ fontSize: '0.84rem', color: 'var(--ink)' }}>{comparison.beforeCaption}</div>
            </div>
          </div>

          <div className="compare-divider" style={{ left: `${sliderPos}%` }}>
            <div className="compare-handle">↔</div>
          </div>
        </div>
      </section>

      {/* Story Chapters with full uncropped image + soft ambient blur mat */}
      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">فصل‌هایِ داستانِ ما</h2>
          <span style={{ color: 'var(--muted)', fontSize: '0.84rem' }}>
            قابلِ جایگزینی با عکس‌هایِ واقعیِ خودتان در تنظیمات
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {scenes.map((sc) => (
            <article
              key={sc.id}
              className="grid-2"
              style={{
                border: '1px solid var(--border)',
                borderRadius: 20,
                padding: 20,
                alignItems: 'center',
                background: '#fff'
              }}
            >
              <div
                style={{
                  aspectRatio: '3 / 4',
                  maxHeight: 440,
                  maxWidth: 340,
                  width: '100%',
                  margin: '0 auto',
                  borderRadius: 16,
                  background: sc.palette || 'var(--blush)',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                {sc.imageData && (
                  <>
                    <img
                      src={sc.imageData}
                      alt=""
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        inset: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        filter: 'blur(22px) brightness(0.95)',
                        transform: 'scale(1.15)',
                        opacity: 0.5
                      }}
                    />
                    <img
                      src={sc.imageData}
                      alt={sc.title}
                      style={{
                        position: 'relative',
                        zIndex: 1,
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                        display: 'block'
                      }}
                    />
                  </>
                )}
                <div
                  style={{
                    position: 'absolute',
                    zIndex: 2,
                    bottom: 10,
                    left: 10,
                    right: 10,
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.78rem',
                    color: 'var(--ink)',
                    background: 'rgba(251, 247, 242, 0.9)',
                    borderRadius: 8,
                    padding: '4px 10px'
                  }}
                >
                  <span>{sc.caption}</span>
                  <span>{sc.dateLabel}</span>
                </div>
              </div>

              <div>
                <div style={{ color: 'var(--brass)', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}>
                  {sc.num}
                </div>
                <h3 style={{ fontFamily: "'Noto Naskh Arabic', serif", fontSize: '1.45rem', marginBottom: 10 }}>
                  {sc.title}
                </h3>
                <p style={{ color: 'var(--muted)' }}>{sc.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Editorial Masonry Gallery (natural uncropped aspect ratio!) */}
      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">نگارخانه‌یِ لحظه‌ها</h2>
          <span style={{ color: 'var(--muted)', fontSize: '0.84rem' }}>
            {toPersianDigits(gallery.length)} قاب با تناسبِ واقعی (برای بزرگ‌نمایی کلیک کنید)
          </span>
        </div>

        <div className="masonry-gallery">
          {gallery.map((g, i) => (
            <button
              key={g.id}
              onClick={() => setLightboxItem(g)}
              className="masonry-item"
              style={{
                background: '#fff',
                border: '1px solid var(--border)',
                borderRadius: 18,
                padding: 12,
                textAlign: 'right',
                cursor: 'pointer',
                display: 'block'
              }}
            >
              <div
                style={{
                  borderRadius: 12,
                  marginBottom: 12,
                  background: 'var(--blush)',
                  overflow: 'hidden'
                }}
              >
                {g.imageData ? (
                  <img
                    src={g.imageData}
                    alt={g.title}
                    style={{ width: '100%', height: 'auto', display: 'block' }}
                  />
                ) : (
                  <div style={{ padding: '48px 16px', textAlign: 'center', color: 'var(--muted)', fontSize: '0.85rem' }}>
                    قابِ {toPersianDigits(i + 1)}
                  </div>
                )}
              </div>
              <div style={{ fontFamily: "'Noto Naskh Arabic', serif", fontSize: '1.08rem', marginBottom: 3 }}>
                {g.title}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--rose)' }}>{g.date}</div>
            </button>
          ))}
        </div>
      </section>

      {lightboxItem && (
        <div className="modal-overlay" onClick={() => setLightboxItem(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 680 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <span style={{ color: 'var(--rose)', fontSize: '0.88rem', fontWeight: 600 }}>{lightboxItem.date}</span>
              <button className="btn-outline" style={{ padding: '5px 14px' }} onClick={() => setLightboxItem(null)}>
                بستن
              </button>
            </div>
            <div
              style={{
                borderRadius: 14,
                background: '#f7f1ea',
                marginBottom: 18,
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 8
              }}
            >
              {lightboxItem.imageData ? (
                <img
                  src={lightboxItem.imageData}
                  alt={lightboxItem.title}
                  style={{ maxHeight: '68vh', maxWidth: '100%', width: 'auto', height: 'auto', borderRadius: 10 }}
                />
              ) : (
                <span style={{ color: 'var(--muted)' }}>تصویرِ انتخابی</span>
              )}
            </div>
            <h3 style={{ fontFamily: "'Noto Naskh Arabic', serif", fontSize: '1.45rem', marginBottom: 8 }}>
              {lightboxItem.title}
            </h3>
            <p style={{ color: 'var(--muted)' }}>{lightboxItem.note}</p>
          </div>
        </div>
      )}
    </div>
  );
}
