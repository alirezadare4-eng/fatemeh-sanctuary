import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef, useState } from 'react';
import { toPersianDigits } from '../utils/persian';

const TILE_LAYERS = {
  silk: {
    label: 'نمایِ روشن (کرم)',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    filter: 'sepia(16%) saturate(88%) brightness(102%) contrast(96%)',
    attribution: '&copy; OpenStreetMap'
  },
  satellite: {
    label: 'ماهواره‌ای',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    filter: 'none',
    attribution: 'Tiles &copy; Esri'
  },
  osm: {
    label: 'نقشهِ خیابان',
    url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    filter: 'none',
    attribution: '&copy; OpenStreetMap &copy; CARTO'
  }
};

function createSilkPinIcon(isVisited, isSelected) {
  const fill = isVisited ? '#9c4155' : '#b88d58';
  const size = isSelected ? 36 : 28;
  return L.divIcon({
    className: 'silk-map-pin-wrapper',
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    html: `
      <svg viewBox="0 0 32 36" width="${size}" height="${size}" style="filter: drop-shadow(0 4px 8px rgba(39,26,30,0.35));">
        <path d="M16 1 C8.3 1 2 7.3 2 15 C2 24.5 16 35 16 35 C16 35 30 24.5 30 15 C30 7.3 23.7 1 16 1 Z"
          fill="${fill}" stroke="#fbf7f2" stroke-width="${isSelected ? 2.5 : 1.8}"/>
        <circle cx="16" cy="14" r="5" fill="#fbf7f2"/>
      </svg>
    `
  });
}

