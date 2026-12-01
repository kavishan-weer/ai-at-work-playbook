// =============================================================================
// AI at Work — Complete 120-Page Registry, Central Config & Module Manifest
// =============================================================================

// Edit your brand, emails, or links in ONE place here before publishing:
window.BOOK_CONFIG = {
  brandName: 'AI at Work Playbook',
  supportEmail: 'support@aiatworkplaybook.com',
  teamsEmail: 'teams@aiatworkplaybook.com',
  websiteUrl: '',
  teamLicenceUrl: '',
  reviewUrl: ''
};

window.EBOOK_MANIFEST = {
  bookTitle: 'AI at Work',
  bookSubtitle: 'The Practical Playbook for Everyday Office Work',
  edition: 'Complete Edition · v2.0 · Global Edition',
  totalPages: 120,
  lastVerified: 'November 2026',

  modules: [
    { id: 'front',  label: 'Front Matter',                     range: [1, 6],     accent: 'bg-emerald-500' },
    { id: 'mod00',  label: 'Module 00 · Getting Started',      range: [7, 13],    accent: 'bg-teal-500' },
    { id: 'mod01',  label: 'Module 01 · AI & 7 Tools',         range: [14, 25],   accent: 'bg-indigo-500' },
    { id: 'mod02',  label: 'Module 02 · Prompting Clearly',    range: [26, 35],   accent: 'bg-emerald-600' },
    { id: 'mod03',  label: 'Module 03 · Emails & Comms',       range: [36, 45],   accent: 'bg-sky-500' },
    { id: 'mod04',  label: 'Module 04 · Excel & Spreadsheets', range: [46, 57],   accent: 'bg-amber-500' },
    { id: 'mod05',  label: 'Module 05 · Meetings & Planning',  range: [58, 66],   accent: 'bg-violet-500' },
    { id: 'mod06',  label: 'Module 06 · Word, Reports & PPT',  range: [67, 77],   accent: 'bg-blue-500' },
    { id: 'mod07',  label: 'Module 07 · Research & Fact-Check',range: [78, 85],   accent: 'bg-cyan-500' },
    { id: 'mod08',  label: 'Module 08 · AI-Powered Workday',   range: [86, 94],   accent: 'bg-emerald-500' },
    { id: 'bridge', label: 'Checkpoint · Pause & Protect',     range: [95, 95],   accent: 'bg-amber-600' },
    { id: 'mod09',  label: 'Module 09 · Future-Proof Career',  range: [96, 101],  accent: 'bg-indigo-600' },
    { id: 'mod10',  label: 'Module 10 · Final Capstone',       range: [102, 110], accent: 'bg-rose-500' },
    { id: 'back',   label: 'Back Matter · Keys & Prompts',     range: [111, 120], accent: 'bg-rose-600' },
  ],

  // Key pages & built status (mark `built: true` as each module is produced)
  pages: {
    // Front Matter (BUILT)
    1:   { title: 'Cover Page',                             module: 'front',  tag: 'COVER',   built: true },
    2:   { title: 'How to Use This Interactive Playbook',   module: 'front',  tag: 'GUIDE',   built: true },
    3:   { title: 'The 10-Second Problem Finder',           module: 'front',  tag: 'INDEX',   built: true },
    4:   { title: 'Your 14-Day Visual Roadmap',             module: 'front',  tag: 'ROADMAP', built: true },
    5:   { title: 'The 5 Golden Rules of Safe AI',          module: 'front',  tag: 'POSTER',  built: true },
    6:   { title: 'Legal, Licence & Version History',       module: 'front',  tag: 'LEGAL',   built: true },

    // Module 00 (BUILT)
    7:   { title: 'Module 00 Cover: Getting Started',       module: 'mod00',  tag: 'MOD 00', built: true },
    8:   { title: '00.1 — Welcome to AI at Work',           module: 'mod00',  tag: 'MOD 00', built: true },
    9:   { title: '00.2 — Discover Your AI Starting Point', module: 'mod00',  tag: 'MOD 00', built: true },
    10:  { title: '00.3 — 60-Second Anonymisation',         module: 'mod00',  tag: 'MOD 00', built: true },
    11:  { title: '00.4 — Workplace Access Check',          module: 'mod00',  tag: 'MOD 00', built: true },
    12:  { title: '00.5 — Your First 5-Minute AI Win',      module: 'mod00',  tag: 'MOD 00', built: true },
    13:  { title: 'Module 00 Checkpoint',                   module: 'mod00',  tag: 'MOD 00', built: true },

    // Module 01 (BUILT)
    14:  { title: 'Module 01 Cover: AI & 7 Tools',           module: 'mod01',  tag: 'MOD 01', built: true },
    15:  { title: '01.1 — What Is Generative AI?',           module: 'mod01',  tag: 'MOD 01', built: true },
    16:  { title: '01.2 — What AI Is Brilliant & Terrible At', module: 'mod01', tag: 'MOD 01', built: true },
    17:  { title: '01.3 — The 7-Tool Directory (Part 1)',    module: 'mod01',  tag: 'MOD 01', built: true },
    18:  { title: '01.3 — The 7-Tool Directory (Part 2)',    module: 'mod01',  tag: 'MOD 01', built: true },
    19:  { title: 'Which Tool Should I Open? Flowchart',     module: 'mod01',  tag: 'MOD 01', built: true },
    20:  { title: '01.4 — Free vs. Paid: 5 Things You Pay For', module: 'mod01', tag: 'MOD 01', built: true },
    21:  { title: '01.4 — Tool-by-Tool Free vs. Paid',       module: 'mod01',  tag: 'MOD 01', built: true },
    22:  { title: 'Interactive: Should I Pay Yet?',          module: 'mod01',  tag: 'MOD 01', built: true },
    23:  { title: '01.5 & 01.6 — Side-by-Side & Files',      module: 'mod01',  tag: 'MOD 01', built: true },
    24:  { title: '01.7 — Five AI Myths Quiz',               module: 'mod01',  tag: 'MOD 01', built: true },
    25:  { title: 'Module 01 Deliverable: 5 Practice Tasks', module: 'mod01',  tag: 'MOD 01', built: true },

    // Module 02 (BUILT)
    26:  { title: 'Module 02 Cover: Prompting Clearly',      module: 'mod02',  tag: 'MOD 02', built: true },
    27:  { title: '02.1 — Why Vague Prompts Fail',           module: 'mod02',  tag: 'MOD 02', built: true },
    28:  { title: '02.2 — The 4-Part Prompt Formula',        module: 'mod02',  tag: 'MOD 02', built: true },
    29:  { title: '02.3 — Audience, Tone & Regional English',module: 'mod02',  tag: 'MOD 02', built: true },
    30:  { title: '02.4 — Personalise Your AI Once',         module: 'mod02',  tag: 'MOD 02', built: true },
    31:  { title: '02.5 — Weak vs. Great Prompts',           module: 'mod02',  tag: 'MOD 02', built: true },
    32:  { title: 'Interactive: Fix 5 Weak Prompts',         module: 'mod02',  tag: 'MOD 02', built: true },
    33:  { title: '02.6 — Iterate Like a Pro (8 Follow-Ups)',module: 'mod02',  tag: 'MOD 02', built: true },
    34:  { title: '02.7 — Build Reusable Prompt Templates',  module: 'mod02',  tag: 'MOD 02', built: true },
    35:  { title: 'Module 02 Deliverable: Prompt Builder',   module: 'mod02',  tag: 'MOD 02', built: true },

    // Module 03 (BUILT)
    36:  { title: 'Module 03 Cover: Emails & Comms',          module: 'mod03',  tag: 'MOD 03', built: true },
    37:  { title: '03.1 — Structure Clear, Actionable Emails',module: 'mod03',  tag: 'MOD 03', built: true },
    38:  { title: '03.2 — Turn Rough Notes Into Emails',      module: 'mod03',  tag: 'MOD 03', built: true },
    39:  { title: '03.3 — Handle Difficult Conversations',    module: 'mod03',  tag: 'MOD 03', built: true },
    40:  { title: '03.4 — Summarise Long Email Chains',       module: 'mod03',  tag: 'MOD 03', built: true },
    41:  { title: '03.5 — Follow-Ups & Polite Reminders',     module: 'mod03',  tag: 'MOD 03', built: true },
    42:  { title: '03.6 — Dial In the Right Tone',            module: 'mod03',  tag: 'MOD 03', built: true },
    43:  { title: '03.7 — The 30-Second Pre-Send Check',      module: 'mod03',  tag: 'MOD 03', built: true },
    44:  { title: 'Interactive: Office Inbox Challenge',      module: 'mod03',  tag: 'MOD 03', built: true },
    45:  { title: 'Module 03 Wrap-Up & Scoring Rubric',       module: 'mod03',  tag: 'MOD 03', built: true },

    // Module 04 (BUILT)
    46:  { title: 'Module 04 Cover: Excel & Spreadsheets',   module: 'mod04',  tag: 'MOD 04', built: true },
    47:  { title: '04.1 — Using AI as Your Excel Co-Pilot',  module: 'mod04',  tag: 'MOD 04', built: true },
    48:  { title: '04.2 — Decode Formulas in Plain English', module: 'mod04',  tag: 'MOD 04', built: true },
    49:  { title: '04.3 — Ask AI to Write Working Formulas', module: 'mod04',  tag: 'MOD 04', built: true },
    50:  { title: 'Interactive: Formula-Building Challenge', module: 'mod04',  tag: 'MOD 04', built: true },
    51:  { title: '04.4 — The Formula Doctor Error Guide',   module: 'mod04',  tag: 'MOD 04', built: true },
    52:  { title: '04.5 — Clean Messy Data (Global Edition)', module: 'mod04',  tag: 'MOD 04', built: true },
    53:  { title: '04.6 — Analyse Business Numbers Safely',  module: 'mod04',  tag: 'MOD 04', built: true },
    54:  { title: '04.7 — Turn Numbers Into Charts',         module: 'mod04',  tag: 'MOD 04', built: true },
    55:  { title: '04.7 — Plain-English Data Summaries',     module: 'mod04',  tag: 'MOD 04', built: true },
    56:  { title: 'Interactive: Spot the AI Mistake',        module: 'mod04',  tag: 'MOD 04', built: true },
    57:  { title: 'Module 04 Deliverable: Formula Checklist',module: 'mod04',  tag: 'MOD 04', built: true },

    // Module 05 (BUILT)
    58:  { title: 'Module 05 Cover: Meetings & Planning',    module: 'mod05',  tag: 'MOD 05', built: true },
    59:  { title: '05.1 — Create Focused Meeting Agendas',   module: 'mod05',  tag: 'MOD 05', built: true },
    60:  { title: '05.2 — Prepare for Important Meetings',   module: 'mod05',  tag: 'MOD 05', built: true },
    61:  { title: '05.3 — Messy Notes to Clean Summaries',   module: 'mod05',  tag: 'MOD 05', built: true },
    62:  { title: '05.4 — Extract Action Lists',             module: 'mod05',  tag: 'MOD 05', built: true },
    63:  { title: 'Interactive: Transcript-to-Actions Test', module: 'mod05',  tag: 'MOD 05', built: true },
    64:  { title: '05.5 — Plan a Realistic Workweek',        module: 'mod05',  tag: 'MOD 05', built: true },
    65:  { title: '05.6 — Build Simple Project Plans',       module: 'mod05',  tag: 'MOD 05', built: true },
    66:  { title: 'Module 05 Deliverable: Weekly Planner',   module: 'mod05',  tag: 'MOD 05', built: true },

    // Module 06 (BUILT)
    67:  { title: 'Module 06 Cover: Word, Reports & PPT',    module: 'mod06',  tag: 'MOD 06', built: true },
    68:  { title: '06.1 — Beat the Blank Page (Outlines)',   module: 'mod06',  tag: 'MOD 06', built: true },
    69:  { title: '06.2 — Professional Business Reports',    module: 'mod06',  tag: 'MOD 06', built: true },
    70:  { title: '06.3 — Polish & Simplify Word Docs',      module: 'mod06',  tag: 'MOD 06', built: true },
    71:  { title: '06.4 — Summarise Long PDFs & Policies',   module: 'mod06',  tag: 'MOD 06', built: true },
    72:  { title: '06.5 — Plan Clear PowerPoint Decks',      module: 'mod06',  tag: 'MOD 06', built: true },
    73:  { title: '06.6 — Speaker Notes & Data Stories',     module: 'mod06',  tag: 'MOD 06', built: true },
    74:  { title: '06.7 — Fact-Check AI Drafts',             module: 'mod06',  tag: 'MOD 06', built: true },
    75:  { title: 'Interactive: Spot the Fluff Makeover',    module: 'mod06',  tag: 'MOD 06', built: true },
    76:  { title: 'Interactive: 5-Slide Storyboard',         module: 'mod06',  tag: 'MOD 06', built: true },
    77:  { title: 'Module 06 Deliverable: Quality Checklist',module: 'mod06',  tag: 'MOD 06', built: true },

    // Module 07 (BUILT)
    78:  { title: 'Module 07 Cover: Research & Fact-Check',  module: 'mod07',  tag: 'MOD 07', built: true },
    79:  { title: '07.1 — AI Orientation vs. Evidence',      module: 'mod07',  tag: 'MOD 07', built: true },
    80:  { title: '07.2 — Verify Claims & Check Sources',    module: 'mod07',  tag: 'MOD 07', built: true },
    81:  { title: '07.3 — Compare Suppliers & Software',     module: 'mod07',  tag: 'MOD 07', built: true },
    82:  { title: '07.4 — Synthesise Recommendations',       module: 'mod07',  tag: 'MOD 07', built: true },
    83:  { title: '07.5 — Spot Misleading AI Outputs',       module: 'mod07',  tag: 'MOD 07', built: true },
    84:  { title: 'Interactive: Hallucination Detective',    module: 'mod07',  tag: 'MOD 07', built: true },
    85:  { title: 'Module 07 Deliverable: Verification Log', module: 'mod07',  tag: 'MOD 07', built: true },

    // Module 08 (BUILT)
    86:  { title: 'Module 08 Cover: AI-Powered Workday',     module: 'mod08',  tag: 'MOD 08', built: true },
    87:  { title: '08.1 — Audit Your Week (G/A/R Filter)',   module: 'mod08',  tag: 'MOD 08', built: true },
    88:  { title: '08.2 — Your 10-Minute Morning Routine',   module: 'mod08',  tag: 'MOD 08', built: true },
    89:  { title: '08.3 — Chain Prompts Into Workflows',     module: 'mod08',  tag: 'MOD 08', built: true },
    90:  { title: '08.4 — Organise Your Prompt Library',     module: 'mod08',  tag: 'MOD 08', built: true },
    91:  { title: '08.5 — Measure Real Time Saved (ROI)',    module: 'mod08',  tag: 'MOD 08', built: true },
    92:  { title: 'Interactive: Busy Friday Office Sprint',  module: 'mod08',  tag: 'MOD 08', built: true },
    93:  { title: '08.6 — Build Your Workflow Card',         module: 'mod08',  tag: 'MOD 08', built: true },
    94:  { title: 'Module 08 Deliverable: 2-Week Tracker',   module: 'mod08',  tag: 'MOD 08', built: true },

    // Bridge Page (BUILT)
    95:  { title: 'Pause & Protect: Safety Checkpoint',      module: 'bridge', tag: 'BRIDGE', built: true },

    // Module 09 (BUILT)
    96:  { title: 'Module 09 Cover: Future-Proof Career',    module: 'mod09',  tag: 'MOD 09', built: true },
    97:  { title: '09.1 — 5 AI Skills Employers Value',      module: 'mod09',  tag: 'MOD 09', built: true },
    98:  { title: '09.2 — Day 1 vs. Day 14 Scorecard',       module: 'mod09',  tag: 'MOD 09', built: true },
    99:  { title: '09.3 — Talk About AI Professionally',     module: 'mod09',  tag: 'MOD 09', built: true },
    100: { title: '09.4 — Stay Current Without Overwhelm',   module: 'mod09',  tag: 'MOD 09', built: true },
    101: { title: 'Module 09 Deliverable: 30-Day Plan',      module: 'mod09',  tag: 'MOD 09', built: true },

    // Module 10 Capstone (BUILT)
    102: { title: 'Module 10 Cover: Harbour & Co.',         module: 'mod10',  tag: 'CAPSTONE', built: true },
    103: { title: 'Task 1 — Inbox Triage',                   module: 'mod10',  tag: 'CAPSTONE', built: true },
    104: { title: 'Task 2 — Spreadsheet Rescue',             module: 'mod10',  tag: 'CAPSTONE', built: true },
    105: { title: 'Task 3 — Meeting Turnaround',             module: 'mod10',  tag: 'CAPSTONE', built: true },
    106: { title: 'Task 4 — Management Briefing',            module: 'mod10',  tag: 'CAPSTONE', built: true },
    107: { title: 'Task 5 — Safe AI Sense-Check',            module: 'mod10',  tag: 'CAPSTONE', built: true },
    108: { title: 'Capstone Self-Scoring Rubric',            module: 'mod10',  tag: 'CAPSTONE', built: true },
    109: { title: 'Capstone Model Solutions Summary',        module: 'mod10',  tag: 'CAPSTONE', built: true },
    110: { title: 'Completion & Certificate Page',           module: 'mod10',  tag: 'CAPSTONE', built: true },

    // Back Matter (BUILT — 120/120 COMPLETE)
    111: { title: 'Answer Key: Modules 01 & 02',             module: 'back',   tag: 'ANSWERS',  built: true },
    112: { title: 'Answer Key: Modules 03 & 04 (Part 1)',    module: 'back',   tag: 'ANSWERS',  built: true },
    113: { title: 'Answer Key: Modules 04 (Pt 2), 05 & 06',  module: 'back',   tag: 'ANSWERS',  built: true },
    114: { title: 'Answer Key: Modules 07 & 10',             module: 'back',   tag: 'ANSWERS',  built: true },
    115: { title: 'Prompt Bank: Emails & Comms (1–15)',      module: 'back',   tag: 'PROMPTS',  built: true },
    116: { title: 'Prompt Bank: Excel & Data (16–30)',       module: 'back',   tag: 'PROMPTS',  built: true },
    117: { title: 'Prompt Bank: Meetings & Plan (31–45)',    module: 'back',   tag: 'PROMPTS',  built: true },
    118: { title: 'Prompt Bank: Reports & Slides (46–60)',   module: 'back',   tag: 'PROMPTS',  built: true },
    119: { title: 'Prompt Bank: Research & Flows (61–75)',   module: 'back',   tag: 'PROMPTS',  built: true },
    120: { title: 'Plain-English AI Glossary & Index',       module: 'back',   tag: 'GLOSSARY', built: true },
  }
};

window.getPageFileName = function (pageNum) {
  return 'page-' + String(pageNum).padStart(3, '0') + '.html';
};
