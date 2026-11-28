export const BRAND_NAME = 'Alaminnna';
export const PRODUCT_TITLE = 'Alaminnna · IELTS Speaking Studio';
export const TAGLINE = 'Building useful software, one project at a time.';

export const CREATOR = {
  name: 'Al A Min',
  handle: 'Alaminnna',
  role: 'AI Developer, Full Stack Web Developer, Student & Entrepreneur',
  location: 'Dhaka, Bangladesh',
  tagline: TAGLINE,
  bio: 'Al A Min (Alaminnna) is an AI Developer, Full Stack Web Developer, Student & Entrepreneur from Dhaka, Bangladesh.',
  avatarUrl: 'https://avatars.githubusercontent.com/u/144320271?v=4',
  links: {
    website: 'https://alaminnna.ami.bd',
    github: 'https://github.com/alaminnna',
    linkedin: 'https://www.linkedin.com/in/alaminnna/',
    youtube: 'https://youtube.com/@alaminnna',
    instagram: 'https://www.instagram.com/alaminnna/',
    devto: 'https://dev.to/alaminnna',
    hashnode: 'https://hashnode.com/@alaminnna',
    npm: 'https://www.npmjs.com/~alaminnna',
    lexis: 'https://github.com/alaminnna/lexis-ielts-spelling',
    deutschflow: 'https://deutschflow-alaminnna.vercel.app/',
    issues: '',
  },
  stack: [
    'TypeScript',
    'React',
    'Next.js',
    'Tailwind CSS',
    'Node.js',
    'Python',
    'Supabase',
    'OpenAI / Gemini APIs',
    'Vercel',
  ],
} as const;

export const BAND_CRITERIA = [
  {
    id: 'fluency',
    title: 'Fluency & Coherence',
    weight: '25%',
    band6: 'Willing to speak at length, though loses coherence occasionally due to hesitation, repetition, or self-correction.',
    band7: 'Speaks at length without noticeable effort; uses discourse markers flexibly with occasional language-related hesitation.',
    band8: 'Speaks fluently with only rare repetition or self-correction; develops topics coherently and naturally.',
    tipBn: 'উত্তর দেওয়ার সময় "um / aa" থামবেন না—তার বদলে "To be honest...", "What I mean is..." বা "Looking back..." ব্যবহার করে ভাবার সময় নিন।',
  },
  {
    id: 'lexical',
    title: 'Lexical Resource',
    weight: '25%',
    band6: 'Vocabulary is adequate to discuss topics at length despite occasional awkward collocations or paraphrasing slips.',
    band7: 'Uses less common and idiomatic vocabulary flexibly with reasonable awareness of style and collocation.',
    band8: 'Uses a wide vocabulary resource readily and flexibly to convey precise meaning, including idiomatic expressions skillfully.',
    tipBn: 'বড় কঠিন শব্দ মুখস্থ না করে সহজ শব্দের সঠিক Band 8 বিকল্প (যেমন very big → monumental / substantial) এবং সঠিক collocation ব্যবহার করুন।',
  },
  {
    id: 'grammar',
    title: 'Grammatical Range & Accuracy',
    weight: '25%',
    band6: 'Uses a mix of simple and complex structures, though frequent small errors occur in complex clauses.',
    band7: 'Produces error-free complex sentences frequently using conditionals, relative clauses, and varied tenses.',
    band8: 'Uses a wide range of structures flexibly; the majority of sentences are completely error-free.',
    tipBn: 'প্রতিটি Part 2 গল্পে অন্তত একটি Past Perfect, একটি Relative Clause ("which made me realize..."), এবং একটি Conditional ("If I had...") রাখুন।',
  },
  {
    id: 'pronunciation',
    title: 'Pronunciation',
    weight: '25%',
    band6: 'Generally intelligible throughout, though flat intonation or mispronounced individual sounds reduce clarity.',
    band7: 'Uses stress and intonation effectively to highlight key points, with minimal accent strain for the listener.',
    band8: 'Sustains natural rhythm, word stress, and expressive intonation effortlessly; always easy to understand.',
    tipBn: 'উচ্চারণের অর্থ British বা American অ্যাক্সেন্ট নকল করা নয়—বরং শব্দের স্পষ্ট উচ্চারণ, সঠিক Syllable Stress এবং বাক্যে স্বাভাবিক ওঠানামা (intonation) বজায় রাখা।',
  },
] as const;

export const EXAM_PARTS_GUIDE = [
  {
    part: 'Part 1',
    title: 'Introduction & Interview',
    duration: '4–5 mins',
    questionsCount: '10–12 quick questions across 3 familiar topics',
    strategy: 'Direct Answer → 1 Concrete Reason or Example (40–70 words, 2–4 sentences)',
    tipBn: 'খুব সংক্ষিপ্ত ("Yes, I do.") বা খুব দীর্ঘ বক্তৃতা দেবেন না। সরাসরি উত্তর দিয়ে ১টি ছোট কারণ বা ব্যক্তিগত উদাহরণ জুড়ে দিন।',
  },
  {
    part: 'Part 2',
    title: 'Long Turn (Cue Card)',
    duration: '3–4 mins (1 min prep + 2 min speak)',
    questionsCount: '1 cue card with 3 bullet points + closing prompt',
    strategy: 'Setup (context) → Bullets in order → Feeling → Reflection (200–250 words)',
    tipBn: 'প্রস্তুতির ১ মিনিটে পূর্ণ বাক্য লিখবেন না—প্রতিটি বুলেটের পাশে মাত্র ৩–৪টি কীওয়ার্ড নোট করুন। প্রথম ৪৫ সেকেন্ডে মূল তথ্য শেষ না করে বর্ণনায় গভীরতা আনুন।',
  },
  {
    part: 'Part 3',
    title: 'Two-Way Discussion',
    duration: '4–5 mins',
    questionsCount: '4–6 abstract, society-level questions linked to Part 2',
    strategy: 'PEEL: Point → Explain → Real-world Example → Link back (60–90 words)',
    tipBn: 'এখানে শুধু নিজের গল্প বলবেন না—সমাজ, মানুষ, তরুণ-প্রবীণ বা সরকার নিয়ে সাধারণ ও বিশ্লেষণমূলক দৃষ্টিভঙ্গি তুলে ধরুন।',
  },
] as const;

export const CUSTOM_BLANK_DEFAULTS: Record<string, string> = {
  '[your hometown / city]': 'Dhaka',
  '[your hometown]': 'Dhaka',
  '[neighborhood]': 'Dhanmondi',
  '[your field / job]': 'software engineering',
  '[your major]': 'computer science',
  '[university / work]': 'university',
  '[college / work]': 'university',
};
