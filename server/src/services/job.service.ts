// @ts-nocheck
// ─────────────────────────────────────────────────────────────
// Job Service
// CRUD operations for JobPosting documents in Firestore,
// plus seed data for the hackathon demo.
// ─────────────────────────────────────────────────────────────
import { db } from "../config/firebase.js";
import { logger } from "../utils/logger.js";
import type { JobPosting, RoleLevel, JobType, WorkMode } from "../types/index.js";

const JOBS_COLLECTION = "jobPostings";

/**
 * Fetches all job postings from Firestore.
 */
export const getAllJobPostings = async (): Promise<JobPosting[]> => {
  const snapshot = await db.collection(JOBS_COLLECTION).orderBy("createdAt", "desc").get();

  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      companyName: data.companyName,
      title: data.title,
      description: data.description,
      requiredSkills: data.requiredSkills || [],
      roleLevel: data.roleLevel as RoleLevel,
      industry: data.industry,
      createdAt: data.createdAt?.toDate() || new Date(),
      // Extended fields
      location: data.location || undefined,
      jobType: (data.jobType as JobType) || undefined,
      workMode: (data.workMode as WorkMode) || undefined,
      salaryMin: data.salaryMin || undefined,
      salaryMax: data.salaryMax || undefined,
      salaryCurrency: data.salaryCurrency || undefined,
      responsibilities: data.responsibilities || undefined,
      requirements: data.requirements || undefined,
      companyDescription: data.companyDescription || undefined,
      companySize: data.companySize || undefined,
      companyFounded: data.companyFounded || undefined,
      companyWebsite: data.companyWebsite || undefined,
      companyLogoUrl: data.companyLogoUrl || undefined,
    };
  });
};

/**
 * Fetches a single job posting by ID.
 */
export const getJobPostingById = async (id: string): Promise<JobPosting | null> => {
  const doc = await db.collection(JOBS_COLLECTION).doc(id).get();
  if (!doc.exists) return null;

  const data = doc.data()!;
  return {
    id: doc.id,
    companyName: data.companyName,
    title: data.title,
    description: data.description,
    requiredSkills: data.requiredSkills || [],
    roleLevel: data.roleLevel as RoleLevel,
    industry: data.industry,
    createdAt: data.createdAt?.toDate() || new Date(),
    // Extended fields
    location: data.location || undefined,
    jobType: (data.jobType as JobType) || undefined,
    workMode: (data.workMode as WorkMode) || undefined,
    salaryMin: data.salaryMin || undefined,
    salaryMax: data.salaryMax || undefined,
    salaryCurrency: data.salaryCurrency || undefined,
    responsibilities: data.responsibilities || undefined,
    requirements: data.requirements || undefined,
    companyDescription: data.companyDescription || undefined,
    companySize: data.companySize || undefined,
    companyFounded: data.companyFounded || undefined,
    companyWebsite: data.companyWebsite || undefined,
    companyLogoUrl: data.companyLogoUrl || undefined,
  };
};

/**
 * Creates a new job posting.
 */
export const createJobPosting = async (
  data: Omit<JobPosting, "id" | "createdAt">
): Promise<JobPosting> => {
  const now = new Date();
  const docRef = await db.collection(JOBS_COLLECTION).add({
    ...data,
    createdAt: now,
  });

  return {
    id: docRef.id,
    ...data,
    createdAt: now,
  };
};

