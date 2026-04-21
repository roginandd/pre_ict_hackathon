# Backend Frontend Integration Guide

This document is the frontend integration reference for the current backend in this repository.

It covers:
- server base URLs
- authentication
- REST API groups
- realtime voice and interview integration
- final hiring decision flow
- Swagger usage

## 1. Server Basics

### Local URLs

- API base URL: `http://localhost:3000/api/v1`
- Swagger UI: `http://localhost:3000/api-docs`
- OpenAPI JSON: `http://localhost:3000/api-docs.json`
- WebSocket URL: `ws://localhost:3000/ws/voice-chat`

### Runtime notes

- CORS is enabled with `origin: true` and `credentials: true`
- JSON requests are accepted with `express.json()`
- session-based auth is enabled
- some protected routes also accept bearer tokens

## 2. Authentication Strategy

The frontend can integrate in two ways:

1. Cookie/session auth
- redirect the user to `GET /api/v1/auth/google` or `GET /api/v1/auth/login`
- after Google login, the backend establishes a session
- send frontend requests with `credentials: "include"`

2. Bearer token auth
- after Google callback, the backend returns:

```json
{
  "data": { "...": "user payload" },
  "auth": {
    "accessToken": "jwt_here",
    "tokenType": "Bearer"
  }
}
```

- store `auth.accessToken`
- send `Authorization: Bearer <token>`

### Auth endpoints

- `GET /api/v1/auth/login`
- `GET /api/v1/auth/google`
- `GET /api/v1/auth/google/callback`
- `POST /api/v1/auth/logout`
- `GET /api/v1/auth/me`

### Frontend fetch helper

```ts
const API_BASE = "http://localhost:3000/api/v1";

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  accessToken?: string
): Promise<T> {
  const headers = new Headers(options.headers);

  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json();
}
```

## 3. Common Response Pattern

Most legacy routes use a shape close to:

```json
{
  "success": true,
  "message": "Human readable message",
  "data": {}
}
```

Some newer feature routes use:

```json
{
  "data": {}
}
```

Frontend rule:
- do not hardcode a single response envelope for every endpoint
- handle both `response.data` and `response.success + response.data`

## 4. REST API Groups

## Health

- `GET /api/v1/health`

Use this for app boot checks.

## Users

- `GET /api/v1/users/me`
- `PATCH /api/v1/users/me`
- `PUT /api/v1/users/me/applicant-profile`
- `POST /api/v1/users/me/applicant-profile/from-resume`
- `POST /api/v1/users/me/applicant-profile/manual`
- `POST /api/v1/users/me/avatar-upload`
- `POST /api/v1/users/image-upload`
- `POST /api/v1/users/pdf-upload`

Frontend use:
- profile page
- applicant profile setup
- avatar/document upload

## Resume

- `GET /api/v1/resume`
- `PUT /api/v1/resume/save`
- `POST /api/v1/resume/upload`
- `POST /api/v1/resume/generate`
- `POST /api/v1/resume/pdf`
- `POST /api/v1/resume/review`
- `POST /api/v1/resume/extract-profile`

Frontend use:
- resume builder
- PDF upload
- AI resume generation
- job-specific resume review
- structured profile extraction

### Resume upload notes

- endpoint: `POST /api/v1/resume/upload`
- content type: `multipart/form-data`
- field name: `resume`
- accepted file type: PDF only
- max file size: `5MB`

Example:

```ts
const form = new FormData();
form.append("resume", file);

await fetch("http://localhost:3000/api/v1/resume/upload", {
  method: "POST",
  body: form,
  credentials: "include",
  headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
});
```

## Jobs

- `GET /api/v1/jobs`
- `GET /api/v1/jobs/filters`
- `GET /api/v1/jobs/recommendations`
- `GET /api/v1/jobs/matches`
- `POST /api/v1/jobs/learning-recommendations`
- `POST /api/v1/jobs/assess-opportunity`
- `GET /api/v1/jobs/saved`
- `POST /api/v1/jobs/seed`
- `POST /api/v1/jobs/reseed`
- `POST /api/v1/jobs/:id/save`
- `DELETE /api/v1/jobs/:id/save`
- `GET /api/v1/jobs/:id`

Frontend use:
- public jobs list
- job detail page
- save job action
- recommendations/match score dashboard
- learning recommendations
- AI opportunity assessment

## Applications

