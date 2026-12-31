import type { LearningLanguage } from '../types';
import { analyzeFrenchWordSpelling } from './frenchAlphabet';

export type SpanishLetterCategory = 'vowel' | 'special' | 'standard';

export interface SpanishLetterInfo {
  letter: string;
  display: string;
  nameEs: string;
  nameAr: string;
  category: SpanishLetterCategory;
  soundAr: string;
  shortSoundAr: string;
  ipa: string;
  ruleAr: string;
  englishDiffAr?: string;
  exampleWord: string;
  examplePronAr: string;
  exampleMeaningAr: string;
}

export interface SpanishRuleCard {
  id: string;
  token: string;
  titleAr: string;
  soundAr: string;
  ruleAr: string;
  examples: Array<{ word: string; pronAr: string; meaningAr: string }>;
}

export interface SpellingUnit {
  token: string;
  name: string;
  soundAr: string;
  tipAr: string;
  isSpecial: boolean;
  speakText: string;
}

export const SPANISH_ALPHABET: SpanishLetterInfo[] = [
  {
    letter: 'a',
    display: 'Aa',
    nameEs: 'a',
    nameAr: 'آ',
    category: 'vowel',
    soundAr: 'أَ / آ مفتوحة ثابتة (مثل الفتحة أو الألف الخفيفة)',
    shortSoundAr: 'آ',
    ipa: '/a/',
    ruleAr: 'حرف متحرك صوته ثابت في كل الكلمات الإسبانية لا يتغير أبداً، مثل «آ» في كلمة «باب».',
    englishDiffAr: 'في الإنجليزية يتغير صوت A حسب الكلمة، أما في الإسبانية فصوته واحد دائماً.',
    exampleWord: 'agua',
    examplePronAr: 'أَغْوَا',
    exampleMeaningAr: 'ماء',
  },
  {
    letter: 'b',
    display: 'Bb',
    nameEs: 'be',
    nameAr: 'بيه',
    category: 'standard',
    soundAr: 'ب (باء واضحة في البداية، أو أخف بين حرفين متحركين)',
    shortSoundAr: 'ب',
    ipa: '/b ~ β/',
    ruleAr: 'في أول الكلمة أو بعد m/n يُنطق ب واضحة، وبين حرفين متحركين يُنطق بخفة. صوته في الإسبانية يطابق حرف V تماماً.',
    exampleWord: 'bueno',
    examplePronAr: 'بْوِينُو',
    exampleMeaningAr: 'جيد',
  },
  {
    letter: 'c',
    display: 'Cc',
    nameEs: 'ce',
    nameAr: 'ثيه / سيه',
    category: 'special',
    soundAr: 'س/ث قبل (e, i) — وك قبل (a, o, u)',
    shortSoundAr: 'س / ك',
    ipa: '/k/ أو /θ~s/',
    ruleAr: 'إذا جاء بعده a أو o أو u يُنطق (ك) مثل casa. وإذا جاء بعده e أو i يُنطق (س) في أمريكا اللاتينية أو (ث) في إسبانيا مثل ciudad.',
    englishDiffAr: 'تشبه قاعدة الإنجليزية كثيراً (cat = ك، city = س).',
    exampleWord: 'casa',
    examplePronAr: 'كَاسَا',
    exampleMeaningAr: 'منزل',
  },
  {
    letter: 'd',
    display: 'Dd',
    nameEs: 'de',
    nameAr: 'ديه',
    category: 'standard',
    soundAr: 'د واضحة، وأحياناً قريبة من ذ الخفيفة بين المتحركين',
    shortSoundAr: 'د',
    ipa: '/d ~ ð/',
    ruleAr: 'في بداية الكلمة يُنطق (د) صريحة. وفي وسط الكلمة أو نهايتها يلين قليلاً ليقترب من (ذ) ناعمة.',
    exampleWord: 'día',
    examplePronAr: 'دِيَا',
    exampleMeaningAr: 'يوم',
  },
  {
    letter: 'e',
    display: 'Ee',
    nameEs: 'e',
    nameAr: 'إيه',
    category: 'vowel',
    soundAr: 'إيه قصيرة واضحة (مثل الياء المائلة للفتح في «بيت»)',
    shortSoundAr: 'إيه',
    ipa: '/e/',
    ruleAr: 'حرف متحرك ثابت يُنطق دائماً بوضوح حتى في نهاية الكلمة؛ لا يوجد في الإسبانية «E صامتة» في آخر الكلمات.',
    englishDiffAr: 'على عكس الإنجليزية، حرف e في آخر الكلمة مثل nombre يُنطق ولا يُحذف.',
    exampleWord: 'escuela',
    examplePronAr: 'إِسْكْوِيلَا',
    exampleMeaningAr: 'مدرسة',
  },
  {
    letter: 'f',
    display: 'Ff',
    nameEs: 'efe',
    nameAr: 'إيفيه',
    category: 'standard',
    soundAr: 'ف واضحة دائماً',
    shortSoundAr: 'ف',
    ipa: '/f/',
    ruleAr: 'نطقه مطابق لحرف الفاء في العربية، ولا توجد له حالات شاذة.',
    exampleWord: 'familia',
    examplePronAr: 'فَامِيلْيَا',
    exampleMeaningAr: 'عائلة',
  },
  {
    letter: 'g',
    display: 'Gg',
    nameEs: 'ge',
    nameAr: 'خيه',
    category: 'special',
    soundAr: 'خ قبل (e, i) — وغ/ج مصرية قبل (a, o, u)',
    shortSoundAr: 'خ / غ',
    ipa: '/ɡ/ أو /x/',
    ruleAr: 'قبل (a, o, u) يُنطق (غ / ج مصرية) مثل gato. وقبل (e, i) يُنطق (خ) مثل gente. ولجعله (غ) قبل e/i نضيف حرف u صامت: guitarra.',
    englishDiffAr: 'في الإسبانية ge/gi تُنطق (خيه/خي) وليس (جي) كما في الإنجليزية!',
    exampleWord: 'gente',
    examplePronAr: 'خِينْتِه',
    exampleMeaningAr: 'الناس',
  },
  {
    letter: 'h',
    display: 'Hh',
    nameEs: 'hache',
    nameAr: 'آتشي',
    category: 'special',
    soundAr: 'صامت لا يُنطق أبداً',
    shortSoundAr: 'صامت',
    ipa: '∅',
    ruleAr: 'حرف H يُكتب في الكلمة لكنه لا يُنطق إطلاقاً في الإسبانية! تنطق الحرف المتحرك الذي بعده مباشرةً. فقط في تركيبة ch يصبح (تش).',
    englishDiffAr: 'لا تنطقه «هـ» مثل الإنجليزية! كلمة hola تُنطق «أولا» وليس «هولا».',
    exampleWord: 'hola',
    examplePronAr: 'أُولَا',
    exampleMeaningAr: 'مرحباً',
  },
  {
    letter: 'i',
    display: 'Ii',
    nameEs: 'i',
    nameAr: 'إي',
    category: 'vowel',
    soundAr: 'إي صافية (مثل الكسرة الطويلة)',
    shortSoundAr: 'إي',
    ipa: '/i/',
    ruleAr: 'حرف متحرك ثابت يُنطق دائماً (إي) صافية مثل كلمة «دين». لا يتحول إلى (آي) أبداً.',
    englishDiffAr: 'في الإنجليزية قد يُنطق (آي)، أما في الإسبانية فدائماً (إي).',
    exampleWord: 'idioma',
    examplePronAr: 'إِيدْيُومَا',
    exampleMeaningAr: 'لغة',
  },
  {
    letter: 'j',
    display: 'Jj',
    nameEs: 'jota',
    nameAr: 'خوتا',
    category: 'special',
    soundAr: 'خ عربية واضحة دائماً',
    shortSoundAr: 'خ',
    ipa: '/x/',
    ruleAr: 'أسهل حرف لمتحدثي العربية! يُنطق دائماً مثل حرف الخاء العربية الواضحة، سواء جاء مع a أو e أو i أو o أو u.',
    englishDiffAr: 'لا تنطقه «ج» مثل الإنجليزية! كلمة trabajo تُنطق «تراباخار».',
    exampleWord: 'trabajo',
    examplePronAr: 'تْرَابَاخُو',
    exampleMeaningAr: 'عمل',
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
    ruleAr: 'حرف نادر في الإسبانية ويظهر غالباً في الكلمات الدخيلة مثل kilo و kilómetro.',
    exampleWord: 'kilo',
    examplePronAr: 'كِيلُو',
    exampleMeaningAr: 'كيلو',
  },
  {
    letter: 'l',
    display: 'Ll',
    nameEs: 'ele',
    nameAr: 'إيليه',
    category: 'standard',
    soundAr: 'ل خفيفة وواضحة',
    shortSoundAr: 'ل',
    ipa: '/l/',
    ruleAr: 'يُنطق (ل) ناعمة. وانتبه: عندما يتكرر مرتين (ll) يصبح تركيبة خاصة تُنطق غالباً مثل (ي).',
    exampleWord: 'libro',
    examplePronAr: 'لِيبْرُو',
    exampleMeaningAr: 'كتاب',
  },
  {
    letter: 'm',
    display: 'Mm',
    nameEs: 'eme',
    nameAr: 'إيميه',
    category: 'standard',
    soundAr: 'م واضحة',
    shortSoundAr: 'م',
    ipa: '/m/',
    ruleAr: 'مطابق تماماً لحرف الميم في العربية.',
    exampleWord: 'madre',
    examplePronAr: 'مَادْرِه',
    exampleMeaningAr: 'أم',
  },
  {
    letter: 'n',
    display: 'Nn',
    nameEs: 'ene',
    nameAr: 'إينيه',
    category: 'standard',
    soundAr: 'ن واضحة',
    shortSoundAr: 'ن',
    ipa: '/n/',
    ruleAr: 'مطابق تماماً لحرف النون في العربية. لكن انتبه للفرق بينه وبين الحرف المستقل ñ الذي فوقه موجة.',
    exampleWord: 'noche',
    examplePronAr: 'نُوتْشِه',
    exampleMeaningAr: 'ليل',
  },
  {
    letter: 'ñ',
    display: 'Ññ',
    nameEs: 'eñe',
    nameAr: 'إيني',
    category: 'special',
    soundAr: 'ني (مثل «ني» في كلمة دنيا / بنية)',
    shortSoundAr: 'ني',
    ipa: '/ɲ/',
    ruleAr: 'الحرف المميز للغة الإسبانية! وهو حرف مستقل وليس مجرد n. يُنطق (ن + ي) مدمجتين بسرعة مثل «دنيا»، ويغيّر معنى الكلمة كلياً (ano ≠ año).',
    englishDiffAr: 'غير موجود في الإنجليزية؛ يشبه صوت ny في كلمة canyon.',
    exampleWord: 'mañana',
    examplePronAr: 'مَانْيَانَا',
    exampleMeaningAr: 'غداً / صباحاً',
  },
  {
    letter: 'o',
    display: 'Oo',
    nameEs: 'o',
    nameAr: 'أو',
    category: 'vowel',
    soundAr: 'أو مضمومة ثابتة وقصيرة',
    shortSoundAr: 'أو',
    ipa: '/o/',
    ruleAr: 'حرف متحرك صوته ثابت في جميع الكلمات، مضموم وواضح ومستدير الشفتين قليلاً.',
    exampleWord: 'ojo',
    examplePronAr: 'أُوخُو',
    exampleMeaningAr: 'عين',
  },
  {
    letter: 'p',
    display: 'Pp',
    nameEs: 'pe',
    nameAr: 'بيه',
    category: 'standard',
    soundAr: 'ب مهموسة (أقرب لـ p خفيفة بدون نفخ هواء قوي)',
    shortSoundAr: 'پ خفيفة',
    ipa: '/p/',
    ruleAr: 'تُنطق بإطباق الشفتين وإطلاق الصوت بهدوء بدون نفخة الهواء القوية الموجودة في الإنجليزية.',
    englishDiffAr: 'أخف هواءً من P الإنجليزية.',
    exampleWord: 'padre',
    examplePronAr: 'پَادْرِه',
    exampleMeaningAr: 'أب',
  },
  {
    letter: 'q',
    display: 'Qq',
    nameEs: 'cu',
    nameAr: 'كو',
    category: 'special',
    soundAr: 'ك (يأتي دائماً في تركيبة que / qui)',
    shortSoundAr: 'ك',
    ipa: '/k/',
    ruleAr: 'لا يظهر حرف q وحده أبداً؛ يتبعه دائماً حرف u صامت ثم e أو i، وتُنطق التركيبة (كيه / كي) مثل queso و aquí.',
    englishDiffAr: 'لا يُنطق (كوو) مثل الإنجليزية في queen — حرف u بعده صامت دائماً!',
    exampleWord: 'queso',
    examplePronAr: 'كِيسُو',
    exampleMeaningAr: 'جبن',
  },
  {
    letter: 'r',
    display: 'Rr',
    nameEs: 'ere',
    nameAr: 'إيريه',
    category: 'special',
    soundAr: 'ر خفيفة في الوسط — أو ر مشددة مكررة في البداية/مع rr',
    shortSoundAr: 'ر / رّ',
    ipa: '/ɾ/ أو /r/',
    ruleAr: 'في وسط الكلمة تُنطق (ر) خفيفة بلمسة واحدة للسان (pero = لكن). أما في بداية الكلمة أو عند كتابتها (rr) فتُنطق راءً مكررة مشددة (perro = كلب).',
    exampleWord: 'rápido',
    examplePronAr: 'رَّابِيدُو',
    exampleMeaningAr: 'سريع',
  },
  {
    letter: 's',
    display: 'Ss',
    nameEs: 'ese',
    nameAr: 'إيسيه',
    category: 'standard',
    soundAr: 'س صافية دائماً',
    shortSoundAr: 'س',
    ipa: '/s/',
    ruleAr: 'حرف السين الواضحة دائماً، ولا يتحول إلى (ز) مثل بعض الكلمات الإنجليزية.',
    exampleWord: 'sol',
    examplePronAr: 'سُول',
    exampleMeaningAr: 'شمس',
  },
  {
    letter: 't',
    display: 'Tt',
    nameEs: 'te',
    nameAr: 'تيه',
    category: 'standard',
    soundAr: 'ت واضحة وناعمة',
    shortSoundAr: 'ت',
    ipa: '/t/',
    ruleAr: 'يُنطق بلمس طرف اللسان خلف الأسنان العلوية، تماماً مثل التاء العربية الناعمة.',
    exampleWord: 'tiempo',
    examplePronAr: 'تْيِيمْبُو',
    exampleMeaningAr: 'وقت / طقس',
  },
  {
    letter: 'u',
    display: 'Uu',
    nameEs: 'u',
    nameAr: 'أو (مضمومة قوية)',
    category: 'vowel',
    soundAr: 'أو طويلة واضحة (إلا بعد q أو g قبل e/i فتصمت)',
    shortSoundAr: 'أو / و',
    ipa: '/u/',
    ruleAr: 'حرف متحرك ثابت صوته (و/أو) مثل كلمة «نور». يصمت فقط في تركيبات (que, qui, gue, gui) ما لم توضع عليه نقطتان (ü).',
    exampleWord: 'uno',
    examplePronAr: 'أُونُو',
    exampleMeaningAr: 'واحد',
  },
  {
    letter: 'v',
    display: 'Vv',
    nameEs: 'uve',
    nameAr: 'أوفيه',
    category: 'special',
    soundAr: 'يُنطق مثل حرف B (ب / باء خفيفة)',
    shortSoundAr: 'ب (مثل B)',
    ipa: '/b ~ β/',
    ruleAr: 'في الإسبانية القياسية لا يوجد فرق بين صوت B و صوت V! في بداية الكلمة يُنطق (ب) واضحة وفي الوسط (ب/ڤ) خفيفة جداً.',
    englishDiffAr: 'مختلف عن الإنجليزية! كلمة vivir تُقارب «بيبير» أكثر من «ڤيڤير».',
    exampleWord: 'vida',
    examplePronAr: 'بِيدَا',
    exampleMeaningAr: 'حياة',
  },
  {
    letter: 'w',
    display: 'Ww',
    nameEs: 'uve doble',
    nameAr: 'أوفيه دوبليه',
    category: 'standard',
    soundAr: 'و (في الكلمات الدخيلة)',
    shortSoundAr: 'و',
    ipa: '/w/',
    ruleAr: 'يُستخدم فقط في الكلمات الأجنبية المستعارة مثل wifi و web.',
    exampleWord: 'wifi',
    examplePronAr: 'وَايْفَاي',
    exampleMeaningAr: 'واي فاي',
  },
  {
    letter: 'x',
    display: 'Xx',
    nameEs: 'equis',
    nameAr: 'إيكيس',
    category: 'special',
    soundAr: 'كس غالباً، أو (خ) في أسماء خاصة مثل México',
    shortSoundAr: 'كس / خ',
    ipa: '/ks/ أو /x/',
    ruleAr: 'في معظم الكلمات يُنطق (كس) مثل examen. وفي أسماء علم تاريخية مثل México يُنطق (خ) = «ميخيكو».',
    exampleWord: 'examen',
    examplePronAr: 'إِكْسَامِين',
    exampleMeaningAr: 'امتحان',
  },
  {
    letter: 'y',
    display: 'Yy',
    nameEs: 'ye / i griega',
    nameAr: 'ييه / إي غرييغا',
    category: 'special',
    soundAr: 'ي واضحة — وعندما تقف وحدها تعني «و» وتُنطق (إي)',
    shortSoundAr: 'ي / إي',
    ipa: '/ʝ/ أو /i/',
    ruleAr: 'في بداية المقطع تُنطق (ي) قوية (yo = أنا). وعندما تكون كلمة مستقلة (y) تعني «و» وتُنطق (إي) مثل pan y agua.',
    exampleWord: 'yo',
    examplePronAr: 'يُو',
    exampleMeaningAr: 'أنا',
  },
  {
    letter: 'z',
    display: 'Zz',
    nameEs: 'zeta',
    nameAr: 'ثيتا / سيتا',
    category: 'special',
    soundAr: 'س (أمريكا اللاتينية) أو ث (إسبانيا)',
    shortSoundAr: 'س / ث',
    ipa: '/s/ أو /θ/',
    ruleAr: 'لا يُنطق (ز) في الإسبانية أبداً! يُنطق (س) في أمريكا اللاتينية أو (ث) عربية واضحة في إسبانيا.',
    englishDiffAr: 'لا تنطقه «ز» مثل zoo بالإنجليزية! zapato تُنطق «ثاباتو» أو «ساباتو».',
    exampleWord: 'zapato',
    examplePronAr: 'سَابَاتُو / ثَابَاتُو',
    exampleMeaningAr: 'حذاء',
  },
];

