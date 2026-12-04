/* ==========================================================================
   Hive Help — Local JSON Loader & Prototype State Helper
   Loads data/mock-data.json and falls back gracefully if opened via file://
   ========================================================================== */

(function () {
  const STORAGE_KEY = "hiveHelpState_v1";
  const USER_KEY = "hiveHelpUser_v1";

  // Fallback copy of data/mock-data.json so the prototype still works if opened directly via file://
  const FALLBACK_DATA = {
    campuses: ["North", "Lakeshore", "Orangeville", "International Graduate School"],
    programGroups: [
      {
        group: "Longo Faculty of Business",
        programs: [
          "Bachelor of Commerce – Accounting",
          "Bachelor of Commerce – Digital and Corporate Communication",
          "Bachelor of Commerce – E-Commerce",
          "Bachelor of Commerce – Fashion Management",
          "Bachelor of Commerce – Finance",
          "Bachelor of Commerce – Hospitality and Tourism Management",
          "Bachelor of Commerce – Human Resources Management",
          "Bachelor of Commerce – International Business",
          "Bachelor of Commerce – Management",
          "Bachelor of Commerce – Marketing",
          "Bachelor of Commerce – Project Management",
          "Bachelor of Commerce – Supply Chain Management",
          "Business Administration (Advanced Diploma)",
          "Business Management (Diploma)",
          "Cosmetic Management (Diploma)",
          "Esthetician / Spa Management (Diploma)",
          "Fashion Arts and Business (Diploma)",
          "Financial Planning (Graduate Certificate)",
          "Financial Predictive Analytics (Graduate Certificate)",
          "Global Business Management (Graduate Certificate)",
          "Human Resources Management (Graduate Certificate)",
          "Marketing Management (Graduate Certificate)",
          "Medical Esthetics (Graduate Certificate)",
          "Project Management – Information Technology (Graduate Certificate)",
          "Supply Chain Management (Graduate Certificate)"
        ]
      },
      {
        group: "Hospitality, Culinary & Tourism",
        programs: [
          "Advanced Chocolate and Confectionery Artistry (Graduate Certificate)",
          "Baking and Pastry Arts Management (Diploma)",
          "Culinary Management (Diploma)",
          "Culinary Skills (Certificate)",
          "Culinary Techniques – Cook II Apprenticeship",
          "Hospitality – Event Management",
          "Hospitality – Hotel and Restaurant Operations Management (Diploma)",
          "Hospitality and Tourism Operations Management (Graduate Certificate)",
          "Tourism – Travel Services Management (Diploma)"
        ]
      },
      {
        group: "Applied Sciences, Technology & IT",
        programs: [
          "Applied Sciences and Engineering Fundamentals (Certificate)",
          "Architectural Technology (Advanced Diploma)",
          "Bachelor of Engineering – Information Systems Engineering",
          "Bachelor of Engineering – Mechatronics Engineering",
          "Bachelor of Engineering – Sustainable Building Engineering",
          "Civil Engineering Technology (Advanced Diploma)",
          "Cloud Computing (Graduate Certificate)",
          "Computer Engineering Technology (Advanced Diploma)",
          "Computer Programming (Diploma)",
          "Computer Programming and Analysis (Advanced Diploma)",
          "Cybersecurity and Artificial Intelligence",
          "Electrical Engineering Technology – Energy Systems (Advanced Diploma)",
          "Electromechanical Engineering Technician (Diploma)",
          "Electromechanical Engineering Technology (Advanced Diploma)",
          "Enterprise Software Development (Graduate Certificate)",
          "Game Programming (Advanced Diploma)",
          "Honours Bachelor of Computer Science – Cybersecurity",
          "Information Technology Solutions (Graduate Certificate)",
          "Landscape Technician (Diploma)",
          "Master of Computer Science – Cybersecurity Operations and Management",
          "Master of Engineering – Advanced Manufacturing Engineering",
          "Mechanical Engineering Technician (Diploma)",
          "Mechanical Engineering Technology (Advanced Diploma)",
          "Urban Arboriculture – Tree Care (Certificate)",
          "Web Design and Development (Certificate)",
          "Web Development (Graduate Certificate)"
        ]
      },
      {
        group: "Skilled Trades & Apprenticeship",
        programs: [
          "Carpentry and Renovation Technician (Diploma)",
          "Carpentry and Renovation Techniques (Certificate)",
          "Electrical Techniques (Certificate)",
          "Electrical Techniques – Construction and Maintenance Apprenticeship",
          "Electrical Techniques – Industrial Electrician Apprenticeship",
          "Heating, Refrigeration and Air Conditioning Technician (Diploma)",
          "Heating, Refrigeration and Air Conditioning Techniques (Certificate)",
          "Heating, Refrigeration and Air Conditioning Technology (Advanced Diploma)",
          "Mechanical Technician – Millwright (Diploma)",
          "Mechanical Techniques – Millwright (Certificate)",
          "Plumbing Techniques (Certificate)",
          "Welding Techniques (Certificate)"
        ]
      },
      {
        group: "Health & Life Sciences",
        programs: [
          "Bachelor of Health Sciences – Athletic Therapy",
          "Bachelor of Health Sciences – Workplace Health and Wellness",
          "Bachelor of Science – Biomedical Sciences",
          "Bachelor of Science – Nursing",
          "Biotechnology (Diploma)",
          "Cardiovascular Technology (Diploma)",
          "Clinical Bioinformatics (Graduate Certificate)",
          "Clinical Research (Graduate Certificate)",
          "Diagnostic Cardiac Sonography (Graduate Certificate)",
          "Emergency Telecommunications (Certificate)",
          "Fitness and Health Promotion (Diploma)",
          "Food and Nutrition Management (Diploma)",
          "Funeral Director Class 1 (Embalming)",
          "Funeral Director Class 2 (Non-Embalming)",
          "Health Informatics (Graduate Certificate)",
          "Hearing Instrument Specialist (Diploma)",
          "Massage Therapy (Advanced Diploma)",
          "Medical Diagnostic Sonography (Advanced Diploma)",
          "Medical Laboratory Assistant / Technician",
          "Nutrition and Healthy Lifestyle Promotion (Certificate)",
          "Occupational Therapist Assistant & Physiotherapist Assistant (Diploma)",
          "Paramedic (Diploma)",
          "Personal Support Worker (Certificate)",
          "Pharmacy Technician (Diploma)",
          "Practical Nursing (Diploma)",
          "Pre-Service Firefighter Education and Training (Certificate)",
          "Regulatory Affairs / Health Sector Regulatory Compliance (Graduate Certificate)",
          "Traditional Chinese Medicine Practitioner (Advanced Diploma)"
        ]
      },
      {
        group: "Media, Creative Arts & Design",
        programs: [
          "3D Modelling and Visual Effects Production (Certificate)",
          "Acting for Stage and Screen (Diploma)",
          "Advertising & Graphic Design (Diploma)",
          "Advertising Copywriting (Graduate Certificate)",
          "Animation – 3D (Advanced Diploma)",
          "Art and Design Foundation (Certificate)",
          "Bachelor of Creative and Professional Writing",
          "Bachelor of Film and Media Production",
          "Bachelor of Industrial Design",
          "Bachelor of Interior Design",
          "Bachelor of Music",
          "Comedy: Writing and Performance (Diploma)",
          "Design Foundation (Certificate)",
          "Film and Television Production (Advanced Diploma)",
          "Foundations in Music Performance (Certificate)",
          "Graphic Design (Advanced Diploma)",
          "Interactive Media Management – Creative Technologies (Graduate Certificate)",
          "Interior Decorating (Diploma)",
          "Journalism (Advanced Diploma)",
          "Media Communications (Diploma)",
          "Media Foundation (Certificate)",
          "Multimedia Design and Development (Diploma)",
          "Photography (Diploma)",
          "Public Relations (Advanced Diploma)",
          "User Experience (UX) Design (Graduate Certificate)",
          "Visual and Digital Arts (Diploma)"
        ]
      },
      {
        group: "Social, Justice & Community Services",
        programs: [
          "Addictions and Mental Health (Graduate Certificate)",
          "Bachelor of Behavioural Science",
          "Bachelor of Child and Youth Care",
          "Bachelor of Community Development",
          "Bachelor of Paralegal Studies",
          "Child and Youth Care (Advanced Diploma)",
          "Community and Justice Services (Diploma)",
          "Community Integration through Co-operative Education (CICE)",
          "Developmental Services Worker (Diploma)",
          "Early Childhood Education (Diploma)",
          "Law Clerk (Diploma)",
          "Police Foundations (Diploma)",
          "Protection, Security and Investigation (Diploma)",
          "Resource Consultant – Early Childhood Education (Certificate)",
          "Social Service Worker (Diploma)"
        ]
      },
      {
        group: "Liberal Arts & Pathway Foundations",
        programs: [
          "English for Academic Purposes (EAP)",
          "General Arts and Science – Academic Foundations (Certificate)",
          "General Arts and Science – Pathways to Diplomas and Degrees"
        ]
      }
    ],
    semesters: [
      "Semester 1",
      "Semester 2",
      "Semester 3",
      "Semester 4",
      "Semester 5",
      "Semester 6",
      "Semester 7",
      "Semester 8"
    ],
    notes: [
      {
        id: "note-1",
        title: "Responsive CSS Grid & Flexbox Cheat Sheet",
        course: "COMP 213",
        program: "Computer Programming (Diploma)",
        semester: "Semester 1",
        author: "Maya Chen",
        date: "2026-11-28",
        fileType: "PDF",
        fileName: "comp213-grid-flexbox-guide.pdf",
        preview: "Quick reference covering mobile-first media queries, flex wrapping, and 12-column CSS Grid tracks for Assignment 3.",
        content: "COMP 213 - Web Interface Design\nTopic: Responsive Layouts\n\n1. Start mobile-first with single-column stacked containers.\n2. Use CSS Grid (grid-template-columns: repeat(auto-fit, minmax(260px, 1fr))) for responsive card layouts.\n3. Always test keyboard focus outlines (:focus-visible) and label associations on forms."
      },
      {
        id: "note-2",
        title: "Academic Writing: APA 7 Citations & Thesis Structure",
        course: "WRIT 100",
        program: "Media Communications (Diploma)",
        semester: "Semester 1",
        author: "Liam O'Connor",
        date: "2026-11-25",
        fileType: "Text",
        fileName: "writ100-apa7-notes.txt",
        preview: "Step-by-step checklist for Humber library database citations, in-text formatting, and strong paragraph transitions.",
        content: "WRIT 100 - College Reading & Writing\nAPA 7 Quick Notes\n\n- Author, A. A. (Year). Title of article. Journal Name, Volume(Issue), pages.\n- Keep thesis statements specific and arguable.\n- Use Humber Library's Citation Generator to double-check DOIs."
      },
      {
        id: "note-3",
        title: "JavaScript DOM Events & Fetch API Summary",
        course: "COMP 225",
        program: "Web Design and Development (Certificate)",
        semester: "Semester 2",
        author: "Priya Nair",
        date: "2026-11-22",
        fileType: "PDF",
        fileName: "comp225-dom-fetch.pdf",
        preview: "Annotated code examples from Week 9 lab on event delegation, form validation, and loading local JSON.",
        content: "COMP 225 - Client-Side JavaScript\nWeek 9 Lab Summary\n\n- Use addEventListener on parent containers for dynamic lists.\n- Call event.preventDefault() before running custom form validation.\n- Store prototype state in localStorage using JSON.stringify and JSON.parse."
      },
      {
        id: "note-4",
        title: "Financial Accounting Ratios & Balance Sheet Lab",
        course: "BISM 201",
        program: "Business Management (Diploma)",
        semester: "Semester 2",
        author: "Jordan Brooks",
        date: "2026-11-19",
        fileType: "Image",
        fileName: "bism201-balance-sheet-diagram.png",
        preview: "Whiteboard snapshot and worked examples for current ratio, debt-to-equity, and net working capital.",
        content: "BISM 201 - Business Foundations\nKey Formulas:\n- Current Ratio = Current Assets / Current Liabilities\n- Debt-to-Equity = Total Liabilities / Shareholders' Equity\n- Remember to match fiscal periods before comparing statements."
      },
      {
        id: "note-5",
        title: "Discrete Math: Logic Gates & Truth Tables",
        course: "MATH 180",
        program: "Mechanical Engineering Technology (Advanced Diploma)",
        semester: "Semester 1",
        author: "Noah Hassan",
        date: "2026-11-14",
        fileType: "PDF",
        fileName: "math180-truth-tables.pdf",
        preview: "Practice problems with solutions for De Morgan's Laws, NAND/NOR equivalence, and midterm review.",
        content: "MATH 180 - Technical Mathematics\nBoolean Logic Review\n\n- !(A && B) === (!A || !B)\n- !(A || B) === (!A && !B)\n- Double-check operator precedence before simplifying expressions."
      }
    ],
    questions: [
      {
        id: "q-1",
        title: "Where do we submit the N# verification form for COMP 213 lab access?",
        course: "COMP 213",
        author: "Samira Ali",
        date: "2026-12-03",
        details: "I checked Blackboard under Course Information but only see the syllabus PDF. Is there a separate link for North Campus lab access?",
        upvotes: 7,
        upvoted: false,
        answered: false,
        replies: [
          {
            id: "r-1",
            author: "Maya Chen",
            date: "2026-12-03",
            text: "Check the 'Getting Started' folder right above Week 1 on Blackboard—the lab form link is near the bottom."
          }
        ]
      },
      {
        id: "q-2",
        title: "Does WRIT 100 require a title page for the final reflection?",
        course: "WRIT 100",
        author: "Devon Taylor",
        date: "2026-12-01",
        details: "The rubric mentions APA 7 student paper format, so I wanted to confirm whether we include running heads or just student title page details.",
        upvotes: 12,
        upvoted: false,
        answered: true,
        replies: [
          {
            id: "r-2",
            author: "Liam O'Connor",
            date: "2026-12-01",
            text: "Yes, use the APA 7 student title page (no running head needed unless your instructor specifically asks for one)."
          }
        ]
      },
      {
        id: "q-3",
        title: "Anyone want to form a BISM 201 study group at Lakeshore library?",
        course: "BISM 201",
        author: "Chloe Martin",
        date: "2026-11-30",
        details: "Looking to review Chapters 7 to 9 together before next Wednesday's quiz. Free between 2:00 PM and 4:00 PM.",
        upvotes: 5,
        upvoted: false,
        answered: false,
        replies: []
      }
    ],
    events: [
      {
        id: "ev-1",
        title: "Peer Tutoring Drop-In: Web & JavaScript",
        details: "Thu, Dec 10 · 2:00 PM – 4:00 PM · North Campus Learning Commons (LRC 3rd Floor)",
        completed: false,
        bookmarked: true
      },
      {
        id: "ev-2",
        title: "Humber Winter Exam Prep Workshop",
        details: "Fri, Dec 11 · 11:30 AM – 12:30 PM · Online via MS Teams",
        completed: false,
        bookmarked: false
      },
      {
        id: "ev-3",
        title: "Lakeshore Student Study Night & Hot Cocoa",
        details: "Mon, Dec 14 · 5:00 PM – 8:00 PM · Lakeshore Student Commons",
        completed: true,
        bookmarked: false
      },
      {
        id: "ev-4",
        title: "Portfolio & Co-op Resume Peer Review",
        details: "Wed, Dec 16 · 1:00 PM – 3:00 PM · North Campus NX 104",
        completed: false,
        bookmarked: false
      }
    ],
    assignments: [
      {
        id: "as-1",
        title: "COMP 213 · Responsive Prototype Wireframes",
        details: "Due Dec 08 · 11:59 PM · Worth 15% · Submit ZIP to Blackboard",
        completed: false,
        bookmarked: true
      },
      {
        id: "as-2",
        title: "WRIT 100 · Final Annotated Bibliography",
        details: "Due Dec 10 · 11:59 PM · Worth 20% · APA 7 Format",
        completed: false,
        bookmarked: false
      },
      {
        id: "as-3",
        title: "MATH 180 · Boolean Logic Quiz #4",
        details: "Due Dec 12 · 6:00 PM · Worth 10% · Online timed quiz",
        completed: true,
        bookmarked: false
      },
      {
        id: "as-4",
        title: "COMP 225 · Local JSON Interactive App",
        details: "Due Dec 15 · 11:59 PM · Worth 25% · Include README",
        completed: false,
        bookmarked: false
      }
    ],
    notifications: [
      { id: "n-1", text: "Maya Chen replied to your question in COMP 213", time: "2h ago" },
      { id: "n-2", text: "New note uploaded: JS DOM Events & Fetch API Summary", time: "Yesterday" },
      { id: "n-3", text: "Reminder: COMP 213 Responsive Prototype due Dec 08", time: "2 days ago" }
    ],
    featured: {
      tag: "Featured Community Guide",
      title: "Finals Week Survival Pack: Study Rooms & Note Sharing",
      description: "Book quiet study pods at North or Lakeshore Learning Commons, browse top-rated peer notes, and get quick answers before exams start.",
      date: "Updated Dec 2026",
      imageAlt: "Placeholder graphic for Humber Finals Week study guide and campus rooms"
    }
  };

  function flattenProgramGroups(groups) {
    return (groups || []).reduce(function (acc, groupObj) {
      return acc.concat(groupObj.programs || []);
    }, []);
  }

  async function fetchBaseJson() {
    try {
      const response = await fetch("data/mock-data.json");
      if (!response.ok) {
        throw new Error("Could not load mock-data.json");
      }
      return await response.json();
    } catch (error) {
      return JSON.parse(JSON.stringify(FALLBACK_DATA));
    }
  }

  async function loadAppState() {
    const baseData = await fetchBaseJson();
    const programGroups = baseData.programGroups || FALLBACK_DATA.programGroups;
    const flatPrograms = flattenProgramGroups(programGroups);

    const savedRaw = localStorage.getItem(STORAGE_KEY);
    if (savedRaw) {
      try {
        const parsed = JSON.parse(savedRaw);
        // Keep latest catalog lists synced even if user visited earlier
        parsed.campuses = baseData.campuses || FALLBACK_DATA.campuses;
        parsed.programGroups = programGroups;
        parsed.programs = flatPrograms;
        parsed.semesters = baseData.semesters || FALLBACK_DATA.semesters;
        saveAppState(parsed);
        return parsed;
      } catch (e) {
        localStorage.removeItem(STORAGE_KEY);
      }
    }

    const initialState = {
      ...baseData,
      programGroups: programGroups,
      programs: flatPrograms,
      bookmarks: ["note-1", "q-1"]
    };
    saveAppState(initialState);
    return initialState;
  }

  function saveAppState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function getCurrentUser() {
    const raw = localStorage.getItem(USER_KEY);
    const defaultUser = {
      name: "Humber Student",
      email: "student@humber.ca",
      campus: "North",
      program: "Computer Programming (Diploma)",
      semester: "Semester 1",
      nNumber: "N01234567"
    };
    if (!raw) return defaultUser;
    try {
      return JSON.parse(raw);
    } catch (e) {
      return defaultUser;
    }
  }

  function setCurrentUser(user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  function clearCurrentUser() {
    localStorage.removeItem(USER_KEY);
  }

  function getTodayISO() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function escapeHTML(value) {
    const div = document.createElement("div");
    div.textContent = value == null ? "" : String(value);
    return div.innerHTML;
  }

  function buildProgramOptgroupsHTML(programGroups) {
    return (programGroups || [])
      .map(function (groupObj) {
        const options = (groupObj.programs || [])
          .map(function (prog) {
            return `<option value="${escapeHTML(prog)}">${escapeHTML(prog)}</option>`;
          })
          .join("");
        return `<optgroup label="${escapeHTML(groupObj.group)}">${options}</optgroup>`;
      })
      .join("");
  }

  window.HiveData = {
    loadAppState,
    saveAppState,
    getCurrentUser,
    setCurrentUser,
    clearCurrentUser,
    getTodayISO,
    escapeHTML,
    buildProgramOptgroupsHTML
  };
})();
