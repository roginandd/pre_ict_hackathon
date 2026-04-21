import type { Express } from "express";
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

const swaggerOptions: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "Hackathon Backend API",
      version: "1.0.0",
      description: "Express + TypeScript starter API documentation"
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT"
        }
      },
      schemas: {
        ApplicantProfile: {
          type: "object",
          required: ["basicInfo", "skills", "certifications", "workExperience", "education", "projects"],
          properties: {
            basicInfo: {
              type: "object",
              required: ["fullName", "email"],
              properties: {
                fullName: { type: "string", example: "Juan Dela Cruz" },
                email: { type: "string", format: "email", example: "juan.delacruz@example.com" },
                phone: { type: "string", example: "+63 912 345 6789" },
                location: { type: "string", example: "Quezon City, Philippines" },
                links: {
                  type: "object",
                  properties: {
                    linkedin: { type: "string", format: "uri", example: "https://www.linkedin.com/in/juandelacruz" },
                    portfolio: { type: "string", format: "uri", example: "https://juandelacruz.dev" },
                    github: { type: "string", format: "uri", example: "https://github.com/juandelacruz" }
                  }
                }
              }
            },
            targetJob: {
              type: "object",
              properties: {
                desiredJobTitles: {
                  type: "array",
                  items: { type: "string" },
                  example: ["Backend Developer", "Full Stack Developer"]
                },
                preferredWorkSetup: {
                  type: "string",
                  enum: ["Remote", "On-site", "Hybrid"],
                  example: "Hybrid"
                },
                employmentType: {
                  type: "string",
                  enum: ["Full-time", "Part-time", "Contract", "Freelance", "Internship"],
                  example: "Full-time"
                }
              }
            },
            skills: {
              type: "object",
              required: ["technical", "soft"],
              properties: {
                technical: {
                  type: "array",
                  items: {
                    type: "object",
                    required: ["name", "proficiencyLevel"],
                    properties: {
                      name: { type: "string", example: "Node.js" },
                      proficiencyLevel: {
                        type: "string",
                        enum: ["Beginner", "Intermediate", "Advanced"],
                        example: "Advanced"
                      },
                      yearsOfExperience: { type: "number", example: 3 }
                    }
                  }
                },
                soft: {
                  type: "array",
                  items: {
                    type: "object",
                    required: ["name"],
                    properties: {
                      name: { type: "string", example: "Communication" },
                      rating: { type: "integer", minimum: 1, maximum: 5, example: 4 }
                    }
                  }
                }
              }
            },
            certifications: {
              type: "array",
              items: {
                type: "object",
                required: ["name"],
                properties: {
                  name: { type: "string", example: "AWS Certified Cloud Practitioner" },
                  issuingOrganization: { type: "string", example: "Amazon Web Services" },
                  dateObtained: { type: "string", example: "2024-05" },
                  expiryDate: { type: "string", example: "2027-05" }
                }
              }
            },
            workExperience: {
              type: "array",
              items: {
                type: "object",
                required: ["jobTitle", "companyName", "startDate", "responsibilities", "toolsAndTechnologiesUsed"],
                properties: {
                  jobTitle: { type: "string", example: "Backend Developer" },
                  companyName: { type: "string", example: "Tech Solutions PH" },
                  startDate: { type: "string", example: "2022-01" },
                  endDate: { type: "string", example: "2025-03" },
                  responsibilities: {
                    type: "array",
                    items: { type: "string" },
                    example: ["Built REST APIs with Node.js and Express"]
                  },
                  toolsAndTechnologiesUsed: {
                    type: "array",
                    items: { type: "string" },
                    example: ["Node.js", "Express", "TypeScript", "PostgreSQL"]
                  }
                }
              }
            },
            education: {
              type: "array",
              items: {
                type: "object",
                required: ["degree", "schoolName"],
                properties: {
                  degree: { type: "string", example: "BS Information Technology" },
                  schoolName: { type: "string", example: "Polytechnic University of the Philippines" },
                  yearGraduated: { type: "string", example: "2024" },
                  honorsOrAwards: {
                    type: "array",
                    items: { type: "string" },
                    example: ["Dean's Lister"]
                  }
                }
              }
            },
            projects: {
              type: "array",
              items: {
                type: "object",
                required: ["projectTitle", "description", "technologiesUsed"],
                properties: {
                  projectTitle: { type: "string", example: "Job Matching Portal" },
                  description: {
                    type: "string",
                    example: "Built a job matching web app using React, Node.js, and PostgreSQL."
                  },
                  technologiesUsed: {
                    type: "array",
                    items: { type: "string" },
                    example: ["React", "Node.js", "PostgreSQL"]
                  },
                  role: { type: "string", example: "Lead Developer" },
                  link: { type: "string", format: "uri", example: "https://github.com/juandelacruz/job-matching-portal" }
                }
              }
            },
            additionalInfo: {
              type: "object",
              properties: {
                languagesSpoken: { type: "array", items: { type: "string" }, example: ["English", "Filipino"] },
                trainingsOrWorkshops: {
                  type: "array",
                  items: { type: "string" },
                  example: ["REST API Design Workshop"]
                },
                awardsOrAchievements: {
                  type: "array",
                  items: { type: "string" },
                  example: ["Hackathon Finalist 2025"]
                }
              }
            }
          }
        },
        JobPostingSummary: {
          type: "object",
          properties: {
            id: { type: "string", example: "job_123" },
            companyName: { type: "string", example: "VoiceFlow AI" },
            title: { type: "string", example: "AI Engineer" },
            roleLevel: { type: "string", example: "Mid" },
            industry: { type: "string", example: "Artificial Intelligence" }
          }
        },
        QuestionFeedback: {
          type: "object",
          properties: {
            strengths: { type: "array", items: { type: "string" } },
            areasForImprovement: { type: "array", items: { type: "string" } },
            suggestions: { type: "string", example: "Use more concrete examples and outcomes." },
            score: { type: "integer", minimum: 1, maximum: 5, example: 4 }
          }
        },
        FinalEvaluation: {
          type: "object",
          properties: {
            scores: {
              type: "object",
              properties: {
                background: { type: "number", example: 20 },
                technical: { type: "number", example: 21 },
                motivation: { type: "number", example: 17 },
                communication: { type: "number", example: 18 },
                professionalism: { type: "number", example: 9 },
                total: { type: "number", example: 85 }
              }
            },
            hiringRecommendation: {
              type: "string",
              enum: ["strong_hire", "hire", "lean_hire", "lean_no_hire", "no_hire"],
              example: "hire"
            },
            overallStrengths: { type: "array", items: { type: "string" } },
            overallImprovements: { type: "array", items: { type: "string" } },
            advice: { type: "string", example: "Keep answers concise and support them with results." },
            summary: { type: "string", example: "The candidate communicated well and showed solid role fit." }
          }
        },
        TechnicalFinalEvaluation: {
          type: "object",
          properties: {
            scores: {
              type: "object",
              properties: {
                correctness: { type: "number", example: 34 },
                codeQuality: { type: "number", example: 20 },
                logic: { type: "number", example: 21 },
                communication: { type: "number", example: 8 },
                total: { type: "number", example: 83 }
              }
            },
            hiringRecommendation: {
              type: "string",
              enum: ["strong_hire", "hire", "lean_hire", "lean_no_hire", "no_hire"],
              example: "hire"
            },
            overallStrengths: { type: "array", items: { type: "string" } },
            overallImprovements: { type: "array", items: { type: "string" } },
            advice: { type: "string", example: "Explain tradeoffs more clearly during solution walkthroughs." },
            summary: { type: "string", example: "The candidate solved the coding problem with minor issues." }
          }
        },
        JobFitFinalEvaluation: {
          type: "object",
          properties: {
            scores: {
              type: "object",
              properties: {
                workStyleAlignment: { type: "number", example: 25 },
                conflictHandling: { type: "number", example: 22 },
                motivationAlignment: { type: "number", example: 20 },
                communicationPresence: { type: "number", example: 13 },
                total: { type: "number", example: 80 }
              }
            },
            hiringRecommendation: {
              type: "string",
              enum: ["strong_hire", "hire", "lean_hire", "lean_no_hire", "no_hire"],
              example: "lean_hire"
            },
            overallStrengths: { type: "array", items: { type: "string" } },
            overallImprovements: { type: "array", items: { type: "string" } },
            advice: { type: "string", example: "Give clearer examples about conflict resolution and motivation." },
            summary: { type: "string", example: "The candidate appears coachable and generally aligned with the team." }
          }
        },
        InterviewRecord: {
          type: "object",
          properties: {
            sessionId: { type: "string", example: "session_abc123" },
            jobPostingId: { type: "string", example: "job_123" },
            userId: { type: "string", example: "swagger-dev-user" },
            startedAt: { type: "string", format: "date-time" },
            completedAt: { type: "string", format: "date-time" },
            qaPairs: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  questionNumber: { type: "integer", example: 1 },
                  phase: {
                    type: "string",
                    enum: ["background", "technical", "motivation", "behavioral"],
                    example: "background"
                  },
                  question: { type: "string", example: "Tell me about yourself." },
                  answerTranscript: { type: "string", example: "I am a backend developer with 3 years of experience..." },
                  feedback: { $ref: "#/components/schemas/QuestionFeedback" }
                }
              }
            },
            evaluation: { $ref: "#/components/schemas/FinalEvaluation" },
            status: {
              type: "string",
              enum: ["in_progress", "completed", "abandoned"],
              example: "completed"
            }
          }
        },
        FinalHiringDecision: {
          type: "object",
          properties: {
            decision: {
              type: "string",
              enum: ["offer_extended", "conditional_offer", "talent_pool", "rejected"],
              example: "conditional_offer"
            },
            overallScore: { type: "number", example: 82 },
            scoreBreakdown: {
              type: "object",
              properties: {
                resumeScore: { type: "object" },
                phase1Score: { type: "object" },
                phase2Score: { type: "object" },
                phase3Score: { type: "object" }
              }
            },
            performanceSummary: { type: "object" },
            developmentRoadmap: { type: "object" },
            consistencyCheck: { type: "object" },
            summary: {
              type: "string",
              example: "Candidate passed the interview sequence with a strong technical showing and acceptable culture fit."
            }
          }
        },
        GenerateFinalDecisionRequest: {
          type: "object",
          required: [
            "applicationId",
            "jobPostingId",
            "phase1Evaluation",
            "phase2Evaluation",
            "phase3Evaluation"
          ],
          properties: {
            applicationId: { type: "string", example: "application_123" },
            jobPostingId: { type: "string", example: "job_123" },
            phase1Evaluation: { $ref: "#/components/schemas/FinalEvaluation" },
            phase2Evaluation: { $ref: "#/components/schemas/TechnicalFinalEvaluation" },
            phase3Evaluation: { $ref: "#/components/schemas/JobFitFinalEvaluation" }
          }
        }
      }
    },
    tags: [
      { name: "Health" },
      { name: "Auth" },
      { name: "Users" },
      { name: "AI" },
      { name: "Resume" },
      { name: "Jobs" },
      { name: "Voice Chat" },
      { name: "Hiring" }
    ],
    paths: {
      "/api/v1/health": {
        get: {
          tags: ["Health"],
          summary: "Health check",
          responses: {
            "200": { description: "Service is healthy" }
          }
        }
      },
      "/api/v1/auth/me": {
        get: {
          tags: ["Auth"],
          summary: "Get current authenticated user",
          security: [{ bearerAuth: [] }],
          responses: {
            "200": { description: "Current authenticated user" },
            "401": { description: "Unauthorized" }
          }
        }
      },
      "/api/v1/auth/google": {
        get: {
          tags: ["Auth"],
          summary: "Start Google OAuth login",
          responses: {
            "302": { description: "Redirects to Google" }
          }
        }
      },
      "/api/v1/auth/login": {
        get: {
          tags: ["Auth"],
          summary: "Login alias for Google OAuth",
          responses: {
            "302": { description: "Redirects to Google" }
          }
        }
      },
      "/api/v1/auth/google/callback": {
        get: {
          tags: ["Auth"],
          summary: "Google OAuth callback",
          responses: {
            "200": { description: "Authenticated user payload with JWT bearer token" }
          }
        }
      },
      "/api/v1/auth/logout": {
        post: {
          tags: ["Auth"],
          summary: "Logout and destroy session",
          responses: {
            "200": { description: "Logged out" }
          }
        }
      },
      "/api/v1/users/me": {
        get: {
          tags: ["Users"],
          summary: "Get current user profile",
          security: [{ bearerAuth: [] }],
          responses: {
            "200": { description: "User profile" },
            "401": { description: "Unauthorized" }
          }
        },
        patch: {
          tags: ["Users"],
          summary: "Update current user profile",
          security: [{ bearerAuth: [] }],
          responses: {
            "200": { description: "Updated profile" },
            "401": { description: "Unauthorized" }
          }
        }
      },
      "/api/v1/users/me/applicant-profile": {
        put: {
          tags: ["Users"],
          summary: "Upsert structured applicant profile",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ApplicantProfile"
                }
              }
            }
          },
          responses: {
            "200": { description: "Updated user profile with applicantProfile" },
            "401": { description: "Unauthorized" }
          }
        }
      },
      "/api/v1/users/me/applicant-profile/from-resume": {
        post: {
          tags: ["Users"],
          summary: "Public applicant-profile extraction from an uploaded resume PDF; saves when authenticated",
          requestBody: {
            required: true,
            content: {
              "multipart/form-data": {
                schema: {
                  type: "object",
                  required: ["file"],
                  properties: {
                    file: {
                      type: "string",
                      format: "binary"
                    },
                    useAiCertNormalization: {
                      type: "boolean",
                      example: true
                    }
                  }
                }
              }
            }
          },
          responses: {
            "200": { description: "Extracted applicant profile, with savedUser included when authenticated" },
            "400": { description: "Invalid upload payload or unreadable PDF" },
          }
        }
      },
      "/api/v1/users/me/applicant-profile/manual": {
        post: {
          tags: ["Users"],
          summary: "Public signup from full resume text with optional certificate upload; updates profile when authenticated with bearer token",
          requestBody: {
            required: true,
            content: {
              "multipart/form-data": {
                schema: {
                  type: "object",
                  required: ["resumeText"],
                  properties: {
                    resumeText: {
                      type: "string",
                      example:
                        "Juan Dela Cruz\njuan.delacruz@example.com\nBackend Developer with 3 years of experience in Node.js, TypeScript, PostgreSQL, and Docker.\nAWS Certified Cloud Practitioner"
                    },
                    useAiCertNormalization: {
                      type: "boolean",
                      example: true
                    },
                    file: {
                      type: "string",
                      format: "binary"
                    }
                  }
                }
              }
            }
          },
          responses: {
            "200": { description: "Extracted applicant profile and creates or updates a user with bearer token response" },
            "400": { description: "Invalid resumeText payload or unsupported file type" }
          }
        }
      },
      "/api/v1/users/me/avatar-upload": {
        post: {
          tags: ["Users"],
          summary: "Create a presigned avatar upload URL",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["contentType"],
                  properties: {
                    contentType: {
                      type: "string",
                      enum: ["image/jpeg", "image/png", "image/webp", "image/gif"],
                      example: "image/png"
                    }
                  }
                }
              }
            }
          },
          responses: {
            "200": { description: "Presigned upload URL and CloudFront asset URL" },
            "401": { description: "Unauthorized" }
          }
        }
      },
      "/api/v1/users/image-upload": {
        post: {
          tags: ["Users"],
          summary: "Upload an image file and persist its metadata",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "multipart/form-data": {
                schema: {
                  type: "object",
                  required: ["file"],
                  properties: {
                    file: {
                      type: "string",
                      format: "binary"
                    }
                  }
                }
              }
            }
          },
          responses: {
            "200": { description: "Persisted uploaded image record" },
            "400": { description: "Invalid upload payload" },
            "401": { description: "Unauthorized" }
          }
        }
      },
      "/api/v1/users/pdf-upload": {
        post: {
          tags: ["Users"],
          summary: "Upload a PDF or document file and persist its metadata",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "multipart/form-data": {
                schema: {
                  type: "object",
                  required: ["file"],
                  properties: {
                    file: {
                      type: "string",
                      format: "binary"
                    }
                  }
                }
              }
            }
          },
          responses: {
            "200": { description: "Persisted uploaded document record" },
            "400": { description: "Invalid upload payload" },
            "401": { description: "Unauthorized" }
          }
        }
      },
      "/api/v1/ai/summarize": {
        post: {
          tags: ["AI"],
          summary: "Summarize note text",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["text"],
                  properties: {
                    text: {
                      type: "string",
                      example: "Summarize this meeting note"
                    }
                  }
                }
              }
            }
          },
          responses: {
            "200": { description: "Summary generated" },
            "401": { description: "Unauthorized" }
          }
        }
      },
      "/api/v1/ai/classify": {
        post: {
          tags: ["AI"],
          summary: "Classify note text",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["text"],
                  properties: {
                    text: {
                      type: "string",
                      example: "Finish the deck before Friday."
                    }
                  }
                }
              }
            }
          },
          responses: {
            "200": { description: "Classification generated" },
            "401": { description: "Unauthorized" }
          }
        }
      },
      "/api/v1/resume/extract-profile": {
        post: {
          tags: ["Resume"],
          summary: "Extract structured applicant profile from pasted text or uploaded PDF URL",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    resumeText: {
                      type: "string",
                      example:
                        "Juan Dela Cruz\njuan.delacruz@example.com\nBackend Developer with 3 years of experience in Node.js, TypeScript, PostgreSQL, and Docker.\nAWS Certified Cloud Practitioner"
                    },
                    resumeUrl: {
                      type: "string",
                      format: "uri",
                      example: "http://localhost:3000/uploads/resumes/sample-resume.pdf"
                    },
                    useAiCertNormalization: {
                      type: "boolean",
                      example: true
                    }
                  }
                }
              }
            }
          },
          responses: {
            "200": { description: "Structured applicant profile extracted" },
            "401": { description: "Unauthorized" }
          }
        }
      },
      "/api/v1/jobs/matches": {
        get: {
          tags: ["Jobs"],
          summary: "List all job postings with simple skill-based match scores for the authenticated user",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              in: "query",
              name: "topK",
              schema: { type: "integer", example: 10 }
            }
          ],
          responses: {
            "200": {
              description:
                "All jobs scored by Match Score = (Matched Skills / Total Required Skills) x 100. Uses skill overlap only; no certification weighting in this listing endpoint."
            },
            "401": { description: "Unauthorized" }
          }
        }
      },
      "/api/v1/jobs/learning-recommendations": {
        post: {
          tags: ["Jobs"],
          summary: "Get learning recommendations for missing skills and certifications",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    missingSkills: {
                      type: "array",
                      items: { type: "string" },
                      example: ["React", "TypeScript", "Communication"]
                    },
                    missingCertifications: {
                      type: "array",
                      items: { type: "string" },
                      example: ["AWS Certified Cloud Practitioner"]
                    }
                  }
                }
              }
            }
          },
          responses: {
            "200": { description: "Learning recommendations returned" },
            "401": { description: "Unauthorized" }
          }
        }
      },
      "/api/v1/jobs/assess-opportunity": {
        post: {
          tags: ["Jobs"],
          summary: "Assess a job posting by ID against the authenticated user's applicant profile using AI",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["jobId"],
                  properties: {
                    jobId: { type: "string", example: "a1b2c3d4e5" },
                    tone: { type: "string", example: "Professional and growth-oriented" }
                  }
                }
              }
            }
          },
          responses: {
            "200": {
              description:
                "AI qualification assessment with match score, skills analysis, and a roadmap variant that includes both qualified and not-qualified paths"
            },
            "400": { description: "Invalid payload, missing applicant profile, or job posting not found" },
            "401": { description: "Unauthorized" }
          }
        }
      },
      "/api/v1/voice-chat/status": {
        get: {
          tags: ["Voice Chat"],
          summary: "Get voice chat service status",
          responses: {
            "200": {
              description: "Voice chat service status and active session count"
            }
          }
        }
      },
      "/api/v1/voice-chat/sessions": {
        get: {
          tags: ["Voice Chat"],
          summary: "List active voice chat sessions",
          responses: {
            "200": {
              description: "Active in-memory sessions for debug/admin visibility"
            }
          }
        }
      },
      "/api/v1/voice-chat/job-postings": {
        get: {
          tags: ["Voice Chat"],
          summary: "List job postings available for AI interview sessions",
          responses: {
            "200": {
              description: "Available interview job postings",
              content: {
                "application/json": {
                  schema: {
                    type: "array",
                    items: { $ref: "#/components/schemas/JobPostingSummary" }
                  }
                }
              }
            }
          }
        }
      },
      "/api/v1/voice-chat/job-postings/{id}": {
        get: {
          tags: ["Voice Chat"],
          summary: "Get a single job posting used to generate interview flows",
          parameters: [
            {
              in: "path",
              name: "id",
              required: true,
              schema: { type: "string" }
            }
          ],
          responses: {
            "200": {
              description: "Job posting details for interview generation"
            },
            "404": { description: "Job posting not found" }
          }
        }
      },
      "/api/v1/voice-chat/interviews/{id}": {
        get: {
          tags: ["Voice Chat"],
          summary: "Get a stored intro interview record",
          parameters: [
            {
              in: "path",
              name: "id",
              required: true,
              schema: { type: "string" }
            }
          ],
          responses: {
            "200": {
              description: "Stored interview session with transcript and evaluation",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/InterviewRecord"
                  }
                }
              }
            },
            "404": { description: "Interview record not found" }
          }
        }
      },
      "/api/v1/hiring/final-decision": {
        post: {
          tags: ["Hiring"],
          summary: "Generate the unified final pass/fail or next-stage decision",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/GenerateFinalDecisionRequest"
                }
              }
            }
          },
          responses: {
            "200": {
              description: "Unified hiring decision across resume, intro, technical, and job-fit phases",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      success: { type: "boolean", example: true },
                      data: { $ref: "#/components/schemas/FinalHiringDecision" }
                    }
                  }
                }
              }
            },
            "400": { description: "Missing required fields" },
            "401": { description: "Unauthorized" },
            "404": { description: "Application or job posting not found" }
          }
        }
      },
      "/ws/voice-chat": {
        get: {
          tags: ["Voice Chat"],
          summary: "WebSocket contract for realtime AI voice and interview sessions",
          description:
            "Swagger UI documents this WebSocket endpoint but does not execute WebSocket sessions. Connect with a WebSocket client to `ws://localhost:{PORT}/ws/voice-chat`. Client messages include `start_session`, `audio_message`, `start_technical_session`, `code_submit`, `start_job_fit_session`, and `end_session`. Server messages include `session_started`, `response_text`, `response_audio`, `interview_started`, `technical_interview_started`, `technical_problem`, `technical_interview_complete`, `job_fit_interview_started`, `job_fit_interview_complete`, and `interview_complete`.",
          responses: {
            "101": {
              description: "WebSocket protocol upgrade"
            }
          }
        }
      }
    }
  },
  apis: []
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

export const setupSwagger = (app: Express) => {
  app.get("/api-docs.json", (_req, res) => {
    res.status(200).json(swaggerSpec);
  });

  app.use("/api-docs", ...swaggerUi.serve, swaggerUi.setup(swaggerSpec));
};