- `POST /api/v1/applications/evaluate`
- `POST /api/v1/applications/preview-resume`
- `POST /api/v1/applications/apply-and-evaluate`
- `POST /api/v1/applications`
- `GET /api/v1/applications`
- `GET /api/v1/applications/:id`
- `PATCH /api/v1/applications/:id/withdraw`
- `PATCH /api/v1/applications/:id/status`

Frontend use:
- apply to job
- application history
- application detail
- withdraw or update status
- combined apply + evaluation flow

## AI

- `POST /api/v1/ai/summarize`
- `POST /api/v1/ai/classify`

Frontend use:
- note summarization
- note classification

## Voice Chat

- `GET /api/v1/voice-chat/status`
- `GET /api/v1/voice-chat/sessions`
- `GET /api/v1/voice-chat/job-postings`
- `GET /api/v1/voice-chat/job-postings/:id`
- `GET /api/v1/voice-chat/interviews/:id`

Frontend use:
- interview lobby
- available AI interview job selection
- intro interview history/detail
- debug/admin session view

## Hiring

- `POST /api/v1/hiring/final-decision`

Frontend use:
- final pass/fail decision
- next-stage eligibility
- unified cross-phase interview result page

## 5. Recommended Frontend Flow

Typical hiring funnel:

1. authenticate the user
2. load jobs from `GET /jobs`
3. optionally upload or build the resume through `/resume/*`
4. apply using `/applications` or `/applications/apply-and-evaluate`
5. run AI interview phases over WebSocket
6. submit the three phase evaluations to `POST /hiring/final-decision`
7. show final status, score, and next stage decision

## 6. Realtime Voice and Interview Integration

The backend interview system is WebSocket-based.

Endpoint:
- `ws://localhost:3000/ws/voice-chat`

Important:
- Swagger documents the contract, but Swagger UI will not run WebSocket sessions
- the frontend needs a real WebSocket client
- audio is sent as base64-encoded data

## Client to Server WebSocket Messages

### Start plain voice chat

```json
{
  "type": "start_session"
}
```

### Start intro interview

```json
{
  "type": "start_session",
  "jobPostingId": "job_123"
}
```

### Send audio

```json
{
  "type": "audio_message",
  "audio": "<base64-audio>",
  "mimeType": "audio/webm;codecs=opus"
}
```

### Start technical interview

```json
{
  "type": "start_technical_session",
  "jobPostingId": "job_123"
}
```

### Submit code in technical interview

```json
{
  "type": "code_submit",
  "problemIndex": 0,
  "code": "function solve() { return true; }",
  "language": "javascript"
}
```

### Start job-fit interview

```json
{
  "type": "start_job_fit_session",
  "jobPostingId": "job_123"
}
```

### End session

```json
{
  "type": "end_session"
}
```

## Server to Client WebSocket Messages

General:
- `session_started`
- `processing`
- `response_text`
- `response_audio`
- `error`
- `session_ended`

Intro interview:
- `interview_started`
- `question_feedback`
- `interview_progress`
- `interview_complete`

Technical interview:
- `technical_interview_started`
- `technical_problem`
- `technical_progress`
- `code_feedback`
- `verbal_question`
- `verbal_question_feedback`
- `technical_interview_complete`

Job-fit interview:
- `job_fit_interview_started`
- `job_fit_progress`
- `job_fit_question_feedback`
- `job_fit_interview_complete`

## Frontend WebSocket Example

```ts
const ws = new WebSocket("ws://localhost:3000/ws/voice-chat");

ws.onopen = () => {
  ws.send(
    JSON.stringify({
      type: "start_technical_session",
      jobPostingId: "job_123",
    })
  );
};

ws.onmessage = (event) => {
  const message = JSON.parse(event.data);

  switch (message.type) {
    case "session_started":
      console.log("Session:", message.sessionId);
      break;
    case "technical_problem":
      console.log("Problem:", message.problem);
      break;
    case "response_text":
      console.log("AI says:", message.text);
      break;
    case "response_audio":
      console.log("AI audio mime:", message.mimeType);
      break;
    case "technical_interview_complete":
      console.log("Technical evaluation:", message.evaluation);
      break;
    case "error":
      console.error(message.message);
      break;
  }
};
```

## 7. Audio Handling Notes

The voice-chat backend expects:
- base64 audio payload
- a valid MIME type

Recommended browser recording path:
- use `MediaRecorder`
- record `audio/webm;codecs=opus` when available
- convert blob to base64 before sending

Example conversion:

