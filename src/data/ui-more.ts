// Words for the newer features (streak, journey, palette, certificates, bosses, install). English and Egyptian Arabic, written separately.
export const more = {
  en: {
    journey: 'Your journey', chipTitle: 'Your streak and level', calm: 'Reduce motion', calmTip: 'Reduce motion: stops the animations', calmOn: 'Motion is off. Nothing will move unless you do something.', calmOff: 'Motion is back on.',
    paletteOpen: 'Search and jump (Ctrl+K)', contribute: 'Improve this lesson', contributeText: 'Found a mistake, a confusing sentence, or a better example? Tell us in a minute, or fix it yourself.',
    reportIssue: 'Report a problem with this lesson', editFile: 'Edit this lesson on GitHub', addLesson: 'Suggest a new lesson', openSource: 'Contribute',
    levelLabel: 'Level',
  },
  ar: {
    journey: 'رحلتك', chipTitle: 'السلسلة والمستوى بتوعك', calm: 'حركة أقل', calmTip: 'حركة أقل: بيوقّف الأنيميشن', calmOn: 'الحركة اتقفلت. مفيش حاجة هتتحرك غير لو انت عملت حاجة.', calmOff: 'الحركة رجعت.',
    paletteOpen: 'دوّر وانقل (Ctrl+K)', contribute: 'حسّن الدرس ده', contributeText: 'لقيت غلطة، أو جملة مش واضحة، أو مثال أحسن؟ قولنا في دقيقة، أو صلّحها بنفسك.',
    reportIssue: 'بلّغ عن مشكلة في الدرس ده', editFile: 'عدّل الدرس ده على GitHub', addLesson: 'اقترح درس جديد', openSource: 'شارك معانا',
    levelLabel: 'المستوى',
  },
};
export const journeyText = {
  en: {
    jText: 'Your streak, your level, what you have finished, and the certificates you have earned. Everything stays in this browser.',
    jLevel: 'Level', jToNext: 'XP to the next level', jStreak: 'Day streak', jBest: 'Best', jLessons: 'Lessons', jArena: 'Arena', jBoss: 'Bosses',
    jCal: 'The last five weeks', jStories: 'Your stories', jPaths: 'Your paths', jToday: 'Today',
    jCert: 'Get your certificate', jLocked: 'Finish every lesson to unlock the certificate', jBossGo: 'Boss fight', jBossWon: 'Boss beaten', jBossLocked: 'Boss fight', jDone: 'done',
    jName: 'Name on your certificates', jNamePh: 'Your name', jNameHelp: 'It is saved in this browser and never sent anywhere.',
    certStory: 'the story', certPath: 'the path', certNeedName: 'Type your name first.', certDownload: 'Download the image', certShare: 'Share', certClose: 'Close', certReady: 'Saved. Share it, and thank you!',
    certAlt: 'Preview of your certificate',
    appTitle: 'Install as an app', appText: 'Put Nour on your home screen or desktop. It opens in its own window, like any other app, and pages you have already opened still load if the connection drops.',
    installBtn: 'Install as an app', installHelp: 'Or use your browser menu: “Install” or “Add to Home screen”.',
    todayTitle: 'Today’s five minutes', todayNext: 'Your next lesson', todayQuick: 'A quick challenge', todayLit: 'The flame is lit for today. Come back tomorrow to make it grow.', todayDark: 'Do one small thing today to light the flame.', todayAllDone: 'You finished every lesson. Try the Arena or a boss fight.',
    helloMorning: 'Good morning.', helloDay: 'Hello again.', helloEvening: 'Good evening.', helloNight: 'It is late. One small lesson, then sleep?', helloStreak: (n: number) => `Day ${n} of your streak.`, helloBack: 'Welcome back, I kept your place.',
  },
  ar: {
    jText: 'السلسلة والمستوى وإنت خلّصت إيه، والشهادات اللي كسبتها. كل ده محفوظ في المتصفح ده بس.',
    jLevel: 'المستوى', jToNext: 'XP للمستوى اللي بعده', jStreak: 'أيام ورا بعض', jBest: 'أحسن رقم', jLessons: 'الدروس', jArena: 'الساحة', jBoss: 'الزعماء',
    jCal: 'آخر 5 أسابيع', jStories: 'قصصك', jPaths: 'مساراتك', jToday: 'النهارده',
    jCert: 'خد شهادتك', jLocked: 'خلّص كل الدروس عشان الشهادة تتفتح', jBossGo: 'معركة الزعيم', jBossWon: 'الزعيم اتهزم', jBossLocked: 'معركة الزعيم', jDone: 'خلصت',
    jName: 'الاسم اللي هيتكتب على شهاداتك', jNamePh: 'اسمك', jNameHelp: 'بيتحفظ في المتصفح ده بس، ومبيتبعتش لأي مكان.',
    certStory: 'قصة', certPath: 'مسار', certNeedName: 'اكتب اسمك الأول.', certDownload: 'نزّل الصورة', certShare: 'شاركها', certClose: 'اقفل', certReady: 'اتحفظت. شاركها، وشكرًا ليك!',
    certAlt: 'معاينة شهادتك',
    appTitle: 'ثبّته كتطبيق', appText: 'حط نور على الشاشة الرئيسية أو سطح المكتب. بيفتح في نافذته زي أي تطبيق، والصفحات اللي فتحتها قبل كده بتفتح حتى لو النت قطع.',
    installBtn: 'ثبّته كتطبيق', installHelp: 'أو من قايمة المتصفح: «تثبيت» أو «إضافة إلى الشاشة الرئيسية».',
    todayTitle: 'خمس دقايق النهارده', todayNext: 'درسك الجاي', todayQuick: 'تحدّي سريع', todayLit: 'الشعلة منوّرة النهارده. ارجع بكرة عشان تكبر.', todayDark: 'اعمل حاجة صغيرة النهارده وشعّل الشعلة.', todayAllDone: 'خلّصت كل الدروس. جرّب الساحة أو معركة زعيم.',
    helloMorning: 'صباح الخير.', helloDay: 'أهلًا من تاني.', helloEvening: 'مساء الخير.', helloNight: 'الوقت اتأخر. درس صغير وبعدين نام؟', helloStreak: (n: number) => `اليوم ${n} في سلسلتك.`, helloBack: 'أهلًا بيك تاني، حافظت لك على مكانك.',
  },
};
export const bossText = {
  en: {
    bossTitle: 'Boss fight', bossStart: 'Start the fight', bossRun: 'Run the tests', bossReset: 'Give up and reset', bossRetry: 'Try again', bossHint: 'Need a hint?', bossHintUsed: 'No more hints',
    bossTime: 'Time', bossLimit: 'You have', bossHp: 'Boss health', bossWon: 'Beaten!', bossWonText: 'The boss is down. It counts towards your level and your journey.', bossLost: 'Time is up', bossLostText: 'The boss recovered. Your code is still here, so read it again and try once more.',
    bossGold: 'Gold: fast and clean', bossSilver: 'Silver: done in time', bossBest: 'Best time', bossSoft: 'This is the finale of the story. It is best after you finish the lessons, but you can try it any time.', bossNeeds: 'Locked in the editor until the fight starts.',
    bossLast: 'Ready for the boss?', bossLastText: 'You finished the last lesson of this story. One timed puzzle left.', bossTo: 'Go to the boss fight', bossToJourney: 'Open your journey', bossNext: 'Back to the story',
    bossSay: 'Fix the code before the clock runs out. I will be right here.', bossRunning: 'Each test that passes is a hit.', bossHit: 'A hit!', bossMiss: 'Not yet. Read the failing line.', bossNourWon: 'You did it! That boss never stood a chance.', bossNourLost: 'Next time! Read it slowly, one line at a time.',
    pass: 'PASS', fail: 'FAIL', expected: 'Expected', got: 'Got', error: 'Error', minShort: 'min',
  },
  ar: {
    bossTitle: 'معركة الزعيم', bossStart: 'ابدأ المعركة', bossRun: 'شغّل الاختبارات', bossReset: 'استسلم وابدأ من الأول', bossRetry: 'جرّب تاني', bossHint: 'عايز تلميح؟', bossHintUsed: 'مفيش تلميحات تانية',
    bossTime: 'الوقت', bossLimit: 'معاك', bossHp: 'صحة الزعيم', bossWon: 'اتهزم!', bossWonText: 'الزعيم وقع. وده بيتحسب في مستواك ورحلتك.', bossLost: 'الوقت خلص', bossLostText: 'الزعيم فاق. الكود لسه مكانه، فاقراه تاني وجرّب مرة كمان.',
    bossGold: 'دهبي: سريع ونضيف', bossSilver: 'فضي: خلصت في الوقت', bossBest: 'أحسن وقت', bossSoft: 'دي خاتمة القصة. الأفضل تيجيها بعد ما تخلّص الدروس، بس تقدر تجرّبها في أي وقت.', bossNeeds: 'المحرر مقفول لحد ما تبدأ المعركة.',
    bossLast: 'جاهز للزعيم؟', bossLastText: 'خلّصت آخر درس في القصة دي. فاضل لغز واحد بوقت.', bossTo: 'روح لمعركة الزعيم', bossToJourney: 'افتح رحلتك', bossNext: 'ارجع للقصة',
    bossSay: 'صلّح الكود قبل ما الوقت يخلص. أنا هنا جنبك.', bossRunning: 'كل اختبار بينجح ضربة.', bossHit: 'ضربة!', bossMiss: 'لسه. اقرا السطر اللي فاشل.', bossNourWon: 'عملتها! الزعيم ده ماكانش له فرصة.', bossNourLost: 'المرة الجاية! اقرا براحة، سطر سطر.',
    pass: 'نجح', fail: 'فشل', expected: 'المتوقع', got: 'اللي طلع', error: 'خطأ', minShort: 'د',
  },
};
