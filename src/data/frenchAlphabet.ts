import type { SpanishLetterInfo, SpanishRuleCard, SpellingUnit } from './spanishAlphabet';

export const FRENCH_ALPHABET: SpanishLetterInfo[] = [
  {
    letter: 'a',
    display: 'Aa',
    nameEs: 'a',
    nameAr: 'آ',
    category: 'vowel',
    soundAr: 'أَ / آ واضحة وقصيرة',
    shortSoundAr: 'آ',
    ipa: '/a/',
    ruleAr: 'يُنطق (آ) واضحة مثل «باب». مع حرف i (ai) يصبح (إيه)، ومع u (au) يصبح (أو)، ومع n/m يصبح صوتاً أنفياً (آن).',
    exampleWord: 'ami',
    examplePronAr: 'أَمِي',
    exampleMeaningAr: 'صديق',
  },
  {
    letter: 'b',
    display: 'Bb',
    nameEs: 'bé',
    nameAr: 'بيه',
    category: 'standard',
    soundAr: 'ب واضحة',
    shortSoundAr: 'ب',
    ipa: '/b/',
    ruleAr: 'يُنطق مثل الباء العربية الواضحة تماماً في أغلب الكلمات.',
    exampleWord: 'bonjour',
    examplePronAr: 'بُونْجُور',
    exampleMeaningAr: 'مرحباً',
  },
  {
    letter: 'c',
    display: 'Cc',
    nameEs: 'cé',
    nameAr: 'سيه',
    category: 'special',
    soundAr: 'س قبل (e, i, y) — ك قبل (a, o, u) — ومع ç يُنطق س دائماً',
    shortSoundAr: 'س / ك',
    ipa: '/s/ أو /k/',
    ruleAr: 'يُنطق (س) قبل e/i/y مثل merci، ويُنطق (ك) قبل a/o/u مثل café. ولجعله (س) قبل a/o/u نكتب تحته ذيلاً صغيراً: ç مثل français.',
    exampleWord: 'café',
    examplePronAr: 'كَافِيه',
    exampleMeaningAr: 'قهوة',
  },
  {
    letter: 'd',
    display: 'Dd',
    nameEs: 'dé',
    nameAr: 'ديه',
    category: 'standard',
    soundAr: 'د واضحة (وغالباً صامت في آخر الكلمة)',
    shortSoundAr: 'د / صامت',
    ipa: '/d/',
    ruleAr: 'يُنطق (د) واضحة في أول الكلمة ووسطها، لكنه غالباً لا يُنطق في نهاية الكلمة مثل grand و froid.',
    exampleWord: 'demain',
    examplePronAr: 'دِمَان',
    exampleMeaningAr: 'غداً',
  },
  {
    letter: 'e',
    display: 'Ee',
    nameEs: 'e',
    nameAr: 'أوه خفيفة',
    category: 'vowel',
    soundAr: 'أُه خفيفة / أو صامت في آخر الكلمة — إيه مع é/è/ê',
    shortSoundAr: 'أُه / إيه',
    ipa: '/ə ~ e ~ ɛ/',
    ruleAr: 'بدون علامة في آخر الكلمة يكون صامتاً غالباً (table). ومع é يُنطق (إيه) مغلقة، ومع è/ê يُنطق (إيه) مفتوحة أطول قليلاً.',
    exampleWord: 'école',
    examplePronAr: 'إِيكُول',
    exampleMeaningAr: 'مدرسة',
  },
  {
    letter: 'f',
    display: 'Ff',
    nameEs: 'effe',
    nameAr: 'إيف',
    category: 'standard',
    soundAr: 'ف واضحة',
    shortSoundAr: 'ف',
    ipa: '/f/',
    ruleAr: 'يُنطق فاءً واضحة في بداية ووسط وآخر الكلمة (من حروف CaReFuL التي تُنطق في النهاية).',
    exampleWord: 'famille',
    examplePronAr: 'فَامِي',
    exampleMeaningAr: 'عائلة',
  },
  {
    letter: 'g',
    display: 'Gg',
    nameEs: 'gé',
    nameAr: 'جيه',
    category: 'special',
    soundAr: 'ج ناعمة قبل (e, i, y) — غ/ج مصرية قبل (a, o, u)',
    shortSoundAr: 'ج / غ',
    ipa: '/ʒ/ أو /ɡ/',
    ruleAr: 'قبل e/i/y يُنطق (ج) ناعمة معطشة مثل manger، وقبل a/o/u يُنطق (غ/ج مصرية) مثل gare. ومع n (gn) يُنطق (ني) مثل montagne.',
    exampleWord: 'gare',
    examplePronAr: 'غَار',
    exampleMeaningAr: 'محطة قطار',
  },
  {
    letter: 'h',
    display: 'Hh',
    nameEs: 'ache',
    nameAr: 'آش',
    category: 'special',
    soundAr: 'صامت لا يُنطق وحده أبداً',
    shortSoundAr: 'صامت',
    ipa: '∅',
    ruleAr: 'حرف H لا يُنطق إطلاقاً في الفرنسية (مثل hôtel = أُوتِيل، hier = إِيِير). يُغيّر الصوت فقط داخل ch (ش) و ph (ف).',
    englishDiffAr: 'مثل الإسبانية تماماً! لا تنطقه «هـ» كما في الإنجليزية.',
    exampleWord: 'hôtel',
    examplePronAr: 'أُوتِيل',
    exampleMeaningAr: 'فندق',
  },
  {
    letter: 'i',
    display: 'Ii',
    nameEs: 'i',
    nameAr: 'إي',
    category: 'vowel',
    soundAr: 'إي صافية واضحة',
    shortSoundAr: 'إي',
    ipa: '/i/',
    ruleAr: 'يُنطق (إي) صافية مثل «دين»، لكن إذا لحقه m/n يصبح صوتاً أنفياً (آن) مثل matin.',
    exampleWord: 'ici',
    examplePronAr: 'إِيسِي',
    exampleMeaningAr: 'هنا',
  },
  {
    letter: 'j',
    display: 'Jj',
    nameEs: 'ji',
    nameAr: 'جي',
    category: 'special',
    soundAr: 'ج ناعمة (مثل صوت j في «جورج» بدون تشديد د)',
    shortSoundAr: 'ج ناعمة',
    ipa: '/ʒ/',
    ruleAr: 'يُنطق دائماً (ج) ناعمة انسيابية (فرنسية) في جميع الكلمات مثل jour و bonjour.',
    englishDiffAr: 'في الإنجليزية يكون أقوى قليلاً (dj)، وفي الإسبانية يُنطق «خ»!',
    exampleWord: 'jour',
    examplePronAr: 'جُور',
    exampleMeaningAr: 'يوم',
  },
  {
    letter: 'k',
    display: 'Kk',
    nameEs: 'ka',
    nameAr: 'كا',
    category: 'standard',
    soundAr: 'ك واضحة',
    shortSoundAr: 'ك',
    ipa: '/k/',
    ruleAr: 'نادر نسبياً ويظهر في الكلمات المستعارة مثل kilo و kiwi.',
    exampleWord: 'kilo',
    examplePronAr: 'كِيلُو',
    exampleMeaningAr: 'كيلو',
  },
  {
    letter: 'l',
    display: 'Ll',
    nameEs: 'elle',
    nameAr: 'إيل',
    category: 'standard',
    soundAr: 'ل خفيفة (وأحياناً ي في تركيبة -ille)',
    shortSoundAr: 'ل / ي',
    ipa: '/l/ أو /j/',
    ruleAr: 'يُنطق (ل) خفيفة وواضحة. انتبه: في كلمات كثيرة مثل famille و billet تُنطق -ill مثل (ي).',
    exampleWord: 'livre',
    examplePronAr: 'لِيڤْر',
    exampleMeaningAr: 'كتاب',
  },
  {
    letter: 'm',
    display: 'Mm',
    nameEs: 'emme',
    nameAr: 'إيم',
    category: 'standard',
    soundAr: 'م واضحة (أو أنفي بعد حرف متحرك في آخر المقطع)',
    shortSoundAr: 'م',
    ipa: '/m/',
    ruleAr: 'في أول المقطع يُنطق (م) واضحة. وبعد حرف متحرك في آخر الكلمة (nom) يجعل الحرف المتحرك أنفياً دون نطق الميم!',
    exampleWord: 'maison',
    examplePronAr: 'مِيزُون',
    exampleMeaningAr: 'منزل',
  },
  {
    letter: 'n',
    display: 'Nn',
    nameEs: 'enne',
    nameAr: 'إين',
    category: 'standard',
    soundAr: 'ن واضحة (أو أنفي في an, en, on, in)',
    shortSoundAr: 'ن / أنفي',
    ipa: '/n/',
    ruleAr: 'يُنطق (ن) واضحة قبل حرف متحرك. وفي نهاية المقطع مع حرف متحرك يُكوّن الصوت الأنفي الفرنسي المميز (bon, non, matin).',
    exampleWord: 'nuit',
    examplePronAr: 'نْوِي',
    exampleMeaningAr: 'ليل',
  },
  {
    letter: 'o',
    display: 'Oo',
    nameEs: 'o',
    nameAr: 'أو',
    category: 'vowel',
    soundAr: 'أو واضحة — ومع u (ou) تُنطق مضمومة طويلة — ومع i (oi) تُنطق (وا)',
    shortSoundAr: 'أو',
    ipa: '/o ~ ɔ/',
    ruleAr: 'صوته (أو) قصيرة أو مضمومة. واحفظ أهم تركيبتين في الفرنسية: (ou = أو طويلة) و (oi = وا مثل soir = سوار).',
    exampleWord: 'oui',
    examplePronAr: 'وِي',
    exampleMeaningAr: 'نعم',
  },
  {
    letter: 'p',
    display: 'Pp',
    nameEs: 'pé',
    nameAr: 'بيه خفيفة',
    category: 'standard',
    soundAr: 'پ خفيفة (وغالباً صامت آخر الكلمة)',
    shortSoundAr: 'پ',
    ipa: '/p/',
    ruleAr: 'يُنطق بإطباق الشفتين بدون نفخ هواء قوي. مع h (ph) يُنطق (ف) مثل photo. ويصمت غالباً آخر الكلمة مثل beaucoup.',
    exampleWord: 'parler',
    examplePronAr: 'بَارْلِيه',
    exampleMeaningAr: 'يتحدث',
  },
  {
    letter: 'q',
    display: 'Qq',
    nameEs: 'qu',
    nameAr: 'كو',
    category: 'special',
    soundAr: 'ك (يأتي دائماً تقريباً مع u صامت)',
    shortSoundAr: 'ك',
    ipa: '/k/',
    ruleAr: 'يكتب دائماً (qu) ويُنطق (ك) فقط لأن حرف u بعده صامت تماماً مثل quatre و question.',
    exampleWord: 'quatre',
    examplePronAr: 'كَاتْر',
    exampleMeaningAr: 'أربعة',
  },
  {
    letter: 'r',
    display: 'Rr',
    nameEs: 'erre',
    nameAr: 'إير (حلقية خفيفة)',
    category: 'special',
    soundAr: 'ر حلقية خفيفة قريبة من (غ) ناعمة',
    shortSoundAr: 'ر حلقية',
    ipa: '/ʁ/',
    ruleAr: 'الراء الفرنسية تُنطق من مؤخرة الحلق (تشبه غ خفيفة جداً عند المتحدثين العرب). لا تقلق: نطقها كـ «ر» خفيفة مقبول وواضح في البداية.',
    englishDiffAr: 'تختلف عن R الإنجليزية الناعمة وعن R الإسبانية المكررة.',
    exampleWord: 'rue',
    examplePronAr: 'رُو',
    exampleMeaningAr: 'شارع',
  },
  {
    letter: 's',
    display: 'Ss',
    nameEs: 'esse',
    nameAr: 'إيس',
    category: 'special',
    soundAr: 'س — أو ز بين حرفين متحركين — وغالباً صامت آخر الكلمة',
    shortSoundAr: 'س / ز',
    ipa: '/s/ أو /z/',
    ruleAr: 'يُنطق (س) عادةً، لكن إذا وقع وحده بين حرفين متحركين يصبح (ز) مثل maison. ولا يُنطق في نهاية أغلب الكلمات (toujours, temps).',
    exampleWord: 'soir',
    examplePronAr: 'سْوَار',
    exampleMeaningAr: 'مساء',
  },
  {
    letter: 't',
    display: 'Tt',
    nameEs: 'té',
    nameAr: 'تيه',
    category: 'standard',
    soundAr: 'ت واضحة (وغالباً صامت آخر الكلمة)',
    shortSoundAr: 'ت / صامت',
    ipa: '/t/',
    ruleAr: 'يُنطق (ت) واضحة في أول الكلمة ووسطها، لكنه يصمت في نهاية أغلب الكلمات مثل salut و petit و content.',
    exampleWord: 'table',
    examplePronAr: 'تَابْل',
    exampleMeaningAr: 'طاولة',
  },
  {
    letter: 'u',
    display: 'Uu',
    nameEs: 'u',
    nameAr: 'أو رفيعة',
    category: 'vowel',
    soundAr: 'أو رفيعة (اضمم شفتيك كالواو وانطق «إي»)',
    shortSoundAr: 'أو رفيعة',
    ipa: '/y/',
    ruleAr: 'صوت فرنسي مميز! ضُمّ شفتيك على شكل دائرة صغيرة ثم انطق حرف «إي» (مثل salut و rue). أما مع o (ou) فتُنطق أو عادية.',
    exampleWord: 'rue',
    examplePronAr: 'رُو (مضمومة رفيعة)',
    exampleMeaningAr: 'شارع',
  },
  {
    letter: 'v',
    display: 'Vv',
    nameEs: 'vé',
    nameAr: 'ڤيه',
    category: 'standard',
    soundAr: 'ڤ واضحة (مثل الإنجليزية)',
    shortSoundAr: 'ڤ',
    ipa: '/v/',
    ruleAr: 'يُنطق بملامسة الأسنان العلوية للشفة السفلية مع اهتزاز، تماماً مثل الإنجليزية (ville, voiture).',
    englishDiffAr: 'مشابه تماماً لحرف V الإنجليزي (بعكس الإسبانية!).',
    exampleWord: 'ville',
    examplePronAr: 'ڤِيل',
    exampleMeaningAr: 'مدينة',
  },
  {
    letter: 'w',
    display: 'Ww',
    nameEs: 'double vé',
    nameAr: 'دوبل ڤيه',
    category: 'standard',
    soundAr: 'و أو ڤ (في الكلمات الأجنبية)',
    shortSoundAr: 'و / ڤ',
    ipa: '/w ~ v/',
    ruleAr: 'نادر في الفرنسية ويظهر في كلمات مستعارة مثل wifi و week-end.',
    exampleWord: 'wifi',
    examplePronAr: 'وِيْفِي',
    exampleMeaningAr: 'واي فاي',
  },
  {
    letter: 'x',
    display: 'Xx',
    nameEs: 'ixe',
    nameAr: 'إيكس',
    category: 'special',
    soundAr: 'كس غالباً، أو غز، وصامت في آخر الكلمة (deux)',
    shortSoundAr: 'كس / صامت',
    ipa: '/ks ~ ɡz/',
    ruleAr: 'في وسط الكلمة يُنطق (كس) مثل exemple أو (غز)، وفي نهاية الكلمات مثل deux و voix لا يُنطق.',
    exampleWord: 'deux',
    examplePronAr: 'دُو',
    exampleMeaningAr: 'اثنان',
  },
  {
    letter: 'y',
    display: 'Yy',
    nameEs: 'i grec',
    nameAr: 'إي غريك',
    category: 'special',
    soundAr: 'إي صافية، أو «ي» بين حرفين متحركين',
    shortSoundAr: 'إي / ي',
    ipa: '/i ~ j/',
    ruleAr: 'يُعامل كحرف متحرك صوته (إي)، وعندما يتوسط حرفين متحركين يُقسم الكلمة بصوت (ي) مثل essayer.',
    exampleWord: 'payer',
    examplePronAr: 'بِيِيه',
    exampleMeaningAr: 'يدفع',
  },
  {
    letter: 'z',
    display: 'Zz',
    nameEs: 'zède',
    nameAr: 'زيد',
    category: 'standard',
    soundAr: 'ز واضحة (ويصمت آخر الكلمة مثل -ez)',
    shortSoundAr: 'ز',
    ipa: '/z/',
    ruleAr: 'يُنطق (ز) واضحة في أول الكلمة ووسطها. وفي نهاية الأفعال (-ez مثل parlez) يصمت وتُنطق (إيه).',
    exampleWord: 'zéro',
    examplePronAr: 'زِيرُو',
    exampleMeaningAr: 'صفر',
  },
];