export const SPANISH_SPECIAL_RULES: SpanishRuleCard[] = [
  {
    id: 'ch',
    token: 'CH / ch',
    titleAr: 'تركيبة CH',
    soundAr: 'تش (مثل تشاي)',
    ruleAr: 'كلما اجتمع حرف c مع h يُنطقان معاً بصوت (تش) واضح وثابت في كل الكلمات.',
    examples: [
      { word: 'noche', pronAr: 'نُوتْشِه', meaningAr: 'ليل' },
      { word: 'mucho', pronAr: 'مُوتْشُو', meaningAr: 'كثيراً' },
    ],
  },
  {
    id: 'll',
    token: 'LL / ll',
    titleAr: 'اللام المزدوجة LL',
    soundAr: 'ي (ييه واضحة)',
    ruleAr: 'عندما يُكتب حرف L مرتين متتاليتين (ll)، لا يُنطق ل! يُنطق في أغلب الدول العربية-المألوفة مثل (ي) قوية (وفي الأرجنتين ش/ج).',
    examples: [
      { word: 'lluvia', pronAr: 'يُوڤْيَا', meaningAr: 'مطر' },
      { word: 'calle', pronAr: 'كَايِه', meaningAr: 'شارع' },
    ],
  },
  {
    id: 'rr',
    token: 'RR / rr',
    titleAr: 'الراء المشددة RR',
    soundAr: 'رّ مكررة ومشددة',
    ruleAr: 'يفرّق الحرف المزدوج (rr) بين معانٍ كاملة. ر واحدة في الوسط خفيفة، واثنتان تُنطقان بتكرار واضح للسان.',
    examples: [
      { word: 'perro', pronAr: 'بِيرُّو', meaningAr: 'كلب' },
      { word: 'pero', pronAr: 'بِيرُو', meaningAr: 'لكن' },
    ],
  },
  {
    id: 'qu',
    token: 'QUE / QUI',
    titleAr: 'تركيبة QUE و QUI',
    soundAr: 'كيه / كي (u صامت)',
    ruleAr: 'تُكتب لتمثيل صوت (ك) قبل حرفي e و i. احرص على إسكات حرف u تماماً أثناء القراءة.',
    examples: [
      { word: 'queso', pronAr: 'كِيسُو', meaningAr: 'جبن' },
      { word: 'aquí', pronAr: 'أَكِي', meaningAr: 'هنا' },
    ],
  },
  {
    id: 'gu',
    token: 'GUE / GUI / GÜE',
    titleAr: 'تركيبة GUE و GÜE',
    soundAr: 'غيه / غي — وغْويه مع النقطتين',
    ruleAr: 'حرف u يكون صامتاً في (gue/gui) لإبقاء صوت g مثل (غ/ج مصرية). وإذا وضعنا نقطتين (ü) يصبح حرف u منطوقاً (و).',
    examples: [
      { word: 'guitarra', pronAr: 'غِيتَارَّا', meaningAr: 'غيتار' },
      { word: 'pingüino', pronAr: 'بِينْغْوِينُو', meaningAr: 'بطريق' },
    ],
  },
  {
    id: 'tilde',
    token: 'á · é · í · ó · ú',
    titleAr: 'علامة التشديد الصوتي (la tilde)',
    soundAr: 'نبرة أقوى على هذا المقطع',
    ruleAr: 'الشرطة المائلة فوق الحرف المتحرك تخبرك أي مقطع تشدّد صوتك عليه عند النطق، وتفرق أحياناً بين الكلمات (sí = نعم، si = إذا).',
    examples: [
      { word: 'café', pronAr: 'كَا-فِيهْ (شدد فِيهْ)', meaningAr: 'قهوة' },
      { word: 'teléfono', pronAr: 'تِه-لِيهْ-فُه-نُو', meaningAr: 'هاتف' },
    ],
  },
  {
    id: 'stress',
    token: 'قواعد التشديد',
    titleAr: 'أين يكون التشديد بدون علامة؟',
    soundAr: 'آخر مقطع أو ما قبل الأخير',
    ruleAr: 'إذا انتهت الكلمة بحرف متحرك أو n أو s شدّد المقطع قبل الأخير (ca-sa). وإذا انتهت بأي حرف ساكن آخر شدّد المقطع الأخير (ha-blar).',
    examples: [
      { word: 'amigo', pronAr: 'أَ-مِي-غُو (على مِي)', meaningAr: 'صديق' },
      { word: 'hablar', pronAr: 'أَ-بْلَارْ (على بْلَارْ)', meaningAr: 'يتحدث' },
    ],
  },
  {
    id: 'marks',
    token: '¿ ... ? · ¡ ... !',
    titleAr: 'علامات السؤال والتعجب المقلوبة',
    soundAr: 'تنبه القارئ من أول الجملة',
    ruleAr: 'في الكتابة الإسبانية نبدأ السؤال بعلامة (¿) مقلوبة وننهيه بـ (?). وكذلك التعجب نبدؤه بـ (¡) وننهيه بـ (!).',
    examples: [
      { word: '¿Cómo estás?', pronAr: 'كُومُو إِسْتَاس؟', meaningAr: 'كيف حالك؟' },
      { word: '¡Gracias!', pronAr: 'غْرَاثْيَاس!', meaningAr: 'شكراً!' },
    ],
  },
];

