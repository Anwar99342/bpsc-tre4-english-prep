export interface InferredTopicUnit {
  unit: string;
  topics: string;
  subtopics: string;
}

export const OFFICIAL_NOTIFICATION_SUMMARY = {
  advertisementNumber: 'Advt. No. 15/2026',
  advertisementDate: '22.09.2026',
  supersedes: 'Cancelled Advt. No. 14/2026 (dated 18.08.2026)',
  examName: 'Fourth Phase School Teacher Recruitment Examination (TRE-4.0)',
  conductingBody: 'Bihar Public Service Commission (BPSC), Patna',
  selectionMode: 'Single-stage Written Objective MCQ Exam (No Interview, No Re-evaluation)',
  durationMinutes: 150,
  totalQuestions: 150,
  totalMarks: 150,
  meritBaseMarks: 120,
  maxAttempts: 5,
  ageCutoffDate: '01.08.2026',
  vacancies: {
    totalAllCategories: 32388,
    class6To8English: 1929,
    class6To8Pay: 'Basic Pay ₹28,000/- + state allowances (Graduate Grade, Non-Gazetted)',
    class9To10English: 696,
    class9To10Pay: 'Basic Pay ₹31,000/- + state allowances (Non-Gazetted)',
  },
  tieBreakerOrder: [
    'Marks in Part-III (Subject Paper — 80 marks)',
    'Marks in Part-I (Language Qualifying — 30 marks)',
    'Age (older candidate preferred)',
    'Alphabetical order of name in Devanagari script',
  ],
  rejectedThirdPartyDiscrepancies: [
    'Rejected contradictory "2 Hours" exam duration on page 4 of undated third-party SarkariResult PDF (Advt. 15/2026 pp. 13–14 mandates 2 Hours 30 Minutes).',
    'Rejected two-tier Prelims + Mains model in the same undated third-party PDF (Advt. 15/2026 establishes a single-stage written exam).',
  ],
};

export const OFFICIAL_SYLLABUS_STATEMENTS = {
  disclosure:
    'No separate unit-wise official English syllabus PDF was provided. Below are the exact syllabus statements from Advt. No. 15/2026 (pp. 13–14).',
  class6To8: [
    {
      part: 'Part-I: Language (Qualifying)',
      questions: 30,
      statement:
        'Practical knowledge of English and Hindi/Urdu/Bengali (अंग्रेजी एवं हिन्दी/उर्दू/बांग्ला भाषा का व्यावहारिक ज्ञान). Minimum 30% qualifying marks mandatory.',
      sourcePage: 'Advt. 15/2026, p. 13 (Row 2)',
    },
    {
      part: 'Part-II: General Studies',
      questions: 40,
      statement:
        'Elementary Mathematics, General Awareness, General Science, Indian National Movement, and Geography. Syllabus related to SCERT; standard in light of candidate minimum qualification (Graduation).',
      sourcePage: 'Advt. 15/2026, p. 13 (Row 2)',
    },
    {
      part: 'Part-III: English Subject',
      questions: 80,
      statement:
        'Syllabus related to SCERT/NCERT; standard in light of candidate minimum prescribed qualification (Graduation). No detailed topic list is printed in the advertisement.',
      sourcePage: 'Advt. 15/2026, p. 13 (Row 2)',
    },
  ],
  class9To10: [
    {
      part: 'Part-I: Language (Qualifying)',
      questions: 30,
      statement:
        'Practical knowledge of English and Hindi/Urdu/Bengali (अंग्रेजी एवं हिन्दी/उर्दू/बांग्ला भाषा का व्यावहारिक ज्ञान). Minimum 30% qualifying marks mandatory.',
      sourcePage: 'Advt. 15/2026, pp. 13–14 (Row 3)',
    },
    {
      part: 'Part-II: General Studies',
      questions: 40,
      statement:
        'Questions related to Secondary School syllabus; standard in light of minimum qualification (Graduation). Includes Elementary Mathematics, General Awareness, General Science, Indian National Movement, and Geography (SCERT).',
      sourcePage: 'Advt. 15/2026, pp. 13–14 (Row 3)',
    },
    {
      part: 'Part-III: English Subject',
      questions: 80,
      statement:
        'Syllabus related to SCERT/NCERT; standard in light of candidate minimum prescribed qualification (Graduation). No detailed topic list is printed in the advertisement.',
      sourcePage: 'Advt. 15/2026, p. 14 (Row 3)',
    },
  ],
};

