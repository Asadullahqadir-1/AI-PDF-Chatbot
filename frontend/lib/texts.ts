/** Every text on the page. {0} and {1} are filled in by t(). */
const en = {
  yourPdfs: 'Your PDFs',
  addPdf: 'Add a PDF',
  reading: 'Reading your PDF',
  pdfFiles: 'PDF files',
  remove: 'Remove {0}',
  noText: 'No text on page {0}',
  yourChats: 'Your chats',
  newChat: 'New chat',
  saveChat: 'Download the chat {0}',
  deleteChat: 'Delete the chat {0}',
  heading: 'Ask your PDF instead of reading all of it',
  introEmpty:
    'Add a contract, report or manual. Every answer shows the pages it came from, so you can check it.',
  introReady: 'Type a question below, or start with one of these.',
  question1: 'What is this document about?',
  question2: 'List the most important dates and amounts.',
  question3: 'What does it ask me to do?',
  searchIn: 'Search in',
  allPdfs: 'all PDFs',
  yourQuestion: 'Your question',
  askHint: 'Ask about your PDFs',
  ask: 'Ask',
  stop: 'Stop the answer',
  stopped: 'You stopped this answer.',
  looking: 'Looking for the answer',
  interrupted:
    'The page was closed before the answer was ready. Please ask again.',
  notFound: "I couldn't find this in your PDFs.",
  notFoundHelp:
    'Try other words, or check that the right PDF is added and chosen.',
  source: '{0}, page {1}',
  openSource: 'Open the PDF at this page',
  copy: 'Copy the answer',
  copied: 'Copied',
  failed: 'The question could not be answered. Please try again.',
  tooMany:
    'You have asked many questions in the last hour. Please try again later.',
  offline: 'The chat could not be started. Is the back end running?',
  uploadFailed: 'Upload failed',
  uploadRules: 'Add at most 5 PDFs at a time, each up to 10 MB.',
  tooManyUploads:
    'You have added many PDFs in the last hour. Please try again later.',
  tryAgain: 'Something went wrong. Please try again.',
  someProblems: 'Some PDFs could not be used',
  locked: '{0}: it needs a password',
  unreadable: '{0}: it is damaged or not a real PDF',
  scan: '{0}: it is a scan or a photo, without text that can be read',
  notSaved:
    '{0}: it could not be saved. Are the back end and Supabase running?',
  notRemoved: 'Not removed',
  notRemovedHelp: '{0} is still being used. Please try again.',
  noCopy: 'PDF not found',
  noCopyHelp: 'This browser no longer has a copy of that PDF.',
};

export type TextKey = keyof typeof en;

const ur: Record<TextKey, string> = {
  yourPdfs: 'آپ کی پی ڈی ایف',
  addPdf: 'پی ڈی ایف شامل کریں',
  reading: 'پی ڈی ایف پڑھی جا رہی ہے',
  pdfFiles: 'پی ڈی ایف فائلیں',
  remove: '{0} ہٹائیں',
  noText: 'صفحہ {0} پر کوئی متن نہیں',
  yourChats: 'آپ کی گفتگو',
  newChat: 'نئی گفتگو',
  saveChat: 'گفتگو ڈاؤن لوڈ کریں: {0}',
  deleteChat: 'گفتگو حذف کریں: {0}',
  heading: 'پوری پی ڈی ایف پڑھنے کے بجائے اس سے پوچھیں',
  introEmpty:
    'کوئی معاہدہ، رپورٹ یا ہدایت نامہ شامل کریں۔ ہر جواب کے ساتھ وہ صفحے نظر آتے ہیں جہاں سے جواب لیا گیا، تاکہ آپ خود دیکھ سکیں۔',
  introReady: 'نیچے اپنا سوال لکھیں، یا ان میں سے کسی ایک سے شروع کریں۔',
  question1: 'یہ دستاویز کس بارے میں ہے؟',
  question2: 'سب سے اہم تاریخیں اور رقمیں بتائیں۔',
  question3: 'اس میں مجھے کیا کرنے کو کہا گیا ہے؟',
  searchIn: 'کہاں تلاش کریں',
  allPdfs: 'تمام پی ڈی ایف',
  yourQuestion: 'آپ کا سوال',
  askHint: 'اپنی پی ڈی ایف کے بارے میں پوچھیں',
  ask: 'پوچھیں',
  stop: 'جواب روکیں',
  stopped: 'آپ نے یہ جواب روک دیا۔',
  looking: 'جواب تلاش کیا جا رہا ہے',
  interrupted:
    'جواب تیار ہونے سے پہلے صفحہ بند ہو گیا تھا۔ براہ کرم دوبارہ پوچھیں۔',
  notFound: 'یہ بات آپ کی پی ڈی ایف میں نہیں ملی۔',
  notFoundHelp:
    'دوسرے الفاظ استعمال کریں، یا دیکھ لیں کہ صحیح پی ڈی ایف شامل اور منتخب ہے۔',
  source: '{0}، صفحہ {1}',
  openSource: 'پی ڈی ایف اسی صفحے پر کھولیں',
  copy: 'جواب کاپی کریں',
  copied: 'کاپی ہو گیا',
  failed: 'سوال کا جواب نہیں مل سکا۔ براہ کرم دوبارہ کوشش کریں۔',
  tooMany:
    'آپ پچھلے ایک گھنٹے میں بہت سے سوال پوچھ چکے ہیں۔ براہ کرم کچھ دیر بعد کوشش کریں۔',
  offline: 'گفتگو شروع نہیں ہو سکی۔ کیا بیک اینڈ چل رہا ہے؟',
  uploadFailed: 'فائل شامل نہیں ہو سکی',
  uploadRules:
    'ایک وقت میں زیادہ سے زیادہ 5 پی ڈی ایف شامل کریں، ہر ایک 10 MB تک۔',
  tooManyUploads:
    'آپ پچھلے ایک گھنٹے میں بہت سی پی ڈی ایف شامل کر چکے ہیں۔ براہ کرم کچھ دیر بعد کوشش کریں۔',
  tryAgain: 'کچھ غلط ہو گیا۔ براہ کرم دوبارہ کوشش کریں۔',
  someProblems: 'کچھ پی ڈی ایف استعمال نہیں ہو سکیں',
  locked: '{0}: اس پر پاس ورڈ لگا ہے',
  unreadable: '{0}: یہ خراب ہے یا اصل پی ڈی ایف نہیں ہے',
  scan: '{0}: یہ اسکین یا تصویر ہے، جس میں پڑھنے کے قابل متن نہیں',
  notSaved: '{0}: یہ محفوظ نہیں ہو سکی۔ کیا بیک اینڈ اور Supabase چل رہے ہیں؟',
  notRemoved: 'نہیں ہٹائی گئی',
  notRemovedHelp: '{0} ابھی استعمال ہو رہی ہے۔ براہ کرم دوبارہ کوشش کریں۔',
  noCopy: 'پی ڈی ایف نہیں ملی',
  noCopyHelp: 'اس براؤزر میں اب اس پی ڈی ایف کی نقل موجود نہیں۔',
};

export const TEXTS = { en, ur };
export type Language = keyof typeof TEXTS;

/** Fills in the values. Invisible marks around them keep English names in order in an Urdu sentence. */
export function translate(
  language: Language,
  key: TextKey,
  ...values: (string | number)[]
): string {
  return TEXTS[language][key].replace(/\{(\d)\}/g, (_, i) =>
    language === 'ur' ? `\u2068${values[i]}\u2069` : String(values[i]),
  );
}