export const EN_VS_ES_TRAPS = [
  { letter: 'H', en: 'يُنطق «هـ» (hello)', es: 'صامت تماماً لا يُنطق (hola = أولا)' },
  { letter: 'J', en: 'يُنطق «ج» (job)', es: 'يُنطق «خ» عربية (trabajo = تراباخو)' },
  { letter: 'LL', en: 'يُنطق «ل» (hello)', es: 'يُنطق غالباً «ي» (calle = كايه)' },
  { letter: 'Ñ', en: 'غير موجود', es: 'يُنطق «ني» مثل دنيا (año = آنيو)' },
  { letter: 'V', en: 'يُنطق «ڤ» (very)', es: 'يُنطق مثل «B» تقريباً (vida = بيدا)' },
  { letter: 'Z', en: 'يُنطق «ز» (zoo)', es: 'يُنطق «س» أو «ث» (zapato = ساباتو)' },
  { letter: 'G + e/i', en: 'يُنطق «ج» (general)', es: 'يُنطق «خ» (gente = خينتيه)' },
  { letter: 'E آخر الكلمة', en: 'صامت غالباً (name)', es: 'يُنطق دائماً (nombre = نومبريه)' },
];

export const SAMPLE_SPELLING_WORDS = [
  'hola',
  'mañana',
  'español',
  'gracias',
  'trabajo',
  'lluvia',
  'queso',
  'guitarra',
  'ciudad',
  'café',
  'niño',
  'corazón',
];