export const INFERRED_TOPIC_MAPS: {
  disclaimer: string;
  class6To8DraftScope: InferredTopicUnit[];
  class9To10DraftScope: InferredTopicUnit[];
} = {
  disclaimer:
    'INFERRED TOPIC MAPS ONLY — NOT OFFICIAL BPSC SYLLABI. Derived from uploaded PYQ content & SCERT/NCERT Graduation-level English scope for organizing practice sets.',
  class6To8DraftScope: [
    {
      unit: 'Unit 1: Reading Comprehension',
      topics: 'Prose Passages (Factual, Narrative, Discursive)',
      subtopics:
        'Main idea, factual recall, inference, author tone, vocabulary in context, numerical/detail checks',
    },
    {
      unit: 'Unit 2: Functional & Applied Grammar',
      topics: 'Parts of Speech, Articles, Prepositions, Verbs, Agreement, Voice, Error Spotting',
      subtopics:
        'Articles (a/an/the/zero), Subject-Verb Agreement, Tense sequence, Irregular & non-finite verbs, Active/Passive voice, Degrees of comparison, Conjunctions & correlatives, Prepositions & phrasal verbs, Punctuation, Word order',
    },
    {
      unit: 'Unit 3: Vocabulary & Usage',
      topics: 'Lexical Semantics & Idiomatic Usage',
      subtopics:
        'Synonyms & Antonyms (standalone & contextual), Idioms & Phrases, One-word substitution, Homophones/Confusable words, Word formation',
    },
    {
      unit: 'Unit 4: English Literature & Literary Devices',
      topics: 'Major Authors, Iconic Characters, Literary Terms & Basic Prosody',
      subtopics:
        'British, American & Indian English authors/characters (Shakespeare, Marlowe, Milton, Swift, Austen, Dickens, Tennyson, Arnold, Browning, Coleridge, Keats, Lawrence, Joyce, Forster, Golding, Orwell, Pinter; Miller, Fitzgerald; Derozio, Narayan, Rushdie); Figures of speech (oxymoron, bathos); Genres (elegy); Meter (iambic pentameter)',
    },
    {
      unit: 'Unit 5: Part-I Qualifying Language (English)',
      topics: 'Practical Basic English',
      subtopics: 'Short passage comprehension, basic articles, everyday lexical reasoning',
    },
  ],
  class9To10DraftScope: [
    {
      unit: 'Unit 1: History of English Literature & Criticism',
      topics: 'Chronological Literary History (Old English to Modernism) & Criticism',
      subtopics:
        'Old & Middle English (Beowulf, Geoffrey of Monmouth, Sir Gawain, Chaucer, Lydgate, Malory); Renaissance/Tudor (More, Udall, Sidney, Lodge, Raleigh, Marlowe, Shakespeare, Spenser); Restoration & 18th C. (Dryden, Behn, Congreve, Hogarth, Swift, Pope, The Spectator, Defoe, Richardson, Sheridan, Johnson); Romantic/Gothic (Godwin, Walpole, Mary Shelley, Blake, Coleridge, Shelley, Keats); Victorian & Modern (Dickens, Brontë, Darwin, Arnold, Yeats, Eliot, Joyce, Orwell, Osborne); Indian English (Tagore, R. K. Narayan)',
    },
    {
      unit: 'Unit 2: Analytical & Literary Reading Comprehension',
      topics: 'Literary Extracts, Philosophical & Analytical Prose',
      subtopics:
        'Long literary fiction extracts, philosophical/comparative essays, inference, tone analysis, abstract vocabulary in context',
    },
    {
      unit: 'Unit 3: Advanced Grammar, Syntax & Transformation',
      topics: 'Formal Grammar Categories, Clauses, Synthesis, Narration & Voice',
      subtopics:
        'Adjective/Pronoun classes, Cognate nouns, Prepositional verbs, Mood (indicative/subjunctive), Gerundives & nominative absolutes, Simple/Compound/Complex synthesis, Direct/Indirect narration, Active/Passive voice, Error spotting, Prepositions, Conditionals, Punctuation',
    },
    {
      unit: 'Unit 4: Advanced Vocabulary, Spelling & Composition',
      topics: 'Lexis, Orthography & Writing Principles',
      subtopics:
        'Advanced one-word substitution, Idioms & phrases, Antonyms, Spelling accuracy, Compound words, Paragraph/Review/Dialogue analysis',
    },
    {
      unit: 'Unit 5: Part-I Qualifying Language (English)',
      topics: 'Practical Basic English',
      subtopics: 'Short passage comprehension, basic articles, everyday lexical reasoning',
    },
  ],
};
