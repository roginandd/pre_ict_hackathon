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
      }
    },
    tags: [
      { name: "Health" },
      { name: "Auth" },
      { name: "Users" },
      { name: "AI" }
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
      "/api/v1/auth/me": {
        get: {
          tags: ["Auth"],
          summary: "Get current authenticated user",
          responses: {
            "200": { description: "Current user or null" }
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