// ─────────────────────────────────────────────────────────────
// Seed Data — diverse job postings for hackathon demo
// ─────────────────────────────────────────────────────────────
const SEED_JOBS: Omit<JobPosting, "id" | "createdAt">[] = [
  {
    companyName: "TechCorp Solutions",
    title: "Frontend Developer",
    description:
      "Build modern, responsive web applications using React and TypeScript. Work with our design team to implement pixel-perfect UIs with Tailwind CSS. Strong focus on performance optimization and accessibility.",
    requiredSkills: ["React", "TypeScript", "Tailwind CSS", "HTML", "CSS"],
    roleLevel: "Junior",
    industry: "SaaS",
    location: "Makati City, PH",
    jobType: "Full-time",
    workMode: "Hybrid",
    salaryMin: 30000,
    salaryMax: 50000,
    salaryCurrency: "PHP",
    responsibilities: [
      "Design and implement user-facing features using React and TypeScript",
      "Collaborate with product managers and designers to translate requirements into technical solutions",
      "Write unit and integration tests to ensure code quality and reliability",
      "Participate in daily stand-ups and sprint planning meetings",
      "Optimize applications for maximum speed and scalability",
    ],
    requirements: [
      "Bachelor's degree in Computer Science or related field",
      "Strong understanding of JavaScript/TypeScript fundamentals",
      "Experience with React and modern frontend state management tools",
      "Familiarity with RESTful APIs and database concepts (SQL or NoSQL)",
      "Ability to work independently and as part of a remote team",
    ],
    companyDescription:
      "TechCorp Solutions is a leading provider of cloud-based enterprise software. Our mission is to empower businesses with intelligent tools that drive productivity and innovation.",
    companySize: "200-500",
    companyFounded: 2018,
    companyWebsite: "https://techcorp.example.com",
  },
  {
    companyName: "FinanceHub Inc.",
    title: "Backend Engineer",
    description:
      "Develop robust, enterprise-grade APIs using ASP.NET Core and C#. Integrate with SQL Server databases and implement secure payment processing workflows. Experience with microservices architecture preferred.",
    requiredSkills: ["ASP.NET Core", "C#", "SQL Server", "REST APIs", "Azure"],
    roleLevel: "Mid",
    industry: "FinTech",
    location: "Austin, TX",
    jobType: "Full-time",
    workMode: "Remote",
    salaryMin: 130000,
    salaryMax: 160000,
    salaryCurrency: "USD",
    responsibilities: [
      "Design and develop microservices using ASP.NET Core and C#",
      "Implement secure payment processing and transaction workflows",
      "Optimize database queries and manage SQL Server instances",
      "Collaborate with frontend teams to define API contracts",
      "Participate in code reviews and architecture discussions",
    ],
    requirements: [
      "3+ years of experience with C# and .NET ecosystem",
      "Strong knowledge of SQL Server and relational database design",
      "Experience with Azure cloud services (App Service, Functions, Service Bus)",
      "Familiarity with microservices patterns and distributed systems",
      "Excellent problem-solving and communication skills",
    ],
    companyDescription:
      "FinanceHub Inc. builds next-generation payment infrastructure for banks and financial institutions across North America.",
    companySize: "500-1000",
    companyFounded: 2015,
    companyWebsite: "https://financehub.example.com",
  },
  {
    companyName: "HealthFirst Digital",
    title: "Full-Stack Developer",
    description:
      "Build end-to-end features for our patient management platform. Frontend in React, backend in Node.js with Express. Must be comfortable with PostgreSQL and RESTful API design.",
    requiredSkills: ["React", "Node.js", "Express", "PostgreSQL", "TypeScript"],
    roleLevel: "Junior",
    industry: "HealthTech",
    location: "San Francisco, CA",
    jobType: "Full-time",
    workMode: "Remote",
    salaryMin: 80000,
    salaryMax: 110000,
    salaryCurrency: "USD",
    responsibilities: [
      "Design and implement user-facing features using React and TypeScript",
      "Build robust and scalable APIs using Node.js and Express",
      "Collaborate with product managers and designers to translate requirements into technical solutions",
      "Write unit and integration tests to ensure code quality and reliability",
      "Participate in daily stand-ups and sprint planning meetings",
    ],
    requirements: [
      "Bachelor's degree in Computer Science or related field, or equivalent bootcamp experience",
      "Strong understanding of JavaScript/TypeScript fundamentals",
      "Experience with React and modern frontend state management tools",
      "Familiarity with RESTful APIs and database concepts (SQL or NoSQL)",
      "Ability to work independently and as part of a remote team",
    ],
    companyDescription:
      "HealthFirst Digital is a leading provider of cloud-based enterprise software for healthcare. Our mission is to empower businesses with intelligent tools that drive productivity and innovation.",
    companySize: "200-500",
    companyFounded: 2018,
    companyWebsite: "https://healthfirst.example.com",
  },
  {
    companyName: "GameForge Studios",
    title: "Game Systems Programmer",
    description:
      "Design and implement core game systems using C++ and Unreal Engine. Work on physics simulations, AI behavior trees, and multiplayer networking code.",
    requiredSkills: ["C++", "Unreal Engine", "Game Development", "Networking", "Mathematics"],
    roleLevel: "Mid",
    industry: "Gaming",
    location: "Los Angeles, CA",
    jobType: "Full-time",
    workMode: "On-site",
    salaryMin: 100000,
    salaryMax: 140000,
    salaryCurrency: "USD",
    responsibilities: [
      "Design and implement core gameplay systems in C++",
      "Develop AI behavior trees for NPCs and enemy characters",
      "Optimize physics simulations for real-time performance",
      "Implement multiplayer networking and replication systems",
      "Profile and optimize game performance across target platforms",
    ],
    requirements: [
      "3+ years of professional game development experience",
      "Strong C++ skills and understanding of memory management",
      "Experience with Unreal Engine 4 or 5",
      "Solid math foundation (linear algebra, calculus, physics)",
      "Experience shipping at least one commercial game title",
    ],
    companyDescription:
      "GameForge Studios is an indie-to-AA game studio creating immersive action-adventure titles. We believe in creative freedom and technical excellence.",
    companySize: "50-200",
    companyFounded: 2016,
    companyWebsite: "https://gameforge.example.com",
  },
  {
    companyName: "DataStream Analytics",
    title: "Data Engineering Intern",
    description:
      "Assist in building ETL pipelines using Python and Apache Spark. Work with large datasets and help maintain our data warehouse on AWS. Great learning opportunity for aspiring data engineers.",
    requiredSkills: ["Python", "SQL", "AWS", "Data Pipelines", "Spark"],
    roleLevel: "Intern",
    industry: "Data Analytics",
    location: "Cebu City, PH",
    jobType: "Full-time",
    workMode: "Hybrid",
    salaryMin: 15000,
    salaryMax: 25000,
    salaryCurrency: "PHP",
    responsibilities: [
      "Assist in building and maintaining ETL pipelines using Python",
      "Write and optimize SQL queries for data analysis",
      "Help monitor and troubleshoot data pipeline failures",
      "Document data schemas and pipeline configurations",
      "Participate in weekly data team meetings and learning sessions",
    ],
    requirements: [
      "Currently enrolled in a CS, IT, or Data Science program",
      "Basic knowledge of Python and SQL",
      "Eagerness to learn cloud technologies (AWS preferred)",
      "Good analytical and problem-solving skills",
      "Can commit to at least 20 hours per week",
    ],
    companyDescription:
      "DataStream Analytics helps Philippine enterprises make data-driven decisions through modern analytics platforms and consulting services.",
    companySize: "50-200",
    companyFounded: 2020,
    companyWebsite: "https://datastream.example.com",
  },
  {
    companyName: "CloudNine Systems",
    title: "DevOps Engineer",
    description:
      "Manage CI/CD pipelines, Kubernetes clusters, and cloud infrastructure on AWS. Automate deployment workflows and ensure 99.99% uptime for production services.",
    requiredSkills: ["Docker", "Kubernetes", "AWS", "Terraform", "CI/CD", "Linux"],
    roleLevel: "Mid",
    industry: "Cloud Infrastructure",
    location: "Singapore",
    jobType: "Full-time",
    workMode: "Remote",
    salaryMin: 90000,
    salaryMax: 130000,
    salaryCurrency: "USD",
    responsibilities: [
      "Design and maintain CI/CD pipelines using GitHub Actions and Jenkins",
      "Manage Kubernetes clusters and containerized microservices",
      "Automate infrastructure provisioning with Terraform",
      "Monitor system health and respond to production incidents",
      "Implement security best practices across cloud infrastructure",
    ],
    requirements: [
      "3+ years of DevOps or SRE experience",
      "Strong hands-on experience with AWS services",
      "Proficiency with Docker, Kubernetes, and container orchestration",
      "Experience with Infrastructure-as-Code tools (Terraform preferred)",
      "Solid understanding of Linux systems administration",
    ],
    companyDescription:
      "CloudNine Systems provides managed cloud infrastructure and DevOps consulting for startups and mid-size companies across Southeast Asia.",
    companySize: "50-200",
    companyFounded: 2019,
    companyWebsite: "https://cloudnine.example.com",
  },
  {
    companyName: "EduLearn Platform",
    title: "Mobile Developer",
    description:
      "Build cross-platform mobile applications using React Native and TypeScript. Implement offline-first features and real-time sync for our educational platform.",
    requiredSkills: ["React Native", "TypeScript", "Mobile Development", "Firebase", "REST APIs"],
    roleLevel: "Junior",
    industry: "EdTech",
    location: "Quezon City, PH",
    jobType: "Full-time",
    workMode: "Hybrid",
    salaryMin: 35000,
    salaryMax: 55000,
    salaryCurrency: "PHP",
    responsibilities: [
      "Develop and maintain cross-platform mobile apps using React Native",
      "Implement offline-first data sync with local storage and Firebase",
      "Collaborate with UI/UX designers to create intuitive mobile experiences",
      "Write automated tests for mobile components",
      "Publish and manage app releases on iOS App Store and Google Play",
    ],
    requirements: [
      "1+ years of experience with React Native or similar framework",
      "Strong TypeScript/JavaScript skills",
      "Familiarity with mobile app lifecycle and publishing processes",
      "Experience with Firebase (Auth, Firestore, Cloud Messaging)",
      "Understanding of REST API integration patterns",
    ],
    companyDescription:
      "EduLearn Platform is a Philippine edtech startup making quality education accessible through mobile-first learning experiences.",
    companySize: "10-50",
    companyFounded: 2021,
    companyWebsite: "https://edulearn.example.com",
  },
  {
    companyName: "CyberShield Security",
    title: "Security Analyst Intern",
    description:
      "Learn and apply cybersecurity best practices. Assist with vulnerability assessments, penetration testing, and security audit documentation. Familiarity with networking fundamentals required.",
    requiredSkills: ["Cybersecurity", "Networking", "Linux", "Python", "Security Tools"],
    roleLevel: "Intern",
    industry: "Cybersecurity",
    location: "Taguig City, PH",
    jobType: "Full-time",
    workMode: "On-site",
    salaryMin: 18000,
    salaryMax: 28000,
    salaryCurrency: "PHP",
    responsibilities: [
      "Assist with vulnerability scanning and assessment reports",
      "Help maintain security monitoring dashboards and alerting systems",
      "Document security findings and remediation steps",
      "Participate in simulated penetration testing exercises",
      "Research emerging threats and security best practices",
    ],
    requirements: [
      "Currently enrolled in a CS, IT, or Cybersecurity program",
      "Basic understanding of networking (TCP/IP, DNS, HTTP)",
      "Familiarity with Linux command line",
      "Interest in ethical hacking and cybersecurity",
      "Can commit to a 6-month internship",
    ],
    companyDescription:
      "CyberShield Security provides managed security services and compliance consulting for enterprises in the Philippines and APAC region.",
    companySize: "50-200",
    companyFounded: 2017,
    companyWebsite: "https://cybershield.example.com",
  },
  {
    companyName: "NovaPay Digital",
    title: "React + .NET Full-Stack Developer",
    description:
      "Build modern financial dashboards with React and TypeScript on the frontend, backed by .NET 8 APIs with C#. Experience with Azure cloud services is a plus.",
    requiredSkills: ["React", "TypeScript", ".NET", "C#", "Azure", "SQL Server"],
    roleLevel: "Junior",
    industry: "FinTech",
    location: "Bonifacio Global City, PH",
    jobType: "Full-time",
    workMode: "Hybrid",
    salaryMin: 40000,
    salaryMax: 65000,
    salaryCurrency: "PHP",
    responsibilities: [
      "Build responsive financial dashboard UIs with React and TypeScript",
      "Develop backend APIs using .NET 8 and C#",
      "Integrate with Azure services (SQL Database, Blob Storage, Functions)",
      "Write unit and integration tests for both frontend and backend",
      "Collaborate with the product team on feature design and technical planning",
    ],
    requirements: [
      "Bachelor's degree in Computer Science or related field",
      "Experience with React and TypeScript",
      "Familiarity with C# and the .NET ecosystem",
      "Understanding of relational databases (SQL Server preferred)",
      "Good communication skills and ability to work in a team",
    ],
    companyDescription:
      "NovaPay Digital builds modern digital payment solutions for banks and lending companies in the Philippines.",
    companySize: "50-200",
    companyFounded: 2019,
    companyWebsite: "https://novapay.example.com",
  },
  {
    companyName: "GreenTech Innovations",
    title: "AI/ML Engineer",
    description:
      "Develop and deploy machine learning models for energy consumption optimization. Work with TensorFlow, Python, and integrate models into production via REST APIs.",
    requiredSkills: ["Python", "TensorFlow", "Machine Learning", "REST APIs", "Docker"],
    roleLevel: "Mid",
    industry: "CleanTech",
    location: "Berlin, Germany",
    jobType: "Full-time",
    workMode: "Remote",
    salaryMin: 70000,
    salaryMax: 100000,
    salaryCurrency: "EUR",
    responsibilities: [
      "Research, develop, and deploy ML models for energy optimization",
      "Build data pipelines for model training and evaluation",
      "Containerize and deploy models as REST API services",
      "Collaborate with domain experts to define model requirements",
      "Monitor model performance and implement retraining pipelines",
    ],
    requirements: [
      "Master's degree in CS, Data Science, or related field (or equivalent experience)",
      "2+ years of hands-on ML/AI experience",
      "Proficiency with Python, TensorFlow or PyTorch",
      "Experience deploying models in production (Docker, cloud)",
      "Strong understanding of statistics and experimental design",
    ],
    companyDescription:
      "GreenTech Innovations develops AI-powered solutions to optimize energy consumption and reduce carbon footprints for industrial clients.",
    companySize: "50-200",
    companyFounded: 2020,
    companyWebsite: "https://greentech.example.com",
  },
  {
    companyName: "Pixel Perfect Agency",
    title: "UI/UX Designer & Developer",
    description:
      "Design and build beautiful, user-centric interfaces for our agency clients. Strong emphasis on Figma-to-code workflows using React and CSS/Tailwind. Must have a solid design eye.",
    requiredSkills: ["Figma", "React", "CSS", "Tailwind CSS", "UI/UX Design"],
    roleLevel: "Junior",
    industry: "Creative Agency",
    location: "Makati City, PH",
    jobType: "Full-time",
    workMode: "Hybrid",
    salaryMin: 30000,
    salaryMax: 50000,
    salaryCurrency: "PHP",
    responsibilities: [
      "Design UI mockups and prototypes in Figma",
      "Translate designs into responsive React components with Tailwind CSS",
      "Conduct user research and usability testing",
      "Maintain design systems and component libraries",
      "Collaborate with clients to understand their brand and UX goals",
    ],
    requirements: [
      "Strong portfolio showcasing UI/UX design work",
      "Proficiency with Figma and modern design tools",
      "Experience building responsive UIs with React and CSS",
      "Understanding of accessibility and design system principles",
      "Good visual design sense and attention to detail",
    ],
    companyDescription:
      "Pixel Perfect Agency is a boutique design and development studio creating beautiful digital products for startups and brands.",
    companySize: "10-50",
    companyFounded: 2021,
    companyWebsite: "https://pixelperfect.example.com",
  },
  {
    companyName: "LogiTrack Philippines",
    title: "Backend Developer Intern",
    description:
      "Assist in building logistics tracking APIs with Node.js and Express. Help maintain MongoDB databases and write unit tests. Great for students looking to level up their backend skills.",
    requiredSkills: ["Node.js", "Express", "MongoDB", "JavaScript", "REST APIs"],
    roleLevel: "Intern",
    industry: "Logistics",
    location: "Pasig City, PH",
    jobType: "Part-time",
    workMode: "Hybrid",
    salaryMin: 12000,
    salaryMax: 20000,
    salaryCurrency: "PHP",
    responsibilities: [
      "Help build and maintain REST APIs using Node.js and Express",
      "Write and maintain unit tests for API endpoints",
      "Assist with MongoDB schema design and query optimization",
      "Participate in code reviews and learn best practices",
      "Document API endpoints and data models",
    ],
    requirements: [
      "Currently enrolled in a CS or IT program",
      "Basic knowledge of JavaScript and Node.js",
      "Understanding of HTTP methods and REST API concepts",
      "Willingness to learn and take feedback",
      "Can commit to at least 20 hours per week",
    ],
    companyDescription:
      "LogiTrack Philippines provides last-mile delivery tracking solutions for e-commerce businesses across the Philippines.",
    companySize: "10-50",
    companyFounded: 2022,
    companyWebsite: "https://logitrack.example.com",
  },
  {
    companyName: "BrightPath HR Solutions",
    title: "WordPress Developer",
    description:
      "Build and maintain custom WordPress themes and plugins for HR platform clients. Knowledge of PHP, MySQL, and basic frontend skills are required.",
    requiredSkills: ["WordPress", "PHP", "MySQL", "HTML", "CSS", "JavaScript"],
    roleLevel: "Junior",
    industry: "HR Tech",
    location: "Mandaluyong City, PH",
    jobType: "Full-time",
    workMode: "On-site",
    salaryMin: 25000,
    salaryMax: 40000,
    salaryCurrency: "PHP",
    responsibilities: [
      "Develop custom WordPress themes and plugins",
      "Maintain and update existing WordPress sites for clients",
      "Optimize site performance and implement SEO best practices",
      "Integrate third-party HR tools via APIs and webhooks",
      "Provide technical support and documentation",
    ],
    requirements: [
      "1+ years of WordPress development experience",
      "Proficiency with PHP, HTML, CSS, and JavaScript",
      "Experience with MySQL and database management",
      "Understanding of responsive design and cross-browser compatibility",
      "Familiarity with WordPress hooks, filters, and the REST API",
    ],
    companyDescription:
      "BrightPath HR Solutions builds digital HR platforms that simplify recruitment, onboarding, and employee management for Philippine businesses.",
    companySize: "10-50",
    companyFounded: 2020,
    companyWebsite: "https://brightpath.example.com",
  },
  {
    companyName: "AquaVault Robotics",
    title: "Embedded Systems Engineer",
    description:
      "Program microcontrollers and embedded systems for underwater autonomous drones. Requires strong C/C++ skills and familiarity with real-time operating systems.",
    requiredSkills: ["C", "C++", "Embedded Systems", "RTOS", "IoT"],
    roleLevel: "Mid",
    industry: "Robotics",
    location: "Tokyo, Japan",
    jobType: "Full-time",
    workMode: "On-site",
    salaryMin: 6000000,
    salaryMax: 9000000,
    salaryCurrency: "JPY",
    responsibilities: [
      "Design and implement firmware for underwater drone systems",
      "Develop drivers for sensors, actuators, and communication modules",
      "Optimize real-time performance on RTOS platforms",
      "Debug hardware-software integration issues",
      "Collaborate with mechanical and electrical engineering teams",
    ],
    requirements: [
      "3+ years of embedded systems development experience",
      "Strong proficiency in C and C++",
      "Experience with RTOS (FreeRTOS, Zephyr, or similar)",
      "Familiarity with communication protocols (SPI, I2C, UART, CAN)",
      "Understanding of PCB schematics and hardware debugging tools",
    ],
    companyDescription:
      "AquaVault Robotics designs autonomous underwater drones for marine research, infrastructure inspection, and environmental monitoring.",
    companySize: "50-200",
    companyFounded: 2017,
    companyWebsite: "https://aquavault.example.com",
  },
  {
    companyName: "UrbanEats Delivery",
    title: "React Native Developer",
    description:
      "Build and maintain our food delivery mobile app used by thousands daily. Work on real-time order tracking, push notifications, and payment integrations.",
    requiredSkills: ["React Native", "TypeScript", "Firebase", "REST APIs", "Redux"],
    roleLevel: "Junior",
    industry: "FoodTech",
    location: "Manila, PH",
    jobType: "Full-time",
    workMode: "Hybrid",
    salaryMin: 35000,
    salaryMax: 55000,
    salaryCurrency: "PHP",
    responsibilities: [
      "Develop and maintain the UrbanEats mobile app using React Native",
      "Implement real-time order tracking with WebSockets and Firebase",
      "Integrate payment gateways (GCash, PayMaya, credit cards)",
      "Optimize app performance and reduce crash rates",
      "Collaborate with backend engineers on API integration",
    ],
    requirements: [
      "1+ years of React Native development experience",
      "Strong TypeScript skills",
      "Experience with state management (Redux or Zustand)",
      "Familiarity with Firebase services",
      "Published at least one app on App Store or Google Play",
    ],
    companyDescription:
      "UrbanEats Delivery is a fast-growing food delivery platform serving major metro areas in the Philippines.",
    companySize: "50-200",
    companyFounded: 2021,
    companyWebsite: "https://urbaneats.example.com",
  },
  {
    companyName: "Nexus Cloud PH",
    title: "Cloud Solutions Intern",
    description:
      "Learn cloud architecture by helping deploy and monitor applications on AWS. Assist with infrastructure-as-code using Terraform and basic scripting with Python/Bash.",
    requiredSkills: ["AWS", "Linux", "Python", "Terraform", "Bash"],
    roleLevel: "Intern",
    industry: "Cloud Services",
    location: "Taguig City, PH",
    jobType: "Full-time",
    workMode: "Hybrid",
    salaryMin: 15000,
    salaryMax: 22000,
    salaryCurrency: "PHP",
    responsibilities: [
      "Assist with deploying applications on AWS (EC2, S3, Lambda)",
      "Help write Terraform configurations for infrastructure provisioning",
      "Monitor cloud resources and assist with cost optimization",
      "Write automation scripts in Python and Bash",
      "Document cloud architecture and deployment procedures",
    ],
    requirements: [
      "Currently enrolled in a CS, IT, or Engineering program",
      "Basic knowledge of Linux and command-line tools",
      "Interest in cloud computing and infrastructure",
      "Familiarity with at least one scripting language (Python or Bash)",
      "AWS Cloud Practitioner certification is a plus (not required)",
    ],
    companyDescription:
      "Nexus Cloud PH helps Philippine businesses migrate to and optimize their cloud infrastructure on AWS and GCP.",
    companySize: "10-50",
    companyFounded: 2022,
    companyWebsite: "https://nexuscloud.example.com",
  },
  {
    companyName: "MedSecure Labs",
    title: "QA Automation Engineer",
    description:
      "Write and maintain automated test suites for our healthcare compliance platform. Selenium, Cypress, or Playwright experience required, plus a solid understanding of CI/CD pipelines.",
    requiredSkills: ["Selenium", "Cypress", "JavaScript", "CI/CD", "Testing"],
    roleLevel: "Mid",
    industry: "HealthTech",
    location: "Seattle, WA",
    jobType: "Full-time",
    workMode: "Remote",
    salaryMin: 95000,
    salaryMax: 125000,
    salaryCurrency: "USD",
    responsibilities: [
      "Design and implement automated test suites using Cypress and Playwright",
      "Integrate automated tests into CI/CD pipelines",
      "Identify, document, and track bugs to resolution",
      "Maintain test environments and test data management",
      "Collaborate with developers to improve code testability",
    ],
    requirements: [
      "3+ years of QA automation experience",
      "Proficiency with Cypress, Playwright, or Selenium",
      "Strong JavaScript/TypeScript skills",
      "Experience with CI/CD tools (GitHub Actions, Jenkins, CircleCI)",
      "Knowledge of healthcare compliance standards is a plus",
    ],
    companyDescription:
      "MedSecure Labs builds HIPAA-compliant healthcare data platforms that help hospitals and clinics manage patient information securely.",
    companySize: "200-500",
    companyFounded: 2016,
    companyWebsite: "https://medsecure.example.com",
  },
  {
    companyName: "Stackify Tech",
    title: "Java Spring Boot Developer",
    description:
      "Develop microservices using Java Spring Boot for our enterprise SaaS platform. Work with PostgreSQL, RabbitMQ, and deploy on Kubernetes clusters.",
    requiredSkills: ["Java", "Spring Boot", "PostgreSQL", "Kubernetes", "Microservices"],
    roleLevel: "Mid",
    industry: "Enterprise SaaS",
    location: "Bangalore, India",
    jobType: "Full-time",
    workMode: "Hybrid",
    salaryMin: 1500000,
    salaryMax: 2500000,
    salaryCurrency: "INR",
    responsibilities: [
      "Design and develop microservices using Java Spring Boot",
      "Implement message-driven architectures with RabbitMQ",
      "Manage PostgreSQL databases and optimize query performance",
      "Deploy and manage services on Kubernetes clusters",
      "Write comprehensive unit and integration tests",
    ],
    requirements: [
      "3+ years of Java development experience",
      "Strong knowledge of Spring Boot and Spring ecosystem",
      "Experience with PostgreSQL or similar relational databases",
      "Familiarity with containerization (Docker) and orchestration (Kubernetes)",
      "Understanding of microservices patterns and best practices",
    ],
    companyDescription:
      "Stackify Tech builds enterprise resource planning (ERP) solutions for mid-size businesses across India and Southeast Asia.",
    companySize: "200-500",
    companyFounded: 2014,
    companyWebsite: "https://stackify.example.com",
  },
  {
    companyName: "CreativeMinds Studio",
    title: "3D Artist & Unity Developer",
    description:
      "Create 3D assets and integrate them into interactive Unity experiences for our clients in real estate and events. Blender and Unity C# scripting knowledge required.",
    requiredSkills: ["Unity", "C#", "Blender", "3D Modeling", "Game Development"],
    roleLevel: "Junior",
    industry: "Creative Tech",
    location: "Cebu City, PH",
    jobType: "Full-time",
    workMode: "On-site",
    salaryMin: 25000,
    salaryMax: 45000,
    salaryCurrency: "PHP",
    responsibilities: [
      "Create 3D models, textures, and animations in Blender",
      "Integrate 3D assets into Unity scenes and experiences",
      "Write C# scripts for interactive behaviors and UI",
      "Optimize 3D scenes for real-time performance",
      "Collaborate with clients on creative direction and art style",
    ],
    requirements: [
      "Portfolio showcasing 3D modeling and Unity projects",
      "Proficiency with Blender (modeling, UV mapping, texturing)",
      "Experience with Unity and C# scripting",
      "Understanding of real-time rendering and optimization",
      "Creative mindset and attention to visual detail",
    ],
    companyDescription:
      "CreativeMinds Studio creates immersive AR/VR experiences and interactive 3D visualizations for real estate, events, and marketing.",
    companySize: "10-50",
    companyFounded: 2022,
    companyWebsite: "https://creativeminds.example.com",
  },
  {
    companyName: "InfraBuild Corp",
    title: "Database Administrator Intern",
    description:
      "Assist with database maintenance, query optimization, and backup procedures. Great opportunity to learn enterprise-grade PostgreSQL and MySQL administration.",
    requiredSkills: ["SQL", "PostgreSQL", "MySQL", "Database Administration", "Linux"],
    roleLevel: "Intern",
    industry: "Construction Tech",
    location: "Pasig City, PH",
    jobType: "Part-time",
    workMode: "Hybrid",
    salaryMin: 12000,
    salaryMax: 20000,
    salaryCurrency: "PHP",
    responsibilities: [
      "Assist with daily database health checks and monitoring",
      "Help optimize slow-running SQL queries",
      "Support database backup and recovery procedures",
      "Document database schemas and access policies",
      "Learn and apply database security best practices",
    ],
    requirements: [
      "Currently enrolled in a CS, IT, or related program",
      "Basic understanding of SQL and relational databases",
      "Familiarity with Linux command line",
      "Analytical mindset and attention to detail",
      "Eager to learn enterprise database administration",
    ],
    companyDescription:
      "InfraBuild Corp develops project management and resource planning software for construction companies in the Philippines.",
    companySize: "50-200",
    companyFounded: 2018,
    companyWebsite: "https://infrabuild.example.com",
  },
  {
    companyName: "VoiceFlow AI",
    title: "NLP / Conversational AI Developer",
    description:
      "Build conversational AI chatbots using Python, LangChain, and large language model APIs. Integrate with messaging platforms like Slack, Discord, and custom web widgets.",
    requiredSkills: ["Python", "LangChain", "NLP", "REST APIs", "JavaScript"],
    roleLevel: "Mid",
    industry: "AI / Conversational",
    location: "Toronto, Canada",
    jobType: "Full-time",
    workMode: "Remote",
    salaryMin: 85000,
    salaryMax: 120000,
    salaryCurrency: "CAD",
    responsibilities: [
      "Design and develop conversational AI agents using LangChain and LLM APIs",
      "Build integrations with Slack, Discord, and web-based chat widgets",
      "Implement RAG (Retrieval-Augmented Generation) pipelines",
      "Evaluate and improve chatbot accuracy and user satisfaction",
      "Collaborate with clients to define conversation flows and intents",
    ],
    requirements: [
      "2+ years of Python development experience",
      "Hands-on experience with LLM APIs (OpenAI, Anthropic, Google)",
      "Familiarity with LangChain, LlamaIndex, or similar frameworks",
      "Understanding of NLP concepts (embeddings, tokenization, semantic search)",
      "Experience with REST API design and integration",
    ],
    companyDescription:
      "VoiceFlow AI builds custom conversational AI solutions that help businesses automate customer support and internal workflows.",
    companySize: "10-50",
    companyFounded: 2023,
    companyWebsite: "https://voiceflow.example.com",
  },
  {
    companyName: "ShopSphere E-Commerce",
    title: "Next.js Frontend Developer",
    description:
      "Build high-performance e-commerce storefronts using Next.js, React, and Tailwind CSS. Work on SEO optimization, server-side rendering, and checkout flow UX.",
    requiredSkills: ["Next.js", "React", "TypeScript", "Tailwind CSS", "SEO"],
    roleLevel: "Junior",
    industry: "E-Commerce",
    location: "Makati City, PH",
    jobType: "Full-time",
    workMode: "Hybrid",
    salaryMin: 35000,
    salaryMax: 55000,
    salaryCurrency: "PHP",
    responsibilities: [
      "Build and maintain e-commerce storefronts using Next.js",
      "Implement server-side rendering for SEO optimization",
      "Develop responsive checkout flows and product pages",
      "Optimize web performance (Core Web Vitals, lazy loading)",
      "Collaborate with designers on UI implementation",
    ],
    requirements: [
      "1+ years of experience with React and Next.js",
      "Strong TypeScript skills",
      "Experience with Tailwind CSS or similar utility-first CSS",
      "Understanding of SEO fundamentals and web performance",
      "Familiarity with e-commerce concepts (cart, checkout, payments)",
    ],
    companyDescription:
      "ShopSphere E-Commerce builds custom online stores and marketplace solutions for Philippine retailers and brands.",
    companySize: "10-50",
    companyFounded: 2022,
    companyWebsite: "https://shopsphere.example.com",
  },
  {
    companyName: "PinPoint Mapping Co.",
    title: "GIS Developer",
    description:
      "Build geographic information system applications using Python, QGIS, and Leaflet.js. Work on mapping solutions for environmental monitoring and urban planning.",
    requiredSkills: ["Python", "GIS", "Leaflet.js", "PostgreSQL", "Data Visualization"],
    roleLevel: "Mid",
    industry: "GeoTech",
    location: "Denver, CO",
    jobType: "Contract",
    workMode: "Remote",
    salaryMin: 80000,
    salaryMax: 110000,
    salaryCurrency: "USD",
    responsibilities: [
      "Develop web-based mapping applications using Leaflet.js and Mapbox",
      "Build geospatial data processing pipelines in Python",
      "Create data visualizations for environmental and urban datasets",
      "Manage PostGIS databases for spatial data storage",
      "Integrate with government and satellite data APIs",
    ],
    requirements: [
      "2+ years of GIS development experience",
      "Proficiency with Python and geospatial libraries (GeoPandas, Shapely)",
      "Experience with Leaflet.js or Mapbox GL JS",
      "Knowledge of PostGIS and spatial SQL queries",
      "Familiarity with remote sensing data and coordinate systems",
    ],
    companyDescription:
      "PinPoint Mapping Co. builds custom geospatial solutions for government agencies, environmental NGOs, and urban planners.",
    companySize: "10-50",
    companyFounded: 2019,
    companyWebsite: "https://pinpoint.example.com",
  },
  {
    companyName: "ByteForge Labs",
    title: "Open Source Contributor (Paid Intern)",
    description:
      "Contribute to open-source projects maintained by ByteForge. Build features, fix bugs, write docs, and participate in code reviews. Any language welcome — we value learning mindset.",
    requiredSkills: ["Git", "GitHub", "Open Source", "Problem Solving", "Any Programming Language"],
    roleLevel: "Intern",
    industry: "Developer Tools",
    location: "Remote (Global)",
    jobType: "Part-time",
    workMode: "Remote",
    salaryMin: 500,
    salaryMax: 1000,
    salaryCurrency: "USD",
    responsibilities: [
      "Contribute code, bug fixes, and documentation to open-source projects",
      "Participate in code reviews and issue triage",
      "Write clear commit messages and pull request descriptions",
      "Engage with the open-source community on GitHub Discussions",
      "Present weekly progress in team standups",
    ],
    requirements: [
      "Currently enrolled in a CS or IT program (or self-taught equivalent)",
      "Basic Git and GitHub proficiency",
      "Ability to read and understand existing codebases",
      "Strong communication skills in English",
      "Genuine interest in open-source software and collaboration",
    ],
    companyDescription:
      "ByteForge Labs maintains popular open-source developer tools and sponsors emerging contributors from around the world.",
    companySize: "10-50",
    companyFounded: 2021,
    companyWebsite: "https://byteforge.example.com",
  },
];