const ENGLISH_LETTER_META: Record<string, { name: string; soundAr: string; tipAr: string }> = {
  a: { name: 'A (إيه)', soundAr: 'آ / إيه', tipAr: 'يتغير صوته حسب الكلمة بين القصير والطويل.' },
  b: { name: 'B (بي)', soundAr: 'ب', tipAr: 'باء واضحة بدون نفخ هواء قوي.' },
  c: { name: 'C (سي)', soundAr: 'ك / س', tipAr: 'يُنطق (س) قبل e/i/y، و(ك) في باقي الحالات.' },
  d: { name: 'D (دي)', soundAr: 'د', tipAr: 'دال واضحة بطرف اللسان.' },
  e: { name: 'E (إي)', soundAr: 'إي / صامت آخر الكلمة', tipAr: 'غالباً يصمت في آخر الكلمة مثل name و time.' },
  f: { name: 'F (إف)', soundAr: 'ف', tipAr: 'فاء واضحة.' },
  g: { name: 'G (جي)', soundAr: 'غ/ج مصرية / ج', tipAr: 'غالباً (ج مصرية) قبل a/o/u، وأحياناً (ج) قبل e/i.' },
  h: { name: 'H (إتش)', soundAr: 'هـ', tipAr: 'هاء واضحة في بداية أغلب الكلمات، ويصمت أحياناً.' },
  i: { name: 'I (آي)', soundAr: 'إي / آي', tipAr: 'قصير مثل sit، أو طويل (آي) مثل time.' },
  j: { name: 'J (جيه)', soundAr: 'ج معطشة', tipAr: 'مثل ج في job و jump.' },
  k: { name: 'K (كيه)', soundAr: 'ك', tipAr: 'كاف واضحة (ويصمت قبل n مثل know).' },
  l: { name: 'L (إل)', soundAr: 'ل', tipAr: 'لام واضحة.' },
  m: { name: 'M (إم)', soundAr: 'م', tipAr: 'ميم واضحة.' },
  n: { name: 'N (إن)', soundAr: 'ن', tipAr: 'نون واضحة.' },
  o: { name: 'O (أو)', soundAr: 'أو / أَ', tipAr: 'صوته يتنوع بين المضموم والقصير.' },
  p: { name: 'P (پي)', soundAr: 'پ مع هواء', tipAr: 'أخرج معها نفخة هواء خفيفة للتفريق عن B.' },
  q: { name: 'Q (كيو)', soundAr: 'كو', tipAr: 'يأتي معه u غالباً ويُنطق (كو) مثل question.' },
  r: { name: 'R (آر)', soundAr: 'ر ناعمة', tipAr: 'ارفع طرف اللسان دون تكرير أو ملامسة سقف الفم.' },
  s: { name: 'S (إس)', soundAr: 'س / ز', tipAr: 'سين واضحة وأحياناً تُنطق (ز) في الجمع.' },
  t: { name: 'T (تي)', soundAr: 'ت', tipAr: 'تاء خفيفة مع نفخة هواء بسيطة.' },
  u: { name: 'U (يو)', soundAr: 'أَ / أو / يو', tipAr: 'يتغير صوته بين الكلمات القصيرة والطويلة.' },
  v: { name: 'V (ڤي)', soundAr: 'ڤ', tipAr: 'لامس الشفة السفلية بالأسنان العلوية مع اهتزاز.' },
  w: { name: 'W (دبليو)', soundAr: 'و', tipAr: 'واو واضحة.' },
  x: { name: 'X (إكس)', soundAr: 'كس', tipAr: 'يُنطق (كس) مثل box.' },
  y: { name: 'Y (واي)', soundAr: 'ي / آي', tipAr: 'ي في البداية و(آي/إي) في نهاية الكلمة.' },
  z: { name: 'Z (زي)', soundAr: 'ز', tipAr: 'زاي واضحة مع اهتزاز.' },
};

