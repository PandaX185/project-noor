// Copy for Nour's interactive field tour. English and Egyptian Arabic written separately.
export type Bi = { en: string; ar: string };
export type TaskKind = 'poke' | 'tab' | 'piece' | 'two-bots' | 'palette' | null;

export interface TourStep {
  id: string;
  sector: Bi;
  title: Bi;
  body: Bi;
  target?: string;
  fallback?: string;
  task?: { kind: Exclude<TaskKind, null>; prompt: Bi; done: Bi; count?: number };
  map?: boolean;
  finish?: boolean;
  quiet?: boolean;
}

export const tourText = {
  title: { en: 'Nour’s field tour', ar: 'جولة نور الميدانية' },
  skip: { en: 'Skip', ar: 'أتخطّى' },
  back: { en: 'Back', ar: 'رجوع' },
  next: { en: 'Continue', ar: 'كمّل' },
  open: { en: 'Take the tour', ar: 'اعمل الجولة' },
  replay: { en: 'Replay the tour', ar: 'عيد الجولة' },
  quiet: { en: 'Turn down motion', ar: 'هدّي الحركة' },
  quietOn: { en: 'Motion is off. Nothing moves unless you do.', ar: 'الحركة اتقفلت. مفيش حاجة هتتحرك غير لو انت عملت حاجة.' },
  done: { en: 'You know the whole ship now. One thing at a time is the trick.', ar: 'بقيت عارف الموقع كله. السر إنك تاخد حاجة واحدة في كل مرة.' },
  doneBtn: { en: 'Done', ar: 'خلصت' },
  hold: { en: 'We’re in the middle of the tour. Press Skip if you want to go now.', ar: 'لسه في نص الجولة. لو عايز تروح دلوقتي دوس «أتخطّى».' },
  map: [
    { key: 'map', about: { en: 'Start here: your flame, today’s five minutes and the whole workbench.', ar: 'ابدأ من هنا: الشعلة، خمس دقايق النهارده، وطاولة الشغل كلها.' } },
    { key: 'index', about: { en: 'The full route on one page, without the story around it.', ar: 'السكة كلها في صفحة واحدة، من غير القصة اللي حواليها.' } },
    { key: 'paths', about: { en: 'Ready-made routes for a goal, like getting job-ready or passing an exam.', ar: 'سكك جاهزة لهدف معيّن، زي إنك تجهّز نفسك للشغل أو تذاكر للامتحان.' } },
    { key: 'arena', about: { en: 'Short code puzzles with tests that check your answer as you go.', ar: 'ألغاز كود قصيرة واختبارات بتقولك صح ولا غلط في الحال.' } },
    { key: 'language', about: { en: 'Every rule of Sahl, our small teaching language, on one page.', ar: 'كل قواعد Sahl، لغتنا الصغيرة للتعليم، في صفحة واحدة.' } },
    { key: 'glossary', about: { en: 'Every term in one plain sentence, in both languages.', ar: 'كل مصطلح في جملة واحدة بسيطة، بالعربي والإنجليزي.' } },
  ],
  destinations: [
    { key: 'first', label: { en: 'First lesson', ar: 'أول درس' } },
    { key: 'arena', label: { en: 'The Arena', ar: 'الساحة' } },
    { key: 'paths', label: { en: 'Learning paths', ar: 'المسارات' } },
    { key: 'journey', label: { en: 'Your journey', ar: 'رحلتك' } },
  ],
};

