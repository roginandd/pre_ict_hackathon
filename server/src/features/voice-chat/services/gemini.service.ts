import { GoogleGenAI, Modality, type Chat } from "@google/genai";
import { config } from "../../../config/env.js";
import { logger } from "../../../utils/logger.js";

const SYSTEM_INSTRUCTION = `You are a friendly and helpful voice assistant. The user is speaking to you through a push-to-talk interface. Their audio messages will be sent to you for understanding and response.

Guidelines:
- Keep responses concise and conversational, suitable for being spoken aloud
- Be natural and engaging
- If you can't understand the audio, politely ask the user to repeat
- Respond in the same language the user speaks in
- Aim for responses under 3-4 sentences unless the topic requires more detail`;

export interface TtsResult {
  audio: string; // base64
  mimeType: string;
}

class GeminiService {
  private ai: GoogleGenAI;
  private chatModel: string;
  private ttsModel: string;

  constructor() {
    if (!config.googleApiKey) {
      throw new Error("GOOGLE_API_KEY is required. Set it in your .env file.");
    }
    this.ai = new GoogleGenAI({ apiKey: config.googleApiKey });
    this.chatModel = config.geminiChatModel;
    this.ttsModel = config.geminiTtsModel;
    logger.info(`Gemini service initialized — chat: ${this.chatModel}, tts: ${this.ttsModel}`);
  }

  /**
   * Create a new multi-turn chat session with voice-assistant system instructions.
   */
  createChat(systemInstruction?: string): Chat {
    return this.ai.chats.create({
      model: this.chatModel,
      config: {
        systemInstruction: systemInstruction || SYSTEM_INSTRUCTION,
      },
    });
  }

  /**
   * Send an audio message to a chat session and get a text response.
   * The audio is understood by Gemini's multimodal capabilities.
   */
  async processAudio(chat: Chat, audioBase64: string, mimeType: string): Promise<string> {
    const response = await chat.sendMessage({
      message: [
        {
          inlineData: {
            mimeType,
            data: audioBase64,
          },
        },
      ],
    });

    return response.text ?? "I'm sorry, I couldn't generate a response.";
  }

  /**
   * Convert text to speech using Gemini's audio output capabilities.
   * Returns base64-encoded audio data or null if TTS fails.
   */
  async textToSpeech(text: string): Promise<TtsResult | null> {
    try {
      const response = await this.ai.models.generateContent({
        model: this.ttsModel,
        contents: `Say the following text naturally and expressively: ${text}`,
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: config.ttsVoice,
              },
            },
          },
        },
      });

      const part = response.candidates?.[0]?.content?.parts?.[0];
      if (part?.inlineData?.data && part.inlineData.mimeType) {
        return {
          audio: part.inlineData.data,
          mimeType: part.inlineData.mimeType,
        };
      }

      logger.warn("TTS response did not contain audio data");
      return null;
    } catch (error) {
      logger.error("TTS generation failed:", error);
      return null;
    }
  }

  /**
   * Send a text message to a chat session and get a text response.
   * Useful for text-based interactions within the same conversation.
   */
  async processText(chat: Chat, text: string): Promise<string> {
    const response = await chat.sendMessage({ message: text });
    return response.text ?? "I'm sorry, I couldn't generate a response.";
  }

  /**
   * One-shot content generation (no chat context).
   * Used for evaluation prompts that don't need conversation history.
   */
  async generateContent(prompt: string): Promise<string> {
    const response = await this.ai.models.generateContent({
      model: this.chatModel,
      contents: prompt,
    });
    return response.text ?? "";
  }
}

export const geminiService = new GeminiService();
