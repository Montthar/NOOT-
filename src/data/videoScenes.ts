import type { LearningLanguage, VocabWord } from '../types';

export type SceneBackdropKey = 'cafe' | 'station' | 'desk' | 'studio' | 'sunset';

export interface SceneDialogueLine {
  speaker: string;
  roleAr: string;
  side: 'left' | 'right';
  text: string;
  translationAr: string;
  focusWords: string[];
  part: 1 | 2; // 1 = first 5 words of lecture, 2 = next 5 words
}

export interface MovieScene {
  id: string;
  lectureId: string;
  lang: LearningLanguage;
  titleAr: string;
  movieStyleAr: string; // e.g. 'دراما يومية', 'كوميديا سفر', 'فيلم مقهى'
  settingAr: string;
  backdrop: SceneBackdropKey;
  durationSec: number;
  culturalTipAr: string;
  lines: SceneDialogueLine[];
}

export const BUNDLED_MOVIE_SCENES: MovieScene[] = [
  // ===================== ENGLISH (14 lectures) =====================
  {
    id: 'scene-l1',
    lectureId: 'l1',
    lang: 'en',
    titleAr: 'لقاء الصباح الأول في المقهى',
    movieStyleAr: 'فيلم اجتماعي دافئ',
    settingAr: 'مقهى مشمس في لندن — 8:30 صباحاً',
    backdrop: 'cafe',
    durationSec: 28,
    culturalTipAr: 'لاحظ أن البريطانيين والأمريكيين يدمجون please و thank you تلقائياً حتى في الأسئلة البسيطة.',
    lines: [
      { speaker: 'Maya', roleAr: 'مسافرة جديدة', side: 'left', text: 'Hello! Good morning. Are you my new friend from the class?', translationAr: 'مرحباً! صباح الخير. هل أنت صديقي الجديد من الدرس؟', focusWords: ['hello', 'morning', 'friend'], part: 1 },
      { speaker: 'Omar', roleAr: 'صاحب المقهى', side: 'right', text: 'Welcome! Yes, please take a seat. Thank you for coming early.', translationAr: 'أهلاً بك! نعم، تفضل بالجلوس. شكراً لقدومك مبكراً.', focusWords: ['welcome', 'please', 'thank'], part: 1 },
      { speaker: 'Maya', roleAr: 'مسافرة جديدة', side: 'left', text: 'My name is Maya. Sorry, I still speak English slowly.', translationAr: 'اسمي مايا. آسفة، ما زلت أتحدث الإنجليزية ببطء.', focusWords: ['name', 'speak'], part: 2 },
      { speaker: 'Omar', roleAr: 'صاحب المقهى', side: 'right', text: 'Don’t worry! I understand you completely. Just ask me to repeat anytime.', translationAr: 'لا تقلقي! أفهمك تماماً. فقط اطلبي مني أن أعيد أي جملة في أي وقت.', focusWords: ['understand', 'repeat'], part: 2 },
    ],
  },
  {
    id: 'scene-l2',
    lectureId: 'l2',
    lang: 'en',
    titleAr: 'صباح مزدحم قبل العمل',
    movieStyleAr: 'مسلسل حياة يومية',
    settingAr: 'مطبخ شقة حديثة — 7:00 صباحاً',
    backdrop: 'desk',
    durationSec: 30,
    culturalTipAr: 'في الأفلام يُستخدم فعل grab بدلاً من eat أحياناً مع الفطور السريع مثل grab breakfast.',
    lines: [
      { speaker: 'Liam', roleAr: 'مصمم', side: 'left', text: 'I wake up early and drink cold water before breakfast every day.', translationAr: 'أستيقظ مبكراً وأشرب ماءً بارداً قبل الفطور كل يوم.', focusWords: ['wake', 'water', 'breakfast'], part: 1 },
      { speaker: 'Nora', roleAr: 'طالبة جامعية', side: 'right', text: 'Good habit! I leave for work at eight, then I study at the library.', translationAr: 'عادة جميلة! أغادر للعمل الساعة الثامنة، ثم أدرس في المكتبة.', focusWords: ['work', 'study'], part: 1 },
      { speaker: 'Liam', roleAr: 'مصمم', side: 'left', text: 'Let’s have lunch together when you return home tonight.', translationAr: 'لنتناول الغداء معاً وعندما تعودين للمنزل هذا المساء.', focusWords: ['lunch', 'return'], part: 2 },
      { speaker: 'Nora', roleAr: 'طالبة جامعية', side: 'right', text: 'Deal! We can cook pasta, relax with a movie, and sleep early.', translationAr: 'اتفقنا! يمكننا طهي المعكرونة، الاسترخاء مع فيلم، والنوم مبكراً.', focusWords: ['cook', 'relax', 'sleep'], part: 2 },
    ],
  },
  {
    id: 'scene-l3',
    lectureId: 'l3',
    lang: 'en',
    titleAr: 'سباق مع الساعة قبل الاجتماع',
    movieStyleAr: 'فيلم تشويق مكتبي',
    settingAr: 'مكتب شركة — قبل الموعد بـ 5 دقائق',
    backdrop: 'desk',
    durationSec: 28,
    culturalTipAr: 'الأجانب يضعون always و sometimes قبل الفعل الأساسي مثل I always arrive early.',
    lines: [
      { speaker: 'Sam', roleAr: 'منظم مشاريع', side: 'left', text: 'Today is huge! We must finish the draft we started yesterday.', translationAr: 'اليوم يوم كبير! يجب أن نُنهي المسودة التي بدأناها أمس.', focusWords: ['today', 'yesterday', 'finish'], part: 1 },
      { speaker: 'Hana', roleAr: 'زميلة عمل', side: 'right', text: 'Relax, tomorrow is free. I always wake up early, even if sometimes I get tired.', translationAr: 'اهدأ، غداً متاح. أنا أستيقظ مبكراً دائماً حتى لو كنتُ أتعب أحياناً.', focusWords: ['tomorrow', 'always', 'sometimes', 'early'], part: 1 },
      { speaker: 'Sam', roleAr: 'منظم مشاريع', side: 'left', text: 'Wait one minute! Let me check our schedule before the client enters.', translationAr: 'انتظري دقيقة واحدة! دعيني أراجع جدولنا قبل أن يدخل العميل.', focusWords: ['minute', 'schedule', 'before'], part: 2 },
      { speaker: 'Hana', roleAr: 'زميلة عمل', side: 'right', text: 'Everything is ready. We’ll finish right on time!', translationAr: 'كل شيء جاهز. سنُنهي العمل في الموعد تماماً!', focusWords: ['finish'], part: 2 },
    ],
  },
  {
    id: 'scene-l4',
    lectureId: 'l4',
    lang: 'en',
    titleAr: 'الطريق إلى السوق القديم',
    movieStyleAr: 'فيلم سفر ومغامرة',
    settingAr: 'محطة وساحة وسط المدينة — العصر',
    backdrop: 'station',
    durationSec: 30,
    culturalTipAr: 'لإعطاء اتجاهات في الشارع استخدم go straight ثم turn at the corner.',
    lines: [
      { speaker: 'Tourist', roleAr: 'سائح', side: 'left', text: 'Excuse me, is this street near the old market?', translationAr: 'عذراً، هل هذا الشارع قريب من السوق القديم؟', focusWords: ['street', 'near', 'market'], part: 1 },
      { speaker: 'Local', roleAr: 'من أهل المدينة', side: 'right', text: 'Yes! Go straight and turn left at the corner before the bridge.', translationAr: 'نعم! سرْ مستقيماً وانعطف يساراً عند الزاوية قبل الجسر.', focusWords: ['straight', 'corner', 'bridge'], part: 1 },
      { speaker: 'Tourist', roleAr: 'سائح', side: 'left', text: 'Is it a quiet place? I want to arrive before sunset.', translationAr: 'هل هو مكان هادئ؟ أريد أن أصل قبل الغروب.', focusWords: ['quiet', 'arrive'], part: 2 },
      { speaker: 'Local', roleAr: 'من أهل المدينة', side: 'right', text: 'Very quiet! It’s right opposite the bakery. Just follow the lamps.', translationAr: 'هادئ جداً! يقع تماماً مقابل المخبز. فقط اتبع المصابيح.', focusWords: ['opposite', 'follow'], part: 2 },
    ],
  },
  {
    id: 'scene-l5',
    lectureId: 'l5',
    lang: 'en',
    titleAr: 'صفقة ذكية في المتجر',
    movieStyleAr: 'كوميديا يومية',
    settingAr: 'متجر ملابس في وسط المدينة',
    backdrop: 'cafe',
    durationSec: 28,
    culturalTipAr: 'كلمة receipt حرف الـ p فيها صامت تماماً وتُنطق «ريسيـت».',
    lines: [
      { speaker: 'Zaid', roleAr: 'متسوق', side: 'left', text: 'What is the price of this jacket? The other one looks too expensive.', translationAr: 'ما سعر هذه السترة؟ الأخرى تبدو غالية جداً.', focusWords: ['price', 'expensive'], part: 1 },
      { speaker: 'Clerk', roleAr: 'بائع', side: 'right', text: 'This one is cheap and has a twenty percent discount today!', translationAr: 'هذه رخيصة وعليها خصم عشرين بالمئة اليوم!', focusWords: ['cheap', 'discount'], part: 1 },
      { speaker: 'Zaid', roleAr: 'متسوق', side: 'left', text: 'Great quality! I will choose the blue one. Can I pay by card?', translationAr: 'جودة رائعة! سأختار الزرقاء. هل يمكنني الدفع بالبطاقة؟', focusWords: ['quality', 'choose', 'pay'], part: 2 },
      { speaker: 'Clerk', roleAr: 'بائع', side: 'right', text: 'Sure! Here is your receipt and your change. Is that enough?', translationAr: 'بالتأكيد! إليك الإيصال والباقي. هل هذا كافٍ؟', focusWords: ['receipt', 'change', 'enough'], part: 2 },
    ],
  },
  {
    id: 'scene-l6',
    lectureId: 'l6',
    lang: 'en',
    titleAr: 'لحظة قبل الصعود للمسرح',
    movieStyleAr: 'دراما ملهمة',
    settingAr: 'خلف كواليس عرض كبير — مساءً',
    backdrop: 'studio',
    durationSec: 28,
    culturalTipAr: 'عندما تهدّئ شخصاً متوتراً في الأفلام تقول Take a deep breath — خذ نفساً عميقاً.',
    lines: [
      { speaker: 'Coach', roleAr: 'مدرب', side: 'left', text: 'You look happy and healthy tonight, and I am so proud of you.', translationAr: 'تبدو سعيداً وبصحة جيدة الليلة، وأنا فخور بك جداً.', focusWords: ['happy', 'healthy', 'proud'], part: 1 },
      { speaker: 'Tariq', roleAr: 'متحدث', side: 'right', text: 'Honestly, I feel a little tired and nervous right now.', translationAr: 'بصراحة، أشعر بتعب وتوتر قليل الآن.', focusWords: ['tired', 'nervous'], part: 1 },
      { speaker: 'Coach', roleAr: 'مدرب', side: 'left', text: 'Take a deep breath and stay calm. My best advice is to smile.', translationAr: 'خذ نفساً عميقاً وابقَ هادئاً. أفضل نصيحة لك هي أن تبتسم.', focusWords: ['breath', 'calm', 'advice'], part: 2 },
      { speaker: 'Tariq', roleAr: 'متحدث', side: 'right', text: 'Thanks! I feel much better now. I am ready!', translationAr: 'شكراً! أشعر بتحسن كبير الآن. أنا جاهز!', focusWords: ['better', 'ready'], part: 2 },
    ],
  },
  {
    id: 'scene-l7',
    lectureId: 'l7',
    lang: 'en',
    titleAr: 'سر التقدم في تعلم اللغة',
    movieStyleAr: 'فيلم وثائقي تعليمي',
    settingAr: 'غرفة دراسة مريحة مع قهوة',
    backdrop: 'desk',
    durationSec: 28,
    culturalTipAr: 'لاحظ أن كلمة mistake ليست عيباً أبداً — العبارة الشهيرة هي Learn from every mistake.',
    lines: [
      { speaker: 'Tutor', roleAr: 'معلمة', side: 'left', text: 'Every day, practice one short sentence out loud to improve faster.', translationAr: 'كل يوم، تدرّب على جملة قصيرة بصوت عالٍ لتتحسن أسرع.', focusWords: ['practice', 'sentence', 'improve'], part: 1 },
      { speaker: 'Rami', roleAr: 'متعلّم', side: 'right', text: 'What if I make a mistake and forget the meaning of a word?', translationAr: 'ماذا لو ارتكبت خطأ ونسيت معنى الكلمة؟', focusWords: ['mistake', 'meaning'], part: 1 },
      { speaker: 'Tutor', roleAr: 'معلمة', side: 'left', text: 'That helps you remember! Ask any question, check an example, and read the answer.', translationAr: 'هذا يساعدك على التذكر! اسأل أي سؤال، راجع مثالاً، واقرأ الإجابة.', focusWords: ['remember', 'question', 'example', 'answer'], part: 2 },
      { speaker: 'Rami', roleAr: 'متعلّم', side: 'right', text: 'I can already see real progress in my speaking!', translationAr: 'أستطيع أن أرى تقدماً حقيقياً في تحدثي بالفعل!', focusWords: ['progress'], part: 2 },
    ],
  },
  {
    id: 'scene-l8',
    lectureId: 'l8',
    lang: 'en',
    titleAr: 'إعلان الرحلة الأخيرة في المطار',
    movieStyleAr: 'فيلم سفر سريع',
    settingAr: 'بوابة مطار دولي — الفجر',
    backdrop: 'station',
    durationSec: 30,
    culturalTipAr: 'في المطارات كلمة gate تعني بوابة الصعود للطائرة، وليست فقط بوابة عادية.',
    lines: [
      { speaker: 'Agent', roleAr: 'موظفة المطار', side: 'left', text: 'Your ticket and passport please. Is this all your luggage?', translationAr: 'تذكرتك وجواز سفرك من فضلك. هل هذه كل أمتعتك؟', focusWords: ['ticket', 'passport', 'luggage'], part: 1 },
      { speaker: 'Elena', roleAr: 'مسافرة', side: 'right', text: 'Yes! Is there any delay, or should I walk straight to the gate?', translationAr: 'نعم! هل هناك أي تأخير، أم أمشي مباشرة إلى البوابة؟', focusWords: ['delay', 'gate'], part: 1 },
      { speaker: 'Agent', roleAr: 'موظفة المطار', side: 'left', text: 'No delay — have a safe journey! Here is a city map for your hotel reservation.', translationAr: 'لا يوجد تأخير — رحلة آمنة! هذه خريطة المدينة لحجز فندقك.', focusWords: ['journey', 'map', 'hotel', 'reservation'], part: 2 },
      { speaker: 'Elena', roleAr: 'مسافرة', side: 'right', text: 'Thank you! I can’t wait to explore the old town.', translationAr: 'شكراً لك! لا أطيق الانتظار لاستكشاف المدينة القديمة.', focusWords: ['explore'], part: 2 },
    ],
  },
  {
    id: 'scene-l9',
    lectureId: 'l9',
    lang: 'en',
    titleAr: 'اجتماع الفريق قبل الموعد النهائي',
    movieStyleAr: 'دراما أعمال حديثة',
    settingAr: 'قاعة اجتماعات زجاجية',
    backdrop: 'desk',
    durationSec: 28,
    culturalTipAr: 'عبارة meet the deadline تعني «إنجاز العمل قبل الموعد النهائي».',
    lines: [
      { speaker: 'Manager', roleAr: 'المديرة', side: 'left', text: 'Thanks for joining this meeting. Our project deadline is Friday.', translationAr: 'شكراً لانضمامكم لهذا الاجتماع. الموعد النهائي لمشروعنا هو الجمعة.', focusWords: ['meeting', 'project', 'deadline'], part: 1 },
      { speaker: 'Karim', roleAr: 'مهندس', side: 'right', text: 'I sent a message to the manager to confirm our main goal.', translationAr: 'أرسلت رسالة للمديرة لتأكيد هدفنا الرئيسي.', focusWords: ['message', 'manager', 'confirm', 'goal'], part: 1 },
      { speaker: 'Manager', roleAr: 'المديرة', side: 'left', text: 'With your experience, I know you’ll find the smartest solution.', translationAr: 'مع خبرتك، أعلم أنك ستجد أذكى حل.', focusWords: ['experience', 'solution'], part: 2 },
      { speaker: 'Karim', roleAr: 'مهندس', side: 'right', text: 'We are building a strong skill across the whole team!', translationAr: 'نحن نبني مهارة قوية لدى الفريق بأكمله!', focusWords: ['skill'], part: 2 },
    ],
  },
  {
    id: 'scene-l10',
    lectureId: 'l10',
    lang: 'en',
    titleAr: 'تحديث التطبيق وحماية الحساب',
    movieStyleAr: 'فيلم تقني خفيف',
    settingAr: 'استوديو عمل رقمي — ليلاً',
    backdrop: 'studio',
    durationSec: 28,
    culturalTipAr: 'الفرق العملي: upload = رفع ملف للإنترنت، و update = تحديث برنامج أو بيانات.',
    lines: [
      { speaker: 'Dev', roleAr: 'مطوّرة', side: 'left', text: 'Create an account first, then pick a strong password for your privacy.', translationAr: 'أنشئ حساباً أولاً، ثم اختر كلمة مرور قوية لخصوصيتك.', focusWords: ['account', 'password', 'privacy'], part: 1 },
      { speaker: 'Ali', roleAr: 'مستخدم جديد', side: 'right', text: 'Should I install the latest update and upload my video now?', translationAr: 'هل يجب أن أثبّت آخر تحديث وأرفع الفيديو الآن؟', focusWords: ['install', 'update', 'upload'], part: 1 },
      { speaker: 'Dev', roleAr: 'مطوّرة', side: 'left', text: 'Yes, just connect to Wi-Fi and search for the new feature on your screen.', translationAr: 'نعم، فقط اتصل بالواي فاي وابحث عن الميزة الجديدة على شاشتك.', focusWords: ['connect', 'search', 'screen'], part: 2 },
      { speaker: 'Ali', roleAr: 'مستخدم جديد', side: 'right', text: 'Hold on — my battery is at five percent!', translationAr: 'انتظري قليلاً — بطاريتي عند خمسة بالمئة!', focusWords: ['battery'], part: 2 },
    ],
  },
  {
    id: 'scene-l11',
    lectureId: 'l11',
    lang: 'en',
    titleAr: 'حوار صريح على القهوة',
    movieStyleAr: 'حوار درامي سينمائي',
    settingAr: 'مقهى هادئ قرب النهر',
    backdrop: 'cafe',
    durationSec: 30,
    culturalTipAr: 'للاختلاف بأدب في الإنجليزية نقول I see your point, but... بدلاً من You are wrong.',
    lines: [
      { speaker: 'Lina', roleAr: 'كاتبة', side: 'left', text: 'In my opinion, being honest is the most important reason we trust people.', translationAr: 'برأيي، الصدق هو أهم سبب يجعلنا نثق بالناس.', focusWords: ['opinion', 'honest', 'important', 'reason'], part: 1 },
      { speaker: 'Yusuf', roleAr: 'مخرج', side: 'right', text: 'I agree! I believe two different minds can compare ideas calmly.', translationAr: 'أوافقك! أعتقد أن عقلين مختلفين يمكنهما مقارنة الأفكار بهدوء.', focusWords: ['agree', 'believe', 'different', 'compare'], part: 1 },
      { speaker: 'Lina', roleAr: 'كاتبة', side: 'left', text: 'Could you explain how you decide which story to film next?', translationAr: 'هل يمكنك شرح كيف تقرر أي قصة ستصورها بعد ذلك؟', focusWords: ['explain', 'decide'], part: 2 },
      { speaker: 'Yusuf', roleAr: 'مخرج', side: 'right', text: 'I always choose the one that feels true and honest.', translationAr: 'أختار دائماً القصة التي أشعر أنها حقيقية وصادقة.', focusWords: ['honest'], part: 2 },
    ],
  },
  {
    id: 'scene-l12',
    lectureId: 'l12',
    lang: 'en',
    titleAr: 'وعد الجيران والصداقة الحقيقية',
    movieStyleAr: 'دراما إنسانية',
    settingAr: 'شارع حيّ دافئ عند الغروب',
    backdrop: 'sunset',
    durationSec: 28,
    culturalTipAr: 'كلمة grateful تعبّر عن امتنان أعمق وأرقى من thankful في الحوارات الدافئة.',
    lines: [
      { speaker: 'Sara', roleAr: 'جارة', side: 'left', text: 'Our new neighbor is so patient. Let’s invite him to share dinner.', translationAr: 'جارنا الجديد صبور جداً. لندعُه لمشاركة العشاء.', focusWords: ['neighbor', 'patient', 'invite', 'share'], part: 1 },
      { speaker: 'Adam', roleAr: 'صديق', side: 'right', text: 'I promise I’ll support you. Real trust and respect grow slowly.', translationAr: 'أعدك بأنني سأدعمك. الثقة والاحترام الحقيقيان ينموان ببطء.', focusWords: ['promise', 'support', 'trust', 'respect'], part: 1 },
      { speaker: 'Sara', roleAr: 'جارة', side: 'left', text: 'I am truly grateful that we work together like a family.', translationAr: 'أنا ممتنة حقاً لأننا نعمل معاً كعائلة واحدة.', focusWords: ['grateful', 'together'], part: 2 },
      { speaker: 'Adam', roleAr: 'صديق', side: 'right', text: 'Always! That is what good friends are for.', translationAr: 'دائماً! هذا هو معنى الأصدقاء الحقيقيين.', focusWords: ['together'], part: 2 },
    ],
  },
  {
    id: 'scene-l13',
    lectureId: 'l13',
    lang: 'en',
    titleAr: 'خطوة واحدة نحو المستقبل',
    movieStyleAr: 'خطاب فيلم ملهم',
    settingAr: 'ساحة مدينة عند الفجر',
    backdrop: 'station',
    durationSec: 30,
    culturalTipAr: 'لا تُجمع كلمة effort عندما تتحدث عن الجهد العام، ونقول put in effort.',
    lines: [
      { speaker: 'Mentor', roleAr: 'مرشد', side: 'left', text: 'Your future starts today. Every challenge hides a great opportunity.', translationAr: 'مستقبلك يبدأ اليوم. كل تحدٍّ يخفي فرصة عظيمة.', focusWords: ['future', 'challenge', 'opportunity'], part: 1 },
      { speaker: 'Layla', roleAr: 'طالبة طموحة', side: 'right', text: 'If I keep my focus and put in daily effort, I will achieve success.', translationAr: 'إذا حافظتُ على تركيزي وبذلتُ جهداً يومياً، سأحقق النجاح.', focusWords: ['focus', 'effort', 'achieve', 'success'], part: 1 },
      { speaker: 'Mentor', roleAr: 'مرشد', side: 'left', text: 'Prepare every morning and stay confident while you practice.', translationAr: 'استعدّي كل صباح وكوني واثقة أثناء التدريب.', focusWords: ['prepare', 'confident'], part: 2 },
      { speaker: 'Layla', roleAr: 'طالبة طموحة', side: 'right', text: 'Soon I will speak English completely fluent and clear!', translationAr: 'قريباً سأتحدث الإنجليزية بطلاقة ووضوح تام!', focusWords: ['fluent'], part: 2 },
    ],
  },
  {
    id: 'scene-l14',
    lectureId: 'l14',
    lang: 'en',
    titleAr: 'فن الحكي وربط الجمل بطلاقة',
    movieStyleAr: 'بودكاست / مقابلة تلفزيونية',
    settingAr: 'استوديو صوت بإضاءة دافئة',
    backdrop: 'studio',
    durationSec: 30,
    culturalTipAr: 'كلمات الربط مثل prefer / suggest / depend تجعل كلامك يبدو طبيعياً كالمتحدث الأصلي.',
    lines: [
      { speaker: 'Host', roleAr: 'المذيع', side: 'left', text: 'How would you describe a speaker who wants to express ideas clearly?', translationAr: 'كيف تصف المتحدث الذي يريد التعبير عن أفكاره بوضوح؟', focusWords: ['describe', 'express'], part: 1 },
      { speaker: 'Guest', roleAr: 'ضيفة', side: 'right', text: 'I notice they avoid rushing and prefer short, accurate sentences.', translationAr: 'ألاحظ أنهم يتجنبون الاستعجال ويفضّلون الجمل القصيرة والدقيقة.', focusWords: ['notice', 'avoid', 'prefer', 'accurate'], part: 1 },
      { speaker: 'Host', roleAr: 'المذيع', side: 'left', text: 'You also liked to mention listening. What do you suggest for beginners?', translationAr: 'أحببتِ أيضاً ذكر الاستماع. ماذا تقترحين للمبتدئين؟', focusWords: ['mention', 'suggest'], part: 2 },
      { speaker: 'Guest', roleAr: 'ضيفة', side: 'right', text: 'Success does depend on habit — just continue ten minutes a day!', translationAr: 'النجاح يعتمد فعلاً على العادة — فقط استمر عشر دقائق يومياً!', focusWords: ['depend', 'continue'], part: 2 },
    ],
  },

  // ===================== FRENCH (7 lectures) =====================
  {
    id: 'scene-fr-l1',
    lectureId: 'fr-l1',
    lang: 'fr',
    titleAr: 'أول لقاء في مقهى باريسي',
    movieStyleAr: 'فيلم فرنسي كلاسيكي',
    settingAr: 'مقهى دافئ في باريس — صباحاً',
    backdrop: 'cafe',
    durationSec: 28,
    culturalTipAr: 'في فرنسا يُستحسن دائماً بدء أي حديث بـ Bonjour قبل طرح السؤال أو الطلب.',
    lines: [
      { speaker: 'Claire', roleAr: 'باريسية', side: 'left', text: 'Bonjour ! Salut, comment tu t’appelles ? Quel est ton nom ?', translationAr: 'صباح الخير! أهلاً، ما اسمك؟', focusWords: ['bonjour', 'salut', 'nom'], part: 1 },
      { speaker: 'Yassine', roleAr: 'مسافر', side: 'right', text: 'Bonjour ! Pardon, un café s’il vous plaît. Merci beaucoup !', translationAr: 'مرحباً! عفواً، قهوة من فضلك. شكراً جزيلاً!', focusWords: ['pardon', 's’il vous plaît', 'merci'], part: 1 },
      { speaker: 'Claire', roleAr: 'باريسية', side: 'left', text: 'Oui, bien sûr ! Tu veux du sucre ? Non ?', translationAr: 'نعم، بالطبع! هل تريد سكراً؟ لا؟', focusWords: ['oui', 'non'], part: 2 },
      { speaker: 'Yassine', roleAr: 'مسافر', side: 'right', text: 'Non, merci ! Bonsoir et au revoir !', translationAr: 'لا، شكراً! مساء الخير وإلى اللقاء!', focusWords: ['bonsoir', 'au revoir'], part: 2 },
    ],
  },
  {
    id: 'scene-fr-l2',
    lectureId: 'fr-l2',
    lang: 'fr',
    titleAr: 'صورة العائلة في المدرسة',
    movieStyleAr: 'دراما عائلية فرنسية',
    settingAr: 'فناء مدرسة ومقهى قريب',
    backdrop: 'desk',
    durationSec: 28,
    culturalTipAr: 'حرف h في الكلمات الفرنسية صامت، وعائلة (famille) تُنطق «فامي».',
    lines: [
      { speaker: 'Lucas', roleAr: 'طالب', side: 'left', text: 'Voici ma famille : ma mère, mon père, mon frère et ma sœur.', translationAr: 'هذه عائلتي: أمي، أبي، أخي وأختي.', focusWords: ['famille', 'mère', 'père', 'frère', 'sœur'], part: 1 },
      { speaker: 'Salma', roleAr: 'زميلة', side: 'right', text: 'Quel bel ami ! Et cet enfant, c’est qui ?', translationAr: 'يا له من صديق رائع! وهذا الطفل، من يكون؟', focusWords: ['ami', 'enfant'], part: 1 },
      { speaker: 'Lucas', roleAr: 'طالب', side: 'left', text: 'C’est une personne très gentille. Il est déjà étudiant !', translationAr: 'إنه شخص لطيف جداً. هو طالب جامعي بالفعل!', focusWords: ['personne', 'étudiant'], part: 2 },
      { speaker: 'Salma', roleAr: 'زميلة', side: 'right', text: 'Et voici notre professeur de français !', translationAr: 'وها هو أستاذنا للغة الفرنسية!', focusWords: ['professeur'], part: 2 },
    ],
  },
  {
    id: 'scene-fr-l3',
    lectureId: 'fr-l3',
    lang: 'fr',
    titleAr: 'يوم في حياة طالب بباريس',
    movieStyleAr: 'فيلم حياة يومية',
    settingAr: 'مكتبة ومقهى طلابي',
    backdrop: 'cafe',
    durationSec: 30,
    culturalTipAr: 'الأفعال التي تنتهي بـ -er في الفرنسية يُنطق آخرها «يه» مثل parler, écouter, manger.',
    lines: [
      { speaker: 'Inès', roleAr: 'طالبة', side: 'left', text: 'J’aime parler français, écouter de la musique et apprendre chaque jour.', translationAr: 'أحب التحدث بالفرنسية، الاستماع للموسيقى والتعلم كل يوم.', focusWords: ['parler', 'écouter', 'apprendre'], part: 1 },
      { speaker: 'Hugo', roleAr: 'صديق', side: 'right', text: 'Moi, je préfère lire un livre et écrire dans mon cahier.', translationAr: 'أنا أفضل قراءة كتاب والكتابة في دفتري.', focusWords: ['lire', 'écrire'], part: 1 },
      { speaker: 'Inès', roleAr: 'طالبة', side: 'left', text: 'Allons manger un sandwich et boire du thé. Tu veux travailler après ?', translationAr: 'لنذهب لتناول شطيرة وشرب الشاي. هل تريد العمل بعدها؟', focusWords: ['manger', 'boire', 'travailler'], part: 2 },
      { speaker: 'Hugo', roleAr: 'صديق', side: 'right', text: 'Oui ! J’adore habiter ici et étudier avec toi.', translationAr: 'نعم! أعشق السكن هنا والدراسة معك.', focusWords: ['habiter', 'étudier'], part: 2 },
    ],
  },
  {
    id: 'scene-fr-l4',
    lectureId: 'fr-l4',
    lang: 'fr',
    titleAr: 'الوقت لا يتوقف في المحطة',
    movieStyleAr: 'فيلم رومانسي دافئ',
    settingAr: 'محطة قطار عند الغروب',
    backdrop: 'station',
    durationSec: 28,
    culturalTipAr: 'تذكّر: aujourd’hui (اليوم) مركبة وتُكتب بفاصلة عليا، والـ h فيها صامت.',
    lines: [
      { speaker: 'Nadia', roleAr: 'مسافرة', side: 'left', text: 'Le temps passe vite ! Chaque jour, du matin au soir, je cours.', translationAr: 'الوقت يمر بسرعة! كل يوم، من الصباح إلى المساء، أنا أركض.', focusWords: ['temps', 'jour', 'matin', 'soir'], part: 1 },
      { speaker: 'Théo', roleAr: 'صديق', side: 'right', text: 'Cette semaine a été longue. La nuit dernière, j’ai mal dormi.', translationAr: 'هذا الأسبوع كان طويلاً. الليلة الماضية لم أنم جيداً.', focusWords: ['semaine', 'nuit'], part: 1 },
      { speaker: 'Nadia', roleAr: 'مسافرة', side: 'left', text: 'Hier c’était difficile, mais aujourd’hui ça va mieux !', translationAr: 'أمس كان صعباً، لكن اليوم أفضل!', focusWords: ['hier', 'aujourd’hui'], part: 2 },
      { speaker: 'Théo', roleAr: 'صديق', side: 'right', text: 'Demain on se retrouve ici ? Je suis toujours à l’heure.', translationAr: 'غداً نلتقي هنا؟ أنا دائماً في الموعد.', focusWords: ['demain', 'toujours'], part: 2 },
    ],
  },
  {
    id: 'scene-fr-l5',
    lectureId: 'fr-l5',
    lang: 'fr',
    titleAr: 'فطور في المنزل الشتوي',
    movieStyleAr: 'فيلم عائلي هادئ',
    settingAr: 'مطبخ بيت فرنسي مشرق',
    backdrop: 'cafe',
    durationSec: 28,
    culturalTipAr: 'التركيب ch في chambre يُنطق دائماً «ش»، والتركيب ou / eau يُنطقان «أو».',
    lines: [
      { speaker: 'Mère', roleAr: 'الأم', side: 'left', text: 'Bienvenue dans notre maison ! Ferme la porte et ouvre la fenêtre de la chambre.', translationAr: 'أهلاً في منزلنا! أغلق الباب وافتح نافذة الغرفة.', focusWords: ['maison', 'porte', 'fenêtre', 'chambre'], part: 1 },
      { speaker: 'Fils', roleAr: 'الابن', side: 'right', text: 'Il fait froid ce matin ! Je viens dans la cuisine.', translationAr: 'الجو بارد هذا الصباح! أنا قادم إلى المطبخ.', focusWords: ['froid', 'cuisine'], part: 1 },
      { speaker: 'Mère', roleAr: 'الأم', side: 'left', text: 'Le pain chaud et le café sont déjà sur la table.', translationAr: 'الخبز الساخن والقهوة جاهزان على الطاولة.', focusWords: ['pain', 'café', 'table'], part: 2 },
      { speaker: 'Fils', roleAr: 'الابن', side: 'right', text: 'Merci maman, et donne-moi un verre d’eau s’il te plaît.', translationAr: 'شكراً أمي، وأعطني كوب ماء من فضلك.', focusWords: ['eau'], part: 2 },
    ],
  },
  {
    id: 'scene-fr-l6',
    lectureId: 'fr-l6',
    lang: 'fr',
    titleAr: 'الطريق إلى الفندق والقطار',
    movieStyleAr: 'فيلم سفر أوروبي',
    settingAr: 'رصيف محطة القطار الرئيسية',
    backdrop: 'station',
    durationSec: 30,
    culturalTipAr: 'كلمة aéroport و hôtel و billet لها نفس الجذور الإنجليزية مع نطق فرنسي ناعم.',
    lines: [
      { speaker: 'Voyageur', roleAr: 'مسافر', side: 'left', text: 'Pardon, cette ville est grande ! Où est la gare pour mon train ?', translationAr: 'عفواً، هذه المدينة كبيرة! أين المحطة لقطاري؟', focusWords: ['ville', 'gare', 'train'], part: 1 },
      { speaker: 'Guide', roleAr: 'مرشدة', side: 'right', text: 'Prenez cette rue à gauche, puis à droite près de l’aéroport.', translationAr: 'خذ هذا الشارع يساراً، ثم يميناً قرب المطار.', focusWords: ['rue', 'gauche', 'droite', 'aéroport'], part: 1 },
      { speaker: 'Voyageur', roleAr: 'مسافر', side: 'left', text: 'Et mon billet ? Je peux prendre une voiture jusqu’à l’hôtel ?', translationAr: 'وتذكرتي؟ هل يمكنني أخذ سيارة حتى الفندق؟', focusWords: ['billet', 'voiture', 'hôtel'], part: 2 },
      { speaker: 'Guide', roleAr: 'مرشدة', side: 'right', text: 'Oui, l’hôtel est tout près. Bon voyage !', translationAr: 'نعم، الفندق قريب جداً. رحلة سعيدة!', focusWords: ['hôtel'], part: 2 },
    ],
  },
  {
    id: 'scene-fr-l7',
    lectureId: 'fr-l7',
    lang: 'fr',
    titleAr: 'تحدث بثقة خطوة بخطوة',
    movieStyleAr: 'مشهد حوار ملهم',
    settingAr: 'استوديو تعليمي هادئ',
    backdrop: 'studio',
    durationSec: 28,
    culturalTipAr: 'الصفات الفرنسية مثل petit (t صامت) و grand (d صامت) لا تُنطق نهايتها في المذكر!',
    lines: [
      { speaker: 'Prof', roleAr: 'معلمة', side: 'left', text: 'C’est très important de comprendre chaque mot nouveau.', translationAr: 'من المهم جداً أن تفهم كل كلمة جديدة.', focusWords: ['important', 'comprendre', 'nouveau'], part: 1 },
      { speaker: 'Amine', roleAr: 'متعلّم', side: 'right', text: 'Au début c’était difficile, mais maintenant ça devient facile !', translationAr: 'في البداية كان صعباً، لكن الآن أصبح سهلاً!', focusWords: ['difficile', 'facile'], part: 1 },
      { speaker: 'Prof', roleAr: 'معلمة', side: 'left', text: 'Ne va pas trop rapide. Un rythme lent aide à mieux parler.', translationAr: 'لا تسرع كثيراً. الإيقاع البطيء يساعد على التحدث بشكل أفضل.', focusWords: ['rapide', 'lent'], part: 2 },
      { speaker: 'Amine', roleAr: 'متعلّم', side: 'right', text: 'Je suis très content ! Un petit pas devient un grand succès.', translationAr: 'أنا سعيد جداً! خطوة صغيرة تصبح نجاحاً كبيراً.', focusWords: ['content', 'petit', 'grand'], part: 2 },
    ],
  },

  // ===================== SPANISH (7 lectures) =====================
  {
    id: 'scene-es-l1',
    lectureId: 'es-l1',
    lang: 'es',
    titleAr: 'صباح مشمس في مدريد',
    movieStyleAr: 'فيلم إسباني دافئ',
    settingAr: 'مقهى خارجي في ساحة مدريد',
    backdrop: 'cafe',
    durationSec: 28,
    culturalTipAr: 'حرف h في hola صامت دائماً، وتُكتب علامة الاستفهام والتعجب مقلوبة في البداية (¿ ¡).',
    lines: [
      { speaker: 'Sofía', roleAr: 'مدريدية', side: 'left', text: '¡Hola, buenos días! ¿Cuál es tu nombre?', translationAr: 'مرحباً، صباح الخير! ما اسمك؟', focusWords: ['hola', 'buenos días', 'nombre'], part: 1 },
      { speaker: 'Hassan', roleAr: 'مسافر', side: 'right', text: '¡Hola! Perdón, un café por favor. ¡Muchas gracias!', translationAr: 'مرحباً! عفواً، قهوة من فضلك. شكراً جزيلاً!', focusWords: ['perdón', 'por favor', 'gracias'], part: 1 },
      { speaker: 'Sofía', roleAr: 'مدريدية', side: 'left', text: '¿Sí o no? ¿Quieres azúcar?', translationAr: 'نعم أم لا؟ هل تريد سكراً؟', focusWords: ['sí', 'no'], part: 2 },
      { speaker: 'Hassan', roleAr: 'مسافر', side: 'right', text: 'No, gracias. ¡Buenas noches y adiós!', translationAr: 'لا، شكراً. تصبحين على خير وإلى اللقاء!', focusWords: ['buenas noches', 'adiós'], part: 2 },
    ],
  },
  {
    id: 'scene-es-l2',
    lectureId: 'es-l2',
    lang: 'es',
    titleAr: 'عائلة واحدة في الحي',
    movieStyleAr: 'مسلسل عائلي إسباني',
    settingAr: 'فناء منزل مشمس',
    backdrop: 'sunset',
    durationSec: 28,
    culturalTipAr: 'حرف ñ في niño يُنطق «ني» تماماً مثل كلمة «دنيا» في العربية.',
    lines: [
      { speaker: 'Diego', roleAr: 'طالب', side: 'left', text: 'Esta es mi familia: mi madre, mi padre, mi hermano y mi hermana.', translationAr: 'هذه عائلتي: أمي، أبي، أخي وأختي.', focusWords: ['familia', 'madre', 'padre', 'hermano', 'hermana'], part: 1 },
      { speaker: 'Lucía', roleAr: 'صديقة', side: 'right', text: '¡Qué gran amigo! ¿Quién es ese niño?', translationAr: 'يا له من صديق رائع! من هو ذلك الطفل؟', focusWords: ['amigo', 'niño'], part: 1 },
      { speaker: 'Diego', roleAr: 'طالب', side: 'left', text: 'Es una persona muy amable. Es estudiante de arte.', translationAr: 'هو شخص لطيف جداً. إنه طالب فنون.', focusWords: ['persona', 'estudiante'], part: 2 },
      { speaker: 'Lucía', roleAr: 'صديقة', side: 'right', text: '¡Y él es nuestro profesor favorito!', translationAr: 'وهو أستاذنا المفضل!', focusWords: ['profesor'], part: 2 },
    ],
  },
  {
    id: 'scene-es-l3',
    lectureId: 'es-l3',
    lang: 'es',
    titleAr: 'يوم ممتع لتعلم الإسبانية',
    movieStyleAr: 'فيلم حياة طلابية',
    settingAr: 'مكتبة ومقهى جامعي',
    backdrop: 'desk',
    durationSec: 28,
    culturalTipAr: 'في الإسبانية لا نحتاج قول yo لأن نهاية الفعل مثل hablo, aprendo تدل على الفاعل!',
    lines: [
      { speaker: 'Mateo', roleAr: 'طالب', side: 'left', text: 'Me gusta hablar español, escuchar música y aprender palabras nuevas.', translationAr: 'أحب التحدث بالإسبانية، الاستماع للموسيقى وتعلم كلمات جديدة.', focusWords: ['hablar', 'escuchar', 'aprender'], part: 1 },
      { speaker: 'Dina', roleAr: 'زميلة', side: 'right', text: 'Yo prefiero leer historias y escribir cada día.', translationAr: 'أنا أفضّل قراءة القصص والكتابة كل يوم.', focusWords: ['leer', 'escribir'], part: 1 },
      { speaker: 'Mateo', roleAr: 'طالب', side: 'left', text: 'Vamos a comer algo y beber té antes de trabajar.', translationAr: 'هيا نأكل شيئاً ونشرب الشاي قبل العمل.', focusWords: ['comer', 'beber', 'trabajar'], part: 2 },
      { speaker: 'Dina', roleAr: 'زميلة', side: 'right', text: '¡Perfecto! Es genial vivir aquí y estudiar contigo.', translationAr: 'ممتاز! رائع أن أعيش هنا وأدرس معك.', focusWords: ['vivir', 'estudiar'], part: 2 },
    ],
  },
  {
    id: 'scene-es-l4',
    lectureId: 'es-l4',
    lang: 'es',
    titleAr: 'موعد جديد مع الزمن',
    movieStyleAr: 'فيلم سفر دافئ',
    settingAr: 'ساحة ساعة المدينة — عصراً',
    backdrop: 'station',
    durationSec: 28,
    culturalTipAr: 'الفرق الجميل: mañana تعني «غداً» وأيضاً «الصباح» حسب سياق الجملة.',
    lines: [
      { speaker: 'Carlos', roleAr: 'مسافر', side: 'left', text: 'El tiempo vuela. Cada día y cada semana tienen algo bueno.', translationAr: 'الوقت يطير. كل يوم وكل أسبوع فيه شيء جميل.', focusWords: ['tiempo', 'día', 'semana'], part: 1 },
      { speaker: 'Mona', roleAr: 'صديقة', side: 'right', text: 'Ayer no tuve tiempo, pero hoy puedo salir ahora.', translationAr: 'أمس لم يكن لدي وقت، لكن اليوم أستطيع الخروج الآن.', focusWords: ['ayer', 'hoy', 'ahora'], part: 1 },
      { speaker: 'Carlos', roleAr: 'مسافر', side: 'left', text: '¿A qué hora nos vemos mañana?', translationAr: 'في أي ساعة نلتقي غداً؟', focusWords: ['hora', 'mañana'], part: 2 },
      { speaker: 'Mona', roleAr: 'صديقة', side: 'right', text: '¡Siempre llego puntual, nunca llego tarde!', translationAr: 'دائماً أصل في الموعد، لا أتأخر أبداً!', focusWords: ['siempre', 'nunca'], part: 2 },
    ],
  },
  {
    id: 'scene-es-l5',
    lectureId: 'es-l5',
    lang: 'es',
    titleAr: 'عشاء شهي في المطعم',
    movieStyleAr: 'كوميديا مطعم',
    settingAr: 'مطعم إسباني دافئ',
    backdrop: 'cafe',
    durationSec: 30,
    culturalTipAr: 'للطلب بأدب في المطعم الإسباني قل Quisiera... أو ¿Me trae la cuenta, por favor?',
    lines: [
      { speaker: 'Mesero', roleAr: 'النادل', side: 'left', text: 'Bienvenidos a esta mesa. ¿Quieren agua, café, té o leche?', translationAr: 'أهلاً بكم على هذه الطاولة. هل تريدون ماءً أم قهوة أم شاياً أم حليباً؟', focusWords: ['mesa', 'agua', 'café', 'té', 'leche'], part: 1 },
      { speaker: 'Rana', roleAr: 'زبونة', side: 'right', text: 'Quiero pollo con arroz, pan fresco y fruta dulce.', translationAr: 'أريد دجاجاً مع أرز، خبزاً طازجاً وفاكهة حلوة.', focusWords: ['pollo', 'arroz', 'pan', 'fruta'], part: 1 },
      { speaker: 'Mesero', roleAr: 'النادل', side: 'left', text: '¡Muy bien! En seguida lo traigo.', translationAr: 'ممتاز جداً! سأحضره فوراً.', focusWords: ['mesa'], part: 2 },
      { speaker: 'Rana', roleAr: 'زبونة', side: 'right', text: 'Estuvo delicioso. ¿Me trae la cuenta, por favor?', translationAr: 'كان لذيذاً. هل تحضر لي الحساب من فضلك؟', focusWords: ['cuenta'], part: 2 },
    ],
  },
  {
    id: 'scene-es-l6',
    lectureId: 'es-l6',
    lang: 'es',
    titleAr: 'جولة حول المدينة والحي',
    movieStyleAr: 'فيلم استكشاف مدينة',
    settingAr: 'شارع تقليدي قريب من السوق',
    backdrop: 'station',
    durationSec: 28,
    culturalTipAr: 'في الإسبانية حرف z يُنطق «ث» في إسبانيا و«س» في أمريكا اللاتينية مثل izquierda.',
    lines: [
      { speaker: 'Pablo', roleAr: 'مرشد', side: 'left', text: 'Mi casa está en esta calle, muy cerca de la ciudad vieja.', translationAr: 'بيتي في هذا الشارع، قريب جداً من المدينة القديمة.', focusWords: ['casa', 'calle', 'cerca', 'ciudad'], part: 1 },
      { speaker: 'Amira', roleAr: 'زائرة', side: 'right', text: '¿La escuela y el mercado están lejos de aquí?', translationAr: 'هل المدرسة والسوق بعيدان عن هنا؟', focusWords: ['escuela', 'mercado', 'lejos'], part: 1 },
      { speaker: 'Pablo', roleAr: 'مرشد', side: 'left', text: 'No, gira a la izquierda y mira la puerta azul junto a la ventana.', translationAr: 'لا، انعطفي يساراً وانظري للباب الأزرق بجانب النافذة.', focusWords: ['izquierda', 'puerta', 'ventana'], part: 2 },
      { speaker: 'Amira', roleAr: 'زائرة', side: 'right', text: '¡Qué ciudad tan bonita!', translationAr: 'يا لها من مدينة جميلة جداً!', focusWords: ['ciudad'], part: 2 },
    ],
  },
  {
    id: 'scene-es-l7',
    lectureId: 'es-l7',
    lang: 'es',
    titleAr: 'بداية رحلة جديدة',
    movieStyleAr: 'فيلم سفر وتحدي',
    settingAr: 'استقبال فندق في إشبيلية',
    backdrop: 'sunset',
    durationSec: 28,
    culturalTipAr: 'لاحظ الشبه بالإنجليزية: importante = important، rápido = rapid، hotel = hotel!',
    lines: [
      { speaker: 'Recep', roleAr: 'موظف الفندق', side: 'left', text: '¡Buen viaje! ¿Tiene su boleto para este hotel nuevo?', translationAr: 'رحلة سعيدة! هل لديك تذكرتك لهذا الفندق الجديد؟', focusWords: ['viaje', 'boleto', 'hotel', 'nuevo'], part: 1 },
      { speaker: 'Zain', roleAr: 'مسافر', side: 'right', text: 'Sí, ¿cuál es el precio? Tengo suficiente dinero aquí.', translationAr: 'نعم، ما هو السعر؟ معي مال كافٍ هنا.', focusWords: ['precio', 'dinero'], part: 1 },
      { speaker: 'Recep', roleAr: 'موظف الفندق', side: 'left', text: 'Es muy importante aprender rápido; al inicio parece difícil.', translationAr: 'من المهم جداً التعلم بسرعة؛ في البداية يبدو صعباً.', focusWords: ['importante', 'rápido', 'difícil'], part: 2 },
      { speaker: 'Zain', roleAr: 'مسافر', side: 'right', text: '¡Con práctica todo se vuelve fácil!', translationAr: 'مع الممارسة يصبح كل شيء سهلاً!', focusWords: ['fácil'], part: 2 },
    ],
  },
];

