export interface UpscPaper {
  code: string;
  title: string;
  topics: string[];
}

export const UPSC_SYLLABUS: UpscPaper[] = [
  {
    code: 'GS Paper I',
    title: 'History, Society & Geography',
    topics: [
      'Ancient & Medieval India',
      'Modern Indian History & Freedom Struggle',
      'Indian Culture, Art & Heritage',
      'World History',
      'Indian Society & Diversity',
      'Physical Geography',
      'Indian & World Geography',
    ],
  },
  {
    code: 'GS Paper II',
    title: 'Polity, Governance & IR',
    topics: [
      'Indian Constitution & Polity',
      'Federalism, Parliament & State Legislatures',
      'Judiciary & Constitutional Bodies',
      'Governance, Transparency & Social Justice',
      'Welfare Schemes & Citizen Charters',
      'International Relations & India’s Neighborhood',
    ],
  },
  {
    code: 'GS Paper III',
    title: 'Economy, Science & Environment',
    topics: [
      'Indian Economy, Planning & Budgeting',
      'Agriculture, MSP & Food Security',
      'Science & Technology Developments',
      'Environment, Biodiversity & Climate Change',
      'Disaster Management',
      'Internal Security Challenges',
    ],
  },
  {
    code: 'GS Paper IV',
    title: 'Ethics, Integrity & Aptitude',
    topics: [
      'Ethics & Human Interface',
      'Attitude, Aptitude & Foundational Values',
      'Emotional Intelligence in Administration',
      'Probity in Governance & Public Service',
      'Case-Study Writing Practice',
    ],
  },
];

export const UPSC_OFFICIAL_SOURCES = [
  {
    title: 'UPSC Official Portal',
    category: 'Notifications & PYQs',
    description: 'Official exam calendars, previous-year question papers, syllabus PDFs, and results.',
    url: 'https://upsc.gov.in/',
  },
  {
    title: 'Press Information Bureau (PIB)',
    category: 'Current Affairs',
    description: 'Authentic Government of India press releases, policy launches, and cabinet summaries.',
    url: 'https://pib.gov.in/',
  },
  {
    title: 'PRS Legislative Research',
    category: 'Polity & Bills',
    description: 'Non-partisan summaries of parliamentary bills, acts, budgets, and committee reports.',
    url: 'https://prsindia.org/',
  },
  {
    title: 'Sansad TV',
    category: 'Current Affairs & Analysis',
    description: 'Parliament proceedings and policy discussions on economy, IR, and governance.',
    url: 'https://sansadtv.nic.in/',
  },
  {
    title: 'NCERT Official Textbooks',
    category: 'Foundation Reading',
    description: 'Free official PDFs for Classes 6–12 covering History, Geography, Polity, and Economics.',
    url: 'https://ncert.nic.in/textbook.php',
  },
  {
    title: 'MoEFCC Portal',
    category: 'Environment',
    description: 'Ministry of Environment, Forest and Climate Change reports and conservation notifications.',
    url: 'https://moef.gov.in/',
  },
];

export const MARKET_OFFICIAL_LINKS = [
  {
    title: 'NSE India — Live Indices & Learning',
    description: 'Official National Stock Exchange portal for NIFTY 50, market statistics, and free investor modules.',
    url: 'https://www.nseindia.com/learn',
  },
  {
    title: 'BSE India — SENSEX & Market Data',
    description: 'Official Bombay Stock Exchange portal with verified announcements and indices.',
    url: 'https://www.bseindia.com/',
  },
  {
    title: 'SEBI Investor Education',
    description: 'Official regulator guides on personal finance, mutual funds, and avoiding scams.',
    url: 'https://investor.sebi.gov.in/iematerial.html',
  },
  {
    title: 'SEBI Personal Securities Guide',
    description: 'Foundational handbook explaining stocks, bonds, demat accounts, and risk.',
    url: 'https://investor.sebi.gov.in/personalsecurities.html',
  },
  {
    title: 'NISM Knowledge Base',
    description: 'National Institute of Securities Markets learning resources for finance students.',
    url: 'https://www.nism.ac.in/knowledge_base/understand-the-basics-of-securities-markets',
  },
  {
    title: 'SEBI SCORES Portal',
    description: 'Official investor grievance redressal platform regulated by SEBI.',
    url: 'https://scores.sebi.gov.in/',
  },
];
