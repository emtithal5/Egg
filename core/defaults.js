// الإعدادات الافتراضية للموقع — جميعها قابلة للتعديل من لوحة تحكم المعلمة.

export const TOOL_KEYS = ['quiz1', 'quiz2', 'practical', 'oral', 'homework'];
export const COURSEWORK_TOTAL = 40;
export const FINAL_EXAM_MAX = 60;

export const DEFAULT_SETTINGS = {
  siteTitle: 'حصاد جهدي',
  siteSubtitle: 'رحلة نحو المئة',
  tagline: 'لكلّ جهدٍ ثمرة، ولكلّ مجتهدةٍ حكاية نجاح',
  schoolName: 'مدرسة زخر للتعليم الأساسي (١–١٢)',
  teacherName: 'أ. إمتثال العطابي',
  subject: 'الأحياء',
  grade: 'الصف الحادي عشر',
  term: 'الفصل الدراسي الأول ٢٠٢٦/٢٠٢٧',
  // توزيع الدرجات مأخوذ من استمارة المتابعة (١٠ + ١٠ + ١٠ + ٥ + ٥ = ٤٠) ويمكن تعديله.
  tools: [
    { key: 'quiz1', label: 'الاختبار القصير الأول', max: 10 },
    { key: 'quiz2', label: 'الاختبار القصير الثاني', max: 10 },
    { key: 'practical', label: 'الاختبار العملي', max: 10 },
    { key: 'oral', label: 'التقويم الشفوي', max: 5 },
    { key: 'homework', label: 'الواجب المنزلي', max: 5 },
  ],
  finalExamMax: FINAL_EXAM_MAX,
  // طرق الوصول: name = البحث بالاسم، link = الرابط الشخصي، both = الاثنان
  accessMode: 'both',
  published: false,
  publishedSections: [],
  closedMessage: 'نتائجكِ قيد الإعداد، ترقّبي إنجازكِ قريبًا 💌',
  inactivitySeconds: 120,
  messageTiers: [
    { min: 40, text: 'ما شاء الله تبارك الرحمن، يا {name}!\nأربعون من أربعين، حصادٌ جميل لجهدٍ عظيم، وإنجاز يليق بطموحكِ وإصراركِ. أسعدتِ قلبي بهذا التميز، وفخورة بكِ حدّ السماء. بقيت لكِ ستون درجة لتكتمل المئة، وأتطلع بشوق إلى رؤية إنجازكِ القادم.' },
    { min: 36, text: 'مبدعتي {name}، أثمر اجتهادكِ تميزًا يستحق الفخر، واقتربتِ كثيرًا من العلامة الكاملة في أعمال الفصل. أمامكِ الآن ستون درجة، فواصلي سعيكِ واجعلي ختام هذا الفصل إنجازًا يليق بكِ. أثق بكِ كثيرًا.' },
    { min: 32, text: 'جميلتي {name}، أرى فيكِ قدرات رائعة، ونتيجتكِ اليوم تعكس جهدًا جميلًا. أمامكِ ستون درجة وفرصة كبيرة لرفع مجموعكِ، فاستثمري وقتكِ، وراجعي بتركيز، وأريني المزيد من تألقكِ.' },
    { min: 28, text: 'عزيزتي {name}، لديكِ من الإمكانات ما يجعلكِ تحققين المزيد. ما زال الجزء الأكبر من درجات المادة بانتظاركِ في الاختبار النهائي. ابدئي من اليوم، ونظّمي مراجعتكِ، وثقي بأن اجتهادكِ سيصنع فرقًا جميلًا.' },
    { min: 20, text: 'غاليتي {name}، أمامكِ فرصة كبيرة لتحسين مجموعكِ في الاختبار النهائي. ابدئي بخطوات صغيرة، وركّزي على الأجزاء التي تحتاج إلى مزيد من الفهم، وتدرّبي على الأسئلة، ولا تترددي في طلب مساعدتي. أنا أؤمن بقدرتكِ على التقدم.' },
    { min: 0, text: 'عزيزتي {name}، درجتكِ اليوم لا تختصر قدراتكِ ولا تحدد مستقبلكِ. ما زالت أمامكِ ستون درجة، وفرصة جديدة لتصنعي إنجازًا تفخرين به. لنبدأ من اليوم بخطة واضحة ومراجعة منتظمة، وسأكون معكِ في كل خطوة. ثقي بنفسكِ كما أثق بكِ.' },
  ],
  incompleteMessage: 'مبدعتي {name}، ما زالت بعض درجاتكِ قيد الرصد، وسيكتمل حصادكِ قريبًا. استمري في اجتهادكِ، فكل خطوة تخطينها اليوم تقرّبكِ من هدفكِ.',
  closingLine: 'ما زال للحكاية فصلٌ أخير،\nفاجعلي ختام سعيكِ إنجازًا يليق بكِ.',
  signatureLine: 'بكل الحب والفخر،',
  verse: '﴿وَأَن لَّيْسَ لِلْإِنسَانِ إِلَّا مَا سَعَىٰ ۝ وَأَنَّ سَعْيَهُ سَوْفَ يُرَىٰ﴾',
  verseRef: 'سورة النجم، الآيتان ٣٩–٤٠',
  theme: {
    cream: '#FFFDF9',
    pink: '#F4D6DF',
    mauve: '#E5DDF5',
    sage: '#DCEBDD',
    plum: '#554663',
    gold: '#D8B978',
  },
  showDecorations: true,
  siteUrl: '',
};

/** دمج الإعدادات المخزنة مع الافتراضية (لضمان وجود كل الحقول). */
export function mergeSettings(stored) {
  const s = { ...DEFAULT_SETTINGS, ...(stored || {}) };
  s.theme = { ...DEFAULT_SETTINGS.theme, ...((stored && stored.theme) || {}) };
  const byKey = Object.fromEntries(((stored && stored.tools) || []).map((t) => [t.key, t]));
  s.tools = DEFAULT_SETTINGS.tools.map((t) => ({ ...t, ...(byKey[t.key] || {}), key: t.key }));
  if (!Array.isArray(s.messageTiers) || !s.messageTiers.length) s.messageTiers = DEFAULT_SETTINGS.messageTiers;
  if (!Array.isArray(s.publishedSections)) s.publishedSections = [];
  s.finalExamMax = FINAL_EXAM_MAX;
  return s;
}

/** الإعدادات الآمنة للعرض العام (بدون أي بيانات حساسة). */
export function publicSettings(s) {
  return {
    siteTitle: s.siteTitle, siteSubtitle: s.siteSubtitle, tagline: s.tagline,
    schoolName: s.schoolName, teacherName: s.teacherName, subject: s.subject,
    grade: s.grade, term: s.term, tools: s.tools, finalExamMax: s.finalExamMax,
    accessMode: s.accessMode, closingLine: s.closingLine, signatureLine: s.signatureLine,
    verse: s.verse, verseRef: s.verseRef, theme: s.theme, showDecorations: s.showDecorations,
    inactivitySeconds: s.inactivitySeconds, closedMessage: s.closedMessage,
  };
}