export const FRENCH_SPECIAL_RULES: SpanishRuleCard[] = [
  {
    id: 'fr-e-accents',
    token: 'é · è · ê · ë',
    titleAr: 'علامات حرف E الأربعة',
    soundAr: 'إيه مغلقة / مفتوحة',
    ruleAr: 'الشرطة لأعلى (é) تُنطق «إيه» واضحة كما في café. أما (è) و (ê) فتُنطقان «إيه» مفتوحة أطول مثل mère و fenêtre. و (ë) تفصل النطق بين متحركين.',
    examples: [
      { word: 'café', pronAr: 'كَافِيه', meaningAr: 'قهوة' },
      { word: 'mère', pronAr: 'مِير', meaningAr: 'أم' },
    ],
  },
  {
    id: 'fr-cedilla',
    token: 'Ç / ç',
    titleAr: 'الذيل الصغير تحت C (la cédille)',
    soundAr: 'س واضحة دائماً',
    ruleAr: 'يوضع الذيل فقط تحت حرف C قبل (a, o, u) ليمنع نطقه (ك) ويجعله (س) واضحة مثل français و ça va.',
    examples: [
      { word: 'français', pronAr: 'فْرَانْسِيه', meaningAr: 'فرنسي' },
      { word: 'ça va', pronAr: 'سَا ڤَا', meaningAr: 'كيف الحال / بخير' },
    ],
  },
  {
    id: 'fr-oi-ou-eau',
    token: 'OI · OU · EAU/AU',
    titleAr: 'أشهر ثلاث تركيبات متحركة',
    soundAr: 'وا · أو · أو صافية',
    ruleAr: 'احفظها كقواعد ثابتة: (oi) دائماً = «وا»، (ou) دائماً = «أو مضمومة طويلة»، و (eau/au) دائماً = «أو صافية».',
    examples: [
      { word: 'bonsoir', pronAr: 'بُونْسْوَار', meaningAr: 'مساء الخير' },
      { word: 'eau', pronAr: 'أُو', meaningAr: 'ماء' },
    ],
  },
  {
    id: 'fr-ch-ph-gn',
    token: 'CH · PH · GN',
    titleAr: 'التركيبات الساكنة المهمة',
    soundAr: 'ش · ف · ني',
    ruleAr: 'في الفرنسية: (ch) تُنطق «ش» (وليس تش!) مثل chambre. و (ph) تُنطق «ف» مثل photo. و (gn) تُنطق «ني» مثل montagne.',
    examples: [
      { word: 'chambre', pronAr: 'شَامْبْر', meaningAr: 'غرفة' },
      { word: 'montagne', pronAr: 'مُونْتَانْي', meaningAr: 'جبل' },
    ],
  },
  {
    id: 'fr-nasal',
    token: 'AN · EN · ON · IN',
    titleAr: 'الأصوات الأنفية الفرنسية',
    soundAr: 'هواء خفيف من الأنف دون نطق n/m',
    ruleAr: 'عندما يأتي حرف متحرك وبعده n أو m في آخر المقطع، يُخرَج الصوت من الأنف برفق دون إغلاق اللسان على حرف النون (مثل bon، matin، enfant).',
    examples: [
      { word: 'bonjour', pronAr: 'بُونْجُور (أنفية)', meaningAr: 'مرحباً' },
      { word: 'matin', pronAr: 'مَاتَان (أنفية)', meaningAr: 'صباح' },
    ],
  },
  {
    id: 'fr-silent-end',
    token: 'الحروف الصامتة آخر الكلمة',
    titleAr: 'متى يصمت آخر حرف في الكلمة؟',
    soundAr: 'قاعدة CaReFuL',
    ruleAr: 'الحروف (C, R, F, L) تُنطق غالباً في نهاية الكلمة (مثل bonjour, actif). أما باقي الحروف الساكنة (s, t, d, p, x, z) فتصمت غالباً (مثل salut, grand, temps).',
    examples: [
      { word: 'petit', pronAr: 'بِتِي (t صامت)', meaningAr: 'صغير' },
      { word: 'beaucoup', pronAr: 'بُوكُو (p صامت)', meaningAr: 'كثيراً' },
    ],
  },
];

