export async function detectTelegramChatId(botToken) {
  const token = (botToken || '').trim();
  if (!token) return null;
  try {
    const res = await fetch(`https://api.telegram.org/bot${encodeURIComponent(token)}/getUpdates`);
    const data = await res.json();
    if (!res.ok || !data.ok || !Array.isArray(data.result)) return null;
    for (let i = data.result.length - 1; i >= 0; i--) {
      const chat = data.result[i]?.message?.chat || data.result[i]?.edited_message?.chat;
      if (chat?.id) return String(chat.id);
    }
    return null;
  } catch {
    return null;
  }
}

export async function sendTelegramNotification(telegramConfig, messageText) {
  const token = (telegramConfig?.botToken || '').trim();
  let chatId = (telegramConfig?.chatId || '').trim();
  let discoveredChatId = '';

  if (!token) {
    return {
      ok: false,
      mode: 'local',
      reason: 'ربات تلگرام هنوز متصل نشده؛ پیام در حافظه ثبت شد.'
    };
  }

  if (!chatId) {
    const found = await detectTelegramChatId(token);
    if (found) {
      chatId = found;
      discoveredChatId = found;
    }
  }

  if (!chatId) {
    return {
      ok: false,
      mode: 'need_start',
      reason: 'لطفاً یک بار ربات @ovefatemebeyki_bot را در تلگرام باز کن و دکمه Start را بزن تا Chat ID خودکار ثبت شود.'
    };
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${encodeURIComponent(token)}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: messageText
      })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      return {
        ok: false,
        mode: 'error',
        reason: 'ارسال به تلگرام با خطا مواجه شد؛ اما پیام اینجا ذخیره گردید.'
      };
    }
    return { ok: true, mode: 'telegram', discoveredChatId };
  } catch {
    return {
      ok: false,
      mode: 'offline',
      reason: 'اتصال اینترنت برقرار نیست یا دسترسی به API تلگرام مسدود است؛ پیام به‌صورت محلی ثبت شد.'
    };
  }
}

export async function sendTelegramPhoto(telegramConfig, dataUrl, caption) {
  const token = (telegramConfig?.botToken || '').trim();
  let chatId = (telegramConfig?.chatId || '').trim();
  let discoveredChatId = '';

  if (!token) {
    return { ok: false, mode: 'local', reason: 'ربات تلگرام متصل نیست.' };
  }

  if (!chatId) {
    const found = await detectTelegramChatId(token);
    if (found) {
      chatId = found;
      discoveredChatId = found;
    }
  }

  if (!chatId) {
    return {
      ok: false,
      mode: 'need_start',
      reason: 'ابتدا در تلگرام روی @ovefatemebeyki_bot دکمه Start را بزن تا Chat ID خودکار پیدا شود.'
    };
  }

  try {
    const blobRes = await fetch(dataUrl);
    const blob = await blobRes.blob();
    const form = new FormData();
    form.append('chat_id', chatId);
    form.append('photo', blob, 'fatemeh-note.png');
    form.append('caption', caption);

    const res = await fetch(`https://api.telegram.org/bot${encodeURIComponent(token)}/sendPhoto`, {
      method: 'POST',
      body: form
    });
    const data = await res.json();
    return { ok: Boolean(res.ok && data.ok), mode: 'telegram', discoveredChatId };
  } catch {
    return { ok: false, mode: 'offline', reason: 'دسترسی به تلگرام برقرار نشد.' };
  }
}