export const tourSteps: TourStep[] = [
  {
    id: 'welcome', sector: { en: '01 / HELLO', ar: '01 / أهلًا' },
    title: { en: 'One thing at a time', ar: 'حاجة واحدة في كل مرة' },
    body: { en: 'This place has a lot in it. So I won’t show you all of it at once — I’ll light up one part at a time, and you’ll try each one with me.', ar: 'المكان ده فيه حاجات كتير. فمش هوريكه كله مرة واحدة؛ هضيّئ لك حاجة واحدة في كل مرة، وتجرّبها معايا.' },
    target: '.herohead svg.rb', fallback: '.herohead',
    quiet: true,
  },
  {
    id: 'nour', sector: { en: '02 / YOUR GUIDE', ar: '02 / دليلك' },
    title: { en: 'That’s me', ar: 'ده أنا' },
    body: { en: 'Poke my face. I blink, glance around and react on my own. Every robot here keeps its own rhythm, so they never move together.', ar: 'دوس على وشّي. أنا ببص حواليّا وبعمل رد فعل من غير ما تطلب. كل روبوت هنا ليه إيقاعه لوحده، فمبيتحركوش مع بعض.' },
    target: '.herohead svg.rb', fallback: '.hero',
    task: { kind: 'poke', prompt: { en: 'Poke Nour', ar: 'دوس على وشّي' }, done: { en: 'Hello!', ar: 'أهلًا بيك!' } },
  },
  {
    id: 'start', sector: { en: '03 / RESUME', ar: '03 / كمّل' },
    title: { en: 'Your way back in', ar: 'رجوعك مكانك' },
    body: { en: 'On your first day this button starts the first lesson. Once you finish one, its words change to show where you carry on, and it takes you straight there.', ar: 'في أول يوم الزرار ده بيبدأ أول درس. بعد ما تخلّص درس، الكلام اللي عليه بيتغيّر ويقولك هتكمّل منين، وبيودّيك هناك على طول.' },
    target: '#go', fallback: '.hero .actions',
  },
  {
    id: 'today', sector: { en: '04 / FIVE MINUTES', ar: '04 / خمس دقايق' },
    title: { en: 'A small win today', ar: 'حاجة صغيرة النهارده' },
    body: { en: 'One lesson and one quick challenge, picked for today. Do something and the flame lights up. Come back another day and it grows.', ar: 'درس واحد وتحدّي سريع، مختارين للنهارده. تعمل حاجة والشعلة تنوّر. ترجع يوم تاني تكبر.' },
    target: '#today', fallback: '.hero',
  },
  {
    id: 'tabs', sector: { en: '05 / WORKBENCH', ar: '05 / طاولة الشغل' },
    title: { en: 'Eight stages, one table', ar: '8 محطات، طاولة واحدة' },
    body: { en: 'Every story has its own bench. These tabs switch which story’s parts are on the table right now.', ar: 'لكل قصة طاولة شغل. التبويبات دول بيبدّلوا قطع أنهي قصة موجودة على الطاولة دلوقتي.' },
    target: '.btabs', fallback: '#bench',
    task: { kind: 'tab', prompt: { en: 'Try another tab', ar: 'جرّب تبويب تاني' }, done: { en: 'Switched.', ar: 'اتبدّلت.' } },
  },
  {
    id: 'tray', sector: { en: '06 / PIECES', ar: '06 / القطع' },
    title: { en: 'What you will build', ar: 'القطع اللي هتبنيها' },
    body: { en: 'Solid names are ready to read. Dashed ones are still being written. Point at one and its name lights up on the machine.', ar: 'المكتوبة بخط ثابت جاهزة للقراية، والمنقّطة لسه ما اتكتبتش. قف على أي قطعة واسمها هيضيء على الماكينة.' },
    target: '#bench .bench:not([hidden]) .tray', fallback: '#bench',
    task: { kind: 'piece', prompt: { en: 'Point at a piece', ar: 'قف على أي قطعة' }, done: { en: 'There it is.', ar: 'شُفتها.' } },
  },
  {
    id: 'stages', sector: { en: '07 / EIGHT STORIES', ar: '07 / 8 قصص' },
    title: { en: 'The whole route', ar: 'السكة كلها' },
    body: { en: 'These are the eight stories, each with its own robot hat. Poke two of them — each one answers in its own time.', ar: 'ودول الـ 8 قصص، ولكل قصة روبوت بشكلته. دوس على اتنين منهم، هتلاقي كل واحد بيرد في وقته.' },
    target: '.stages ol', fallback: '.stages',
    task: { kind: 'two-bots', prompt: { en: 'Poke two robots', ar: 'دوس على روبوتين' }, done: { en: 'They really do move on their own.', ar: 'فعلاً كل واحد بيتحرك لوحده.' }, count: 2 },
  },
  {
    id: 'nav', sector: { en: '08 / THE MAP', ar: '08 / الخريطة' },
    title: { en: 'Where everything lives', ar: 'كل حاجة فين' },
    body: { en: 'The whole site sits in this one line. Tap a name below to hear what it does.', ar: 'الموقع كله في السطر ده. دوس على أي اسم تحت عشان تعرف بيعمل إيه.' },
    target: '.top nav', fallback: '.top .menu',
    map: true,
  },
  {
    id: 'tools', sector: { en: '09 / SHORTCUTS', ar: '09 / الاختصارات' },
    title: { en: 'The little tools', ar: 'الأدوات الصغيرة' },
    body: { en: 'Press Ctrl+K to jump to any lesson, term or challenge by typing a few letters. Next to it: reduce motion, day and night, and عربي.', ar: 'دوس Ctrl+K وتكتب كام حرف وتنقل على أي درس أو مصطلح أو تحدّي. جنبه: حركة أقل، الليل والنهار، و English.' },
    target: '#pal-open', fallback: '.top',
    task: { kind: 'palette', prompt: { en: 'Press Ctrl+K, then Esc', ar: 'دوس Ctrl+K وبعدين Esc' }, done: { en: 'That works anywhere.', ar: 'ده بيشتغل في أي صفحة.' } },
    quiet: true,
  },
  {
    id: 'finish', sector: { en: '10 / YOUR MOVE', ar: '10 / دورك' },
    title: { en: 'You know the ship', ar: 'بقيت عارف الموقع' },
    body: { en: 'That is the whole place, one piece at a time. No need to read everything first — pick a door and start.', ar: 'ده الموقع كله، حاجة واحدة في كل مرة. مش محتاج تقرا كل حاجة قبل ما تبدأ؛ اختار باب وابدأ.' },
    finish: true,
  },
];

export const pick = (b: Bi, lang: string) => b[lang === 'ar' ? 'ar' : 'en'];
