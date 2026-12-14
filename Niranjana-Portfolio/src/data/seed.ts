/**
 * Initial portfolio content, drawn from Niranjana's resume and certificates.
 * Everything here is editable from /admin — this file is only the starting point
 * (and what "Reset to demo content" restores).
 */
import { defaultThemeColors } from '@/theme/tokens';
import { SCHEMA_VERSION, type PortfolioContent } from './types';

export const seedContent: PortfolioContent = {
  schemaVersion: SCHEMA_VERSION,
  updatedAt: '2026-11-25T00:00:00.000Z',

  profile: {
    fullName: 'Niranjana Thirunavukkarasu',
    shortName: 'Niranjana',
    title: 'Data Analytics & Cloud Solutions',
    tagline: 'Transforming data into meaningful insights and building smarter cloud-powered solutions.',
    heroIntro:
      'I’m a data analytics and cloud engineer who enjoys the whole journey of data — from messy, real-world inputs to clear insights and reliable, automated cloud workflows on Microsoft Azure.',
    email: 'niranjana007@gmail.com',
    phone: '+91 97861 86171',
    location: 'Chennai · Ranipet, Tamil Nadu',
    profileImage: '/seed/avatar.png',
    heroImage: '/seed/avatar.png',
    resume: '/seed/Niranjana_Thirunavukkarasu_Resume.pdf',
    resumeFileName: 'Niranjana_Thirunavukkarasu_Resume.pdf',
    availability: 'Open to data analytics & cloud roles',
  },

  about: {
    heading: 'Curious about data, careful with systems.',
    intro:
      'I sit at the meeting point of analytics and cloud engineering — equally happy shaping a dataset into a story as I am wiring up the services that keep that data moving.',
    paragraphs: [
      'I hold an M.Tech in Computer Science with a specialisation in Big Data Analytics from Vellore Institute of Technology, and a B.E. in Computer Science. My academic work spans machine learning, multimodal classification, OCR-driven document analysis and data-driven pricing strategy.',
      'Today I’m a Post Graduate Engineer Trainee in the Middleware team at Royal Enfield, where I contribute to cloud re-architecture and pre-migration work, and build automated notification services and workflow integrations on Microsoft Azure.',
    ],
    interests: [
      'Big data & distributed processing',
      'Applied machine learning',
      'Cloud integration on Azure',
      'Data storytelling & dashboards',
      'Human-centred design',
    ],
    goals:
      'I want to grow into a data and cloud professional who designs end-to-end solutions — secure, well-integrated pipelines that turn raw data into decisions people can trust.',
    highlights: [
      { value: '8.56', label: 'M.Tech CGPA · VIT' },
      { value: '93%', label: 'Multimodal classifier accuracy' },
      { value: '5', label: 'Certifications earned' },
      { value: '1', label: 'Research paper presented' },
    ],
    journey: [
      { id: 'j1', year: '2020', label: 'Began B.E. Computer Science' },
      { id: 'j2', year: '2024', label: 'Project intern at Shiash Info Solutions' },
      { id: 'j3', year: '2024', label: 'Began M.Tech, Big Data Analytics at VIT' },
      { id: 'j4', year: '2026', label: 'Presented research at ICGCCT 2026' },
      { id: 'j5', year: '2026', label: 'Joined Royal Enfield as PGET – Middleware' },
    ],
    image: '/seed/avatar.png',
  },

  experience: [
    {
      id: 'exp_royal_enfield',
      company: 'Royal Enfield',
      role: 'Post Graduate Engineer Trainee (PGET)',
      team: 'Middleware Team',
      location: 'Chennai, Tamil Nadu',
      start: '2026-07',
      end: '2026-11',
      current: false,
      summary:
        'Working within the Middleware team on Azure-based integration — helping move existing workloads toward a cleaner cloud architecture.',
      bullets: [
        'Contributed to cloud re-architecture and pre-migration activities.',
        'Worked on automated notification services and workflow integration.',
        'Gained hands-on experience with Azure Logic Apps, Function Apps, Key Vault and Managed Identity.',
      ],
      tech: ['Azure Logic Apps', 'Azure Function Apps', 'Azure Key Vault', 'Managed Identity'],
      document: '',
      documentLabel: '',
    },
    {
      id: 'exp_shiash',
      company: 'Shiash Info Solutions Pvt. Ltd.',
      role: 'Project Intern',
      team: 'Python Platform',
      location: 'Chennai, Tamil Nadu',
      start: '2024-01',
      end: '2024-04',
      current: false,
      summary:
        'Industrial project internship on the Python platform, combining machine learning with front-end development.',
      bullets: [
        'Contributed to “Redefining Material Analysis: Unveiling the Intricacies of Natural Fibrous Structures”.',
        'Applied machine learning to natural fibrous structure analysis and built front-end views for the results.',
      ],
      tech: ['Python', 'Machine Learning', 'Front-end development'],
      document: '/seed/certificates/shiash-internship.pdf',
      documentLabel: 'Internship & project completion letters',
    },
  ],

  education: [
    {
      id: 'edu_vit',
      institution: 'Vellore Institute of Technology',
      degree: 'Master of Technology',
      field: 'Computer Science with specialization in Big Data Analytics',
      location: 'Vellore, Tamil Nadu',
      start: '2024',
      end: '2026',
      grade: '8.56 CGPA',
      showGrade: true,
      description:
        'Advanced study in big data systems, machine learning and analytics, with project work in healthcare AI, multimodal classification and retail analytics.',
      highlights: ['Big Data Analytics', 'Machine Learning', 'Research paper at ICGCCT 2026'],
    },
    {
      id: 'edu_apce',
      institution: 'Adhiparasakthi College of Engineering',
      degree: 'Bachelor of Engineering',
      field: 'Computer Science',
      location: 'Ranipet, Tamil Nadu',
      start: '2020',
      end: '2024',
      grade: '8.48 CGPA',
      showGrade: true,
      description:
        'Foundations in computer science, programming, databases and software engineering, completed with an industrial ML internship.',
      highlights: ['Data Structures', 'Databases', 'Industrial internship'],
    },
  ],

  skills: [
    {
      id: 'cat_data',
      name: 'Data Analytics',
      description: 'Turning raw data into models, patterns and decisions.',
      tint: 'lavender',
      skills: [
        { id: 'sk_python', name: 'Python', icon: 'code', note: 'pandas · NumPy · scikit-learn' },
        { id: 'sk_sql', name: 'SQL', icon: 'database', note: 'MySQL · Oracle SQL' },
        { id: 'sk_powerbi', name: 'Power BI', icon: 'bar-chart', note: 'Certified · Microsoft' },
        { id: 'sk_dataviz', name: 'Data Visualization', icon: 'pie-chart', note: 'Tableau · Matplotlib · seaborn' },
        { id: 'sk_bigdata', name: 'Big Data Analytics', icon: 'layers', note: 'Hadoop · Spark' },
        { id: 'sk_ml', name: 'Machine Learning', icon: 'brain', note: 'Classification · clustering · NLP' },
      ],
    },
    {
      id: 'cat_cloud',
      name: 'Cloud & Development',
      description: 'Building secure, automated integrations in the cloud.',
      tint: 'blue',
      skills: [
        { id: 'sk_azure', name: 'Microsoft Azure', icon: 'cloud', note: 'Integration services' },
        { id: 'sk_logic', name: 'Azure Logic Apps', icon: 'workflow', note: 'Workflow automation' },
        { id: 'sk_func', name: 'Azure Function Apps', icon: 'zap', note: 'Serverless functions' },
        { id: 'sk_kv', name: 'Azure Key Vault', icon: 'key', note: 'Secrets management' },
        { id: 'sk_mi', name: 'Managed Identity', icon: 'shield', note: 'Secretless authentication' },
        { id: 'sk_spark', name: 'Apache Spark', icon: 'sparkles', note: 'Distributed processing' },
        { id: 'sk_git', name: 'Git', icon: 'git-branch', note: 'Version control' },
      ],
    },
    {
      id: 'cat_tools',
      name: 'Tools & Libraries',
      description: 'The everyday kit for exploring, modelling and presenting.',
      tint: 'mint',
      skills: [
        { id: 'sk_pandas', name: 'pandas & NumPy', icon: 'table', note: 'Data wrangling' },
        { id: 'sk_tableau', name: 'Tableau', icon: 'line-chart', note: 'Interactive dashboards' },
        { id: 'sk_excel', name: 'Microsoft Excel', icon: 'grid', note: 'Analysis & reporting' },
        { id: 'sk_jupyter', name: 'Jupyter & Colab', icon: 'notebook', note: 'Experimentation' },
        { id: 'sk_hadoop', name: 'Hadoop', icon: 'server', note: 'Distributed storage' },
        { id: 'sk_ux', name: 'UX Design', icon: 'pen-tool', note: 'Certified · Google' },
      ],
    },
  ],

  projects: [
    {
      id: 'prj_healthguard',
      slug: 'healthguard-ai',
      title: 'HealthGuard AI',
      subtitle: 'AI-Powered Healthcare Assistance System',
      category: 'AI & Healthcare',
      year: '2026',
      context: 'VIT University',
      summary:
        'An AI-powered healthcare platform that reads medical reports, explains them in plain language and helps patients follow up — in multiple languages.',
      overview:
        'HealthGuard AI brings report analysis, health insights and care reminders into one assistant. Patients upload a medical report as a PDF or image; the system extracts the values, assesses them, and explains what they mean through a multilingual chatbot.',
      problem:
        'Medical reports are dense and hard for patients to interpret, and follow-up actions such as medication schedules and doctor appointments are easy to miss — especially for people more comfortable in a language other than English.',
      objectives: [
        'Extract text and values reliably from scanned and digital medical reports.',
        'Assess results and surface understandable health insights and risk indicators.',
        'Offer conversational, multilingual support for patient questions.',
        'Automate reminders and appointment requests to support follow-up care.',
      ],
      methodology: [
        'Report ingestion with EasyOCR for scanned images and PyMuPDF for digital PDFs.',
        'Rule-based assessment of extracted values against reference ranges.',
        'LLM integration for natural-language explanations and the multilingual chatbot.',
        'BMI and risk scoring, with medication reminders and SMTP/IMAP-based appointment automation.',
      ],
      implementation:
        'Built in Python, combining OCR pipelines (EasyOCR, PyMuPDF), a rule-based assessment layer and LLM-powered conversation. Firebase provides cloud storage for user data, while SMTP and IMAP automate appointment emails with doctors.',
      results: [
        'End-to-end flow from report upload to plain-language explanation.',
        'Multilingual chatbot support for patient questions.',
        'Automated medication reminders and doctor appointment requests.',
      ],
      tech: ['Python', 'EasyOCR', 'PyMuPDF', 'LLM', 'Firebase', 'SMTP/IMAP'],
      cover: '/seed/projects/healthguard.svg',
      screenshots: [],
      demoVideo: '/seed/healthguard-demo.mp4',
      githubUrl: '',
      liveUrl: '',
      featured: true,
      tint: 'mint',
    },
    {
      id: 'prj_smartmmc',
      slug: 'smartmmc',
      title: 'SmartMMC',
      subtitle: 'Smart Multilingual Multimodal Classifier',
      category: 'Machine Learning',
      year: '2025',
      context: 'VIT University',
      summary:
        'A multilingual classifier that understands text, images and audio together — fusing features across modalities to reach 93% accuracy.',
      overview:
        'SmartMMC classifies content that arrives as text, images or audio, in multiple languages. Each modality is encoded with a model suited to it, and the representations are fused so the classifier can reason across them.',
      problem:
        'Real-world content is multilingual and multimodal, but most classifiers handle a single language or modality — losing context that only appears when text, image and sound are considered together.',
      objectives: [
        'Classify multilingual text, image and audio inputs in a single system.',
        'Compare classical and transformer-based approaches.',
        'Improve accuracy through cross-modal feature fusion.',
      ],
      methodology: [
        'Baseline text classification with SVM.',
        'Multilingual text encoding with mBERT and mT5.',
        'Image understanding with CLIP and audio understanding with Wav2Vec 2.0.',
        'Cross-modal feature fusion of the learned representations.',
      ],
      implementation:
        'Implemented in Python with transformer models for each modality — mBERT and mT5 for multilingual text, CLIP for images and Wav2Vec 2.0 for audio — with an SVM baseline. Embeddings are fused before the final classification layer.',
      results: ['Achieved 93% classification accuracy with cross-modal feature fusion.'],
      tech: ['Python', 'SVM', 'mBERT', 'mT5', 'CLIP', 'Wav2Vec 2.0'],
      cover: '/seed/projects/smartmmc.svg',
      screenshots: [],
      demoVideo: '',
      githubUrl: '',
      liveUrl: '',
      featured: true,
      tint: 'lavender',
    },
    {
      id: 'prj_retail',
      slug: 'retail-price-promotion',
      title: 'Optimizing Retail Price Promotion',
      subtitle: 'Using Data Analytics',
      category: 'Data Analytics',
      year: '2025',
      context: 'VIT University · Presented at ICGCCT 2026',
      summary:
        'A data-driven pricing model that segments products, predicts outcomes and reads customer sentiment — explored through an interactive dashboard.',
      overview:
        'This project studies how price promotions affect retail outcomes. It combines clustering, predictive models and sentiment analysis, and presents the findings in an interactive Dash dashboard. The research was presented at ICGCCT 2026, Sona College of Technology.',
      problem:
        'Retailers often set promotions on intuition, without a clear view of how price changes, product segments and customer sentiment interact.',
      objectives: [
        'Segment products and customers to target promotions.',
        'Model the relationship between pricing and outcomes.',
        'Incorporate customer sentiment into pricing insights.',
        'Make insights explorable through an interactive dashboard.',
      ],
      methodology: [
        'K-Means clustering for segmentation.',
        'Random Forest and Linear Regression for price-outcome modelling.',
        'VADER sentiment analysis on customer reviews.',
        'Interactive Dash dashboard for pricing insights.',
      ],
      implementation:
        'Built in Python with scikit-learn for clustering and regression, VADER for sentiment scoring, and Plotly Dash for the interactive dashboard.',
      results: [
        'Interactive dashboard for exploring pricing insights.',
        'Research paper presented at ICGCCT 2026, Sona College of Technology.',
      ],
      tech: ['Python', 'K-Means', 'Random Forest', 'Linear Regression', 'VADER', 'Dash'],
      cover: '/seed/projects/retail.svg',
      screenshots: [],
      demoVideo: '',
      githubUrl: '',
      liveUrl: '',
      featured: true,
      tint: 'butter',
    },
    {
      id: 'prj_material',
      slug: 'redefining-material-analysis',
      title: 'Redefining Material Analysis',
      subtitle: 'Unveiling the Intricacies of Natural Fibrous Structures',
      category: 'Machine Learning',
      year: '2024',
      context: 'Industrial project · Shiash Info Solutions',
      summary:
        'An industrial internship project applying machine learning to the analysis of natural fibrous structures, with a front-end for exploring results.',
      overview:
        'Completed during an industrial internship at Shiash Info Solutions on the Python platform, this project applies machine learning to analyse natural fibrous structures and presents the results through a front-end interface.',
      problem:
        'Analysing natural fibrous materials by hand is slow and subjective; data-driven methods can make the analysis faster and more consistent.',
      objectives: [
        'Apply machine learning to natural fibrous structure analysis.',
        'Present analysis results through an accessible front-end.',
      ],
      methodology: [
        'Machine learning pipeline built on the Python platform.',
        'Front-end development for viewing analysis results.',
      ],
      implementation:
        'Developed on the Python platform from January to April 2024 as part of an industrial project at Shiash Info Solutions Pvt. Ltd.',
      results: ['Completed the industrial project, recognised with a project completion certificate.'],
      tech: ['Python', 'Machine Learning', 'Front-end'],
      cover: '/seed/projects/material.svg',
      screenshots: [],
      demoVideo: '',
      githubUrl: '',
      liveUrl: '',
      featured: false,
      tint: 'pink',
    },
  ],

  certificates: [
    {
      id: 'cert_icgcct',
      name: 'Certificate of Participation — ICGCCT 2026',
      issuer: 'Sona College of Technology, Salem',
      date: '2026-02-20',
      credentialId: 'SCT/2026/02/ECE/ICGCCT2026/121',
      verifyUrl: '',
      file: '',
      description:
        'Presented the paper “Optimizing Retail Price Promotions with Data Analytics” at the 3rd International Conference on Green Computing for Communication Technologies, 19–20 February 2026.',
      tint: 'mint',
    },
    {
      id: 'cert_azure_logic',
      name: 'Azure Logic Apps',
      issuer: 'LinkedIn Learning',
      date: '2026-07-31',
      credentialId: '7c7a911c2a26c3745fc22fca775e74a3b87dcb2edbce1e756e9eeeee0fc1c13d',
      verifyUrl: '',
      file: '/seed/certificates/azure-logic-apps-linkedin.pdf',
      description: 'Course completion covering Microsoft Azure Logic Apps.',
      tint: 'blue',
    },
    {
      id: 'cert_powerbi',
      name: 'Data Analysis and Visualization with Power BI',
      issuer: 'Microsoft · Coursera',
      date: '2025-06-18',
      credentialId: 'XJ1JQ92P96YD',
      verifyUrl: 'https://coursera.org/verify/XJ1JQ92P96YD',
      file: '/seed/certificates/power-bi-microsoft.pdf',
      description: 'An online course authorized by Microsoft and offered through Coursera.',
      tint: 'butter',
    },
    {
      id: 'cert_ux_process',
      name: 'Start the UX Design Process: Empathize, Define, and Ideate',
      issuer: 'Google · Coursera',
      date: '2024-01-28',
      credentialId: 'H8R8PSNGEP67',
      verifyUrl: 'https://coursera.org/verify/H8R8PSNGEP67',
      file: '/seed/certificates/google-ux-design-process.pdf',
      description: 'An online course authorized by Google and offered through Coursera.',
      tint: 'pink',
    },
    {
      id: 'cert_ux_foundations',
      name: 'Foundations of User Experience (UX) Design',
      issuer: 'Google · Coursera',
      date: '2024-01-07',
      credentialId: 'HEYKQU3JE27J',
      verifyUrl: 'https://coursera.org/verify/HEYKQU3JE27J',
      file: '/seed/certificates/google-ux-foundations.pdf',
      description: 'An online course authorized by Google and offered through Coursera.',
      tint: 'lavender',
    },
    {
      id: 'cert_shiash',
      name: 'Internship & Project Completion',
      issuer: 'Shiash Info Solutions Pvt. Ltd.',
      date: '2024-05-13',
      credentialId: '',
      verifyUrl: '',
      file: '/seed/certificates/shiash-internship.pdf',
      description:
        'Internship on the Python platform (Jan–Apr 2024) and completion of the industrial project “Redefining Material Analysis: Unveiling the Intricacies of Natural Fibrous Structures”.',
      tint: 'peach',
    },
  ],

  socials: [
    { id: 'soc_linkedin', label: 'LinkedIn', url: '', icon: 'linkedin', showInHero: true },
    { id: 'soc_github', label: 'GitHub', url: '', icon: 'github', showInHero: true },
    { id: 'soc_email', label: 'Email', url: 'mailto:niranjana007@gmail.com', icon: 'mail', showInHero: false },
  ],

  settings: {
    siteTitle: 'Niranjana Thirunavukkarasu — Data Analytics & Cloud',
    metaDescription:
      'Portfolio of Niranjana Thirunavukkarasu — Data Analytics & Cloud Solutions. Projects in machine learning, big data and Microsoft Azure integration.',
    footerText: 'Designed & built with care.',
    closingHeading: 'Let’s make something meaningful with data.',
    closingMessage:
      'Whether it’s an analytics challenge, a cloud integration, or simply a conversation about data — I’d love to hear from you.',
    showPhone: true,
    showLoader: true,
    theme: { ...defaultThemeColors },
    projectCategories: ['AI & Healthcare', 'Machine Learning', 'Data Analytics', 'Cloud & Integration'],
  },
};

/** Fresh deep copy so callers never mutate the seed. */
export const cloneSeed = (): PortfolioContent => structuredClone(seedContent);
