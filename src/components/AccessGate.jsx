import { useState } from 'react';

export default function AccessGate({ profile, onUnlock }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (code.trim() === String(profile.passcode).trim()) {
      onUnlock();
    } else {
      setError('رمز واردشده مطابقت ندارد.');
    }
  };

  return (
    <div className="gate-screen">
      <div className="gate-box">
        <div className="gate-emblem">
          <img src="./assets/real/heart-silhouette.jpg" alt={`قلبِ من و ${profile.partnerName}`} />
        </div>
        <h1>دنیایِ عاشقانه‌یِ {profile.partnerName}</h1>
        <p>این فضا فقط برای ما دو نفر ساخته شده؛ برای ورود رمزِ اختصاصی‌مان را وارد کن.</p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <input
            type="password"
            inputMode="numeric"
            className="field-input"
            style={{ textAlign: 'center', letterSpacing: '0.35em', fontSize: '1.15rem' }}
            placeholder="••••"
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              setError('');
            }}
            autoFocus
          />
          {error && <div style={{ color: 'var(--rose)', fontSize: '0.86rem' }}>{error}</div>}
          <button type="submit" className="btn-solid">
            ورود به دنیایِ ما
          </button>
        </form>
      </div>
    </div>
  );
}
