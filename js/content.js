/* =====================================================================
   Eduspace AI landing page — ALL PAGE TEXT AND LINKS LIVE HERE.
   Edit this file to change copy; you never need to touch the animation code.
   (Or open the page, press "Edit text", change anything in place and press
   "Copy content.js" to get this file back with your changes.)

   Rules for editors:
   - Only describe what the tools really do (see the repo's module docs).
   - Mockup examples use made-up people and companies and are labelled "Example".
   - A tool's button goes to its  href  (or to links.getStarted if it has none).
   - A tool with  comingSoon: true  shows a "Coming soon" badge and no link.
   - Reviews must be real quotes from real users, used with their permission.
     The cards below are placeholders until you have them.
   ===================================================================== */
window.EDUSPACE_CONTENT = {
  brand: {
    name: 'Eduspace',
    suffix: 'AI',
    mascot: 'assets/eduspace-mascot.png',
    legalName: 'Eduspace Education Ltd'
  },

  links: {
    getStarted: 'https://ai.eduspace.app/signup',
    logIn: 'https://ai.eduspace.app/',
    mainSite: 'https://eduspace.app/'
    // Privacy, terms and cookies links are in the footer below.
    // Each tool's own button link is its  href  in the tools list below.
  },

  nav: [
    { label: 'Tools', href: '#tools' },
    { label: 'Reviews', href: '#reviews' },
    { label: 'How it works', href: '#how' }
  ],

  hero: {
    hello: 'Hi, future you!',
    titleLines: ['Education', 'Without', 'Boundaries'],   // the last line is shown in red
    sub: 'Every career tool you need to go from a blank page to your first interview, all in one place.',
    primaryCta: 'Get started',
    secondaryCta: 'Explore the tools',
    sheetNote: 'your resume',
    gapNote: 'no boundaries!',
    scrollNote: 'scroll to fly'
  },

  manifesto: {
    // words inside [[ ]] are shown in red
    text: 'One place. [[One career journey.]] Know where you stand, build a resume that gets read, apply with confidence and stand out in the interview.',
    indexLabel: 'Jump to a tool'
  },

  toolsHeading: 'Every tool, one journey',

  tools: [
    {
      id: 'assessment',
      number: '01',
      short: 'Assessment',
      stage: 'Know where you stand',
      name: 'Career Readiness Assessment',
      summary: 'Answer 18 quick questions about your job search, upload your resume and book a call. Our team reviews your answers before you talk.',
      points: [
        '18 questions on your resume, interviews and networking',
        'Upload your resume as PDF or Word',
        'Book a call, reviewed by a real person'
      ],
      cta: 'Take the assessment',
      href: 'https://eduspace.app/career-assessment/'
    },
    {
      id: 'resume',
      number: '02',
      short: 'Resume Builder',
      stage: 'Build a resume that gets read',
      name: 'AI Resume Builder',
      summary: 'Add your resume and the job you want. AI finds what is missing for that role, then rewrites your resume to fit it.',
      points: [
        'Gap analysis against the job description',
        'Rewritten to sound natural and match the role',
        'Download as PDF or Word'
      ],
      cta: 'Build my resume',
      href: 'https://ai.eduspace.app/resumeai-list'
    },
    {
      id: 'ats',
      number: '03',
      short: 'ATS Checker',
      stage: 'Get past the filter',
      name: 'ATS Resume Checker',
      summary: 'See how an applicant tracking system reads your resume. Get a score out of 100, broken down by category, with clear suggestions.',
      points: [
        'Scores for tailoring, content, sections and ATS essentials',
        'Specific suggestions to raise your score',
        'View the report or download it as a PDF'
      ],
      cta: 'Check my resume',
      href: 'https://ai.eduspace.app/ats-list'
    },
    {
      id: 'cover',
      number: '04',
      short: 'Cover Letter',
      stage: 'Apply with a personal touch',
      name: 'Cover Letter Generator',
      summary: 'Add the role, the company and the hiring manager’s name. Get a cover letter written for that job, ready to send.',
      points: [
        'Addressed to the hiring manager by name',
        'Built from your resume and the job description',
        'Download as Word'
      ],
      cta: 'Write my cover letter',
      href: 'https://ai.eduspace.app/cover-letter-list'
    },
    {
      id: 'email',
      number: '05',
      short: 'Cold Email',
      stage: 'Reach the right people',
      name: 'Cold Email Generator',
      summary: 'Tell us who you are writing to and why. Get a short, natural email with a subject line, in the tone you choose.',
      points: [
        'Works from your resume or LinkedIn PDF',
        'For networking, referrals, internships, research and more',
        'Five tones, from professional to founder'
      ],
      cta: 'Write my email',
      href: 'https://ai.eduspace.app/cold-email-list'
    },
    {
      id: 'deck',
      number: '06',
      short: 'Presentations',
      stage: 'Stand out in the interview',
      name: 'Candidate Presentation Generator',
      summary: 'Turn your resume into a ready-made PowerPoint, to bring to the interview and leave behind.',
      points: [
        'Professional Portfolio of your work and goals',
        'Role Alignment Report: your skills mapped to the job',
        'Strategic Impact Plan for your first 30 and 60 days'
      ],
      cta: 'Create my presentation',
      href: 'https://ai.eduspace.app/presentation-list'
    },
    {
      id: 'linkedin',
      number: '07',
      short: 'LinkedIn Auto-Post',
      stage: 'Stay visible',
      name: 'LinkedIn Auto-Post',
      comingSoon: true,
      summary: 'Connect LinkedIn and get a week of posts planned and written for you, each with its own image. Nothing goes out without your approval.',
      points: [
        'A 7-day content plan around your goals',
        'Edit, approve or regenerate every post',
        'Schedule a post, or publish it now'
      ],
      cta: null
    },
    {
      id: 'portfolio',
      number: '08',
      short: 'Portfolio Builder',
      stage: 'Show your work',
      name: 'Portfolio Builder',
      comingSoon: true,
      summary: 'Turn your resume and projects into a clean portfolio page you can share with recruiters.',
      points: [
        'Built from your resume and projects',
        'One page with all your best work',
        'Share the link in applications and on LinkedIn'
      ],
      cta: null
    },
    {
      id: 'audit',
      number: '09',
      short: 'LinkedIn Audit',
      stage: 'Polish your profile',
      name: 'LinkedIn Profile Audit',
      comingSoon: true,
      summary: 'Get your LinkedIn profile checked section by section, with clear suggestions on what to fix first.',
      points: [
        'Headline, About, Experience and Skills reviewed',
        'Suggestions you can copy straight in',
        'See what to fix first'
      ],
      cta: null
    },
    {
      id: 'autoapply',
      number: '10',
      short: 'AI Job Auto-Apply',
      stage: 'Apply faster',
      name: 'AI Job Auto-Apply',
      comingSoon: true,
      summary: 'Tell us the roles you want. AI finds matching jobs and applies with your resume, while you stay in control.',
      points: [
        'Jobs matched to the roles you choose',
        'Each application uses your tailored resume',
        'Track every application in one place'
      ],
      cta: null
    }
  ],

  reviews: {
    title: 'In their [[words.]]',          // words inside [[ ]] are shown in red
    sub: 'Real experiences. Real career journeys.',
    note: '',
    // Real reviews only, used with the person's permission. Empty the list to hide the section.
    items: [
      {
        quote: 'I always found it difficult to create a resume that properly highlighted my skills and projects. Eduspace AI helped me organise everything and create a much more professional resume. The suggestions were clear and genuinely useful.',
        name: 'Aarav Sharma',
        role: 'Final Year Engineering Student, Bengaluru',
        tool: 'Resume Builder'
      },
      {
        quote: 'I had no idea whether my resume was actually ATS-friendly. The checker gave me a much clearer understanding of what was missing and which sections needed improvement. I especially liked the detailed feedback.',
        name: 'Priya Nair',
        role: 'MBA Graduate, Kochi',
        tool: 'ATS Checker'
      },
      {
        quote: 'The career readiness assessment made me think about areas I had completely overlooked during my job preparation. It helped me understand where I stood and what I needed to work on before applying.',
        name: 'Rahul Verma',
        role: 'Computer Science Student, Hyderabad',
        tool: 'Career Readiness Assessment'
      },
      {
        quote: 'I used to spend a lot of time trying to write a different cover letter for every application. This tool made the process much easier by helping me create a relevant first draft based on the job description.',
        name: 'Sneha Reddy',
        role: 'Recent Graduate, Chennai',
        tool: 'Cover Letter Generator'
      },
      {
        quote: 'Reaching out to recruiters always felt awkward because I never knew how to start the conversation. The cold email generator helped me put my thoughts into professional and natural-sounding messages.',
        name: 'Karthik Menon',
        role: 'Job Seeker, Bengaluru',
        tool: 'Cold Email Generator'
      },
      {
        quote: 'The presentation generator gave me a convenient way to organise my experience, skills and career goals. Having everything structured into a presentation made interview preparation feel much more manageable.',
        name: 'Ananya Gupta',
        role: 'Early Career Professional, Mumbai',
        tool: 'Candidate Presentation Generator'
      }
    ]
  },

  how: {
    title: 'How it works',
    steps: [
      { title: 'Bring your resume', text: 'Upload it once. Every tool starts from the same place.' },
      { title: 'Pick a tool, add the job', text: 'Choose what you need today and paste the job you are aiming for.' },
      { title: 'Download and go', text: 'Get a resume, report, letter, email or deck that is ready to use.' }
    ]
  },

  cta: {
    title: 'Your journey starts here.',
    sub: 'Create your Eduspace AI account and start with the tool you need today.',
    primary: 'Get started',
    secondary: 'Log in'
  },

  footer: {
    note: 'Education Without Boundaries.',
    links: [
      { label: 'Eduspace', href: 'https://eduspace.app/' },
      { label: 'About Us', href: 'https://eduspace.app/about-us/' },
      { label: 'Contact Us', href: 'https://eduspace.app/contact-us/' },
      { label: 'Privacy Policy', href: 'https://eduspace.app/privacy-policy/' },
      { label: 'Terms & Conditions', href: 'https://eduspace.app/terms-conditions/' },
      { label: 'Cookies Policy', href: 'https://eduspace.app/cookies-policy/' },
      { label: 'Log in', href: 'https://ai.eduspace.app/' },
      { label: 'Sign up', href: 'https://ai.eduspace.app/signup' }
    ]
  }
};
