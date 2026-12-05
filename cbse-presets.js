(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    var data = factory();
    root.CBSE_PRESETS = data.PRESETS;
    root.CBSE_CATALOG = data.CATALOG;
    root.CBSE_FLASHCARDS = data.DEFAULT_FLASHCARDS;
    root.CBSE_GET_CHAPTERS = data.getChaptersForCatalogSubject;
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function makeChapters(subjectId, items) {
    return items.map(function (item, idx) {
      return {
        id: subjectId + '-ch-' + (idx + 1),
        subjectId: subjectId,
        title: item.title,
        unit: item.unit || 'NCERT',
        weightage: item.weightage || null,
        targetDate: item.targetDate,
        done: Boolean(item.done),
        completedAt: item.done ? '2026-12-01' : null,
        estimatedHours: item.hours || 2.5,
        confidence: item.confidence || (item.done ? 'strong' : 'medium')
      };
    });
  }

  // Official CBSE 2027 Board Examination Subject Catalog
  // Theory Exam Dates as per CBSE Official 2027 Date Sheet (released Nov 6, 2026). All papers start at 10:30 AM IST.
  var CATALOG = {
    '12': [
      { id: 'cbse12-phy', subject: 'Physics', code: '042', date: '2027-02-16', time: '10:30', durationMinutes: 180, maxMarks: 70, color: '#0ea5e9', stream: 'Science' },
      { id: 'cbse12-pe', subject: 'Physical Education', code: '048', date: '2027-02-18', time: '10:30', durationMinutes: 180, maxMarks: 70, color: '#f97316', stream: 'Elective' },
      { id: 'cbse12-acc', subject: 'Accountancy', code: '055', date: '2027-02-23', time: '10:30', durationMinutes: 180, maxMarks: 80, color: '#f59e0b', stream: 'Commerce' },
      { id: 'cbse12-geo', subject: 'Geography', code: '029', date: '2027-02-25', time: '10:30', durationMinutes: 180, maxMarks: 70, color: '#10b981', stream: 'Humanities' },
      { id: 'cbse12-chem', subject: 'Chemistry', code: '043', date: '2027-02-27', time: '10:30', durationMinutes: 180, maxMarks: 70, color: '#14b8a6', stream: 'Science' },
      { id: 'cbse12-psy', subject: 'Psychology', code: '037', date: '2027-03-02', time: '10:30', durationMinutes: 180, maxMarks: 70, color: '#a855f7', stream: 'Humanities' },
      { id: 'cbse12-eng', subject: 'English Core', code: '301', date: '2027-03-05', time: '10:30', durationMinutes: 180, maxMarks: 80, color: '#6366f1', stream: 'Core' },
      { id: 'cbse12-math', subject: 'Mathematics', code: '041', date: '2027-03-09', time: '10:30', durationMinutes: 180, maxMarks: 80, color: '#8b5cf6', stream: 'Science / Commerce' },
      { id: 'cbse12-appmath', subject: 'Applied Mathematics', code: '241', date: '2027-03-09', time: '10:30', durationMinutes: 180, maxMarks: 80, color: '#7c3aed', stream: 'Commerce / Humanities' },
      { id: 'cbse12-hin', subject: 'Hindi Core', code: '302', date: '2027-03-13', time: '10:30', durationMinutes: 180, maxMarks: 80, color: '#eab308', stream: 'Core' },
      { id: 'cbse12-eco', subject: 'Economics', code: '030', date: '2027-03-16', time: '10:30', durationMinutes: 180, maxMarks: 80, color: '#10b981', stream: 'Commerce / Humanities' },
      { id: 'cbse12-pol', subject: 'Political Science', code: '028', date: '2027-03-19', time: '10:30', durationMinutes: 180, maxMarks: 80, color: '#0284c7', stream: 'Humanities' },
      { id: 'cbse12-bio', subject: 'Biology', code: '044', date: '2027-03-25', time: '10:30', durationMinutes: 180, maxMarks: 70, color: '#22c55e', stream: 'Science' },
      { id: 'cbse12-his', subject: 'History', code: '027', date: '2027-03-27', time: '10:30', durationMinutes: 180, maxMarks: 80, color: '#ec4899', stream: 'Humanities' },
      { id: 'cbse12-soc', subject: 'Sociology', code: '039', date: '2027-03-30', time: '10:30', durationMinutes: 180, maxMarks: 80, color: '#f43f5e', stream: 'Humanities' },
      { id: 'cbse12-cs', subject: 'Computer Science', code: '083', date: '2027-03-31', time: '10:30', durationMinutes: 180, maxMarks: 70, color: '#ec4899', stream: 'Science' },
      { id: 'cbse12-ip', subject: 'Informatics Practices', code: '065', date: '2027-03-31', time: '10:30', durationMinutes: 180, maxMarks: 70, color: '#06b6d4', stream: 'Commerce / Humanities' },
      { id: 'cbse12-bst', subject: 'Business Studies', code: '054', date: '2027-04-01', time: '10:30', durationMinutes: 180, maxMarks: 80, color: '#3b82f6', stream: 'Commerce' }
    ],
    '10': [
      { id: 'cbse10-math', subject: 'Mathematics Standard', code: '041', date: '2027-02-17', time: '10:30', durationMinutes: 180, maxMarks: 80, color: '#ec4899', stream: 'Class 10' },
      { id: 'cbse10-mathb', subject: 'Mathematics Basic', code: '241', date: '2027-02-17', time: '10:30', durationMinutes: 180, maxMarks: 80, color: '#f43f5e', stream: 'Class 10' },
      { id: 'cbse10-sci', subject: 'Science', code: '086', date: '2027-02-22', time: '10:30', durationMinutes: 180, maxMarks: 80, color: '#0ea5e9', stream: 'Class 10' },
      { id: 'cbse10-it', subject: 'Information Technology', code: '402', date: '2027-02-24', time: '10:30', durationMinutes: 120, maxMarks: 50, color: '#8b5cf6', stream: 'Class 10 Skill' },
      { id: 'cbse10-ai', subject: 'Artificial Intelligence', code: '417', date: '2027-02-24', time: '10:30', durationMinutes: 120, maxMarks: 50, color: '#06b6d4', stream: 'Class 10 Skill' },
      { id: 'cbse10-eng', subject: 'English Lang & Lit', code: '184', date: '2027-02-26', time: '10:30', durationMinutes: 180, maxMarks: 80, color: '#6366f1', stream: 'Class 10' },
      { id: 'cbse10-hin', subject: 'Hindi Course A', code: '002', date: '2027-03-03', time: '10:30', durationMinutes: 180, maxMarks: 80, color: '#f59e0b', stream: 'Class 10' },
      { id: 'cbse10-sst', subject: 'Social Science', code: '087', date: '2027-03-08', time: '10:30', durationMinutes: 180, maxMarks: 80, color: '#10b981', stream: 'Class 10' }
    ]
  };

  function pickExam(classKey, id, overrideId) {
    var found = CATALOG[classKey].find(function (item) { return item.id === id; });
    return {
      id: overrideId || found.id,
      subject: found.subject,
      code: found.code,
      date: found.date,
      time: found.time,
      durationMinutes: found.durationMinutes,
      maxMarks: found.maxMarks,
      center: 'CBSE Exam Centre',
      color: found.color
    };
  }

  var DEFAULT_CHECKLIST = [
    { id: 'chk-1', text: 'Original CBSE Admit Card signed by Principal & Parent', done: false },
    { id: 'chk-2', text: 'School Photo Identity Card (mandatory with Admit Card)', done: false },
    { id: 'chk-3', text: 'Transparent pouch with 2 blue/royal-blue ballpoint pens & geometry set', done: false },
    { id: 'chk-4', text: 'Signed Practical Lab Record & Investigatory Project Files ready', done: false },
    { id: 'chk-5', text: 'Verify subject codes & exam centre reporting (reach by 10:00 AM IST)', done: false }
  ];

  // Official NCERT Chapter Banks keyed by catalog ID
  var CHAPTER_BANK = {
    'cbse12-phy': [
      { title: 'Electric Charges and Fields', unit: 'Electrostatics', weightage: '16M (Unit I-II)', targetDate: '2026-11-20', done: true, hours: 3, confidence: 'strong' },
      { title: 'Electrostatic Potential and Capacitance', unit: 'Electrostatics', weightage: '16M (Unit I-II)', targetDate: '2026-11-26', done: true, hours: 3, confidence: 'strong' },
      { title: 'Current Electricity', unit: 'Current Electricity', weightage: '16M (Unit I-II)', targetDate: '2026-12-02', done: false, hours: 3.5, confidence: 'weak' },
      { title: 'Moving Charges and Magnetism', unit: 'Magnetism', weightage: '17M (Unit III-IV)', targetDate: '2026-12-08', done: false, hours: 3.5, confidence: 'medium' },
      { title: 'Magnetism and Matter', unit: 'Magnetism', weightage: '17M (Unit III-IV)', targetDate: '2026-12-12', done: false, hours: 2, confidence: 'medium' },
      { title: 'Electromagnetic Induction', unit: 'EMI & AC', weightage: '17M (Unit III-IV)', targetDate: '2026-12-18', done: false, hours: 2.5, confidence: 'medium' },
      { title: 'Alternating Current', unit: 'EMI & AC', weightage: '17M (Unit III-IV)', targetDate: '2026-12-23', done: false, hours: 3, confidence: 'weak' },
      { title: 'Electromagnetic Waves', unit: 'EM Waves', weightage: '18M (Unit V-VI)', targetDate: '2026-12-27', done: false, hours: 1.5, confidence: 'strong' },
      { title: 'Ray Optics and Optical Instruments', unit: 'Optics', weightage: '18M (Unit V-VI)', targetDate: '2027-01-04', done: false, hours: 4, confidence: 'weak' },
      { title: 'Wave Optics', unit: 'Optics', weightage: '18M (Unit V-VI)', targetDate: '2027-01-10', done: false, hours: 3, confidence: 'medium' },
      { title: 'Dual Nature of Radiation and Matter', unit: 'Modern Physics', weightage: '12M (Unit VII-VIII)', targetDate: '2027-01-16', done: false, hours: 2, confidence: 'medium' },
      { title: 'Atoms', unit: 'Modern Physics', weightage: '12M (Unit VII-VIII)', targetDate: '2027-01-21', done: false, hours: 2, confidence: 'medium' },
      { title: 'Nuclei', unit: 'Modern Physics', weightage: '12M (Unit VII-VIII)', targetDate: '2027-01-26', done: false, hours: 2, confidence: 'medium' },
      { title: 'Semiconductor Electronics', unit: 'Electronic Devices', weightage: '7M', targetDate: '2027-02-02', done: false, hours: 3, confidence: 'medium' }
    ],
    'cbse12-chem': [
      { title: 'Solutions', unit: 'Physical Chemistry', weightage: '7M', targetDate: '2026-11-22', done: true, hours: 2.5, confidence: 'strong' },
      { title: 'Electrochemistry', unit: 'Physical Chemistry', weightage: '9M', targetDate: '2026-11-30', done: true, hours: 3.5, confidence: 'medium' },
      { title: 'Chemical Kinetics', unit: 'Physical Chemistry', weightage: '7M', targetDate: '2026-12-04', done: false, hours: 3, confidence: 'weak' },
      { title: 'The d- and f-Block Elements', unit: 'Inorganic Chemistry', weightage: '7M', targetDate: '2026-12-10', done: false, hours: 3, confidence: 'medium' },
      { title: 'Coordination Compounds', unit: 'Inorganic Chemistry', weightage: '7M', targetDate: '2026-12-17', done: false, hours: 3.5, confidence: 'weak' },
      { title: 'Haloalkanes and Haloarenes', unit: 'Organic Chemistry', weightage: '6M', targetDate: '2026-12-24', done: false, hours: 3, confidence: 'medium' },
      { title: 'Alcohols, Phenols and Ethers', unit: 'Organic Chemistry', weightage: '6M', targetDate: '2027-01-02', done: false, hours: 3.5, confidence: 'medium' },
      { title: 'Aldehydes, Ketones and Carboxylic Acids', unit: 'Organic Chemistry', weightage: '8M', targetDate: '2027-01-11', done: false, hours: 4, confidence: 'weak' },
      { title: 'Amines', unit: 'Organic Chemistry', weightage: '6M', targetDate: '2027-01-19', done: false, hours: 2.5, confidence: 'medium' },
      { title: 'Biomolecules', unit: 'Organic Chemistry', weightage: '7M', targetDate: '2027-01-28', done: false, hours: 2, confidence: 'strong' }
    ],
    'cbse12-math': [
      { title: 'Relations and Functions', unit: 'Relations & Functions', weightage: '8M', targetDate: '2026-11-18', done: true, hours: 2.5, confidence: 'strong' },
      { title: 'Inverse Trigonometric Functions', unit: 'Relations & Functions', weightage: '8M', targetDate: '2026-11-24', done: true, hours: 2, confidence: 'medium' },
      { title: 'Matrices', unit: 'Algebra', weightage: '10M', targetDate: '2026-12-01', done: true, hours: 2.5, confidence: 'strong' },
      { title: 'Determinants', unit: 'Algebra', weightage: '10M', targetDate: '2026-12-04', done: false, hours: 3, confidence: 'medium' },
      { title: 'Continuity and Differentiability', unit: 'Calculus', weightage: '35M (Calculus)', targetDate: '2026-12-12', done: false, hours: 4, confidence: 'weak' },
      { title: 'Application of Derivatives', unit: 'Calculus', weightage: '35M (Calculus)', targetDate: '2026-12-20', done: false, hours: 3.5, confidence: 'medium' },
      { title: 'Integrals', unit: 'Calculus', weightage: '35M (Calculus)', targetDate: '2026-12-30', done: false, hours: 5, confidence: 'weak' },
      { title: 'Application of Integrals', unit: 'Calculus', weightage: '35M (Calculus)', targetDate: '2027-01-07', done: false, hours: 2.5, confidence: 'medium' },
      { title: 'Differential Equations', unit: 'Calculus', weightage: '35M (Calculus)', targetDate: '2027-01-15', done: false, hours: 3, confidence: 'medium' },
      { title: 'Vector Algebra', unit: 'Vectors & 3D', weightage: '14M', targetDate: '2027-01-22', done: false, hours: 2.5, confidence: 'medium' },
      { title: 'Three Dimensional Geometry', unit: 'Vectors & 3D', weightage: '14M', targetDate: '2027-01-29', done: false, hours: 3.5, confidence: 'weak' },
      { title: 'Linear Programming', unit: 'LPP', weightage: '5M', targetDate: '2027-02-04', done: false, hours: 1.5, confidence: 'strong' },
      { title: 'Probability', unit: 'Probability', weightage: '8M', targetDate: '2027-02-10', done: false, hours: 3, confidence: 'medium' }
    ],
    'cbse12-eng': [
      { title: 'Flamingo Prose (The Last Lesson – Going Places)', unit: 'Flamingo', weightage: '20M', targetDate: '2026-12-09', done: false, hours: 3, confidence: 'medium' },
      { title: 'Flamingo Poetry (My Mother at Sixty-Six – Aunt Jennifer)', unit: 'Flamingo', weightage: '10M', targetDate: '2026-12-19', done: false, hours: 2.5, confidence: 'medium' },
      { title: 'Vistas Supplementary Reader (All Chapters)', unit: 'Vistas', weightage: '10M', targetDate: '2027-01-08', done: false, hours: 3, confidence: 'medium' },
      { title: 'Unseen Passages & Creative Writing Skills', unit: 'Reading & Writing', weightage: '40M', targetDate: '2027-01-26', done: false, hours: 2.5, confidence: 'strong' }
    ],
    'cbse12-cs': [
      { title: 'Revision Tour, Functions & Exception Handling', unit: 'Python', weightage: '40M (Unit 1)', targetDate: '2026-11-28', done: true, hours: 3, confidence: 'strong' },
      { title: 'File Handling (Text, Binary & CSV Files)', unit: 'Python', weightage: '40M (Unit 1)', targetDate: '2026-12-10', done: false, hours: 3, confidence: 'medium' },
      { title: 'Data Structures: Stack (List Implementation)', unit: 'Python', weightage: '40M (Unit 1)', targetDate: '2026-12-20', done: false, hours: 2.5, confidence: 'medium' },
      { title: 'Computer Networks & Communication Protocols', unit: 'Networking', weightage: '10M (Unit 2)', targetDate: '2027-01-05', done: false, hours: 3, confidence: 'medium' },
      { title: 'Database Concepts, SQL Queries & Python-MySQL', unit: 'Database', weightage: '20M (Unit 3)', targetDate: '2027-01-24', done: false, hours: 3.5, confidence: 'weak' }
    ],
    // All 13 official NCERT Class 12 Biology chapters listed individually
    'cbse12-bio': [
      { title: 'Sexual Reproduction in Flowering Plants', unit: 'Reproduction', weightage: '16M (Unit VI)', targetDate: '2026-11-24', done: true, hours: 3, confidence: 'strong' },
      { title: 'Human Reproduction', unit: 'Reproduction', weightage: '16M (Unit VI)', targetDate: '2026-12-01', done: false, hours: 3, confidence: 'medium' },
      { title: 'Reproductive Health', unit: 'Reproduction', weightage: '16M (Unit VI)', targetDate: '2026-12-06', done: false, hours: 2, confidence: 'strong' },
      { title: 'Principles of Inheritance and Variation', unit: 'Genetics & Evolution', weightage: '20M (Unit VII)', targetDate: '2026-12-13', done: false, hours: 4, confidence: 'weak' },
      { title: 'Molecular Basis of Inheritance', unit: 'Genetics & Evolution', weightage: '20M (Unit VII)', targetDate: '2026-12-21', done: false, hours: 4.5, confidence: 'weak' },
      { title: 'Evolution', unit: 'Genetics & Evolution', weightage: '20M (Unit VII)', targetDate: '2026-12-28', done: false, hours: 2.5, confidence: 'medium' },
      { title: 'Human Health and Disease', unit: 'Biology & Human Welfare', weightage: '12M (Unit VIII)', targetDate: '2027-01-04', done: false, hours: 3, confidence: 'medium' },
      { title: 'Microbes in Human Welfare', unit: 'Biology & Human Welfare', weightage: '12M (Unit VIII)', targetDate: '2027-01-10', done: false, hours: 2, confidence: 'strong' },
      { title: 'Biotechnology: Principles and Processes', unit: 'Biotechnology', weightage: '12M (Unit IX)', targetDate: '2027-01-18', done: false, hours: 3, confidence: 'medium' },
      { title: 'Biotechnology and its Applications', unit: 'Biotechnology', weightage: '12M (Unit IX)', targetDate: '2027-01-25', done: false, hours: 2.5, confidence: 'medium' },
      { title: 'Organisms and Populations', unit: 'Ecology', weightage: '10M (Unit X)', targetDate: '2027-02-02', done: false, hours: 2.5, confidence: 'medium' },
      { title: 'Ecosystem', unit: 'Ecology', weightage: '10M (Unit X)', targetDate: '2027-02-08', done: false, hours: 2, confidence: 'strong' },
      { title: 'Biodiversity and Conservation', unit: 'Ecology', weightage: '10M (Unit X)', targetDate: '2027-02-14', done: false, hours: 2, confidence: 'strong' }
    ],
    'cbse12-pe': [
      { title: 'Management of Sporting Events & Children/Women in Sports', unit: 'Unit 1–2', weightage: '15M', targetDate: '2026-12-18', done: false, hours: 2.5, confidence: 'medium' },
      { title: 'Yoga, Lifestyle Diseases & Physical Education for CWSN', unit: 'Unit 3–4', weightage: '15M', targetDate: '2027-01-04', done: false, hours: 2.5, confidence: 'strong' },
      { title: 'Sports & Nutrition, Test & Measurement, Physiology', unit: 'Unit 5–7', weightage: '20M', targetDate: '2027-01-20', done: false, hours: 3, confidence: 'medium' },
      { title: 'Biomechanics, Psychology & Training in Sports', unit: 'Unit 8–10', weightage: '20M', targetDate: '2027-02-04', done: false, hours: 3, confidence: 'medium' }
    ],
    'cbse12-acc': [
      { title: 'Partnership Fundamentals & Valuation of Goodwill', unit: 'Partnership', weightage: '36M (Part A)', targetDate: '2026-11-25', done: true, hours: 3.5, confidence: 'strong' },
      { title: 'Change in PSR, Admission, Retirement & Death', unit: 'Partnership', weightage: '36M (Part A)', targetDate: '2026-12-03', done: false, hours: 4.5, confidence: 'weak' },
      { title: 'Dissolution of a Partnership Firm', unit: 'Partnership', weightage: '36M (Part A)', targetDate: '2026-12-14', done: false, hours: 3, confidence: 'medium' },
      { title: 'Accounting for Share Capital', unit: 'Company Accounts', weightage: '24M (Part A)', targetDate: '2026-12-26', done: false, hours: 4, confidence: 'weak' },
      { title: 'Issue of Debentures', unit: 'Company Accounts', weightage: '24M (Part A)', targetDate: '2027-01-06', done: false, hours: 3, confidence: 'medium' },
      { title: 'Financial Statements, Comparative & Accounting Ratios', unit: 'Analysis (Part B)', weightage: '12M', targetDate: '2027-01-18', done: false, hours: 3.5, confidence: 'medium' },
      { title: 'Cash Flow Statement', unit: 'Analysis (Part B)', weightage: '8M', targetDate: '2027-01-30', done: false, hours: 3.5, confidence: 'weak' }
    ],
    'cbse12-bst': [
      { title: 'Nature, Principles of Management & Business Environment', unit: 'Part A', weightage: '16M', targetDate: '2026-12-02', done: true, hours: 3, confidence: 'strong' },
      { title: 'Planning & Organising', unit: 'Part A', weightage: '14M', targetDate: '2026-12-16', done: false, hours: 3, confidence: 'medium' },
      { title: 'Staffing, Directing & Controlling', unit: 'Part A', weightage: '20M', targetDate: '2027-01-05', done: false, hours: 4, confidence: 'medium' },
      { title: 'Financial Management & Financial Markets', unit: 'Part B', weightage: '15M', targetDate: '2027-01-22', done: false, hours: 3.5, confidence: 'weak' },
      { title: 'Marketing & Consumer Protection', unit: 'Part B', weightage: '15M', targetDate: '2027-02-08', done: false, hours: 3, confidence: 'strong' }
    ],
    'cbse12-eco': [
      { title: 'National Income and Related Aggregates', unit: 'Macroeconomics', weightage: '10M', targetDate: '2026-12-04', done: false, hours: 3.5, confidence: 'weak' },
      { title: 'Money and Banking', unit: 'Macroeconomics', weightage: '6M', targetDate: '2026-12-14', done: false, hours: 2.5, confidence: 'strong' },
      { title: 'Determination of Income and Employment', unit: 'Macroeconomics', weightage: '12M', targetDate: '2026-12-26', done: false, hours: 4, confidence: 'weak' },
      { title: 'Government Budget & Balance of Payments', unit: 'Macroeconomics', weightage: '12M', targetDate: '2027-01-08', done: false, hours: 3, confidence: 'medium' },
      { title: 'Development Experience (1947–90) & Economic Reforms 1991', unit: 'Indian Eco Dev', weightage: '12M', targetDate: '2027-01-20', done: false, hours: 3.5, confidence: 'medium' },
      { title: 'Current Challenges & India-China-Pakistan Comparison', unit: 'Indian Eco Dev', weightage: '28M', targetDate: '2027-02-05', done: false, hours: 4, confidence: 'medium' }
    ],
    'cbse12-appmath': [
      { title: 'Numbers, Quantification & Numerical Applications', unit: 'Unit 1', weightage: '11M', targetDate: '2026-12-10', done: true, hours: 3, confidence: 'medium' },
      { title: 'Matrices, Determinants & Calculus', unit: 'Unit 2–3', weightage: '25M', targetDate: '2026-12-28', done: false, hours: 5, confidence: 'weak' },
      { title: 'Probability Distributions & Inferential Statistics', unit: 'Unit 4–5', weightage: '15M', targetDate: '2027-01-16', done: false, hours: 3.5, confidence: 'medium' },
      { title: 'Time Series, Financial Mathematics & Linear Programming', unit: 'Unit 6–8', weightage: '29M', targetDate: '2027-02-02', done: false, hours: 4, confidence: 'medium' }
    ],
    'cbse12-his': [
      { title: 'Themes in Indian History I (Bricks, Kings, Kinship, Thinkers)', unit: 'Part I', weightage: '25M', targetDate: '2026-12-01', done: true, hours: 3.5, confidence: 'strong' },
      { title: 'Themes in Indian History II (Travellers, Bhakti-Sufi, Vijayanagara, Mughals)', unit: 'Part II', weightage: '25M', targetDate: '2026-12-22', done: false, hours: 4, confidence: 'medium' },
      { title: 'Themes in Indian History III (Colonialism, 1857, Gandhi, Constitution)', unit: 'Part III', weightage: '25M', targetDate: '2027-01-18', done: false, hours: 4.5, confidence: 'medium' },
      { title: 'Map Work & Source-Based Questions Practice', unit: 'Maps', weightage: '5M', targetDate: '2027-02-10', done: false, hours: 2.5, confidence: 'medium' }
    ],
    'cbse12-pol': [
      { title: 'End of Bipolarity, Contemporary Centres & South Asia', unit: 'World Politics', weightage: '20M', targetDate: '2026-12-15', done: false, hours: 3.5, confidence: 'medium' },
      { title: 'International Organisations, Security, Environment & Globalisation', unit: 'World Politics', weightage: '20M', targetDate: '2027-01-05', done: false, hours: 3.5, confidence: 'medium' },
      { title: 'Challenges of Nation-Building to Crisis of Democratic Order', unit: 'Indian Politics', weightage: '20M', targetDate: '2027-01-22', done: false, hours: 4, confidence: 'medium' },
      { title: 'Regional Aspirations & Recent Developments in Indian Politics', unit: 'Indian Politics', weightage: '20M', targetDate: '2027-02-08', done: false, hours: 3.5, confidence: 'medium' }
    ],
    'cbse12-geo': [
      { title: 'Human Geography, Population & Human Development', unit: 'Book 1', weightage: '18M', targetDate: '2026-12-14', done: false, hours: 3, confidence: 'medium' },
      { title: 'Primary, Secondary, Tertiary Activities, Transport & Trade', unit: 'Book 1', weightage: '17M', targetDate: '2027-01-04', done: false, hours: 3.5, confidence: 'medium' },
      { title: 'India: Population, Settlements, Land, Water & Minerals', unit: 'Book 2', weightage: '20M', targetDate: '2027-01-20', done: false, hours: 3.5, confidence: 'medium' },
      { title: 'Planning, Transport, International Trade & Map Work', unit: 'Book 2 & Maps', weightage: '15M', targetDate: '2027-02-05', done: false, hours: 3, confidence: 'medium' }
    ],
    'cbse12-psy': [
      { title: 'Variations in Psychological Attributes & Self and Personality', unit: 'Ch 1–2', weightage: '26M', targetDate: '2026-12-18', done: false, hours: 3.5, confidence: 'medium' },
      { title: 'Meeting Life Challenges & Psychological Disorders', unit: 'Ch 3–4', weightage: '20M', targetDate: '2027-01-10', done: false, hours: 3.5, confidence: 'medium' },
      { title: 'Therapeutic Approaches, Attitude & Group Processes', unit: 'Ch 5–7', weightage: '24M', targetDate: '2027-02-02', done: false, hours: 3.5, confidence: 'medium' }
    ],
    'cbse12-soc': [
      { title: 'Demographic Structure, Social Institutions & Inequality', unit: 'Indian Society', weightage: '40M', targetDate: '2026-12-22', done: false, hours: 3.5, confidence: 'medium' },
      { title: 'Structural & Cultural Change, Rural/Industrial Society & Movements', unit: 'Social Change', weightage: '40M', targetDate: '2027-01-25', done: false, hours: 4, confidence: 'medium' }
    ],
    'cbse12-hin': [
      { title: 'Aroh & Vitan Gadya-Padya Khand', unit: 'Literature', weightage: '40M', targetDate: '2026-12-28', done: false, hours: 4, confidence: 'medium' },
      { title: 'Abhivyakti aur Madhyam & Rachnatmak Lekhan', unit: 'Writing & Reading', weightage: '40M', targetDate: '2027-01-26', done: false, hours: 3, confidence: 'medium' }
    ],
    'cbse12-ip': [
      { title: 'Data Handling using Pandas & Data Visualization', unit: 'Python Pandas', weightage: '25M', targetDate: '2026-12-20', done: false, hours: 3.5, confidence: 'medium' },
      { title: 'Database Query using SQL', unit: 'SQL', weightage: '25M', targetDate: '2027-01-15', done: false, hours: 3.5, confidence: 'medium' },
      { title: 'Computer Networks & Societal Impacts', unit: 'Networks & Ethics', weightage: '20M', targetDate: '2027-02-05', done: false, hours: 3, confidence: 'strong' }
    ],
    // Accurate CBSE Class 10 Maths weightages (6M Number Systems + 20M Algebra = 26M total)
    'cbse10-math': [
      { title: 'Real Numbers', unit: 'Number Systems', weightage: '6M', targetDate: '2026-11-28', done: true, hours: 2, confidence: 'strong' },
      { title: 'Polynomials & Pair of Linear Equations in Two Variables', unit: 'Algebra', weightage: '20M (Algebra)', targetDate: '2026-12-06', done: false, hours: 3, confidence: 'medium' },
      { title: 'Quadratic Equations & Arithmetic Progressions', unit: 'Algebra', weightage: '20M (Algebra)', targetDate: '2026-12-14', done: false, hours: 3.5, confidence: 'medium' },
      { title: 'Triangles, Coordinate Geometry & Circles', unit: 'Coord & Geometry', weightage: '21M (6M+15M)', targetDate: '2027-01-03', done: false, hours: 4, confidence: 'weak' },
      { title: 'Trigonometry & Applications of Trigonometry', unit: 'Trigonometry', weightage: '12M', targetDate: '2027-01-16', done: false, hours: 3.5, confidence: 'medium' },
      { title: 'Areas Related to Circles, Surface Areas, Statistics & Probability', unit: 'Mensuration & Stats', weightage: '21M (10M+11M)', targetDate: '2027-01-29', done: false, hours: 3.5, confidence: 'medium' }
    ],
    'cbse10-sci': [
      { title: 'Chemical Reactions, Acids, Bases & Salts', unit: 'Chemistry', weightage: '25M (Unit I)', targetDate: '2026-11-28', done: true, hours: 3, confidence: 'strong' },
      { title: 'Metals, Non-metals & Carbon Compounds', unit: 'Chemistry', weightage: '25M (Unit I)', targetDate: '2026-12-12', done: false, hours: 3.5, confidence: 'medium' },
      { title: 'Life Processes & Control and Coordination', unit: 'Biology', weightage: '25M (Unit II)', targetDate: '2026-12-22', done: false, hours: 3.5, confidence: 'medium' },
      { title: 'Reproduction & Heredity', unit: 'Biology', weightage: '25M (Unit II)', targetDate: '2027-01-05', done: false, hours: 3, confidence: 'medium' },
      { title: 'Light: Reflection, Refraction & Human Eye', unit: 'Physics', weightage: '12M (Unit III)', targetDate: '2027-01-16', done: false, hours: 3.5, confidence: 'weak' },
      { title: 'Electricity, Magnetic Effects & Our Environment', unit: 'Physics & Env', weightage: '18M (13M+5M)', targetDate: '2027-01-28', done: false, hours: 3.5, confidence: 'medium' }
    ],
    'cbse10-eng': [
      { title: 'First Flight Prose & Poetry', unit: 'Literature', weightage: '25M', targetDate: '2026-12-24', done: false, hours: 3.5, confidence: 'medium' },
      { title: 'Footprints Without Feet + Grammar & Writing', unit: 'Supplementary & Writing', weightage: '55M', targetDate: '2027-01-22', done: false, hours: 4, confidence: 'medium' }
    ],
    'cbse10-hin': [
      { title: 'Kshitij & Kritika Gadya-Padya Khand', unit: 'Literature', weightage: '40M', targetDate: '2027-01-08', done: false, hours: 3, confidence: 'medium' },
      { title: 'Vyakaran & Rachnatmak Lekhan', unit: 'Grammar', weightage: '40M', targetDate: '2027-01-26', done: false, hours: 2.5, confidence: 'medium' }
    ],
    'cbse10-sst': [
      { title: 'History: Nationalism in Europe & India, Print Culture', unit: 'History', weightage: '20M', targetDate: '2026-12-18', done: false, hours: 4, confidence: 'medium' },
      { title: 'Geography: Resources, Agriculture, Minerals & Manufacturing', unit: 'Geography', weightage: '20M', targetDate: '2027-01-08', done: false, hours: 3.5, confidence: 'medium' },
      { title: 'Political Science & Economics + Map Work', unit: 'Civics & Eco', weightage: '40M', targetDate: '2027-01-25', done: false, hours: 4, confidence: 'medium' }
    ],
    'cbse10-it': [
      { title: 'Communication, Self-Management & ICT Skills', unit: 'Employability', weightage: '10M', targetDate: '2026-12-20', done: false, hours: 2, confidence: 'strong' },
      { title: 'Digital Documentation, Electronic Spreadsheet & DBMS (SQL)', unit: 'Subject Specific', weightage: '40M', targetDate: '2027-01-20', done: false, hours: 3.5, confidence: 'medium' }
    ],
    'cbse10-ai': [
      { title: 'Communication, Self-Management & ICT Skills', unit: 'Employability', weightage: '10M', targetDate: '2026-12-18', done: false, hours: 2, confidence: 'strong' },
      { title: 'AI Project Cycle & Advancing AI Domains', unit: 'Subject Specific', weightage: '15M', targetDate: '2027-01-04', done: false, hours: 2.5, confidence: 'medium' },
      { title: 'Data Science, Computer Vision & Natural Language Processing', unit: 'Subject Specific', weightage: '15M', targetDate: '2027-01-18', done: false, hours: 3, confidence: 'medium' },
      { title: 'Model Evaluation (Confusion Matrix, Precision & Recall)', unit: 'Subject Specific', weightage: '10M', targetDate: '2027-01-30', done: false, hours: 2, confidence: 'weak' }
    ]
  };

  // Alias Mathematics Basic (241) to Mathematics Standard (041) NCERT chapter list
  CHAPTER_BANK['cbse10-mathb'] = CHAPTER_BANK['cbse10-math'];

  function getChaptersForCatalogSubject(catalogId, overrideSubjectId) {
    var list = CHAPTER_BANK[catalogId] || [];
    var targetId = overrideSubjectId || catalogId;
    return makeChapters(targetId, list);
  }

  function buildOfficialMilestones(classGrade) {
    if (classGrade === '10') {
      return [
        { id: 'ms-10-pb1', title: 'Pre-Board I Examinations', category: 'pre-board', date: '2026-12-14', time: '09:00', notes: 'Full NCERT syllabus internal pre-board.', done: false },
        { id: 'ms-10-prac-win', title: 'CBSE Internal Assessment & Practicals Window Opens (Regular Schools)', category: 'practical', date: '2027-01-01', time: '09:00', notes: 'Official CBSE Class 10 internal assessment window: Jan 1 – Feb 13, 2027.', done: false },
        { id: 'ms-10-prac-sub', title: 'Science Lab Record & Subject Enrichment Submission', category: 'practical', date: '2027-01-22', time: '09:00', notes: 'Submit lab manual, portfolio & maths/SST project files.', done: false },
        { id: 'ms-10-admit', title: 'CBSE Class 10 Admit Card Distribution (Expected)', category: 'admit-card', date: '2027-02-04', time: '10:00', notes: 'Collect signed admit card from school; verify roll no. & subjects.', done: false },
        { id: 'ms-10-prac-end', title: 'CBSE Practical & Internal Marks Upload Deadline', category: 'practical', date: '2027-02-13', time: '17:00', notes: 'Last day of official CBSE regular school practical window.', done: false },
        { id: 'ms-10-result', title: 'CBSE Class 10 Board Result Day (Expected)', category: 'result', date: '2027-05-12', time: '12:00', notes: 'Check cbseresults.nic.in / DigiLocker using Roll No. & Admit Card ID.', done: false }
      ];
    }
    return [
      { id: 'ms-12-pb1', title: 'Pre-Board I Examinations Begin', category: 'pre-board', date: '2026-12-14', time: '09:00', notes: 'Full syllabus school Pre-Board I based on 2027 CBSE sample paper pattern.', done: false },
      { id: 'ms-12-prac-win', title: 'CBSE Practical Exams Window Opens (Regular Schools)', category: 'practical', date: '2027-01-01', time: '09:00', notes: 'Official CBSE 2027 practical & project viva window: Jan 1 – Feb 13, 2027 (Winter-bound: Nov 9 – Dec 19, 2026).', done: false },
      { id: 'ms-12-pb2', title: 'Pre-Board II & Sample Paper Review', category: 'pre-board', date: '2027-01-08', time: '09:00', notes: 'Second pre-board round focused on 3-hour speed & presentation.', done: false },
      { id: 'ms-12-prac-ext1', title: 'External Practical Exam & Project Viva (Session 1)', category: 'practical', date: '2027-01-20', time: '09:00', notes: 'Bring signed lab record, investigatory project file, and School ID.', done: false },
      { id: 'ms-12-prac-ext2', title: 'External Practical Exam & Viva (Session 2)', category: 'practical', date: '2027-01-27', time: '09:00', notes: 'Complete practical file & viva revision before external examiner arrives.', done: false },
      { id: 'ms-12-admit', title: 'CBSE Class 12 Admit Card Release (Expected)', category: 'admit-card', date: '2027-02-04', time: '10:00', notes: 'Collect signed admit card from school; verify roll no., photo & subject codes.', done: false },
      { id: 'ms-12-prac-end', title: 'CBSE Regular School Practical Window Closes', category: 'practical', date: '2027-02-13', time: '17:00', notes: 'All practicals & internal assessments conclude 3 days before theory exams start.', done: false },
      { id: 'ms-12-result', title: 'CBSE Class 12 Board Result Day (Expected)', category: 'result', date: '2027-05-13', time: '12:00', notes: 'Check cbseresults.nic.in / DigiLocker using Roll No., School No. & Admit Card ID.', done: false }
    ];
  }

  function buildPreset(id, grade, stream, label, classKey, catalogIds) {
    var exams = catalogIds.map(function (cid) { return pickExam(classKey, cid); });
    var chapters = [];
    catalogIds.forEach(function (cid) {
      chapters = chapters.concat(getChaptersForCatalogSubject(cid));
    });
    return {
      id: id,
      board: 'CBSE',
      grade: grade,
      stream: stream,
      label: label,
      session: '2026–27 (Official CBSE 2027 Dates)',
      exams: exams,
      milestones: buildOfficialMilestones(classKey),
      chapters: chapters,
      checklist: JSON.parse(JSON.stringify(DEFAULT_CHECKLIST))
    };
  }

  var PRESETS = {
    'cbse-12-pcm': buildPreset(
      'cbse-12-pcm',
      'Class 12',
      'Science (PCM)',
      'CBSE Class 12 — Science (PCM)',
      '12',
      ['cbse12-phy', 'cbse12-chem', 'cbse12-eng', 'cbse12-math', 'cbse12-cs']
    ),
    'cbse-12-pcb': buildPreset(
      'cbse-12-pcb',
      'Class 12',
      'Science (PCB)',
      'CBSE Class 12 — Science (PCB)',
      '12',
      ['cbse12-phy', 'cbse12-pe', 'cbse12-chem', 'cbse12-eng', 'cbse12-bio']
    ),
    'cbse-12-commerce': buildPreset(
      'cbse-12-commerce',
      'Class 12',
      'Commerce',
      'CBSE Class 12 — Commerce',
      '12',
      ['cbse12-acc', 'cbse12-eng', 'cbse12-appmath', 'cbse12-eco', 'cbse12-bst']
    ),
    'cbse-12-humanities': buildPreset(
      'cbse-12-humanities',
      'Class 12',
      'Humanities',
      'CBSE Class 12 — Humanities',
      '12',
      ['cbse12-geo', 'cbse12-psy', 'cbse12-eng', 'cbse12-pol', 'cbse12-his', 'cbse12-soc']
    ),
    'cbse-10': buildPreset(
      'cbse-10',
      'Class 10',
      'Standard',
      'CBSE Class 10 — All Core + IT',
      '10',
      ['cbse10-math', 'cbse10-sci', 'cbse10-it', 'cbse10-eng', 'cbse10-hin', 'cbse10-sst']
    )
  };

  var DEFAULT_FLASHCARDS = [
    { id: 'fc-1', subject: 'Physics', front: 'Gauss\'s Law in Electrostatics', back: 'Total electric flux through any closed surface: Φ = ∮ E · dA = q_enclosed / ε₀. Independent of surface shape/size.', custom: false, box: 1, dueDate: null },
    { id: 'fc-2', subject: 'Physics', front: 'Lenz\'s Law & Conservation of Energy', back: 'Induced EMF opposes the cause (change in magnetic flux) that produces it: ε = -dΦ_B / dt. Direct consequence of energy conservation.', custom: false, box: 1, dueDate: null },
    { id: 'fc-3', subject: 'Physics', front: 'Lens Maker\'s Formula', back: '1/f = (n₂/n₁ - 1)(1/R₁ - 1/R₂). Remember sign convention: R₁ positive for convex face towards object, R₂ negative.', custom: false, box: 1, dueDate: null },
    { id: 'fc-4', subject: 'Chemistry', front: 'Nernst Equation at 298 K', back: 'E_cell = E°_cell - (0.0591 / n) log₁₀([Products] / [Reactants]), where n = moles of electrons transferred.', custom: false, box: 1, dueDate: null },
    { id: 'fc-5', subject: 'Chemistry', front: 'Integrated Rate Law for First-Order Reaction', back: 'k = (2.303 / t) log₁₀([R]₀ / [R]), and half-life t₁/₂ = 0.693 / k (independent of initial concentration!).', custom: false, box: 1, dueDate: null },
    { id: 'fc-6', subject: 'Mathematics', front: 'Integration by Parts (ILATE Rule)', back: '∫ u·v dx = u ∫ v dx - ∫ (du/dx · ∫ v dx) dx. Choose u in order: Inverse, Log, Algebraic, Trig, Exponential.', custom: false, box: 1, dueDate: null },
    { id: 'fc-7', subject: 'Mathematics', front: 'Bayes\' Theorem Formula', back: 'P(Eᵢ | A) = [P(Eᵢ)·P(A | Eᵢ)] / Σ [P(Eⱼ)·P(A | Eⱼ)]. Draw a tree diagram first in 4M/5M board questions.', custom: false, box: 1, dueDate: null },
    { id: 'fc-8', subject: 'Biology', front: 'Central Dogma of Molecular Biology', back: 'DNA → (Transcription) → mRNA → (Translation) → Protein. In retroviruses, Reverse Transcriptase converts RNA → DNA.', custom: false, box: 1, dueDate: null },
    { id: 'fc-9', subject: 'Accountancy', front: 'Debt-Equity Ratio & Ideal Norm', back: 'Debt-Equity Ratio = Long-Term Debt (Non-current Liabilities) / Shareholders\' Funds. Ideal norm is 2:1.', custom: false, box: 1, dueDate: null },
    { id: 'fc-10', subject: 'Economics', front: 'Investment Multiplier (k) & MPC', back: 'k = ΔY / ΔI = 1 / (1 - MPC) = 1 / MPS. Higher MPC yields a larger multiplier effect on National Income.', custom: false, box: 1, dueDate: null },
    { id: 'fc-11', subject: 'Computer Science', front: 'SQL HAVING vs WHERE Clause', back: 'WHERE filters individual rows before grouping; HAVING filters grouped records after GROUP BY (used with aggregate functions).', custom: false, box: 1, dueDate: null },
    { id: 'fc-12', subject: 'Science (Class 10)', front: 'Mirror & Lens Magnification Difference', back: 'Spherical Mirror: m = -v/u; Spherical Lens: m = +v/u. Real & inverted images always have negative magnification.', custom: false, box: 1, dueDate: null }
  ];

  return {
    PRESETS: PRESETS,
    CATALOG: CATALOG,
    getChaptersForCatalogSubject: getChaptersForCatalogSubject,
    DEFAULT_CHECKLIST: DEFAULT_CHECKLIST,
    DEFAULT_FLASHCARDS: DEFAULT_FLASHCARDS
  };
}));