export default function AtlasSection({ state, onAddPin }) {
  const { mapPins, profile } = state;
  const [filter, setFilter] = useState('all');
  const [mapStyle, setMapStyle] = useState('silk');
  const [selectedPin, setSelectedPin] = useState(mapPins[0] || null);
  const [addingMode, setAddingMode] = useState(false);
  const [draftCoord, setDraftCoord] = useState(null);

  // Add Pin Form
  const [newTitle, setNewTitle] = useState('');
  const [newArea, setNewArea] = useState('');
  const [newStatus, setNewStatus] = useState('planned');
  const [newStory, setNewStory] = useState('');

  // Place Search (Google Maps-style search via Nominatim)
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchNote, setSearchNote] = useState('');

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const tileLayerRef = useRef(null);
  const markersLayerRef = useRef(null);
  const addingModeRef = useRef(addingMode);

  useEffect(() => {
    addingModeRef.current = addingMode;
  }, [addingMode]);

  const visiblePins = mapPins.filter((p) => (filter === 'all' ? true : p.status === filter));

  // Initialize Leaflet Real Map centered on Yazd
  useEffect(() => {
    const el = mapContainerRef.current;
    if (!el || mapInstanceRef.current) return;

    const map = L.map(el, {
      center: [profile.latitude || 31.8974, profile.longitude || 54.3569],
      zoom: 13,
      zoomControl: false
    });

    L.control.zoom({ position: 'topleft' }).addTo(map);

    const tile = L.tileLayer(TILE_LAYERS.silk.url, {
      attribution: TILE_LAYERS.silk.attribution,
      maxZoom: 19
    }).addTo(map);

    const markersGroup = L.layerGroup().addTo(map);

    map.on('click', (e) => {
      if (!addingModeRef.current) return;
      setDraftCoord({ lat: Number(e.latlng.lat.toFixed(5)), lng: Number(e.latlng.lng.toFixed(5)) });
    });

    mapInstanceRef.current = map;
    tileLayerRef.current = tile;
    markersLayerRef.current = markersGroup;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Switch Tile Layer (Street / Satellite / Warm Silk)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    const cfg = TILE_LAYERS[mapStyle] || TILE_LAYERS.silk;
    tileLayerRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: 19
    }).addTo(map);

    const pane = map.getPane('tilePane');
    if (pane) pane.style.filter = cfg.filter;
  }, [mapStyle]);

  // Render Markers
  useEffect(() => {
    const group = markersLayerRef.current;
    const map = mapInstanceRef.current;
    if (!group || !map) return;

    group.clearLayers();

    visiblePins.forEach((pin) => {
      if (typeof pin.lat !== 'number' || typeof pin.lng !== 'number') return;
      const isSelected = selectedPin?.id === pin.id;
      const marker = L.marker([pin.lat, pin.lng], {
        icon: createSilkPinIcon(pin.status === 'visited', isSelected)
      });

      marker.bindTooltip(pin.title, {
        direction: 'top',
        offset: [0, -32],
        className: 'silk-map-tooltip'
      });

      marker.on('click', () => {
        setSelectedPin(pin);
        setAddingMode(false);
        map.flyTo([pin.lat, pin.lng], Math.max(map.getZoom(), 14), { duration: 0.9 });
      });

      marker.addTo(group);
    });

    if (draftCoord) {
      L.circleMarker([draftCoord.lat, draftCoord.lng], {
        radius: 8,
        color: '#9c4155',
        fillColor: '#f2e4e0',
        fillOpacity: 0.9
      }).addTo(group);
    }
  }, [visiblePins, selectedPin, draftCoord]);

  const handleSearchPlace = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    setSearchNote('');
    try {
      const q = encodeURIComponent(searchQuery.trim());
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${q}&limit=1`);
      const list = await res.json();
      if (Array.isArray(list) && list.length > 0) {
        const lat = parseFloat(list[0].lat);
        const lng = parseFloat(list[0].lon);
        mapInstanceRef.current?.flyTo([lat, lng], 15, { duration: 1.2 });
        if (addingMode) {
          setDraftCoord({ lat: Number(lat.toFixed(5)), lng: Number(lng.toFixed(5)) });
        }
        setSearchNote(list[0].display_name.split(',').slice(0, 2).join('، '));
      } else {
        setSearchNote('مکانی با این نام پیدا نشد؛ با نامِ محله یا شهر امتحان کنید.');
      }
    } catch {
      setSearchNote('جستجوی آنلاین در دسترس نیست.');
    } finally {
      setSearching(false);
    }
  };

  const handleSavePin = (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !draftCoord) return;
    const created = {
      id: 'pin-' + Date.now(),
      title: newTitle.trim(),
      area: newArea.trim() || profile.city,
      date: newStatus === 'visited' ? 'ثبت‌شده' : 'در برنامه',
      status: newStatus,
      lat: draftCoord.lat,
      lng: draftCoord.lng,
      story: newStory.trim() || 'نقطه‌ای ثبت‌شده در نقشه‌ی مشترکِ ما.'
    };
    onAddPin(created);
    setSelectedPin(created);
    setAddingMode(false);
    setDraftCoord(null);
    setNewTitle('');
    setNewArea('');
    setNewStory('');
  };

  return (
    <div>
      <header className="section-hero">
        <div>
          <div className="section-kicker">بخشِ سوم — نقشه‌یِ واقعیِ ما</div>
          <h1 className="section-title">نقشه‌یِ خاطره‌هایِ یزد و سفرها</h1>
        </div>
        <p className="section-desc">
          نقشه‌یِ واقعیِ خیابان‌ها و نمایِ ماهواره‌ایِ یزد و کلِ دنیا — مثل گوگل‌مپ زوم کن، جستجو کن و خاطره‌هایِ دونفره‌ات رو پین بزن.
        </p>
      </header>

      <section className="panel">
        {/* Google Maps-style Top Toolbar */}
        <div className="panel-header" style={{ gap: 12 }}>
          <form onSubmit={handleSearchPlace} style={{ display: 'flex', gap: 8, flex: '1 1 280px', maxWidth: 420 }}>
            <input
              className="field-input"
              placeholder="جستجوی خیابان، کافه یا شهر (مثلاً یزد صفائیه)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="btn-solid" style={{ whiteSpace: 'nowrap', padding: '9px 18px' }} disabled={searching}>
              {searching ? '...' : 'جستجو'}
            </button>
          </form>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {Object.entries(TILE_LAYERS).map(([key, cfg]) => (
              <button
                key={key}
                onClick={() => setMapStyle(key)}
                className={mapStyle === key ? 'btn-solid' : 'btn-outline'}
                style={{ padding: '7px 14px', fontSize: '0.82rem' }}
              >
                {cfg.label}
              </button>
            ))}
            <button
              className="btn-outline"
              style={{ padding: '7px 14px', fontSize: '0.82rem' }}
              onClick={() => mapInstanceRef.current?.flyTo([profile.latitude || 31.8974, profile.longitude || 54.3569], 13, { duration: 1 })}
            >
              مرکزِ یزد
            </button>
          </div>
        </div>

        {searchNote && (
          <div style={{ color: 'var(--rose)', fontSize: '0.84rem', marginBottom: 14 }}>
            {searchNote}
          </div>
        )}

        {/* Filter & Add Pin Controls */}
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {[
              { id: 'all', label: `همه (${toPersianDigits(mapPins.length)})` },
              { id: 'visited', label: 'مکان‌هایِ ثبت‌شده' },
              { id: 'planned', label: 'آرزوهایِ نرفته' }
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setFilter(t.id)}
                className={filter === t.id ? 'btn-solid' : 'btn-outline'}
                style={{ padding: '6px 14px', fontSize: '0.82rem' }}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button
            className={addingMode ? 'btn-solid' : 'btn-outline'}
            style={{ padding: '6px 16px', fontSize: '0.84rem' }}
            onClick={() => {
              setAddingMode(!addingMode);
              setDraftCoord(null);
            }}
          >
            {addingMode ? 'انصراف از ثبتِ پین' : 'پینِ جدید رویِ نقشه بذار'}
          </button>
        </div>

        <div className="grid-2" style={{ alignItems: 'stretch' }}>
          {/* Real Interactive Map Container */}
          <div style={{ position: 'relative', height: 440, borderRadius: 20, overflow: 'hidden', border: '1px solid var(--border)' }}>
            <div ref={mapContainerRef} style={{ width: '100%', height: '100%', direction: 'ltr' }} />

            {addingMode && (
              <div
                style={{
                  position: 'absolute',
                  top: 12,
                  right: 12,
                  zIndex: 500,
                  background: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid var(--rose)',
                  borderRadius: 999,
                  padding: '6px 14px',
                  fontSize: '0.82rem',
                  color: 'var(--rose)',
                  fontWeight: 600,
                  boxShadow: '0 6px 16px rgba(0,0,0,0.12)'
                }}
              >
                روی نقطه‌یِ دلخواه داخلِ نقشه کلیک کن
              </div>
            )}
          </div>

          {/* Selected Place Card / Add Pin Form */}
          <div
            style={{
              border: '1px solid var(--border)',
              borderRadius: 20,
              padding: 24,
              background: '#fff',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}
          >
            {addingMode ? (
              <form onSubmit={handleSavePin} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <h3 style={{ fontFamily: "'Noto Naskh Arabic', serif", fontSize: '1.28rem' }}>
                  ثبتِ نقطه‌یِ تازه رویِ نقشه
                </h3>
                <input
                  className="field-input"
                  placeholder="نامِ کافه، خیابان یا شهر"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                />
                <div className="grid-2" style={{ gap: 10 }}>
                  <input
                    className="field-input"
                    placeholder="محله یا شهر"
                    value={newArea}
                    onChange={(e) => setNewArea(e.target.value)}
                  />
                  <select className="field-select" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                    <option value="planned">آرزویِ نرفته</option>
                    <option value="visited">خاطره‌یِ ثبت‌شده</option>
                  </select>
                </div>
                <textarea
                  className="field-textarea"
                  rows={3}
                  placeholder="داستان یا حسِ این مکان..."
                  value={newStory}
                  onChange={(e) => setNewStory(e.target.value)}
                />
                <button type="submit" className="btn-solid" disabled={!draftCoord}>
                  {draftCoord
                    ? `ثبتِ مکان (${draftCoord.lat.toFixed(3)}, ${draftCoord.lng.toFixed(3)})`
                    : 'ابتدا یک نقطه رویِ نقشه کلیک کن'}
                </button>
              </form>
            ) : selectedPin ? (
              <div>
                <div style={{ color: 'var(--rose)', fontSize: '0.84rem', fontWeight: 600, marginBottom: 8 }}>
                  {selectedPin.status === 'visited' ? 'مکانِ ثبت‌شده در خاطرات' : 'مقصدِ پیشِ رو'} · {selectedPin.date}
                </div>
                <h3 style={{ fontFamily: "'Noto Naskh Arabic', serif", fontSize: '1.55rem', marginBottom: 6 }}>
                  {selectedPin.title}
                </h3>
                <div style={{ color: 'var(--brass)', fontSize: '0.88rem', marginBottom: 16 }}>
                  {selectedPin.area}
                </div>
                <p style={{ color: 'var(--muted)', lineHeight: 2, marginBottom: 20 }}>{selectedPin.story}</p>

                {typeof selectedPin.lat === 'number' && (
                  <a
                    href={`https://www.google.com/maps?q=${selectedPin.lat},${selectedPin.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-outline"
                    style={{ display: 'inline-block', textDecoration: 'none', fontSize: '0.84rem' }}
                  >
                    باز کردنِ مستقیم در Google Maps ←
                  </a>
                )}
              </div>
            ) : (
              <div style={{ color: 'var(--muted)' }}>یکی از پین‌هایِ روی نقشه را انتخاب کنید.</div>
            )}

            {/* Quick Pin Jump Chips */}
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14, marginTop: 20 }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginBottom: 8 }}>پرشِ سریع به نقاط:</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {visiblePins.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setSelectedPin(p);
                      setAddingMode(false);
                      if (typeof p.lat === 'number') {
                        mapInstanceRef.current?.flyTo([p.lat, p.lng], 14, { duration: 0.9 });
                      }
                    }}
                    className={selectedPin?.id === p.id ? 'btn-solid' : 'btn-outline'}
                    style={{ padding: '4px 11px', fontSize: '0.76rem' }}
                  >
                    {p.title}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
