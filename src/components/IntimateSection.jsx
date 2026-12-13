import { useState } from 'react';
import { toPersianDigits } from '../utils/persian';

export default function IntimateSection({
  state,
  onSendInvite,
  onToggleBucket,
  onVoteBucket,
  onAddBucket,
  onAddCulture,
  onSendFatemehNote
}) {
  const { observations, bucketList, deepQuestions, culturalLog, dateInvitations, sentInvites, fatemehNotes } = state;

  const [selectedInvite, setSelectedInvite] = useState(dateInvitations[0]?.id || '');
  const [inviteDate, setInviteDate] = useState('');
  const [inviteNote, setInviteNote] = useState('');

  const obsCats = ['همه', ...Array.from(new Set(observations.map((o) => o.category)))];
  const [obsFilter, setObsFilter] = useState('همه');

  const [newBucket, setNewBucket] = useState('');
  const [qLevel, setQLevel] = useState('همه');
  const [qIdx, setQIdx] = useState(0);

  const [cType, setCType] = useState('فیلم');
  const [cTitle, setCTitle] = useState('');
  const [cHerNote, setCHerNote] = useState('');
  const [cRating, setCRating] = useState('۱۰/۱۰');

  const [replyText, setReplyText] = useState('');

  const filteredObs = observations.filter((o) => (obsFilter === 'همه' ? true : o.category === obsFilter));
  const filteredQ = deepQuestions.filter((q) => (qLevel === 'همه' ? true : q.level === qLevel));
  const currentQ = filteredQ[qIdx % Math.max(1, filteredQ.length)];

  const handleInviteSubmit = (e) => {
    e.preventDefault();
    const inv = dateInvitations.find((d) => d.id === selectedInvite);
    if (!inv) return;
    onSendInvite({
      id: 'si-' + Date.now(),
      title: inv.title,
      date: inviteDate || 'هر وقت تو بگی',
      note: inviteNote.trim(),
      createdAt: new Date().toLocaleDateString('fa-IR')
    });
    setInviteNote('');
  };

  return (
    <div>
      <header className="section-hero">
        <div>
          <div className="section-kicker">بخشِ پنجم — فضایِ مشترک</div>
          <h1 className="section-title">گفت‌وگو، جزئیات و قرارهایِ ما</h1>
        </div>
        <p className="section-desc">
          اینجا فضایی برایِ تصمیم‌هایِ دونفره، جزئیاتی که درباره‌ات دیده‌ام، رؤیاهایِ پیشِ رو و نامه‌هایِ متقابلِ توست.
        </p>
      </header>

      {/* Bespoke Date Concierge */}
      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">دعوت‌نامه‌یِ قرارِ تعاملی</h2>
          <span style={{ color: 'var(--muted)', fontSize: '0.84rem' }}>
            انتخابِ تو مستقیم ثبت و به تلگرامِ من ارسال می‌شود
          </span>
        </div>

        <form onSubmit={handleInviteSubmit}>
          <div className="grid-3" style={{ marginBottom: 20 }}>
            {dateInvitations.map((inv) => {
              const active = selectedInvite === inv.id;
              return (
                <button
                  type="button"
                  key={inv.id}
                  onClick={() => setSelectedInvite(inv.id)}
                  style={{
                    textAlign: 'right',
                    padding: 20,
                    borderRadius: 18,
                    background: active ? 'rgba(242, 228, 224, 0.58)' : '#fff',
                    border: `1px solid ${active ? 'var(--rose)' : 'var(--border)'}`,
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ color: 'var(--brass)', fontSize: '0.78rem', fontWeight: 600, marginBottom: 6 }}>
                    {inv.dressCode}
                  </div>
                  <div style={{ fontFamily: "'Noto Naskh Arabic', serif", fontSize: '1.18rem', marginBottom: 8 }}>
                    {inv.title}
                  </div>
                  <div style={{ color: 'var(--muted)', fontSize: '0.86rem' }}>{inv.desc}</div>
                </button>
              );
            })}
          </div>

          <div className="grid-2" style={{ gap: 14, marginBottom: 16 }}>
            <input
              type="text"
              className="field-input"
              placeholder="تاریخِ پیشنهادی (مثلاً پنجشنبه عصر)"
              value={inviteDate}
              onChange={(e) => setInviteDate(e.target.value)}
            />
            <input
              type="text"
              className="field-input"
              placeholder="یادداشتِ کوتاه برایِ این قرار..."
              value={inviteNote}
              onChange={(e) => setInviteNote(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-solid">
            تأیید و ارسالِ دعوت‌نامه
          </button>
        </form>

        {sentInvites.length > 0 && (
          <div style={{ marginTop: 22, borderTop: '1px solid var(--border)', paddingTop: 16 }}>
            <div style={{ color: 'var(--rose)', fontSize: '0.86rem', fontWeight: 600, marginBottom: 10 }}>
              قرارهایِ انتخاب‌شده:
            </div>
            {sentInvites.map((si) => (
              <div key={si.id} style={{ fontSize: '0.88rem', color: 'var(--muted)', marginBottom: 6 }}>
                {si.title} — {si.date} {si.note ? `(${si.note})` : ''}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Quiet Observations & Deep Conversation Deck */}
      <div className="grid-2">
        <section className="panel">
          <div className="panel-header">
            <h2 className="panel-title">چیزهایی که درباره‌ت یادم مونده</h2>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
            {obsCats.map((c) => (
              <button
                key={c}
                onClick={() => setObsFilter(c)}
                className={obsFilter === c ? 'btn-solid' : 'btn-outline'}
                style={{ padding: '5px 12px', fontSize: '0.8rem' }}
              >
                {c}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filteredObs.map((o) => (
              <div
                key={o.id}
                style={{
                  borderRight: '3px solid var(--rose)',
                  borderRadius: 12,
                  background: '#fff',
                  padding: '12px 16px'
                }}
              >
                <div style={{ color: 'var(--brass)', fontSize: '0.78rem', fontWeight: 600, marginBottom: 4 }}>
                  {o.category}
                </div>
                <div style={{ fontSize: '0.94rem', color: 'var(--ink)' }}>{o.text}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="panel-header">
              <h2 className="panel-title">کارت‌هایِ گفت‌وگویِ عمیق</h2>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
              {['همه', 'گذشته', 'شناختِ عمیق', 'آینده'].map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => {
                    setQLevel(lvl);
                    setQIdx(0);
                  }}
                  className={qLevel === lvl ? 'btn-solid' : 'btn-outline'}
                  style={{ padding: '5px 12px', fontSize: '0.8rem' }}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {currentQ && (
            <div
              style={{
                border: '1px solid rgba(184, 141, 88, 0.35)',
                borderRadius: 18,
                padding: '32px 24px',
                textAlign: 'center',
                background: 'rgba(242, 228, 224, 0.35)',
                marginBottom: 20
              }}
            >
              <div style={{ color: 'var(--rose)', fontSize: '0.82rem', fontWeight: 600, marginBottom: 12 }}>
                سطح: {currentQ.level}
              </div>
              <p style={{ fontFamily: "'Noto Naskh Arabic', serif", fontSize: '1.32rem', lineHeight: 1.9 }}>
                {currentQ.question}
              </p>
            </div>
          )}

          <button className="btn-outline" onClick={() => setQIdx((i) => i + 1)}>
            کارتِ بعدی ←
          </button>
        </section>
      </div>

      {/* Shared Bucket List */}
      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">فهرستِ رؤیاهایِ مشترک</h2>
          <span style={{ color: 'var(--muted)', fontSize: '0.84rem' }}>
            {toPersianDigits(bucketList.filter((b) => b.done).length)} از {toPersianDigits(bucketList.length)} تجربه انجام شده
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
          {bucketList.map((item) => (
            <div
              key={item.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 14,
                padding: '14px 16px',
                borderRadius: 14,
                border: '1px solid var(--border)',
                background: item.done ? 'rgba(242, 228, 224, 0.4)' : '#fff',
                flexWrap: 'wrap'
              }}
            >
              <label style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', flex: 1 }}>
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() => onToggleBucket(item.id)}
                  style={{ width: 17, height: 17, accentColor: '#9c4155' }}
                />
                <span style={{ textDecoration: item.done ? 'line-through' : 'none', opacity: item.done ? 0.6 : 1 }}>
                  {item.text}
                </span>
              </label>

              <button
                className={item.priority ? 'btn-solid' : 'btn-outline'}
                style={{ padding: '5px 14px', fontSize: '0.78rem' }}
                onClick={() => onVoteBucket(item.id)}
              >
                {item.priority ? 'اولویتِ این ماه' : 'انتخاب به عنوان اولویت'}
              </button>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newBucket.trim()) return;
            onAddBucket(newBucket.trim());
            setNewBucket('');
          }}
          style={{ display: 'flex', gap: 10 }}
        >
          <input
            className="field-input"
            placeholder="یک رؤیا یا برنامه‌ی جدید اضافه کن..."
            value={newBucket}
            onChange={(e) => setNewBucket(e.target.value)}
          />
          <button type="submit" className="btn-outline" style={{ whiteSpace: 'nowrap' }}>
            افزودن
          </button>
        </form>
      </section>

      {/* Cultural Taste Log */}
      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">آرشیوِ فیلم، کافه و کتاب</h2>
          <span style={{ color: 'var(--muted)', fontSize: '0.84rem' }}>نقدِ کوتاهِ دو نفره‌مان</span>
        </div>

        <div className="grid-3" style={{ marginBottom: 22 }}>
          {culturalLog.map((cl) => (
            <article key={cl.id} style={{ border: '1px solid var(--border)', borderRadius: 16, padding: 18, background: '#fff' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  color: 'var(--rose)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  marginBottom: 8
                }}
              >
                <span>{cl.type}</span>
                <span>{cl.rating}</span>
              </div>
              <h3 style={{ fontFamily: "'Noto Naskh Arabic', serif", fontSize: '1.15rem', marginBottom: 10 }}>
                {cl.title}
              </h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--muted)', marginBottom: 6 }}>من: {cl.myNote}</p>
              <p style={{ fontSize: '0.86rem', color: 'var(--ink)' }}>فاطمه: {cl.herNote}</p>
            </article>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!cTitle.trim()) return;
            onAddCulture({
              id: 'cl-' + Date.now(),
              type: cType,
              title: cTitle.trim(),
              myNote: 'در فهرست ثبت شد.',
              herNote: cHerNote.trim() || 'تجربه‌ی مشترکِ خوب.',
              rating: cRating
            });
            setCTitle('');
            setCHerNote('');
          }}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10 }}
        >
          <select className="field-select" value={cType} onChange={(e) => setCType(e.target.value)}>
            <option value="فیلم">فیلم</option>
            <option value="کافه">کافه</option>
            <option value="کتاب">کتاب</option>
          </select>
          <input className="field-input" placeholder="عنوان" value={cTitle} onChange={(e) => setCTitle(e.target.value)} />
          <input
            className="field-input"
            placeholder="یادداشتِ تو درباره این تجربه"
            value={cHerNote}
            onChange={(e) => setCHerNote(e.target.value)}
          />
          <input className="field-input" placeholder="امتیاز" value={cRating} onChange={(e) => setCRating(e.target.value)} />
          <button type="submit" className="btn-outline">
            ثبت
          </button>
        </form>
      </section>

      {/* Fatemeh's Private Letterbox */}
      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">دفترِ پاسخِ فاطمه</h2>
          <span style={{ color: 'var(--muted)', fontSize: '0.84rem' }}>
            هر حسی الان داری بنویس تا برای من ثبت و ارسال بشه
          </span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!replyText.trim()) return;
            onSendFatemehNote(replyText.trim());
            setReplyText('');
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
        >
          <textarea
            className="field-textarea"
            rows={4}
            placeholder="پیام یا یادداشتِ تو برایِ من..."
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
          />
          <div>
            <button type="submit" className="btn-solid">
              ثبت و ارسالِ یادداشت
            </button>
          </div>
        </form>

        {fatemehNotes.length > 0 && (
          <div style={{ marginTop: 22, borderTop: '1px solid var(--border)', paddingTop: 16 }}>
            {fatemehNotes.map((n) => (
              <div key={n.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ color: 'var(--brass)', fontSize: '0.78rem', marginBottom: 4 }}>{n.date}</div>
                <div style={{ fontSize: '0.94rem' }}>{n.text}</div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
