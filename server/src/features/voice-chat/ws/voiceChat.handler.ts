import { WebSocket, WebSocketServer } from "ws";
import type { Server } from "http";
import { sessionService } from "../services/session.service.js";
import { geminiService } from "../services/gemini.service.js";
import { jobPostingService } from "../services/jobPosting.service.js";
import { interviewService } from "../services/interview.service.js";
import { technicalInterviewService } from "../services/technicalInterview.service.js";
import { jobFitInterviewService } from "../services/jobFitInterview.service.js";
import { logger } from "../../../utils/logger.js";
import type { ClientMessage, ServerMessage } from "../types/index.js";

const WS_PATH = "/ws/voice-chat";

/**
 * Send a typed message to a WebSocket client.
 */
function send(ws: WebSocket, message: ServerMessage): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(message));
  }
}

function appendConversationTurn(
  state:
    | {
        conversationHistory: Array<{
          role: "system" | "assistant" | "user";
          content: string;
          createdAt: Date;
          metadata?: Record<string, unknown>;
        }>;
      }
    | undefined,
  role: "system" | "assistant" | "user",
  content: string,
  metadata?: Record<string, unknown>
): void {
  const trimmed = content.trim();
  if (!state || !trimmed) {
    return;
  }

  state.conversationHistory.push({
    role,
    content: trimmed,
    createdAt: new Date(),
    metadata,
  });
}

/**
 * Handle an individual WebSocket connection for voice chat.
 */
