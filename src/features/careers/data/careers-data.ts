export const INSTITUTION_INFO = {
  name: "Dream Defence Academy & Dream Junior College",
  shortName: "Dream College",
  establishedYear: 2006,
  yearsOfExcellence: "20 Years",
  totalSelections: "2,000+",
  chairman: "N. Venkat Reddy",
  phones: ["7803 88 6666", "7803 99 6666"] as const,
  email: "dreamacademy111@gmail.com",
  city: "Karimnagar, Telangana",
} as const;

export const LEGACY_MILESTONES = [
  {
    period: "2006–07 to 2009–10",
    count: "187",
    title: "Early Foundation Breakthrough",
    detail:
      "Started in Karimnagar during the Telangana movement with focused residential training, achieving 187 government selections in the first 3 years.",
  },
  {
    period: "Early Decade",
    count: "600+",
    title: "Rapid Institutional Growth",
    detail:
      "Expanded residential coaching across Indian Army, Navy, Air Force, Merchant Navy, and integrated junior college streams.",
  },
  {
    period: "Through 2025–26",
    count: "2,000+",
    title: "Two Decades of Excellence",
    detail:
      "Over 2,000 total selections across Defence Forces, Merchant Navy, Civil Services, and top engineering and medical pathways.",
  },
] as const;

export const CORE_VALUES = [
  {
    title: "Excellence in Training",
    detail:
      "Structured academic lessons paired with real exam-standard practice, physical drills, and regular mock evaluations.",
  },
  {
    title: "Student-Centric Approach",
    detail:
      "Individual attention, doubt-clearing hours, and mentorship adapted to each aspirant's academic level and target career.",
  },
  {
    title: "Discipline & Character",
    detail:
      "Daily routines that build leadership, punctuality, resilience, teamwork, and pride in serving the nation.",
  },
  {
    title: "Academic Integrity",
    detail:
      "Transparent progress reporting, fair testing standards, and honest guidance for students and parents alike.",
  },
  {
    title: "Continuous Improvement",
    detail:
      "Regular updates to syllabus coverage, SSB modules, and physical conditioning benchmarks aligned with evolving exams.",
  },
] as const;

export const CAMPUSES = [
  {
    id: "vavilalapally",
    name: "Main Campus — Vavilalapally",
    address: "Vavilalapally, Near Renee Hospital, Karimnagar, Telangana",
    role: "Academic Hub & Admissions Office",
    highlights: [
      "Integrated Intermediate classrooms (MPC, BiPC, CEC, MEC)",
      "Admissions counseling & D-SAT registration desk",
      "Faculty rooms, academic monitoring & parent meetings",
    ],
  },
  {
    id: "nagunoor",
    name: "Residential Campus — Nagunoor",
    address: "Vill. Nagunoor, Karimnagar, Telangana",
    role: "Integrated Residential Learning",
    highlights: [
      "Safe, structured residential atmosphere for focused preparation",
      "Dedicated study hours & faculty-supervised evening revision",
      "Nutritious mess facilities & disciplined hostel routine",
    ],
  },
  {
    id: "rekurthi",
    name: "Defence Campus — Rekurthi",
    address: "Beside Varun Motors, Rekurthi, Karimnagar, Telangana",
    role: "4-Acre Physical & Defence Training Ground",
    highlights: [
      "4-acre training ground with obstacle course & gym facility",
      "Separate Boys & Girls hostels with 24×7 CCTV surveillance",
      "24×7 study halls, daily PET & Ex-Army physical instruction",
    ],
  },
] as const;

export const ADMISSION_STEPS = [
  {
    step: "01",
    title: "Register for D-SAT / Direct Admission",
    detail:
      "Submit your enquiry online or visit our Karimnagar admissions office with your target stream.",
  },
  {
    step: "02",
    title: "Appear for D-SAT (Online / Offline)",
    detail:
      "Take the Dream Scholarship Admission Test to evaluate aptitude and academic readiness.",
  },
  {
    step: "03",
    title: "Result & Scholarship",
    detail:
      "Qualify for up to 50% scholarship based on D-SAT performance and 10th CBSE/ICSE/SSC merit.",
  },
  {
    step: "04",
    title: "Document Submission",
    detail:
      "Submit 10th Marks Memo, valid ID Proof, and 4 recent passport-size photographs.",
  },
  {
    step: "05",
    title: "Campus Joining",
    detail:
      "Complete onboarding, receive your daily timetable & hostel allocation, and begin training.",
  },
] as const;

