export const DEFAULT_SANCTUARY = {
  profile: {
    partnerName: 'فاطمه',
    senderName: 'همسفرِ همیشگیِ تو، علیرضا',
    passcode: '1380',
    adminPin: '0000',
    startDate: '2026-09-29T20:30:00',
    startLabel: 'شبِ ۷ مهر — اولین دیدار',
    aghdDate: '2027-01-20T18:00:00',
    aghdLabel: '۳۰ دی ۱۴۰۵ — روزِ عقدِ ما',
    birthdayDate: '2027-05-12T00:00:00',
    birthdayLabel: '۲۲ اردیبهشت — زادروزِ تو',
    city: 'یزد',
    latitude: 31.8974,
    longitude: 54.3569,
    heroTitle: 'از شبِ ۷ مهر تا ۳۰ دیِ ما',
    heroSubtitle:
      'این فضا فقط برای فاطمه ساخته شده؛ از همان شبی که برای اولین بار دیدمت در ۷ مهر، تا انتظارِ شیرینِ ۳۰ دی و تمامِ ۲۲ اردیبهشت‌هایی که کنار هم جشن می‌گیریم.'
  },
  telegram: {
    botToken: '9122018613:AAFigXWxv5kHZiZSfbcM2i2o-SVLYqDziLA',
    chatId: '7276129901'
  },
  thinkingSignals: [],
  capsules: [
    {
      id: 'cap-1',
      title: 'یادگاریِ شبِ ۷ مهر — اولین دیدار',
      unlockAt: '2026-09-29T20:30:00',
      body: 'فاطمه‌م، هنوز هم دقیقه‌یِ اولِ شبِ ۷ مهر یادم هست؛ همان لحظه‌ای که دیدمت و بی‌آنکه حرفی بزنم، دلم آرام گرفت و فهمیدم همه‌یِ جست‌وجوهایم تمام شده.'
    },
    {
      id: 'cap-2',
      title: 'نامه‌یِ روزِ عقد — ۳۰ دیِ ۱۴۰۵',
      unlockAt: '2027-01-20T18:00:00',
      body: 'امروز ۳۰ دی است؛ روزی که اسمِ ما رسماً کنارِ هم نوشته می‌شود. قول می‌دهم همان‌طور که از شبِ ۷ مهر مراقبِ لبخندت بودم، تا همیشه پناهِ امنِ دلت بمانم.'
    },
    {
      id: 'cap-3',
      title: 'کپسولِ زادروز — ۲۲ اردیبهشت',
      unlockAt: '2027-05-12T00:00:00',
      body: '۲۲ اردیبهشت فقط روزِ تولدِ تو نیست؛ روزی است که قشنگ‌ترین اتفاقِ زندگیِ من به دنیا آمد. اولین ۲۲ اردیبهشتی که کنارِ هم با عنوانِ همسر جشن می‌گیریم، مبارکت باشد.'
    }
  ],
  scenes: [
    {
      id: 'sc-1',
      num: 'صحنه ۰۱',
      title: 'از کودکی تا شبِ ۷ مهر',
      dateLabel: '۷ مهر',
      caption: 'اولین بار که دیدمت',
      text: 'شبِ ۷ مهر، همه‌چیز آرام‌تر از همیشه به نظر می‌رسید، تا لحظه‌ای که تو را دیدم. از همان شب، تقویمِ زندگیِ من تاریخِ تازه‌ای پیدا کرد.',
      palette: 'linear-gradient(145deg, #f2e4e0, #fbf7f2)',
      imageData: './assets/real/childhood.jpg'
    },
    {
      id: 'sc-2',
      num: 'صحنه ۰۲',
      title: 'نورِ طلایی در مسیرِ ۳۰ دی',
      dateLabel: 'پاییز و زمستانِ ۱۴۰۵',
      caption: 'روزشمارِ شیرینِ پیش از عقد',
      text: 'بینِ شبِ ۷ مهر تا ۳۰ دی، هر گفت‌وگو و هر قرار، یک قدمِ مطمئن‌تر به سمتِ خانه‌ای بود که قرار است با هم بسازیم.',
      palette: 'linear-gradient(155deg, #ede0d4, #fbf7f2)',
      imageData: './assets/real/photo_golden.jpg'
    },
    {
      id: 'sc-3',
      num: 'صحنه ۰۳',
      title: 'کنارِ هم در آینه — تا همیشه',
      dateLabel: '۳۰ دی و ۲۲ اردیبهشت',
      caption: 'آغازِ همیشگیِ ما',
      text: 'از ۳۰ دی به بعد، تمامِ ۲۲ اردیبهشت‌ها و تمامِ ۷ مهرها را دست‌در‌دست هم ورق می‌زنیم فاطمه جانم.',
      palette: 'linear-gradient(135deg, #f5e6e8, #fbf7f2)',
      imageData: './assets/real/adult.jpg'
    }
  ],
  comparison: {
    beforeLabel: 'کودکیِ علیرضا و فاطمه',
    afterLabel: 'امروز — در آینه کنارِ هم',
    beforeCaption: 'از همان روزهایِ دور',
    afterCaption: 'تا آرامشِ کنارِ هم بودنِ امروز',
    beforeImage: './assets/real/childhood.jpg',
    afterImage: './assets/real/adult.jpg'
  },
  gallery: [
    { id: 'gal-heart', title: 'قلبِ من و تو', date: 'عشقِ همیشگی', note: 'سایه‌یِ دو نفره‌مان در قابِ یک قلبِ سرخ.', imageData: './assets/real/heart-silhouette.jpg' },
    { id: 'gal-1', title: 'در آینه — کنارِ هم', date: 'امروزِ ما', note: 'قابی که هر وقت می‌بینمش دلم قرص می‌شود.', imageData: './assets/real/adult.jpg' },
    { id: 'gal-2', title: 'کودکیِ علیرضا و فاطمه', date: 'روزهایِ اول', note: 'ریشه‌هایی که از خیلی وقتِ پیش به هم گره خورده بودند.', imageData: './assets/real/childhood.jpg' },
    { id: 'gal-3', title: 'نورِ طلایی', date: '۷ مهر تا ۳۰ دی', note: 'لحظه‌ای زیرِ نورِ گرمِ عصر.', imageData: './assets/real/photo_golden.jpg' },
    { id: 'gal-4', title: 'کنارِ دریا', date: 'خاطره‌یِ سفر', note: 'آرامشِ موج‌ها و حضورِ تو.', imageData: './assets/real/photo_sea.jpg' },
    { id: 'gal-5', title: 'قابِ آینه', date: 'لحظه‌یِ مشترک', note: 'هر بار کنارِ هم می‌ایستیم دنیا جایِ بهتری است.', imageData: './assets/real/photo_mirror.jpg' },
    { id: 'gal-6', title: 'سیاه‌وسفیدِ ماندگار', date: 'یادگاری', note: 'قابی که با گذرِ زمان قشنگ‌تر می‌شود.', imageData: './assets/real/photo_bw.jpg' }
  ],
  mapPins: [
    {
      id: 'pin-1',
      title: 'جایی که شبِ ۷ مهر دیدمت',
      area: 'یزد — مرکزِ شهر',
      date: 'شبِ ۷ مهر',
      status: 'visited',
      lat: 31.8938,
      lng: 54.3696,
      story: 'همان نقطه‌ای که برایِ اولین بار دیدمت؛ از آن شب به بعد، این محل همیشه عزیزترین نقطه‌یِ شهر است.'
    },
    {
      id: 'pin-2',
      title: 'کافه‌گردیِ صفائیه',
      area: 'یزد — صفائیه',
      date: 'پاییز ۱۴۰۵',
      status: 'visited',
      lat: 31.8698,
      lng: 54.3578,
      story: 'ساعت‌هایی که روبه‌رویم نشستی و درباره‌یِ جزئیاتِ زندگی و ۳۰ دی حرف زدیم.'
    },
    {
      id: 'pin-3',
      title: 'بامِ یزد و کوهستان‌پارک',
      area: 'یزد — جنوبِ شهر',
      date: '۳۰ دی ۱۴۰۵',
      status: 'planned',
      lat: 31.8442,
      lng: 54.3792,
      story: 'تماشایِ چراغ‌هایِ یزد در شب و آغازِ فصلِ تازه کنارِ هم.'
    },
    {
      id: 'pin-4',
      title: 'سفرِ بهاریِ ۲۲ اردیبهشت (شمال)',
      area: 'مازندران — ساحلِ آرام',
      date: '۲۲ اردیبهشت',
      status: 'planned',
      lat: 36.6548,
      lng: 51.4215,
      story: 'برای زادروزت در ۲۲ اردیبهشت، یک سفرِ آرام و بهاری کنارِ دریا می‌سازیم.'
    }
  ],
  tracks: [
    {
      id: 'trk-toro',
      title: 'تو رو',
      artist: 'منتخبِ اختصاصی',
      duration: 180,
      cover: './assets/real/adult.jpg',
      story: 'وقتی این آهنگ پخش می‌شه، فقط لبخندِ تو تویِ ذهنم می‌آد.',
      lyricCue: '«از شبِ ۷ مهر تا همیشه، همه‌یِ مسیرِ من به تو می‌رسه.»',
      audioData: './assets/real/toro.mp3',
      synthMode: 'nocturne'
    },
    {
      id: 'trk-sahebe',
      title: 'صاحبِ قلبم باش',
      artist: 'امیر تتلو',
      duration: 210,
      cover: './assets/real/photo_golden.jpg',
      story: 'برایِ ۳۰ دی و روزی که قراره برایِ همیشه صاحبِ قلبِ هم باشیم.',
      lyricCue: '«صاحبِ قلبم باش؛ خانه‌ای که با تو ساخته بشه همیشه روشنه.»',
      audioData: './assets/real/sahebe-ghalbam.mp3',
      synthMode: 'rainPad'
    },
    {
      id: 'trk-kerm',
      title: 'کرم',
      artist: 'شایع',
      duration: 240,
      cover: './assets/real/photo_bw.jpg',
      story: 'برایِ شب‌هایِ جاده، رفیقِ همیشگی بودن و پایِ هم موندن.',
      lyricCue: '«هر چی که بشه، دستِ من همیشه تویِ دستِ تو می‌مونه.»',
      audioData: './assets/real/kerm-shayea.mp3',
      synthMode: 'nocturne'
    },
    {
      id: 'trk-1',
      title: 'صدایِ قصه‌یِ ما',
      artist: 'روایتِ اختصاصیِ علیرضا',
      duration: 185,
      cover: './assets/real/childhood.jpg',
      story: 'قصه‌ای که با صدایِ خودم برایِ تو خواندم؛ از شبِ ۷ مهر تا امروز.',
      lyricCue: '«قصه‌ای که از کودکی شروع نشد، اما به کودکی رسید...»',
      audioData: './assets/real/story.mp3',
      synthMode: 'nocturne'
    },
    {
      id: 'trk-2',
      title: 'شب ۲',
      artist: 'امیر تتلو',
      duration: 210,
      cover: './assets/real/photo_mirror.jpg',
      story: 'آهنگِ مشترکِ شب‌هایِ آرام و مسیرِ رسیدن به ۳۰ دی.',
      lyricCue: '«سی‌ام دی فقط یک تاریخ نیست؛ آغازِ خانه‌یِ ماست.»',
      audioData: './assets/real/shab2.mp3',
      synthMode: 'rainPad'
    },
    {
      id: 'trk-3',
      title: 'نوایِ اختصاصیِ فاطمه',
      artist: 'قطعه منتخب',
      duration: 195,
      cover: './assets/real/photo_sea.jpg',
      story: 'به افتخارِ ۲۲ اردیبهشت؛ روزی که به دنیا آمدی تا دنیایِ من کامل شود.',
      lyricCue: '«بهار همیشه با ۲۲ اردیبهشتِ تو معنا پیدا می‌کند.»',
      audioData: './assets/real/music.mp3',
      synthMode: 'dawn'
    }
  ],
  voiceNotes: [
    {
      id: 'vn-1',
      mood: 'شبِ ۷ مهر',
      title: 'صدایِ قصه‌یِ ما (روایتِ واقعی)',
      date: 'تقدیم به فاطمه',
      transcript: 'قصه‌یِ واقعیِ ما با صدایِ خودم؛ هر وقت دلت تنگ شد همین صدا را گوش کن.',
      audioData: './assets/real/story.mp3',
      synthTone: 220
    },
    {
      id: 'vn-2',
      mood: 'انتظارِ ۳۰ دی',
      title: 'برای روزهایِ نزدیکِ عقد',
      date: 'پیش به سویِ ۳۰ دی',
      transcript: 'هر روزی که به ۳۰ دی نزدیک‌تر می‌شویم، بیشتر مطمئن می‌شوم که بهترین تصمیمِ عمرم را گرفته‌ام.',
      audioData: '',
      synthTone: 196
    },
    {
      id: 'vn-3',
      mood: 'قبل از خواب',
      title: 'شب‌به‌خیرِ اختصاصیِ فاطمه',
      date: 'همیشگی',
      transcript: 'امشب آرام بخواب فاطمه‌م؛ من تا همیشه کنارت هستم و هوایت را دارم.',
      audioData: '',
      synthTone: 174.61
    }
  ],
  observations: [
    { id: 'obs-1', category: '۷ مهر', text: 'از همان شبِ ۷ مهر که برایِ اولین بار دیدمت، متوجهِ وقار و آرامشِ خاصِ نگاهت شدم.' },
    { id: 'obs-2', category: '۲۲ اردیبهشت', text: 'مثلِ ذاتِ ۲۲ اردیبهشت، حضورت همیشه گرما و طراوتِ بهار را با خودش می‌آورد.' },
    { id: 'obs-3', category: '۳۰ دی', text: 'بهترین بخشِ تقویمِ امسال، رسیدن به ۳۰ دی و شنیدنِ «بله»‌ای است که همه‌چیز را رسمی می‌کند.' },
    { id: 'obs-4', category: 'عادت‌ها', text: 'لبخندِ واقعی‌ات یک ثانیه قبل از حرف زدن در چشم‌هایت پیدا می‌شود؛ قبل از این‌که خودت متوجه شوی.' }
  ],
  bucketList: [
    { id: 'b-1', text: 'جشنِ باشکوه و صمیمیِ ۳۰ دی — روزِ عقدِ ما', done: false, priority: true },
    { id: 'b-2', text: 'سفرِ بهاریِ دونفره برای زادروزِ ۲۲ اردیبهشت', done: false, priority: false },
    { id: 'b-3', text: 'برگشتن به همان جایی که شبِ ۷ مهر اولین بار دیدمت', done: false, priority: false },
    { id: 'b-4', text: 'ساختنِ آلبومِ چاپ‌شده از ۷ مهر تا ۳۰ دی و بعدتر', done: false, priority: false }
  ],
  deepQuestions: [
    { id: 'dq-1', level: 'گذشته', question: 'شبِ ۷ مهر، اولین باری که هم را دیدیم، دقیقاً چه فکری از ذهنت گذشت؟' },
    { id: 'dq-2', level: 'شناختِ عمیق', question: 'چه چیزی در من بهت اطمینان داد که برایِ ۳۰ دی و یک عمر کنار هم ماندن دستم را بگیری؟' },
    { id: 'dq-3', level: 'آینده', question: 'برایِ ۲۲ اردیبهشتِ امسال و اولین سالِ زندگیِ مشترک‌مان چه آرزویی داری؟' },
    { id: 'dq-4', level: 'آینده', question: 'پنج سالِ دیگر، در سالگردِ ۳۰ دی، دوست داری کجا باشیم و چطور جشن بگیریم؟' }
  ],
  culturalLog: [
    {
      id: 'cl-1',
      type: 'تاریخِ مهم',
      title: 'شبِ ۷ مهر — اولین دیدار',
      myNote: 'شبی که مسیرِ زندگی‌ام تغییر کرد.',
      herNote: 'نقطه‌یِ شروعِ قصه‌یِ ما.',
      rating: 'فراموش‌نشدنی'
    },
    {
      id: 'cl-2',
      type: 'تاریخِ مهم',
      title: '۳۰ دی — روزِ عقدِ ما',
      myNote: 'روزی که دستت برایِ همیشه در دستم می‌ماند.',
      herNote: 'زیباترین قرارِ زندگی‌مان.',
      rating: 'در انتظار'
    },
    {
      id: 'cl-3',
      type: 'تاریخِ مهم',
      title: '۲۲ اردیبهشت — زادروزِ فاطمه',
      myNote: 'مبارک‌ترین روزِ بهار برایِ من.',
      herNote: 'روزِ بهاریِ من.',
      rating: '۱۰/۱۰'
    }
  ],
  dateInvitations: [
    {
      id: 'inv-1',
      title: 'قرارِ یادآوریِ شبِ ۷ مهر',
      desc: 'برگردیم به همان حس‌وحالِ اولین دیدار، با یک شامِ آرام و بدونِ عجله.',
      dressCode: 'شیک و گرم'
    },
    {
      id: 'inv-2',
      title: 'برنامه‌ریزیِ جزئیاتِ ۳۰ دی',
      desc: 'یک عصرِ دنج با قهوه برایِ چیدنِ قشنگ‌ترین جزئیاتِ روزِ عقدمان.',
      dressCode: 'کلاسیکِ روشن'
    },
    {
      id: 'inv-3',
      title: 'شامِ دونفره‌یِ بی‌مناسبت',
      desc: 'نیاز نیست منتظرِ ۳۰ دی یا ۲۲ اردیبهشت بمانیم؛ همین هفته یک شب فقط برای ما دو نفر.',
      dressCode: 'انتخابِ تو'
    }
  ],
  sentInvites: [],
  fatemehNotes: [],
  vowSignature: '',
  honeymoonPick: ''
};