function handleConnection(ws: WebSocket): void {
  let sessionId: string | null = null;

  logger.info("Voice-chat WebSocket client connected");

  ws.on("message", async (data) => {
    try {
      const message: ClientMessage = JSON.parse(data.toString());

      switch (message.type) {
        case "start_session": {
          // Clean up any existing session for this connection
          if (sessionId) {
            sessionService.destroySession(sessionId);
          }

          // ── Interview mode ──
          if (message.jobPostingId) {
            const job = await jobPostingService.getById(message.jobPostingId);
            if (!job) {
              send(ws, {
                type: "error",
                message: `Job posting not found: ${message.jobPostingId}`,
              });
              return;
            }

            const interviewState = interviewService.createInterviewState(job);
            const systemInstruction = interviewService.getSystemInstruction(job);
            interviewState.systemInstruction = systemInstruction;
            appendConversationTurn(interviewState, "system", systemInstruction, {
              source: "interview_system_instruction",
            });

            const meta = sessionService.createSession({
              systemInstruction,
              interviewMode: true,
              jobPostingId: job.id,
              interviewState,
            });
            sessionId = meta.id;

            send(ws, { type: "session_started", sessionId: meta.id });
            send(ws, {
              type: "interview_started",
              jobPosting: {
                id: job.id,
                companyName: job.companyName,
                title: job.title,
                roleLevel: job.roleLevel,
                industry: job.industry,
              },
              totalQuestions: interviewState.totalQuestions,
            });

            // Trigger the AI to introduce itself and ask the first question
            const chat = sessionService.getChat(sessionId);
            if (chat) {
              send(ws, { type: "processing" });
              const greeting = await geminiService.processText(
                chat,
                "Begin the interview. Introduce yourself and ask the first question."
              );

              // Parse the AI's greeting to extract the first question
              const parsed = interviewService.parseInterviewResponse(greeting);
              interviewState.currentPhase = "background";
              interviewState.pendingQuestion = parsed.extractedQuestion;

              send(ws, { type: "response_text", text: parsed.cleanedText });
              appendConversationTurn(interviewState, "assistant", parsed.cleanedText, {
                phase: interviewState.currentPhase,
                kind: "opening_question",
              });
              send(ws, {
                type: "interview_progress",
                currentQuestion: 1,
                totalQuestions: interviewState.totalQuestions,
                phase: interviewState.currentPhase,
              });

              // TTS for the greeting
              geminiService
                .textToSpeech(parsed.cleanedText)
                .then((ttsResult) => {
                  if (ttsResult) {
                    send(ws, {
                      type: "response_audio",
                      audio: ttsResult.audio,
                      mimeType: ttsResult.mimeType,
                    });
                  }
                })
                .catch((err) => logger.error("TTS error (greeting):", err));
            }
          } else {
            // ── Normal chat mode ──
            const meta = sessionService.createSession();
            sessionId = meta.id;
            send(ws, { type: "session_started", sessionId: meta.id });
          }
          break;
        }

        case "audio_message": {
          if (!sessionId) {
            send(ws, {
              type: "error",
              message: "No active session. Send { type: 'start_session' } first.",
            });
            return;
          }

          const chat = sessionService.getChat(sessionId);
          if (!chat) {
            send(ws, {
              type: "error",
              message: "Session not found. Please start a new session.",
            });
            return;
          }

          // Notify client that processing has started
          send(ws, { type: "processing" });

          const interviewState = sessionService.getInterviewState(sessionId);
          const technicalState = sessionService.getTechnicalInterviewState(sessionId);
          const jobFitState = sessionService.getJobFitInterviewState(sessionId);

          // Process audio through Gemini
          const responseText = await geminiService.processAudio(
            chat,
            message.audio,
            message.mimeType
          );

          sessionService.incrementMessageCount(sessionId);

          // ── Technical Interview mode processing ──
          if (technicalState && !technicalState.isComplete) {
            // Transcribe the user's audio
            const transcriptChat = geminiService.createChat(
              "You are a transcription assistant. Transcribe the audio the user sends exactly as spoken. Output only the transcription, nothing else."
            );
            let transcript: string;
            try {
              transcript = await geminiService.processAudio(
                transcriptChat,
                message.audio,
                message.mimeType
              );
            } catch {
              transcript = responseText;
            }
            send(ws, { type: "user_transcript", transcript });
            appendConversationTurn(technicalState, "user", transcript, {
              phase: technicalState.currentPhase,
              currentProblemIndex: technicalState.currentProblemIndex,
              awaitingExplanation: technicalState.awaitingExplanation,
            });

            if (technicalState.awaitingExplanation) {
              // The candidate is explaining their code submission
              const evaluationPromise = technicalInterviewService.processExplanation(
                technicalState,
                transcript
              );

              // Parse the AI's response
              const parsed = technicalInterviewService.parseResponse(responseText);
              send(ws, { type: "response_text", text: parsed.cleanedText });
              appendConversationTurn(technicalState, "assistant", parsed.cleanedText, {
                phase: technicalState.currentPhase,
                kind: "post_explanation_response",
              });

              // Wait for evaluation and send feedback
              evaluationPromise
                .then(({ feedback, qaPair }) => {
                  send(ws, {
                    type: "code_feedback",
                    problemIndex: qaPair.problemIndex,
                    feedback,
                  });

                  // Send progress update
                  send(ws, {
                    type: "technical_progress",
                    currentProblem: technicalState.currentProblemIndex + 1,
                    totalProblems: technicalState.totalProblems,
                    phase: technicalState.currentPhase,
                  });

                  if (technicalState.currentPhase === "verbal_questions") {
                    // Transition to verbal questions phase
                    const verbalQ =
                      technicalState.verbalQuestions[technicalState.currentVerbalIndex];
                    if (!verbalQ) {
                      throw new Error(
                        `Missing verbal question at index ${technicalState.currentVerbalIndex}`
                      );
                    }
                    send(ws, {
                      type: "verbal_question",
                      questionIndex: technicalState.currentVerbalIndex,
                      totalVerbalQuestions: technicalState.totalVerbalQuestions,
                      question: verbalQ,
                    });

                    // AI transitions to verbal phase
                    const verbalChat = sessionService.getChat(sessionId!);
                    if (verbalChat) {
                      geminiService
                        .processText(
                          verbalChat,
                          `Great, coding is done. Now transition to the verbal technical questions. Ask this question: "${verbalQ.question}" (Topic: ${verbalQ.topic}). Keep the transition natural and brief (2-3 sentences).`
                        )
                        .then((verbalResponse) => {
                          const verbalParsed =
                            technicalInterviewService.parseResponse(verbalResponse);
                          send(ws, {
                            type: "response_text",
                            text: verbalParsed.cleanedText,
                          });
                          appendConversationTurn(
                            technicalState,
                            "assistant",
                            verbalParsed.cleanedText,
                            {
                              phase: "verbal_questions",
                              questionIndex: technicalState.currentVerbalIndex,
                            }
                          );
                          return geminiService.textToSpeech(verbalParsed.cleanedText);
                        })
                        .then((ttsResult) => {
                          if (ttsResult) {
                            send(ws, {
                              type: "response_audio",
                              audio: ttsResult.audio,
                              mimeType: ttsResult.mimeType,
                            });
                          }
                        })
                        .catch((err) => logger.error("Verbal transition error:", err));
                    }
                  } else if (technicalState.isComplete) {
                    // Generate final evaluation
                    technicalInterviewService
                      .generateEvaluation(technicalState)
                      .then((evaluation) => {
                        send(ws, {
                          type: "technical_interview_complete",
                          evaluation,
                        });

                        technicalInterviewService
                          .saveRecord(sessionId!, technicalState, evaluation)
                          .catch((err) => logger.error("Failed to save technical interview:", err));
                      })
                      .catch((err) => {
                        logger.error("Technical final evaluation failed:", err);
                        send(ws, {
                          type: "error",
                          message: "Failed to generate final evaluation.",
                        });
                      });
                  } else {
                    // Send next problem
                    const nextProblem = technicalState.problems[technicalState.currentProblemIndex];
                    if (!nextProblem) {
                      throw new Error(
                        `Missing coding problem at index ${technicalState.currentProblemIndex}`
                      );
                    }
                    send(ws, {
                      type: "technical_problem",
                      problemIndex: technicalState.currentProblemIndex,
                      totalProblems: technicalState.totalProblems,
                      problem: nextProblem,
                    });

                    // Have AI introduce the next problem
                    const nextChat = sessionService.getChat(sessionId!);
                    if (nextChat) {
                      geminiService
                        .processText(
                          nextChat,
                          `Good, now present Problem ${technicalState.currentProblemIndex + 1}: "${nextProblem.title}". Briefly transition and tell the candidate the next problem is on their screen. Keep it to 2-3 sentences.`
                        )
                        .then((nextResponse) => {
                          const nextParsed = technicalInterviewService.parseResponse(nextResponse);
                          send(ws, {
                            type: "response_text",
                            text: nextParsed.cleanedText,
                          });
                          appendConversationTurn(technicalState, "assistant", nextParsed.cleanedText, {
                            phase: "problem_presentation",
                            problemIndex: technicalState.currentProblemIndex,
                          });
                          return geminiService.textToSpeech(nextParsed.cleanedText);
                        })
                        .then((ttsResult) => {
                          if (ttsResult) {
                            send(ws, {
                              type: "response_audio",
                              audio: ttsResult.audio,
                              mimeType: ttsResult.mimeType,
                            });
                          }
                        })
                        .catch((err) => logger.error("Next problem transition error:", err));
                    }
                  }
                })
                .catch((err) => {
                  logger.error("Code evaluation failed:", err);
                });

              // TTS for the AI's response to explanation
              geminiService
                .textToSpeech(parsed.cleanedText)
                .then((ttsResult) => {
                  if (ttsResult) {
                    send(ws, {
                      type: "response_audio",
                      audio: ttsResult.audio,
                      mimeType: ttsResult.mimeType,
                    });
                  }
                })
                .catch((err) => logger.error("TTS error (tech explanation):", err));
            } else if (
              technicalState.currentPhase === "verbal_questions" &&
              technicalState.pendingVerbalQuestion
            ) {
              // ── Verbal Question Answer Processing ──
              const verbalEvalPromise = technicalInterviewService.processVerbalAnswer(
                technicalState,
                transcript
              );

              // The AI responds naturally (acknowledges answer, transitions)
              const parsed = technicalInterviewService.parseResponse(responseText);
              send(ws, { type: "response_text", text: parsed.cleanedText });
              appendConversationTurn(technicalState, "assistant", parsed.cleanedText, {
                phase: technicalState.currentPhase,
                kind: "verbal_answer_response",
              });

              // Wait for verbal evaluation
              verbalEvalPromise
                .then(({ feedback, qaPair }) => {
                  send(ws, {
                    type: "verbal_question_feedback",
                    questionIndex: qaPair.questionIndex,
                    feedback,
                  });

                  send(ws, {
                    type: "technical_progress",
                    currentProblem: technicalState.totalProblems,
                    totalProblems: technicalState.totalProblems,
                    phase: technicalState.currentPhase,
                  });

                  if (technicalState.isComplete) {
                    // All done — generate final evaluation
                    technicalInterviewService
                      .generateEvaluation(technicalState)
                      .then((evaluation) => {
                        send(ws, {
                          type: "technical_interview_complete",
                          evaluation,
                        });

                        technicalInterviewService
                          .saveRecord(sessionId!, technicalState, evaluation)
                          .catch((err) => logger.error("Failed to save technical interview:", err));
                      })
                      .catch((err) => {
                        logger.error("Technical final evaluation failed:", err);
                        send(ws, {
                          type: "error",
                          message: "Failed to generate final evaluation.",
                        });
                      });
                  } else {
                    // Send next verbal question
                    const nextVerbalQ =
                      technicalState.verbalQuestions[technicalState.currentVerbalIndex];
                    if (!nextVerbalQ) {
                      throw new Error(
                        `Missing verbal question at index ${technicalState.currentVerbalIndex}`
                      );
                    }
                    send(ws, {
                      type: "verbal_question",
                      questionIndex: technicalState.currentVerbalIndex,
                      totalVerbalQuestions: technicalState.totalVerbalQuestions,
                      question: nextVerbalQ,
                    });

                    // AI asks the next verbal question
                    const verbalChat = sessionService.getChat(sessionId!);
                    if (verbalChat) {
                      geminiService
                        .processText(
                          verbalChat,
                          `Good answer. Now ask this next verbal question: "${nextVerbalQ.question}" (Topic: ${nextVerbalQ.topic}). Transition naturally in 1-2 sentences.`
                        )
                        .then((nextVerbalResponse) => {
                          const nextParsed =
                            technicalInterviewService.parseResponse(nextVerbalResponse);
                          send(ws, {
                            type: "response_text",
                            text: nextParsed.cleanedText,
                          });
                          appendConversationTurn(
                            technicalState,
                            "assistant",
                            nextParsed.cleanedText,
                            {
                              phase: "verbal_questions",
                              questionIndex: technicalState.currentVerbalIndex,
                            }
                          );
                          return geminiService.textToSpeech(nextParsed.cleanedText);
                        })
                        .then((ttsResult) => {
                          if (ttsResult) {
                            send(ws, {
                              type: "response_audio",
                              audio: ttsResult.audio,
                              mimeType: ttsResult.mimeType,
                            });
                          }
                        })
                        .catch((err) => logger.error("Next verbal question error:", err));
                    }
                  }
                })
                .catch((err) => {
                  logger.error("Verbal evaluation failed:", err);
                });

              // TTS for the AI's response
              geminiService
                .textToSpeech(parsed.cleanedText)
                .then((ttsResult) => {
                  if (ttsResult) {
                    send(ws, {
                      type: "response_audio",
                      audio: ttsResult.audio,
                      mimeType: ttsResult.mimeType,
                    });
                  }
                })
                .catch((err) => logger.error("TTS error (verbal answer):", err));
            } else {
              // Normal conversation during technical interview (clarifying questions, etc.)
              send(ws, { type: "response_text", text: responseText });
              appendConversationTurn(technicalState, "assistant", responseText, {
                phase: technicalState.currentPhase,
                kind: "clarification_response",
              });

              geminiService
                .textToSpeech(responseText)
                .then((ttsResult) => {
                  if (ttsResult) {
                    send(ws, {
                      type: "response_audio",
                      audio: ttsResult.audio,
                      mimeType: ttsResult.mimeType,
                    });
                  }
                })
                .catch((err) => logger.error("TTS error (tech chat):", err));
            }
          }
          // ── Introduction Interview mode processing ──
          else if (interviewState && !interviewState.isComplete) {
            // The responseText from processAudio is Gemini's text understanding of the user's audio.
            // But we also need the transcript of what the user said.
            // Since Gemini's chat model received the audio, the "responseText" is the AI's REPLY
            // (next question / transition). The user's answer was the audio itself.
            // We need to get the transcript separately.
            const userTranscript = await geminiService.generateContent(
              `Transcribe the following context: The user just spoke in an interview. The AI interviewer's response to their answer was: "${responseText}". Based on the conversation flow, provide a brief summary of what the candidate likely said. Keep it to 2-3 sentences.`
            );

            // Actually, let's use a better approach: ask Gemini to transcribe the audio directly
            // We'll use the chat context — the user's audio was already sent to the chat,
            // so let's ask for a transcription via a separate call
            const transcriptChat = geminiService.createChat(
              "You are a transcription assistant. Transcribe the audio the user sends exactly as spoken. Output only the transcription, nothing else."
            );
            let answerTranscript: string;
            try {
              answerTranscript = await geminiService.processAudio(
                transcriptChat,
                message.audio,
                message.mimeType
              );
            } catch {
              answerTranscript = userTranscript; // fallback
            }
            send(ws, { type: "user_transcript", transcript: answerTranscript });
            appendConversationTurn(interviewState, "user", answerTranscript, {
              phase: interviewState.currentPhase,
              questionNumber: interviewState.questionNumber + 1,
            });

            // Evaluate the answer in the background
            const evaluationPromise = interviewService.processAnswer(
              interviewState,
              answerTranscript
            );

            // Parse the AI's response for question tracking
            const parsed = interviewService.parseInterviewResponse(responseText);
            interviewService.updateStateFromResponse(interviewState, parsed);

            // Send the AI's verbal response (next question or closing)
            send(ws, { type: "response_text", text: parsed.cleanedText });
            appendConversationTurn(interviewState, "assistant", parsed.cleanedText, {
              phase: interviewState.currentPhase,
              isComplete: interviewState.isComplete,
            });

            // Send progress update
            if (!interviewState.isComplete) {
              send(ws, {
                type: "interview_progress",
                currentQuestion: interviewState.questionNumber + 1,
                totalQuestions: interviewState.totalQuestions,
                phase: interviewState.currentPhase,
              });
            }

            // Wait for evaluation and send feedback
            evaluationPromise
              .then(({ feedback, qaPair }) => {
                send(ws, {
                  type: "question_feedback",
                  questionNumber: qaPair.questionNumber,
                  phase: qaPair.phase,
                  question: qaPair.question,
                  feedback,
                });

                // If interview is complete, generate final evaluation
                if (interviewState.isComplete) {
                  interviewService
                    .generateEvaluation(interviewState)
                    .then((evaluation) => {
                      send(ws, { type: "interview_complete", evaluation });

                      // Save to Firestore
                      interviewService
                        .saveInterviewRecord(sessionId!, interviewState, evaluation)
                        .catch((err) => logger.error("Failed to save interview:", err));
                    })
                    .catch((err) => {
                      logger.error("Final evaluation failed:", err);
                      send(ws, {
                        type: "error",
                        message: "Failed to generate final evaluation.",
                      });
                    });
                }
              })
              .catch((err) => {
                logger.error("Answer evaluation failed:", err);
              });

            // TTS for the AI's response
            geminiService
              .textToSpeech(parsed.cleanedText)
              .then((ttsResult) => {
                if (ttsResult) {
                  send(ws, {
                    type: "response_audio",
                    audio: ttsResult.audio,
                    mimeType: ttsResult.mimeType,
                  });
                }
              })
              .catch((err) => logger.error("TTS error:", err));
          }
          // ── Job Fit Interview mode processing ──
          else if (jobFitState && !jobFitState.isComplete) {
            // Transcribe the user's audio
            const transcriptChat = geminiService.createChat(
              "You are a transcription assistant. Transcribe the audio the user sends exactly as spoken. Output only the transcription, nothing else."
            );
            let answerTranscript: string;
            try {
              answerTranscript = await geminiService.processAudio(
                transcriptChat,
                message.audio,
                message.mimeType
              );
            } catch {
              answerTranscript = responseText;
            }
            send(ws, { type: "user_transcript", transcript: answerTranscript });
            appendConversationTurn(jobFitState, "user", answerTranscript, {
              questionIndex: jobFitState.qaPairs.length,
              category: jobFitState.questions[jobFitState.qaPairs.length]?.category,
            });

            // Evaluate the answer in the background
            const evaluationPromise = jobFitInterviewService.processAnswer(
              jobFitState,
              answerTranscript
            );

            // Parse the AI's response for question tracking
            const parsed = jobFitInterviewService.parseResponse(responseText);

            // If AI detected completion, mark state
            if (parsed.isComplete) {
              jobFitState.isComplete = true;
              jobFitState.pendingQuestion = null;
            } else if (parsed.extractedQuestion) {
              jobFitState.pendingQuestion = parsed.extractedQuestion;
            }

            // Send the AI's verbal response
            send(ws, { type: "response_text", text: parsed.cleanedText });
            appendConversationTurn(jobFitState, "assistant", parsed.cleanedText, {
              questionIndex: jobFitState.qaPairs.length + 1,
              isComplete: jobFitState.isComplete,
            });

            // Send progress update
            if (!jobFitState.isComplete) {
              const nextIndex = Math.min(
                jobFitState.qaPairs.length + 1,
                jobFitState.totalQuestions
              );
              const nextQuestion = jobFitState.questions[nextIndex - 1];
              send(ws, {
                type: "job_fit_progress",
                currentQuestion: nextIndex,
                totalQuestions: jobFitState.totalQuestions,
                category: nextQuestion?.category ?? "work_style",
              });
            }

            // Wait for evaluation and send feedback
            evaluationPromise
              .then(({ feedback, qaPair }) => {
                send(ws, {
                  type: "job_fit_question_feedback",
                  questionIndex: qaPair.questionIndex,
                  category: qaPair.category,
                  question: qaPair.question,
                  feedback,
                });

                // If interview is complete, generate final evaluation
                if (jobFitState.isComplete) {
                  jobFitInterviewService
                    .generateEvaluation(jobFitState)
                    .then((evaluation) => {
                      send(ws, {
                        type: "job_fit_interview_complete",
                        evaluation,
                      });

                      // Save to Firestore
                      jobFitInterviewService
                        .saveRecord(sessionId!, jobFitState, evaluation)
                        .catch((err) => logger.error("Failed to save job fit interview:", err));
                    })
                    .catch((err) => {
                      logger.error("Job fit final evaluation failed:", err);
                      send(ws, {
                        type: "error",
                        message: "Failed to generate final evaluation.",
                      });
                    });
                }
              })
              .catch((err) => {
                logger.error("Job fit answer evaluation failed:", err);
              });

            // TTS for the AI's response
            geminiService
              .textToSpeech(parsed.cleanedText)
              .then((ttsResult) => {
                if (ttsResult) {
                  send(ws, {
                    type: "response_audio",
                    audio: ttsResult.audio,
                    mimeType: ttsResult.mimeType,
                  });
                }
              })
              .catch((err) => logger.error("TTS error (job fit):", err));
          } else {
            // ── Normal chat mode ──
            // Send text response immediately
            send(ws, { type: "response_text", text: responseText });

            // Generate TTS audio and send to client
            geminiService
              .textToSpeech(responseText)
              .then((ttsResult) => {
                if (ttsResult) {
                  logger.debug(
                    `TTS generated: ${ttsResult.mimeType}, ${ttsResult.audio.length} chars base64`
                  );
                  send(ws, {
                    type: "response_audio",
                    audio: ttsResult.audio,
                    mimeType: ttsResult.mimeType,
                  });
                } else {
                  logger.warn("TTS returned no audio data");
                }
              })
              .catch((err) => {
                logger.error("TTS generation error:", err);
              });
          }

          break;
        }

        case "start_technical_session": {
          // Clean up any existing session
          if (sessionId) {
            sessionService.destroySession(sessionId);
          }

          const techJob = await jobPostingService.getById(message.jobPostingId);
          if (!techJob) {
            send(ws, {
              type: "error",
              message: `Job posting not found: ${message.jobPostingId}`,
            });
            return;
          }

          send(ws, { type: "processing" });

          // Generate distribution ONCE and pass counts to both generators
          const { coding: codingCount, verbal: verbalCount } =
            technicalInterviewService.getDistribution(techJob.roleLevel);

          const [problems, verbalQuestions] = await Promise.all([
            technicalInterviewService.generateProblems(techJob, codingCount),
            technicalInterviewService.generateVerbalQuestions(techJob, verbalCount),
          ]);
          const techState = technicalInterviewService.createTechnicalState(
            techJob,
            problems,
            verbalQuestions
          );
          const techSystemInstruction = technicalInterviewService.getSystemInstruction(
            techJob,
            problems,
            verbalQuestions
          );
          techState.systemInstruction = techSystemInstruction;
          appendConversationTurn(techState, "system", techSystemInstruction, {
            source: "technical_interview_system_instruction",
          });

          const techMeta = sessionService.createSession({
            systemInstruction: techSystemInstruction,
            interviewMode: true,
            jobPostingId: techJob.id,
            technicalInterviewState: techState,
          });
          sessionId = techMeta.id;

          send(ws, { type: "session_started", sessionId: techMeta.id });
          send(ws, {
            type: "technical_interview_started",
            jobPosting: {
              id: techJob.id,
              companyName: techJob.companyName,
              title: techJob.title,
              roleLevel: techJob.roleLevel,
              industry: techJob.industry,
            },
            totalProblems: problems.length,
            totalVerbalQuestions: verbalQuestions.length,
          });

          // Send the first problem
          send(ws, {
            type: "technical_problem",
            problemIndex: 0,
            totalProblems: problems.length,
            problem: problems[0]!,
          });

          send(ws, {
            type: "technical_progress",
            currentProblem: 1,
            totalProblems: problems.length,
            phase: "coding",
          });

          // Have the AI introduce the first problem
          const techChat = sessionService.getChat(sessionId);
          if (techChat) {
            const greeting = await geminiService.processText(
              techChat,
              `Introduce yourself briefly and present Problem 1: "${problems[0]!.title}". Tell the candidate they can see the problem description and starter code on their screen. Ask if they have any clarifying questions before they start coding.`
            );

            const parsed = technicalInterviewService.parseResponse(greeting);
            send(ws, { type: "response_text", text: parsed.cleanedText });
            appendConversationTurn(techState, "assistant", parsed.cleanedText, {
              phase: "problem_presentation",
              problemIndex: 0,
            });

            geminiService
              .textToSpeech(parsed.cleanedText)
              .then((ttsResult) => {
                if (ttsResult) {
                  send(ws, {
                    type: "response_audio",
                    audio: ttsResult.audio,
                    mimeType: ttsResult.mimeType,
                  });
                }
              })
              .catch((err) => logger.error("TTS error (tech greeting):", err));
          }
          break;
        }

        case "start_job_fit_session": {
          // Clean up any existing session
          if (sessionId) {
            sessionService.destroySession(sessionId);
          }

          const jfJob = await jobPostingService.getById(message.jobPostingId);
          if (!jfJob) {
            send(ws, {
              type: "error",
              message: `Job posting not found: ${message.jobPostingId}`,
            });
            return;
          }

          send(ws, { type: "processing" });

          // Generate the 3 job fit questions
          const jfQuestions = await jobFitInterviewService.generateQuestions(jfJob);
          const jfState = jobFitInterviewService.createState(jfJob, jfQuestions);
          const jfSystemInstruction = jobFitInterviewService.getSystemInstruction(
            jfJob,
            jfQuestions
          );
          jfState.systemInstruction = jfSystemInstruction;
          appendConversationTurn(jfState, "system", jfSystemInstruction, {
            source: "job_fit_system_instruction",
          });

          const jfMeta = sessionService.createSession({
            systemInstruction: jfSystemInstruction,
            interviewMode: true,
            jobPostingId: jfJob.id,
            jobFitInterviewState: jfState,
          });
          sessionId = jfMeta.id;

          send(ws, { type: "session_started", sessionId: jfMeta.id });
          send(ws, {
            type: "job_fit_interview_started",
            jobPosting: {
              id: jfJob.id,
              companyName: jfJob.companyName,
              title: jfJob.title,
              roleLevel: jfJob.roleLevel,
              industry: jfJob.industry,
            },
            totalQuestions: jfQuestions.length,
            questions: jfQuestions,
          });

          send(ws, {
            type: "job_fit_progress",
            currentQuestion: 1,
            totalQuestions: jfQuestions.length,
            category: jfQuestions[0]!.category,
          });

          // Have the AI introduce itself and ask the first question
          const jfChat = sessionService.getChat(sessionId);
          if (jfChat) {
            const greeting = await geminiService.processText(
              jfChat,
              "Begin the interview. Introduce yourself as the hiring manager and ask the first question."
            );

            const parsed = jobFitInterviewService.parseResponse(greeting);
            jfState.pendingQuestion = parsed.extractedQuestion || jfQuestions[0]!.question;

            send(ws, { type: "response_text", text: parsed.cleanedText });
            appendConversationTurn(jfState, "assistant", parsed.cleanedText, {
              category: jfQuestions[0]!.category,
              kind: "opening_question",
            });

            geminiService
              .textToSpeech(parsed.cleanedText)
              .then((ttsResult) => {
                if (ttsResult) {
                  send(ws, {
                    type: "response_audio",
                    audio: ttsResult.audio,
                    mimeType: ttsResult.mimeType,
                  });
                }
              })
              .catch((err) => logger.error("TTS error (job fit greeting):", err));
          }
          break;
        }

        case "code_submit": {
          if (!sessionId) {
            send(ws, {
              type: "error",
              message: "No active session. Start a technical interview first.",
            });
            return;
          }

          const techState2 = sessionService.getTechnicalInterviewState(sessionId);
          if (!techState2) {
            send(ws, {
              type: "error",
              message: "No technical interview in progress.",
            });
            return;
          }

          // Store the code submission and wait for verbal explanation
          technicalInterviewService.handleCodeSubmission(
            techState2,
            message.code,
            message.language
          );

          // Tell the AI that code was submitted, ask candidate to explain
          const techChat2 = sessionService.getChat(sessionId);
          if (techChat2) {
            send(ws, { type: "processing" });
            const response = await geminiService.processText(
              techChat2,
              `The candidate has just submitted their code solution for Problem ${techState2.currentProblemIndex + 1}. Ask them to briefly explain their approach and any design decisions they made. Keep it to 1-2 sentences.`
            );
            const parsed = technicalInterviewService.parseResponse(response);
            send(ws, { type: "response_text", text: parsed.cleanedText });
            appendConversationTurn(techState2, "assistant", parsed.cleanedText, {
              phase: techState2.currentPhase,
              problemIndex: techState2.currentProblemIndex,
              kind: "request_explanation",
            });

            geminiService
              .textToSpeech(parsed.cleanedText)
              .then((ttsResult) => {
                if (ttsResult) {
                  send(ws, {
                    type: "response_audio",
                    audio: ttsResult.audio,
                    mimeType: ttsResult.mimeType,
                  });
                }
              })
              .catch((err) => logger.error("TTS error (code submit):", err));
          }
          break;
        }

        case "end_session": {
          // If interview mode, save as abandoned if not complete
          if (sessionId) {
            const interviewState = sessionService.getInterviewState(sessionId);
            if (interviewState && !interviewState.isComplete && interviewState.qaPairs.length > 0) {
              interviewService
                .saveInterviewRecord(sessionId, interviewState)
                .catch((err) => logger.error("Failed to save abandoned interview:", err));
            }

            const techState3 = sessionService.getTechnicalInterviewState(sessionId);
            if (techState3 && !techState3.isComplete && techState3.qaPairs.length > 0) {
              technicalInterviewService
                .saveRecord(sessionId, techState3)
                .catch((err) => logger.error("Failed to save abandoned technical interview:", err));
            }

            const jfState3 = sessionService.getJobFitInterviewState(sessionId);
            if (jfState3 && !jfState3.isComplete && jfState3.qaPairs.length > 0) {
              jobFitInterviewService
                .saveRecord(sessionId, jfState3)
                .catch((err) => logger.error("Failed to save abandoned job fit interview:", err));
            }

            sessionService.destroySession(sessionId);
            sessionId = null;
          }
          send(ws, { type: "session_ended" });
          break;
        }

        default: {
          send(ws, {
            type: "error",
            message: `Unknown message type: ${(message as Record<string, unknown>).type}`,
          });
        }
      }
    } catch (error) {
      logger.error("WebSocket message handling error:", error);
      send(ws, {
        type: "error",
        message: error instanceof Error ? error.message : "An unexpected error occurred",
      });
    }
  });

  ws.on("close", () => {
    if (sessionId) {
      const interviewState = sessionService.getInterviewState(sessionId);
      if (interviewState && !interviewState.isComplete && interviewState.qaPairs.length > 0) {
        interviewService
          .saveInterviewRecord(sessionId, interviewState)
          .catch((err) => logger.error("Failed to save interview on disconnect:", err));
      }

      const techState = sessionService.getTechnicalInterviewState(sessionId);
      if (techState && !techState.isComplete && techState.qaPairs.length > 0) {
        technicalInterviewService
          .saveRecord(sessionId, techState)
          .catch((err) => logger.error("Failed to save technical interview on disconnect:", err));
      }

      const jfState = sessionService.getJobFitInterviewState(sessionId);
      if (jfState && !jfState.isComplete && jfState.qaPairs.length > 0) {
        jobFitInterviewService
          .saveRecord(sessionId, jfState)
          .catch((err) => logger.error("Failed to save job fit interview on disconnect:", err));
      }

      sessionService.destroySession(sessionId);
      sessionId = null;
    }
    logger.info("Voice-chat WebSocket client disconnected");
  });

  ws.on("error", (error) => {
    logger.error("WebSocket error:", error);
    if (sessionId) {
      sessionService.destroySession(sessionId);
      sessionId = null;
    }
  });
}

/**
 * Set up the WebSocket server for voice chat on the given HTTP server.
 * Mounts at /ws/voice-chat.
 */
export function setupVoiceChatWs(httpServer: Server): WebSocketServer {
  const wss = new WebSocketServer({ server: httpServer, path: WS_PATH });

  wss.on("connection", handleConnection);

  wss.on("error", (error) => {
    logger.error("WebSocket server error:", error);
  });

  logger.info(`Voice-chat WebSocket server mounted at ${WS_PATH}`);
  return wss;
}