export const EN_VS_FR_TRAPS = [
  { letter: 'CH', en: 'يُنطق «تش» (chair)', es: 'يُنطق «ش» دائماً (chambre = شامبر)' },
  { letter: 'H', en: 'يُنطق «هـ» (hello)', es: 'صامت تماماً لا يُنطق (hôtel = أوتيل)' },
  { letter: 'R', en: 'ر ناعمة بطرف اللسان', es: 'ر حلقية خفيفة قريبة من «غ» ناعمة' },
  { letter: 'OI', en: 'يُنطق «أوي» (oil)', es: 'يُنطق «وا» دائماً (soir = سوار)' },
  { letter: 'GN', en: 'يُنطق «غ + ن» أو صامت', es: 'يُنطق «ني» مثل «دنيا» (montagne)' },
  { letter: 'E/S/T/D آخر الكلمة', en: 'غالباً تُنطق (s, t, d)', es: 'غالباً صامتة (petit, grand, temps)' },
  { letter: 'U', en: 'أَ / يو (up, use)', es: 'أو رفيعة مضمومة الشفتين (rue, salut)' },
];

export const FRENCH_SAMPLE_SPELLING_WORDS = [
  'bonjour',
  'merci',
  'français',
  'maison',
  'chambre',
  'café',
  'sœur',
  'eau',
  'montagne',
  'bonsoir',
  'aujourd’hui',
  'écrire',
];