const SPANISH_LETTER_MAP = new Map<string, SpanishLetterInfo>(
  SPANISH_ALPHABET.map((entry) => [entry.letter, entry])
);

const ACCENT_BASE: Record<string, string> = {
  á: 'a',
  é: 'e',
  í: 'i',
  ó: 'o',
  ú: 'u',
  ü: 'u',
};

/**
 * Splits a word (Spanish or English) into readable spelling units
 * with each unit's name, Arabic sound guide, and writing/pronunciation rule tip.
 */
export function analyzeWordSpelling(rawWord: string, lang: LearningLanguage): SpellingUnit[] {
  if (lang === 'fr') {
    return analyzeFrenchWordSpelling(rawWord);
  }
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

    if (/[¿?¡!.,'"()-]/.test(ch)) {
      units.push({
        token: ch,
        name: ch === '¿' ? 'علامة استفهام بداية' : ch === '¡' ? 'علامة تعجب بداية' : 'علامة ترقيم',
        soundAr: 'توقف',
        tipAr:
          ch === '¿'
            ? 'في الإسبانية نبدأ السؤال بهذه العلامة المقلوبة.'
            : ch === '¡'
            ? 'في الإسبانية نبدأ التعجب بهذه العلامة المقلوبة.'
            : 'علامة ترقيم توضح نبرة الجملة.',
        isSpecial: ch === '¿' || ch === '¡',
        speakText: '',
      });
      i += 1;
      continue;
    }

    if (lang === 'es') {
      // Check Spanish digraphs first
      if (lower === 'c' && nextLower === 'h') {
        units.push({
          token: word.slice(i, i + 2),
          name: 'CH (تْشيه)',
          soundAr: 'تش',
          tipAr: 'حرفا c+h يُنطقان معاً دائماً مثل «تش» في كلمة «تشاي».',
          isSpecial: true,
          speakText: 'che',
        });
        i += 2;
        continue;
      }
      if (lower === 'l' && nextLower === 'l') {
        units.push({
          token: word.slice(i, i + 2),
          name: 'LL (إييه مزدوجة)',
          soundAr: 'ي',
          tipAr: 'حرفا l+l يُنطقان غالباً مثل «ي» واضحة (مثل lluvia = يوڤيا).',
          isSpecial: true,
          speakText: 'elle',
        });
        i += 2;
        continue;
      }
      if (lower === 'r' && nextLower === 'r') {
        units.push({
          token: word.slice(i, i + 2),
          name: 'RR (إيريه مزدوجة)',
          soundAr: 'رّ مشددة',
          tipAr: 'راء مكررة مشددة في وسط الكلمة (مثل perro = كلب).',
          isSpecial: true,
          speakText: 'erre',
        });
        i += 2;
        continue;
      }
      if (lower === 'q' && nextLower === 'u') {
        units.push({
          token: word.slice(i, i + 2),
          name: 'QU (كو + u صامت)',
          soundAr: 'ك',
          tipAr: 'يُكتب qu قبل e/i ويُنطق (ك) فقط؛ حرف u هنا صامت تماماً.',
          isSpecial: true,
          speakText: 'cu',
        });
        i += 2;
        continue;
      }
      if (lower === 'g' && nextLower === 'u' && (next2Lower === 'e' || next2Lower === 'i' || next2Lower === 'é' || next2Lower === 'í')) {
        units.push({
          token: word.slice(i, i + 2),
          name: 'GU (غي + u صامت)',
          soundAr: 'غ / ج مصرية',
          tipAr: 'يُضاف حرف u صامت بعد g قبل e/i حتى تبقى (غ) ولا تتحول إلى (خ).',
          isSpecial: true,
          speakText: 'gue',
        });
        i += 2;
        continue;
      }
      if (lower === 'ü') {
        units.push({
          token: ch,
          name: 'Ü (أو بنقطتين)',
          soundAr: 'و منطوقة',
          tipAr: 'النقطتان تجعلان حرف u يُنطق (و) بدلاً من أن يكون صامتاً بعد g.',
          isSpecial: true,
          speakText: 'u',
        });
        i += 1;
        continue;
      }

      // Accented vowels
      const base = ACCENT_BASE[lower];
      if (base && lower !== 'ü') {
        const meta = SPANISH_LETTER_MAP.get(base);
        units.push({
          token: ch,
          name: `${meta?.nameAr || base} مشددة`,
          soundAr: `${meta?.shortSoundAr || base} مشددة`,
          tipAr: 'علامة التشديد (tilde) تعني أن ترفع صوتك وتضغط على هذا المقطع عند النطق.',
          isSpecial: true,
          speakText: ch,
        });
        i += 1;
        continue;
      }

      const info = SPANISH_LETTER_MAP.get(lower);
      if (info) {
        let contextSound = info.shortSoundAr;
        let contextTip = info.ruleAr;
        if (lower === 'c') {
          if (['e', 'i', 'é', 'í'].includes(nextLower)) {
            contextSound = 'س / ث';
            contextTip = 'هنا يتبعه e أو i، لذلك يُنطق (س) في أمريكا اللاتينية أو (ث) في إسبانيا.';
          } else {
            contextSound = 'ك';
            contextTip = 'هنا لا يتبعه e أو i، لذلك يُنطق (ك) واضحة.';
          }
        } else if (lower === 'g') {
          if (['e', 'i', 'é', 'í'].includes(nextLower)) {
            contextSound = 'خ';
            contextTip = 'هنا يتبعه e أو i، لذلك يُنطق (خ) عربية واضحة.';
          } else {
            contextSound = 'غ / ج مصرية';
            contextTip = 'هنا يتبعه حرف آخر، لذلك يُنطق (غ / ج مصرية).';
          }
        } else if (lower === 'r' && i === 0) {
          contextSound = 'رّ مشددة';
          contextTip = 'في بداية الكلمة الإسبانية يُنطق حرف r مشدداً ومكرراً.';
        } else if (lower === 'h') {
          contextSound = 'صامت';
          contextTip = 'حرف H يُكتب ولا يُنطق أبداً في الإسبانية!';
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
    } else {
      // English spelling unit hints
      if (lower === 't' && nextLower === 'h') {
        units.push({
          token: word.slice(i, i + 2),
          name: 'TH',
          soundAr: 'ث / ذ',
          tipAr: 'أخرج طرف اللسان قليلاً بين الأسنان لنطق (ث) أو (ذ).',
          isSpecial: true,
          speakText: 't h',
        });
        i += 2;
        continue;
      }
      if (lower === 's' && nextLower === 'h') {
        units.push({
          token: word.slice(i, i + 2),
          name: 'SH',
          soundAr: 'ش',
          tipAr: 'يُنطقان معاً مثل حرف الشين العربية.',
          isSpecial: true,
          speakText: 's h',
        });
        i += 2;
        continue;
      }
      if (lower === 'c' && nextLower === 'h') {
        units.push({
          token: word.slice(i, i + 2),
          name: 'CH',
          soundAr: 'تش',
          tipAr: 'يُنطقان معاً غالباً مثل (تش) كما في chair.',
          isSpecial: true,
          speakText: 'c h',
        });
        i += 2;
        continue;
      }
      if (lower === 'p' && nextLower === 'h') {
        units.push({
          token: word.slice(i, i + 2),
          name: 'PH',
          soundAr: 'ف',
          tipAr: 'يُنطقان معاً مثل حرف الفاء (مثل phone).',
          isSpecial: true,
          speakText: 'p h',
        });
        i += 2;
        continue;
      }

      const meta = ENGLISH_LETTER_META[lower];
      if (meta) {
        units.push({
          token: ch,
          name: meta.name,
          soundAr: lower === 'e' && i === word.length - 1 && word.length > 2 ? 'صامت غالباً' : meta.soundAr,
          tipAr:
            lower === 'e' && i === word.length - 1 && word.length > 2
              ? 'حرف e في نهاية الكلمات الإنجليزية غالباً يُكتب ولا يُنطق.'
              : meta.tipAr,
          isSpecial: ['a', 'e', 'i', 'o', 'u', 'p', 'v'].includes(lower),
          speakText: lower,
        });
        i += 1;
        continue;
      }
    }

    units.push({
      token: ch,
      name: ch,
      soundAr: ch,
      tipAr: 'رمز أو حرف خاص.',
      isSpecial: false,
      speakText: ch,
    });
    i += 1;
  }

  return units;
}

/**
 * Generates an approximate Arabic phonetic reading for any Spanish word typed by the learner.
 */
export function estimateSpanishPronunciationAr(rawWord: string): string {
  const w = rawWord.trim().toLowerCase();
  if (!w) return '';
  let out = '';
  let i = 0;

  while (i < w.length) {
    const ch = w[i];
    const next = w[i + 1] || '';
    const next2 = w[i + 2] || '';

    if (ch === ' ') {
      out += ' ';
      i += 1;
      continue;
    }
    if (ch === 'c' && next === 'h') {
      out += 'تش';
      i += 2;
      continue;
    }
    if (ch === 'l' && next === 'l') {
      out += 'ي';
      i += 2;
      continue;
    }
    if (ch === 'r' && next === 'r') {
      out += 'رّ';
      i += 2;
      continue;
    }
    if (ch === 'q' && next === 'u') {
      out += 'ك';
      i += 2;
      continue;
    }
    if (ch === 'g' && next === 'u' && (next2 === 'e' || next2 === 'i' || next2 === 'é' || next2 === 'í')) {
      out += 'غ';
      i += 2;
      continue;
    }

    switch (ch) {
      case 'a':
      case 'á':
        out += i === 0 ? 'أَ' : 'ا';
        break;
      case 'e':
      case 'é':
        out += i === 0 ? 'إيه' : 'يه';
        break;
      case 'i':
      case 'í':
        out += i === 0 ? 'إي' : 'ي';
        break;
      case 'o':
      case 'ó':
        out += i === 0 ? 'أو' : 'و';
        break;
      case 'u':
      case 'ú':
      case 'ü':
        out += i === 0 ? 'أو' : 'و';
        break;
      case 'h':
        // silent!
        break;
      case 'j':
        out += 'خ';
        break;
      case 'ñ':
        out += 'ني';
        break;
      case 'c':
        out += ['e', 'i', 'é', 'í'].includes(next) ? 'س' : 'ك';
        break;
      case 'g':
        out += ['e', 'i', 'é', 'í'].includes(next) ? 'خ' : 'غ';
        break;
      case 'z':
        out += 'س';
        break;
      case 'v':
      case 'b':
        out += 'ب';
        break;
      case 'p':
        out += 'پ';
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
      case 'r':
        out += i === 0 ? 'رّ' : 'ر';
        break;
      case 's':
        out += 'س';
        break;
      case 't':
        out += 'ت';
        break;
      case 'w':
        out += 'و';
        break;
      case 'x':
        out += 'كس';
        break;
      case 'y':
        out += w.length === 1 ? 'إي' : 'ي';
        break;
      default:
        break;
    }
    i += 1;
  }

  return out;
}

export interface DictationCheckResult {
  exact: boolean;
  almostWithoutAccents: boolean;
  messageAr: string;
}

function stripAccentsKeepN(s: string): string {
  return s
    .replace(/[áàâ]/g, 'a')
    .replace(/[éèêë]/g, 'e')
    .replace(/[íîï]/g, 'i')
    .replace(/[óô]/g, 'o')
    .replace(/[úùûü]/g, 'u')
    .replace(/ç/g, 'c')
    .replace(/œ/g, 'oe');
}

export function checkDictation(target: string, typed: string): DictationCheckResult {
  const cleanTarget = target.trim().toLowerCase().replace(/\s+/g, ' ');
  const cleanTyped = typed.trim().toLowerCase().replace(/\s+/g, ' ');

  if (!cleanTyped) {
    return {
      exact: false,
      almostWithoutAccents: false,
      messageAr: 'اكتب الكلمة أولاً ثم اضغط فحص الكتابة.',
    };
  }

  if (cleanTarget === cleanTyped) {
    return {
      exact: true,
      almostWithoutAccents: false,
      messageAr: 'ممتاز! كتبت الكلمة بشكل صحيح 100%.',
    };
  }

  if (stripAccentsKeepN(cleanTarget) === stripAccentsKeepN(cleanTyped)) {
    return {
      exact: false,
      almostWithoutAccents: true,
      messageAr: `قريب جداً! الحروف صحيحة لكن انتبه لعلامة التشديد: «${target}».`,
    };
  }

  if (cleanTarget.replace(/ñ/g, 'n') === cleanTyped.replace(/ñ/g, 'n')) {
    return {
      exact: false,
      almostWithoutAccents: true,
      messageAr: `الحروف صحيحة تقريباً، لكن لا تنسَ حرف ñ (إيني): «${target}».`,
    };
  }

  return {
    exact: false,
    almostWithoutAccents: false,
    messageAr: `هناك خطأ بسيط. الكتابة الصحيحة هي «${target}» — جرّب الضغط على الحروف بالأعلى لسماعها.`,
  };
}