export const MONITORING_FEATURES = [
  {
    title: "Daily Attendance & Routine Logs",
    detail:
      "Classrooms, evening study halls, and morning PET sessions are tracked daily to keep every student on schedule.",
  },
  {
    title: "Weekly & Monthly Test Reports",
    detail:
      "Performance in Inter board exams, JEE/NEET/EAPCET mocks, and NDA/Agniveer tests is recorded and reviewed.",
  },
  {
    title: "Direct Parent Communication",
    detail:
      "Parents receive regular updates on attendance, test scores, discipline, and areas needing extra faculty support.",
  },
  {
    title: "24×7 Safe Residential Care",
    detail:
      "Separate Boys & Girls hostels, round-the-clock study supervision, and CCTV-monitored premises ensure peace of mind.",
  },
] as const;

export type CareerTrackSlug = "army" | "navy" | "airforce" | "neet-jee";

export interface EntryPathway {
  entry: string;
  qualification: string;
  ageLimit: string;
  selectionProcess: string;
  notes: string;
}

export interface RoadmapStep {
  phase: string;
  title: string;
  detail: string;
}

export interface TrainingHighlight {
  title: string;
  detail: string;
}

export interface CareerTrackData {
  slug: CareerTrackSlug;
  navLabel: string;
  shortTitle: string;
  badge: string;
  title: string;
  subtitle: string;
  description: string;
  heroImage: string;
  heroImageAlt: string;
  accentClass: {
    bg: string;
    softBg: string;
    text: string;
    border: string;
  };
  stats: readonly { label: string; value: string }[];
  pathways: readonly EntryPathway[];
  roadmapHeading: string;
  roadmapSubtitle: string;
  roadmap: readonly RoadmapStep[];
  highlightsHeading: string;
  highlights: readonly TrainingHighlight[];
  defaultFormTrack: AdmissionTrackOption;
}

export type AdmissionTrackOption =
  | "Indian Army"
  | "Indian Navy"
  | "Indian Air Force"
  | "IIT-JEE"
  | "NEET"
  | "TG-EAPCET"
  | "Inter MPC / BiPC / CEC / MEC";

export const ADMISSION_TRACK_OPTIONS: readonly AdmissionTrackOption[] = [
  "Indian Army",
  "Indian Navy",
  "Indian Air Force",
  "IIT-JEE",
  "NEET",
  "TG-EAPCET",
  "Inter MPC / BiPC / CEC / MEC",
] as const;