const FRENCH_LETTER_MAP = new Map<string, SpanishLetterInfo>(
  FRENCH_ALPHABET.map((entry) => [entry.letter, entry])
);

const FR_ACCENT_BASE: Record<string, { base: string; nameAr: string; tipAr: string }> = {
  é: { base: 'e', nameAr: 'é (إيه مغلقة)', tipAr: 'علامة accent aigu: تجعل الحرف يُنطق «إيه» واضحة ومغلقة مثل café.' },
  è: { base: 'e', nameAr: 'è (إيه مفتوحة)', tipAr: 'علامة accent grave: تجعل الحرف يُنطق «إيه» مفتوحة أطول مثل mère.' },
  ê: { base: 'e', nameAr: 'ê (إيه ممدودة)', tipAr: 'علامة accent circonflexe: تُفتح وتُمد قليلاً مثل fenêtre.' },
  ë: { base: 'e', nameAr: 'ë (فصل متحركين)', tipAr: 'النقطتان تفصلان نطق هذا الحرف عن الحرف المتحرك الذي قبله.' },
  à: { base: 'a', nameAr: 'à (آ)', tipAr: 'نفس صوت A لكن تميّز معنى الكلمة في الكتابة (à = إلى / في، a = لديه).' },
  â: { base: 'a', nameAr: 'â (آ ممدودة)', tipAr: 'صوت A مفتوح أعمق قليلاً.' },
  î: { base: 'i', nameAr: 'î (إي)', tipAr: 'علامة التمييز على حرف i؛ نفس صوت «إي» الصافية.' },
  ï: { base: 'i', nameAr: 'ï (إي مستقلة)', tipAr: 'يُنطق منفصلاً عما قبله بصوت «إي».' },
  ô: { base: 'o', nameAr: 'ô (أو مضمومة)', tipAr: 'صوت O مضموم وواضح مثل hôtel.' },
  ù: { base: 'u', nameAr: 'ù (أو رفيعة)', tipAr: 'تميّز كلمة où (أين) عن ou (أو) في الكتابة فقط.' },
  û: { base: 'u', nameAr: 'û (أو رفيعة)', tipAr: 'نفس صوت حرف U الفرنسي الرفيع المضموم.' },
  ç: { base: 'c', nameAr: 'ç (سيه بذيل)', tipAr: 'la cédille: تجعل حرف C يُنطق «س» دائماً قبل a أو o أو u مثل français.' },
  œ: { base: 'o', nameAr: 'œ (أوه مدمجة)', tipAr: 'حرفان مدمجان يُنطقان مثل «أُو/إيه» مضمومة بين شفتين مستديرتين كما في sœur.' },
};