```ts
export async function blobToBase64(blob: Blob): Promise<string> {
  const buffer = await blob.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary);
}
```

## 8. Final Hiring Decision Integration

After the frontend completes the three interview phases, it should call:

- `POST /api/v1/hiring/final-decision`

Required body:

```json
{
  "applicationId": "application_123",
  "jobPostingId": "job_123",
  "phase1Evaluation": {
    "scores": {
      "background": 20,
      "technical": 21,
      "motivation": 17,
      "communication": 18,
      "professionalism": 9,
      "total": 85
    },
    "hiringRecommendation": "hire",
    "overallStrengths": ["Clear communication"],
    "overallImprovements": ["Add more concrete examples"],
    "advice": "Be more specific about measurable impact.",
    "summary": "Strong intro interview."
  },
  "phase2Evaluation": {
    "scores": {
      "correctness": 34,
      "codeQuality": 20,
      "logic": 21,
      "communication": 8,
      "total": 83
    },
    "hiringRecommendation": "hire",
    "overallStrengths": ["Good decomposition"],
    "overallImprovements": ["Edge case handling"],
    "advice": "Discuss time complexity more clearly.",
    "summary": "Solid technical performance."
  },
  "phase3Evaluation": {
    "scores": {
      "workStyleAlignment": 25,
      "conflictHandling": 22,
      "motivationAlignment": 20,
      "communicationPresence": 13,
      "total": 80
    },
    "hiringRecommendation": "lean_hire",
    "overallStrengths": ["Coachability"],
    "overallImprovements": ["Needs sharper conflict examples"],
    "advice": "Use more specific workplace examples.",
    "summary": "Generally positive fit."
  }
}
```

Expected response shape:

```json
{
  "success": true,
  "data": {
    "decision": "conditional_offer",
    "overallScore": 82,
    "scoreBreakdown": {},
    "performanceSummary": {},
    "developmentRoadmap": {},
    "consistencyCheck": {},
    "summary": "Candidate passed the interview sequence."
  }
}
```

Frontend mapping:
- `offer_extended` -> passed / hired
- `conditional_offer` -> passed with conditions / next stage
- `talent_pool` -> keep warm / maybe later stage
- `rejected` -> failed

## 9. Swagger Workflow for Frontend Dev

Use Swagger for:
- checking route paths
- request body schemas
- bearer token testing
- hiring and voice-chat REST validation

Do not rely on Swagger for:
- WebSocket execution
- browser microphone testing
- realtime audio roundtrips

## 10. Frontend State Recommendation

Suggested state slices:

- `auth`
  - current user
  - access token
  - auth status

- `jobs`
  - jobs list
  - selected job
  - saved jobs
  - recommendations
  - match scores

- `resume`
  - saved resume
  - uploaded PDF
  - generated sections
  - extracted applicant profile

- `applications`
  - my applications
  - selected application
  - evaluation preview

- `interview`
  - websocket connection status
  - session id
  - active mode: `plain | intro | technical | jobFit`
  - transcript
  - current question/problem
  - returned evaluations

- `hiring`
  - final decision
  - overall score
  - next stage status

## 11. Practical Integration Checklist

- set backend base URL to `http://localhost:3000/api/v1`
- enable `credentials: "include"` in fetch
- support bearer token fallback
- implement Google login redirect flow
- support multipart upload for resume PDF
- read Swagger for REST payloads
- use a real WebSocket client for interview features
- convert audio blobs to base64 before sending
- persist the three phase evaluations in frontend state
- call `/hiring/final-decision` only after all required evaluations are available

## 12. Known Integration Constraints

- WebSocket voice testing is not executable from Swagger UI
- intro interview records have a REST fetch endpoint, but technical/job-fit completion is primarily delivered in WebSocket events
- response envelopes are not perfectly uniform across all backend modules
- some routes are older legacy controllers and some are newer feature-based modules

## 13. Recommended Frontend Pages

- login page
- profile/applicant profile page
- jobs list page
- job detail page
- saved jobs page
- resume builder page
- applications page
- application detail page
- AI interview lobby page
- intro interview page
- technical interview page
- job-fit interview page
- final hiring result page

## 14. If You Need Exact Payloads

Primary references:
- Swagger UI: `/api-docs`
- OpenAPI JSON: `/api-docs.json`
- voice-chat message contracts: `src/features/voice-chat/types/index.ts`
- route mounts: `src/app/routes.ts`