/**
 * Seeds the jobPostings collection if it's empty.
 * Called on server startup to ensure demo data is available.
 */
export const seedJobPostings = async (): Promise<void> => {
  const snapshot = await db.collection(JOBS_COLLECTION).limit(1).get();

  if (!snapshot.empty) {
    logger.info(
      `Job postings collection already has data — skipping seed (${(await db.collection(JOBS_COLLECTION).count().get()).data().count} docs)`
    );
    return;
  }

  logger.info("Seeding job postings collection...");
  const batch = db.batch();
  const now = new Date();

  for (const job of SEED_JOBS) {
    const docRef = db.collection(JOBS_COLLECTION).doc();
    batch.set(docRef, { ...job, createdAt: now });
  }

  await batch.commit();
  logger.success(`Seeded ${SEED_JOBS.length} job postings successfully`);
};

/**
 * Force re-seeds the jobPostings collection.
 * Deletes all existing docs and inserts fresh seed data.
 * Useful when the seed data schema has changed.
 */
export const reseedJobPostings = async (): Promise<void> => {
  // Delete all existing docs
  const existing = await db.collection(JOBS_COLLECTION).get();
  if (!existing.empty) {
    const deleteBatch = db.batch();
    for (const doc of existing.docs) {
      deleteBatch.delete(doc.ref);
    }
    await deleteBatch.commit();
    logger.info(`Deleted ${existing.size} existing job postings`);
  }

  // Re-seed
  const batch = db.batch();
  const now = new Date();
  for (const job of SEED_JOBS) {
    const docRef = db.collection(JOBS_COLLECTION).doc();
    batch.set(docRef, { ...job, createdAt: now });
  }
  await batch.commit();
  logger.success(`Re-seeded ${SEED_JOBS.length} job postings successfully`);
};

export const jobService = {
  getAllJobPostings,
  getJobPostingById,
  createJobPosting,
  seedJobPostings,
  reseedJobPostings,
};