export function analyzeFrenchWordSpelling(rawWord: string): SpellingUnit[] {
  const word = rawWord.trim();
  const units: SpellingUnit[] = [];
  let i = 0;

  while (i < word.length) {
    const ch = word[i];
    const lower = ch.toLowerCase();
    const nextLower = (word[i + 1] || '').toLowerCase();
    const next2Lower = (word[i + 2] || '').toLowerCase();

    if (ch === ' ') {
      i += 1;
      continue;
    }

    if (/[’'¿?¡!.,()-]/.test(ch)) {
      units.push({
        token: ch,
        name: ch === '’' || ch === "'" ? 'فاصلة حذف (apostrophe)' : 'علامة ترقيم',
        soundAr: 'وصل',
        tipAr:
          ch === '’' || ch === "'"
            ? 'تُستخدم في الفرنسية عند التقاء حرفين متحركين مثل j’ai و l’école.'
            : 'علامة ترقيم توضح نبرة الجملة.',
        isSpecial: ch === '’' || ch === "'",
        speakText: '',
      });
      i += 1;
      continue;
    }

    // 3-letter trigraph eau
    if (lower === 'e' && nextLower === 'a' && next2Lower === 'u') {
      units.push({
        token: word.slice(i, i + 3),
        name: 'EAU (أو صافية)',
        soundAr: 'أو',
        tipAr: 'الثلاثة أحرف (e+a+u) تُنطق معاً بصوت واحد فقط هو «أو» (مثل eau، beaucoup).',
        isSpecial: true,
        speakText: 'eau',
      });
      i += 3;
      continue;
    }

    // French 2-letter digraphs
    if (lower === 'c' && nextLower === 'h') {
      units.push({
        token: word.slice(i, i + 2),
        name: 'CH (ش)',
        soundAr: 'ش',
        tipAr: 'في الفرنسية تُنطق ch مثل حرف الشين العربية دائماً (chambre = شامبر).',
        isSpecial: true,
        speakText: 'che',
      });
      i += 2;
      continue;
    }
    if (lower === 'p' && nextLower === 'h') {
      units.push({
        token: word.slice(i, i + 2),
        name: 'PH (ف)',
        soundAr: 'ف',
        tipAr: 'تُنطق مثل حرف الفاء (photo، phrase).',
        isSpecial: true,
        speakText: 'f',
      });
      i += 2;
      continue;
    }
    if (lower === 'g' && nextLower === 'n') {
      units.push({
        token: word.slice(i, i + 2),
        name: 'GN (ني)',
        soundAr: 'ني',
        tipAr: 'تُنطق مثل «ني» في كلمة «دنيا» (montagne = مونتانْي).',
        isSpecial: true,
        speakText: 'gn',
      });
      i += 2;
      continue;
    }
    if (lower === 'o' && nextLower === 'i') {
      units.push({
        token: word.slice(i, i + 2),
        name: 'OI (وا)',
        soundAr: 'وا',
        tipAr: 'في الفرنسية تُنطق oi دائماً «وا» (bonsoir = بونْسوار، moi = موا).',
        isSpecial: true,
        speakText: 'oi',
      });
      i += 2;
      continue;
    }
    if (lower === 'o' && nextLower === 'u') {
      units.push({
        token: word.slice(i, i + 2),
        name: 'OU (أو طويلة)',
        soundAr: 'أو',
        tipAr: 'تُنطق «أو» مضمومة واضحة كما في كلمة «نور» (bonjour، nous).',
        isSpecial: true,
        speakText: 'ou',
      });
      i += 2;
      continue;
    }
    if (lower === 'a' && nextLower === 'u') {
      units.push({
        token: word.slice(i, i + 2),
        name: 'AU (أو صافية)',
        soundAr: 'أو',
        tipAr: 'تُنطق «أو» صافية مثل au revoir.',
        isSpecial: true,
        speakText: 'au',
      });
      i += 2;
      continue;
    }
    if (lower === 'q' && nextLower === 'u') {
      units.push({
        token: word.slice(i, i + 2),
        name: 'QU (ك)',
        soundAr: 'ك',
        tipAr: 'حرف u بعد q صامت دائماً؛ تُنطق التركيبة (ك) فقط.',
        isSpecial: true,
        speakText: 'qu',
      });
      i += 2;
      continue;
    }

    // Accented & ligature chars
    const acc = FR_ACCENT_BASE[lower];
    if (acc) {
      units.push({
        token: ch,
        name: acc.nameAr,
        soundAr: lower === 'ç' ? 'س' : lower === 'é' || lower === 'è' || lower === 'ê' ? 'إيه' : lower === 'œ' ? 'أو/إيه' : FRENCH_LETTER_MAP.get(acc.base)?.shortSoundAr || ch,
        tipAr: acc.tipAr,
        isSpecial: true,
        speakText: ch,
      });
      i += 1;
      continue;
    }

    const info = FRENCH_LETTER_MAP.get(lower);
    if (info) {
      const isLast = i === word.length - 1;
      let contextSound = info.shortSoundAr;
      let contextTip = info.ruleAr;

      if (lower === 'h') {
        contextSound = 'صامت';
        contextTip = 'حرف H يُكتب ولا يُنطق وحده في الفرنسية أبداً.';
      } else if (isLast && ['s', 't', 'd', 'p', 'x', 'z'].includes(lower) && word.length > 2) {
        contextSound = 'صامت غالباً';
        contextTip = `في الفرنسية الحرف (${ch}) في نهاية الكلمة غالباً لا يُنطق.`;
      } else if (isLast && lower === 'e' && word.length > 2) {
        contextSound = 'صامت غالباً';
        contextTip = 'حرف e بدون علامة في آخر الكلمة غالباً لا يُنطق، بل يجعل الحرف قبله مسموعاً.';
      } else if (lower === 'c') {
        if (['e', 'i', 'y', 'é', 'è', 'ê'].includes(nextLower)) {
          contextSound = 'س';
          contextTip = 'يتبعه e أو i أو y، لذلك يُنطق (س).';
        } else {
          contextSound = 'ك';
          contextTip = 'لا يتبعه e/i/y، لذلك يُنطق (ك).';
        }
      } else if (lower === 'g') {
        if (['e', 'i', 'y', 'é', 'è', 'ê'].includes(nextLower)) {
          contextSound = 'ج ناعمة';
          contextTip = 'يتبعه e أو i أو y، لذلك يُنطق (ج) فرنسية ناعمة.';
        } else {
          contextSound = 'غ / ج مصرية';
          contextTip = 'يتبعه حرف آخر، لذلك يُنطق (غ / ج مصرية).';
        }
      }

      units.push({
        token: ch,
        name: `${info.nameEs} (${info.nameAr})`,
        soundAr: contextSound,
        tipAr: contextTip,
        isSpecial: info.category === 'special' || info.category === 'vowel',
        speakText: info.nameEs,
      });
      i += 1;
      continue;
    }

    units.push({
      token: ch,
      name: ch,
      soundAr: ch,
      tipAr: 'حرف أو رمز خاص.',
      isSpecial: false,
      speakText: ch,
    });
    i += 1;
  }

  return units;
}

export function estimateFrenchPronunciationAr(rawWord: string): string {
  const w = rawWord.trim().toLowerCase();
  if (!w) return '';
  let out = '';
  let i = 0;

  while (i < w.length) {
    const ch = w[i];
    const next = w[i + 1] || '';
    const next2 = w[i + 2] || '';
    const isLast = i === w.length - 1;

    if (ch === ' ') {
      out += ' ';
      i += 1;
      continue;
    }
    if (ch === '’' || ch === "'") {
      i += 1;
      continue;
    }
    if (ch === 'e' && next === 'a' && next2 === 'u') {
      out += i === 0 ? 'أو' : 'و';
      i += 3;
      continue;
    }
    if (ch === 'c' && next === 'h') {
      out += 'ش';
      i += 2;
      continue;
    }
    if (ch === 'p' && next === 'h') {
      out += 'ف';
      i += 2;
      continue;
    }
    if (ch === 'g' && next === 'n') {
      out += 'ني';
      i += 2;
      continue;
    }
    if (ch === 'o' && next === 'i') {
      out += 'وا';
      i += 2;
      continue;
    }
    if (ch === 'o' && next === 'u') {
      out += i === 0 ? 'أو' : 'و';
      i += 2;
      continue;
    }
    if (ch === 'a' && next === 'u') {
      out += i === 0 ? 'أو' : 'و';
      i += 2;
      continue;
    }
    if (ch === 'a' && next === 'i') {
      out += 'يه';
      i += 2;
      continue;
    }
    if (ch === 'q' && next === 'u') {
      out += 'ك';
      i += 2;
      continue;
    }
    if (ch === 'e' && next === 'r' && isLast) {
      out += 'يه';
      i += 2;
      continue;
    }
    if (ch === 'e' && next === 'z' && isLast) {
      out += 'يه';
      i += 2;
      continue;
    }
    if (isLast && ['s', 't', 'd', 'p', 'x', 'z'].includes(ch) && w.length > 2) {
      i += 1;
      continue;
    }
    if (isLast && ch === 'e' && w.length > 2) {
      i += 1;
      continue;
    }

    switch (ch) {
      case 'a':
      case 'à':
      case 'â':
        out += i === 0 ? 'أَ' : 'ا';
        break;
      case 'e':
        out += i === 0 ? 'إه' : 'ه';
        break;
      case 'é':
      case 'è':
      case 'ê':
      case 'ë':
        out += i === 0 ? 'إيه' : 'يه';
        break;
      case 'i':
      case 'î':
      case 'ï':
        out += i === 0 ? 'إي' : 'ي';
        break;
      case 'o':
      case 'ô':
      case 'œ':
        out += i === 0 ? 'أو' : 'و';
        break;
      case 'u':
      case 'ù':
      case 'û':
        out += i === 0 ? 'أو' : 'و';
        break;
      case 'h':
        break;
      case 'ç':
        out += 'س';
        break;
      case 'c':
        out += ['e', 'i', 'y', 'é', 'è', 'ê'].includes(next) ? 'س' : 'ك';
        break;
      case 'g':
        out += ['e', 'i', 'y', 'é', 'è', 'ê'].includes(next) ? 'ج' : 'غ';
        break;
      case 'j':
        out += 'ج';
        break;
      case 'b':
        out += 'ب';
        break;
      case 'd':
        out += 'د';
        break;
      case 'f':
        out += 'ف';
        break;
      case 'k':
        out += 'ك';
        break;
      case 'l':
        out += 'ل';
        break;
      case 'm':
        out += 'م';
        break;
      case 'n':
        out += 'ن';
        break;
      case 'p':
        out += 'ب';
        break;
      case 'r':
        out += 'ر';
        break;
      case 's':
        out += 'س';
        break;
      case 't':
        out += 'ت';
        break;
      case 'v':
        out += 'ڤ';
        break;
      case 'w':
        out += 'و';
        break;
      case 'x':
        out += 'كس';
        break;
      case 'y':
        out += 'ي';
        break;
      case 'z':
        out += 'ز';
        break;
      default:
        break;
    }
    i += 1;
  }

  return out;
}