export const CAREER_TRACKS: Record<CareerTrackSlug, CareerTrackData> = {
  army: {
    slug: "army",
    navLabel: "Indian Army",
    shortTitle: "Army",
    badge: "Indian Army Wing · NDA / TES / Agniveer / CDS",
    title: "Serve the Nation with Honour in the Indian Army",
    subtitle: "Structured Written Coaching, Daily PET & 5-Day SSB Preparation",
    description:
      "Prepare for NDA/NA, Army TES, Agniveer Army (GD/Tech/Clerk/Tradesman), CDS, SSC Tech, and MNS with integrated Intermediate academics, Ex-Army physical trainers, and full SSB mentorship on our 4-acre Rekurthi defence campus.",
    heroImage: "/images/army/army-rise-with-honour.jpg",
    heroImageAlt: "Indian Army defence training pathway at Dream Defence Academy",
    accentClass: {
      bg: "bg-army text-army-foreground",
      softBg: "bg-army-soft text-army-soft-foreground border-army-border",
      text: "text-army",
      border: "border-army-border",
    },
    stats: [
      { label: "NDA / TES Age", value: "16.5 – 19.5 Yrs" },
      { label: "Agniveer Age", value: "17.5 – 21 Yrs" },
      { label: "Cross-Country", value: "3 km Daily" },
      { label: "SSB Prep", value: "5-Day Flow" },
    ],
    pathways: [
      {
        entry: "NDA / NA (Army Wing)",
        qualification: "12th Pass (Any stream for Army; PCM for Air Force/Navy)",
        ageLimit: "16.5 – 19.5 years",
        selectionProcess: "Written (900 Marks) + SSB Interview (900 Marks) = 1,800",
        notes: "Permanent Commission Officer entry through UPSC.",
      },
      {
        entry: "Army TES",
        qualification: "12th PCM with 60%+ aggregate",
        ageLimit: "16.5 – 19.5 years",
        selectionProcess: "Shortlisting + 5-Day SSB Interview + Medical",
        notes: "Direct Technical Entry Scheme for engineering officer track.",
      },
      {
        entry: "Agniveer Army (GD / Tech / Clerk / Tradesman)",
        qualification: "10th / 12th Pass (varies by trade)",
        ageLimit: "17.5 – 21 years",
        selectionProcess: "Online CEE + Physical Fitness Test + Medical",
        notes: "Daily physical endurance, running, pull-ups, and written tests.",
      },
      {
        entry: "CDS & SSC Tech",
        qualification: "Graduation / Engineering Degree",
        ageLimit: "19 – 27 years (varies by entry)",
        selectionProcess: "Written Exam (CDS) / Direct SSB (SSC Tech) + Medical",
        notes: "Degree+ continuous coaching for officer commissions.",
      },
      {
        entry: "Military Nursing Service (MNS)",
        qualification: "12th PCB (Female candidates)",
        ageLimit: "17 – 25 years",
        selectionProcess: "NEET UG score + Test + Interview + Medical",
        notes: "Prestigious officer nursing career in the Armed Forces.",
      },
    ],
    roadmapHeading: "5-Day SSB Interview Preparation Flow",
    roadmapSubtitle:
      "Every officer aspirant trains through realistic SSB stages alongside written exam mastery.",
    roadmap: [
      {
        phase: "Day 1",
        title: "Screening — OIR & PPDT",
        detail:
          "Officer Intelligence Rating verbal/non-verbal tests plus Picture Perception & Discussion Test.",
      },
      {
        phase: "Day 2",
        title: "Psychological Testing",
        detail:
          "Timed practice for TAT, WAT, SRT, and Self-Description to develop authentic officer-like responses.",
      },
      {
        phase: "Days 3–4",
        title: "GTO Outdoor Tasks",
        detail:
          "Group Discussions, GPE, Progressive Group Tasks, obstacle course, command task & lecturette.",
      },
      {
        phase: "Days 2–4",
        title: "Personal Interview",
        detail:
          "Mock one-on-one interviews focusing on PIQ depth, current affairs, academics, and clarity.",
      },
      {
        phase: "Day 5",
        title: "Conference & Medical Guidance",
        detail:
          "Final board-style feedback, confidence readiness, and medical fitness checklist review.",
      },
    ],
    highlightsHeading: "Physical & Academic Training Highlights",
    highlights: [
      {
        title: "Daily PET & Ex-Army Trainers",
        detail:
          "Morning drills, stamina building, push-ups, pull-ups, and obstacle practice led by experienced Ex-Army instructors.",
      },
      {
        title: "3 km Cross-Country Conditioning",
        detail:
          "Structured endurance runs building timing, breathing control, and rally-ground readiness.",
      },
      {
        title: "Integrated Inter + Defence Coaching",
        detail:
          "Complete Intermediate board syllabus alongside NDA, TES, and Agniveer written preparation.",
      },
      {
        title: "Safe Residential Hostel",
        detail:
          "Separate Boys & Girls hostels, 24×7 study halls, CCTV supervision, and disciplined daily schedule.",
      },
    ],
    defaultFormTrack: "Indian Army",
  },
  navy: {
    slug: "navy",
    navLabel: "Indian Navy",
    shortTitle: "Navy",
    badge: "Indian Navy & Coast Guard Wing · NDA / SSR / MR / Agniveer",
    title: "Chart Your Course in the Indian Navy & Coast Guard",
    subtitle: "Maritime Career Pathways, Technical Coaching & Medical Readiness",
    description:
      "Build strong Mathematics, Physics, and general awareness foundations for NDA Naval Wing, Indian Navy SSR, Navy MR, Agniveer Navy, and Indian Coast Guard GD with structured physical and medical preparation.",
    heroImage: "/images/navy/navy-pride-at-sunset.jpg",
    heroImageAlt: "Indian Navy training pathway at Dream Defence Academy",
    accentClass: {
      bg: "bg-navy-wing text-navy-wing-foreground",
      softBg:
        "bg-navy-wing-soft text-navy-wing-soft-foreground border-navy-wing-border",
      text: "text-navy-wing",
      border: "border-navy-wing-border",
    },
    stats: [
      { label: "NDA Naval", value: "12th PCM" },
      { label: "Navy SSR", value: "Age 17–21" },
      { label: "Navy MR", value: "10th Pass" },
      { label: "Coast Guard", value: "Age 18–22" },
    ],
    pathways: [
      {
        entry: "NDA Naval Wing (NA)",
        qualification: "12th Pass with Physics & Mathematics",
        ageLimit: "16.5 – 19.5 years",
        selectionProcess: "UPSC Written (900) + SSB (900) + Medical",
        notes: "Officer entry leading to B.Tech at Indian Naval Academy.",
      },
      {
        entry: "Indian Navy SSR (Agniveer)",
        qualification: "12th Pass with PCM / Maths & Physics",
        ageLimit: "17.5 – 21 years",
        selectionProcess: "INET / Stage-I CBT + Stage-II PFT & Medical",
        notes: "Technical maritime operations across modern naval fleets.",
      },
      {
        entry: "Indian Navy MR (Agniveer)",
        qualification: "10th Pass (Matriculation)",
        ageLimit: "17.5 – 21 years",
        selectionProcess: "Computer-Based Test + PFT + Medical",
        notes: "Fast-track entry after 10th into Chef, Steward & Hygienist branches.",
      },
      {
        entry: "Indian Coast Guard GD",
        qualification: "10th / 12th / Graduation (as per Navik/Yantrik/AC)",
        ageLimit: "18 – 22 years (Navik GD)",
        selectionProcess: "Online Written Exam + Physical Fitness + Medical",
        notes: "Maritime security, rescue, and coastal defence operations.",
      },
    ],
    roadmapHeading: "Maritime Career & Readiness Roadmap",
    roadmapSubtitle:
      "A step-by-step track from classroom concept mastery to naval physical & medical clearance.",
    roadmap: [
      {
        phase: "Stage 01",
        title: "PCM & Foundation Mastery",
        detail:
          "Build conceptual depth in Physics, Mathematics, English, and Science tailored for Naval & Coast Guard CBT exams.",
      },
      {
        phase: "Stage 02",
        title: "Computer-Based Test Drills",
        detail:
          "Timed mock tests with negative-marking strategy, speed improvement, and topic-wise error analysis.",
      },
      {
        phase: "Stage 03",
        title: "Physical Fitness Standards",
        detail:
          "Running endurance, squats, push-ups, sit-ups, and core agility trained daily on our 4-acre campus ground.",
      },
      {
        phase: "Stage 04",
        title: "SSB & Medical Readiness",
        detail:
          "5-day SSB practice for NDA Naval Wing plus early vision, BMI, and general medical guidance.",
      },
    ],
    highlightsHeading: "Navy & Coast Guard Preparation Highlights",
    highlights: [
      {
        title: "Focused Maths & Physics Faculty",
        detail:
          "Experienced lecturers breaking down technical concepts required for NDA Naval Wing and SSR exams.",
      },
      {
        title: "Dedicated Maritime Guidance",
        detail:
          "Clear pathway counseling across Indian Navy, Indian Coast Guard, and Merchant Navy opportunities.",
      },
      {
        title: "Daily Ground Conditioning",
        detail:
          "Consistent morning PT, 3 km endurance runs, and strength routines under Ex-Army supervision.",
      },
      {
        title: "Parent-Connected Monitoring",
        detail:
          "Regular attendance updates, CBT mock scores, and disciplined 24×7 residential study halls.",
      },
    ],
    defaultFormTrack: "Indian Navy",
  },
  airforce: {
    slug: "airforce",
    navLabel: "Indian Air Force",
    shortTitle: "Air Force",
    badge: "Indian Air Force Wing · NDA / Agniveer Vayu / AFCAT",
    title: "Touch the Sky with Glory in the Indian Air Force",
    subtitle: "X & Y Groups, NDA Air Force Wing, AFCAT & AFSB Mentorship",
    description:
      "Prepare for Flying, Technical, and Ground Duty careers through NDA Air Force Wing, Agniveer Vayu (Science & Other than Science / X & Y Groups), and AFCAT with focused English, Reasoning, PCM, and AFSB preparation.",
    heroImage: "/images/airforce/airforce-pride-at-sunset.jpg",
    heroImageAlt: "Indian Air Force training pathway at Dream Defence Academy",
    accentClass: {
      bg: "bg-airforce text-airforce-foreground",
      softBg:
        "bg-airforce-soft text-airforce-soft-foreground border-airforce-border",
      text: "text-airforce",
      border: "border-airforce-border",
    },
    stats: [
      { label: "NDA AF Wing", value: "12th PCM" },
      { label: "Agniveer Vayu", value: "X & Y Groups" },
      { label: "Vayu Age", value: "17.5 – 21 Yrs" },
      { label: "AFCAT Entry", value: "Graduation (20–26)" },
    ],
    pathways: [
      {
        entry: "NDA Air Force Wing",
        qualification: "12th Pass with Physics & Mathematics",
        ageLimit: "16.5 – 19.5 years",
        selectionProcess: "UPSC Written (900) + AFSB (900) + Medical",
        notes: "Premier officer entry for Flying & Ground Duty branches.",
      },
      {
        entry: "Agniveer Vayu — X Group (Science)",
        qualification: "12th PCM with required aggregate / 3-yr Diploma",
        ageLimit: "17.5 – 21 years",
        selectionProcess: "Phase-I Online Test + Phase-II PFT & Adaptability + Medical",
        notes: "Technical aviation trades covering Physics, Maths & English.",
      },
      {
        entry: "Agniveer Vayu — Y Group (Non-Science)",
        qualification: "12th Pass in any stream",
        ageLimit: "17.5 – 21 years",
        selectionProcess: "Phase-I Online Test + Phase-II PFT & Adaptability + Medical",
        notes: "English + Reasoning & General Awareness (RAGA) focus.",
      },
      {
        entry: "AFCAT (Flying / Technical / Ground Duty)",
        qualification: "Graduation (min 60%; PCM/Engg as per branch)",
        ageLimit: "20 – 26 years (varies by branch)",
        selectionProcess: "AFCAT Written + 5-Day AFSB Interview + Medical",
        notes: "Direct officer entry through Degree+ continuous coaching.",
      },
    ],
    roadmapHeading: "Air Force Selection & AFSB Roadmap",
    roadmapSubtitle:
      "Structured coaching covering Phase-I written tests, Phase-II adaptability, and AFSB interviews.",
    roadmap: [
      {
        phase: "Stage 01",
        title: "Core PCM / English / RAGA",
        detail:
          "Targeted classroom sessions covering Air Force syllabus across Science (X) and Non-Science (Y) tracks.",
      },
      {
        phase: "Stage 02",
        title: "Phase-I Online Mock Tests",
        detail:
          "Full-length timed CBT tests with accuracy drills to clear both sectional and overall cut-offs.",
      },
      {
        phase: "Stage 03",
        title: "Phase-II PFT & Adaptability",
        detail:
          "1.6 km run timing, push-ups, sit-ups, squats, Situation Reaction Test, and group discussion practice.",
      },
      {
        phase: "Stage 04",
        title: "5-Day AFSB Preparation",
        detail:
          "OIR, PPDT, Psychological tests, GTO outdoor tasks, and personal interview readiness for NDA & AFCAT.",
      },
    ],
    highlightsHeading: "Air Force Wing Training Highlights",
    highlights: [
      {
        title: "Dedicated X & Y Group Coaching",
        detail:
          "Separate focused batches for Physics/Maths technical papers and English/RAGA non-technical papers.",
      },
      {
        title: "Communication & Adaptability Drills",
        detail:
          "Daily English speaking, group discussion, and SRT sessions to excel in Phase-II screening.",
      },
      {
        title: "Ex-Army & Physical Mentorship",
        detail:
          "Disciplined morning workouts on our 4-acre Rekurthi ground with obstacle course and gym access.",
      },
      {
        title: "Integrated Degree+ AFCAT Track",
        detail:
          "Seamless continuation after Intermediate for graduates aiming at Flying, Technical, or Ground Duty.",
      },
    ],
    defaultFormTrack: "Indian Air Force",
  },
  "neet-jee": {
    slug: "neet-jee",
    navLabel: "NEET & IIT-JEE",
    shortTitle: "NEET & JEE",
    badge: "Academic Excellence · IIT-JEE / NEET / TG-EAPCET",
    title: "Master IIT-JEE, NEET & TG-EAPCET with Integrated Coaching",
    subtitle: "2-Year Residential Inter + Competitive Entrance Preparation",
    description:
      "Build deep conceptual clarity for India's top engineering and medical colleges (23 IITs, 31 NITs, 26 IIITs, MBBS, BDS, BAMS, BHMS, B.V.Sc, B.Tech, B.Pharm, and B.Sc Agriculture) alongside Intermediate MPC/BiPC board excellence.",
    heroImage: "/images/jee-neet/jee-neet.jpg",
    heroImageAlt: "NEET and IIT-JEE coaching at Dream Junior College",
    accentClass: {
      bg: "bg-neet text-neet-foreground",
      softBg: "bg-iit-soft text-iit-soft-foreground border-iit-border",
      text: "text-neet",
      border: "border-iit-border",
    },
    stats: [
      { label: "IIT-JEE Track", value: "12th MPC" },
      { label: "NEET UG Track", value: "12th BiPC" },
      { label: "TG-EAPCET", value: "Engg · Agri · Pharm" },
      { label: "Scholarship", value: "Up to 50%" },
    ],
    pathways: [
      {
        entry: "IIT-JEE (Main & Advanced)",
        qualification: "12th MPC (Intermediate)",
        ageLimit: "As per NTA / JEE Advanced norms",
        selectionProcess:
          "JEE Main (Phy 25, Chem 25, Maths 25 — 75 Qs / 300 Marks) → JEE Advanced",
        notes: "Gateway to 23 IITs, 31 NITs, and 26 IIITs nationwide.",
      },
      {
        entry: "NEET UG",
        qualification: "12th BiPC (min 50% Gen / 40% SC/ST/OBC)",
        ageLimit: "Minimum 17 years",
        selectionProcess: "National Eligibility cum Entrance Test (UG)",
        notes: "For MBBS, BDS, BAMS, BHMS, B.V.Sc & Military Nursing (MNS).",
      },
      {
        entry: "TG-EAPCET (Engineering & Pharmacy/Agri)",
        qualification: "12th MPC / BiPC",
        ageLimit: "As per Telangana state norms",
        selectionProcess: "State-level Computer-Based Entrance Exam",
        notes: "For B.Tech, B.Pharm, and B.Sc. Agriculture across Telangana.",
      },
      {
        entry: "Integrated Inter + JEE + NDA/NA",
        qualification: "10th Pass (CBSE / ICSE / SSC)",
        ageLimit: "2-Year Junior College Program",
        selectionProcess: "D-SAT Scholarship Test / Direct Admission",
        notes: "Dual advantage combining engineering entrance & NDA readiness.",
      },
    ],
    roadmapHeading: "2-Year Integrated Daily Timetable",
    roadmapSubtitle:
      "A balanced daily schedule combining Intermediate boards, JEE/NEET/NDA coaching, and guided doubt resolution.",
    roadmap: [
      {
        phase: "09:00 AM – 01:00 PM",
        title: "Intermediate Board Classes",
        detail:
          "Concept-first MPC / BiPC lectures ensuring strong fundamentals and high Intermediate board scores.",
      },
      {
        phase: "02:00 PM – 04:00 PM",
        title: "JEE / NEET / NDA Coaching",
        detail:
          "Targeted entrance problem-solving, high-weightage chapters, and previous-year question drills.",
      },
      {
        phase: "04:00 PM – 05:00 PM",
        title: "Practice & Doubt Resolution",
        detail:
          "Faculty-supervised worksheets, numerical practice, and one-on-one doubt clearing every day.",
      },
      {
        phase: "Weekly & Evening",
        title: "Study Hours & Mock Tests",
        detail:
          "Supervised evening study halls, weekly pattern-based tests, and detailed parent progress reports.",
      },
    ],
    highlightsHeading: "Academic & Campus Support Highlights",
    highlights: [
      {
        title: "Dual-Goal Preparation",
        detail:
          "MPC students can prepare simultaneously for IIT-JEE, TG-EAPCET, and NDA/NA under one structured roof.",
      },
      {
        title: "D-SAT Scholarship up to 50%",
        detail:
          "Meritorious 10th CBSE, ICSE, and SSC students can earn fee scholarships through D-SAT.",
      },
      {
        title: "Separate Hostels & Study Halls",
        detail:
          "Safe residential campuses in Karimnagar with 24×7 study halls, CCTV security, and disciplined focus.",
      },
      {
        title: "Regular Mock Analytics",
        detail:
          "Topic-wise accuracy tracking and direct parent communication to fix weak areas early.",
      },
    ],
    defaultFormTrack: "IIT-JEE",
  },
};

export const CAREER_TRACK_LIST: readonly CareerTrackData[] = [
  CAREER_TRACKS.army,
  CAREER_TRACKS.navy,
  CAREER_TRACKS.airforce,
  CAREER_TRACKS["neet-jee"],
];
