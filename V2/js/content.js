/* =====================================================================
   Eduspace AI landing page — ALL PAGE TEXT, LINKS AND SECTION IDS LIVE HERE.
   Edit this file to change copy; you never need to touch the templates or
   the animation code. (Or open the preview with ?edit, press "Edit text",
   change anything in place and press "Copy content.js" to get this file
   back with your changes.)

   Rules for editors:
   - Only describe what the tools and services really do.
   - Mockup examples use made-up people and companies and are labelled "Example".
   - Every outside link is in  links  (or a tool's own  href). Buttons and the
     footer point at a link by its key, e.g.  link: 'login'.
   - Every in-page link points at a section key from  sections  or at a tool's
     id, e.g.  to: 'assessment'. The build stops if a target does not exist.
   - A tool with  comingSoon: true  shows a "Coming soon" badge and no link.
   - Reviews are real quotes from real people, used with their permission.
     Each review is { name, role, rating (1 to 5), quote }. Their cards run
     along the red ribbon under the hero, each quote in full.
   ===================================================================== */
window.EDUSPACE_CONTENT = {
  brand: {
    name: 'Eduspace',
    suffix: 'AI',
    mascot: 'assets/eduspace-mascot.png',
    legalName: 'Eduspace Education Ltd',
    // The tagline, one line per row of the hero headline (the last row is red).
    // Joined with spaces it is used for the page title, link previews,
    // the og-image and the footer.
    tagline: ['Your', 'One-Stop', 'Career Shop'],
    color: '#bc0808'   // the brand red: browser theme colour
  },

  links: {
    signup: 'https://ai.eduspace.app/signup',
    login: 'https://ai.eduspace.app/login',
    booking: 'https://meetings.hubspot.com/eduspace/careers',   // must be a meetings.hubspot.com link
    assessment: 'https://eduspace.app/career-assessment/',   // must be on eduspace.app: the hero's first button and tool 01
    mainSite: 'https://eduspace.app/'
    // Each tool's own button link is its  href  in the tools list below.
  },

  // Section ids, defined once. Nav items and buttons point at these keys.
  // Tools are reached by their own  id  (below).
  sections: {
    hero: 'hero',
    tools: 'tools',
    mentoring: 'mentoring',
    reviews: 'reviews',
    how: 'how-it-works',
    cta: 'get-started'
  },

  nav: [
    { label: 'Tools', to: 'tools' },
    { label: '1 to 1 Guidance', to: 'mentoring' },
    { label: 'Reviews', to: 'reviews' },
    { label: 'How it works', to: 'how' }
  ],
  navAction: { label: 'Log in', link: 'login' },

  hero: {
    hello: 'Hi, future you!',
    sub: 'Every career tool you need to go from a blank page to your first interview, all in one place.',
    primary: { label: 'Find my starting point', link: 'assessment' },   // opens the assessment in the same tab
    secondary: { label: 'See the tools', to: 'resume-builder' },
    // The badge above the resume sheet (after the buttons on phones and tablets), read as one
    // sentence: before + number + after = "Worked with 3,000+ job seekers globally".
    // The number is in red and counts up from 0 when the page opens.
    proof: { before: 'Worked with', number: '3,000+', after: 'job seekers globally' },
    sheetNote: 'your resume',
    gapNote: 'all in one place!',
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
        'Know where you stand and where to start'
      ],
      cta: 'Take the assessment',
      link: 'assessment'
    },
    {
      id: 'resume-builder',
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
      id: 'ats-checker',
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
      id: 'cover-letter',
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
      id: 'cold-email',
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
      id: 'presentations',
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
      id: 'linkedin-auto-post',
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
      id: 'portfolio-builder',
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
      id: 'linkedin-audit',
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
      id: 'auto-apply',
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

  // 1 to 1 Expert Guidance. Never name an individual expert here.
  mentoring: {
    kicker: 'Expert support, one to one',
    title: 'Talk to a [[career expert.]]',   // words inside [[ ]] are shown in red
    intro: 'Want something more premium? Our team works on helping you personalize your job search to your needs and requirements of your dream job. We at Eduspace have 150+ professionals who can work with you 1 to 1 to mentor, guide and train you. We’re not a recruitment agency or consultancy.',
    steps: [
      { title: 'Book a call', text: 'Choose a time that suits you.' },
      { title: 'Talk 1 to 1 with an expert', text: 'Discuss your resume, your target roles and where you are stuck.' },
      { title: 'Get your plan', text: 'Personalised recommendations, including the services or tools that suit you.' }
    ],
    helpTitle: 'How we can help',
    // One line each. State nothing beyond what the service is: no numbers, guarantees or success rates.
    services: [
      { name: 'Resume review', text: 'An expert reviews your resume and tells you what to improve first.' },
      { name: 'Resume, cover letter and LinkedIn', text: 'All three rewritten with you, so they tell one consistent story.' },
      { name: 'Guided job search', text: 'Regular 1 to 1 support while you apply.' },
      { name: 'Interview preparation', text: 'Mock interviews and feedback for the role you are applying for.' },
      { name: 'Visa sponsorship support', text: 'Guidance for jobseekers who need visa sponsorship.' },
      { name: 'Personalized job search strategy', text: 'Our experts will work with you and define a 30, 60 day plan, along with a strategy that gets you your dream job.' }
    ],
    booking: {
      title: 'Book 1:1 career guidance call',   // "1:1" is kept on one line, with even spacing
      sub: 'Choose a time that suits you. It takes about a minute.',
      load: 'Book your call',
      loading: 'Loading the calendar…',
      frameTitle: 'Book a 1:1 career guidance call with an Eduspace career expert (booking calendar)'
    }
  },

  reviews: {
    // The review cards run along the red ribbon under the hero, each quote in full.
    // ribbonTitle is what screen readers hear before the list (it is not shown).
    ribbonTitle: 'What people say after working 1 to 1 with our career experts',
    // Real reviews only, used with the person's permission. Empty the list to hide the ribbon.
    items: [
      {
        name: 'Vakhaivayavan M',
        role: 'Business Development Manager',
        rating: 5,
        quote: 'Was great and timely. I went with something simple, got an ATS-verified CV and got 100% in the ATS verification. Didn\'t know that was possible till now! Would highly recommend.'
      },
      {
        name: 'Sanket Surati',
        role: 'Retail Operations & Training Leader',
        rating: 5,
        quote: 'Absolutely easy and understood the task. The best part is he holds onto you to ensure you succeed in your goals. And the support after plays a major part in making a difference.'
      },
      {
        name: 'CA Kishan Tulsyan',
        role: 'Chartered Accountant, GST Advisory',
        rating: 5,
        quote: 'Jabez\'s keen eye for detail, thorough understanding of the current job market, and tailored approach made a significant difference in refining my resume. Jabez offered invaluable advice on LinkedIn optimization and overall personal branding.'
      },
      {
        name: 'Mark Tarun Christian',
        role: 'Supply Chain & P2P Specialist, UK',
        rating: 5,
        quote: 'Great to work with and also understands the needs. Is able to deliver the requirement in a matter of 2 days, unlike other services which take so many days. Clear and transparent as well.'
      },
      {
        name: 'Kavya Bantupalli',
        role: 'MSc Project Management, MBA',
        rating: 5,
        quote: 'Great CV, and helped extensively in not only building the CV and cover letter but also provided support and enhancements to my LinkedIn profile. He has been helpful in supporting and developing my career prospects.'
      },
      {
        name: 'Allen Mathews',
        role: 'Cryogenics Project Engineer',
        rating: 4.8,
        quote: 'Jabez is great to work with. I had help from his team to redo the resume and cover letter. Jabez gives ongoing support for the services. Highly recommend him.'
      },
      {
        name: 'Krutika Patel',
        role: 'Biomedical Science Student',
        rating: 5,
        quote: 'I greatly appreciate the assistance provided with my CV and cover letter. The guidance has been incredibly valuable in helping me highlight my strengths and present my experiences more effectively. The advice on my job opportunities was insightful and I feel much more confident in my applications.'
      },
      {
        name: 'Navnit Singh',
        role: 'Education Consultant, UK',
        rating: 4.8,
        quote: 'I highly recommend Jabez for his career guidance and support. He helped me identify and apply my transferable skills to explore opportunities beyond my domain, providing invaluable insights. Jabez also assisted me in creating a professional CV and optimizing my LinkedIn profile.'
      },
      {
        name: 'Rajaa Robberts',
        role: 'Customer Service Assistant',
        rating: 4.8,
        quote: 'Great communication and advice. All done fairly quick.'
      },
      {
        name: 'Jake Nurse',
        role: 'Logistics & Operations Leader',
        rating: 5,
        quote: 'Fast and efficient service 👌'
      }
    ],
    // The Reviews section (nav "Reviews"). Anonymous: no names, salaries or offer letters.
    // Each is { source, quote }.
    wins: {
      title: 'Visa sponsorship [[wins]]',
      items: [
        {
          source: 'Shared on WhatsApp',
          quote: 'Thank you so much for helping out. I\'ve landed a visa-sponsored job in one week of your services, after searching for jobs for the past 1.5 years. I\'m joining the team in London next week.'
        },
        {
          source: 'Shared on WhatsApp',
          quote: 'I got the job that is going to sponsor me. They approached me from my LinkedIn profile, and I got the result today. All thanks to you.'
        },
        {
          source: 'Shared by email',
          quote: 'Thank you so much for helping me out with my CV, cover letter and LinkedIn. It has just been 2 weeks since we finished working and I\'ve landed a job, with visa sponsorship. Your personal support and attention to detail mean a lot.'
        }
      ]
    }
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
    sub: 'Create your Eduspace AI account and start with the tool you need most today.',
    primary: { label: 'Get started', link: 'signup' }
  },

  footer: {
    // the footer's note is the tagline (brand.tagline)
    links: [
      { label: 'Eduspace', link: 'mainSite' },
      { label: 'About Us', href: 'https://eduspace.app/about-us/' },
      { label: 'Contact Us', href: 'https://eduspace.app/contact-us/' },
      { label: 'Privacy Policy', href: 'https://eduspace.app/privacy-policy/' },
      { label: 'Terms & Conditions', href: 'https://eduspace.app/terms-conditions/' },
      { label: 'Cookies Policy', href: 'https://eduspace.app/cookies-policy/' },
      { label: 'Log in', link: 'login' },
      { label: 'Sign up', link: 'signup' }
    ]
  }
};
