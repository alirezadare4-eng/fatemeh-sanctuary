export function toPersianDigits(value) {
  return String(value).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
}

export function formatTimecode(seconds) {
  const s = Math.max(0, Math.floor(seconds || 0));
  const mins = String(Math.floor(s / 60)).padStart(2, '0');
  const secs = String(s % 60).padStart(2, '0');
  return toPersianDigits(`${mins}:${secs}`);
}

export function getTimeBreakdown(startIso, targetIso = null) {
  const start = new Date(startIso).getTime();
  const end = targetIso ? new Date(targetIso).getTime() : Date.now();
  const diffMs = targetIso ? Math.max(0, end - Date.now()) : Math.max(0, Date.now() - start);
  let totalSec = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSec / 86400);
  totalSec %= 86400;
  const hours = Math.floor(totalSec / 3600);
  totalSec %= 3600;
  const minutes = Math.floor(totalSec / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds, unlocked: targetIso ? Date.now() >= end : true };
}