export function getSceneForLecture(lectureId: string): MovieScene | undefined {
  return BUNDLED_MOVIE_SCENES.find((s) => s.lectureId === lectureId);
}

/**
 * Deterministic offline scene builder for custom lectures or extra expanded words
 * so every few words ALWAYS have a playable mini video script even without internet.
 */
export function buildFallbackSceneFromWords(
  words: VocabWord[],
  lectureId: string,
  titleAr: string,
  lang: LearningLanguage
): MovieScene {
  const safeWords = words.slice(0, 10);
  const w = (i: number) => safeWords[i]?.word || '';
  const m = (i: number) => safeWords[i]?.arabicMeaning || '';

  const lines: SceneDialogueLine[] = safeWords.slice(0, 6).map((item, idx) => {
    const speaker =
      lang === 'fr'
        ? idx % 2 === 0 ? 'Claire' : 'Yassine'
        : lang === 'es'
        ? idx % 2 === 0 ? 'Sofía' : 'Hassan'
        : idx % 2 === 0 ? 'Maya' : 'Omar';
    const roleAr = idx % 2 === 0 ? 'متحدثة' : 'متحدث';
    return {
      speaker,
      roleAr,
      side: idx % 2 === 0 ? 'left' : 'right',
      text: item.exampleEn || item.word,
      translationAr: item.exampleAr || item.arabicMeaning,
      focusWords: [item.word],
      part: idx < 3 ? 1 : 2,
    };
  });

  if (lines.length === 0 && w(0)) {
    lines.push({
      speaker: 'Narrator',
      roleAr: 'راوي',
      side: 'left',
      text: w(0),
      translationAr: m(0),
      focusWords: [w(0)],
      part: 1,
    });
  }

  return {
    id: `scene-custom-${lectureId}`,
    lectureId,
    lang,
    titleAr: `مشهد حواري: ${titleAr}`,
    movieStyleAr: 'مشهد تطبيقي',
    settingAr: 'جلسة محادثة يومية',
    backdrop: lang === 'fr' ? 'cafe' : lang === 'es' ? 'sunset' : 'studio',
    durationSec: Math.max(16, lines.length * 6),
    culturalTipAr: 'استمع للحوار كاملاً ثم أعد كل سطر بصوتك لتثبيت الكلمات في سياق طبيعي.',
    lines,
  };
}

export function getYouGlishUrl(word: string, lang: LearningLanguage): string {
  const pathLang = lang === 'fr' ? 'french' : lang === 'es' ? 'spanish' : 'english';
  return `https://youglish.com/pronounce/${encodeURIComponent(word.trim())}/${pathLang}`;
}

export function getYouTubeClipSearchUrl(word: string, lang: LearningLanguage): string {
  const suffix =
    lang === 'fr'
      ? 'french movie clip subtitles'
      : lang === 'es'
      ? 'spanish movie clip subtitles'
      : 'movie clip subtitles';
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(`${word.trim()} ${suffix}`)}`;
}
