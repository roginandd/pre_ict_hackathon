declare module 'ogl'

declare module 'react-speech-recognition' {
  export interface SpeechRecognitionOptions {
    continuous?: boolean
    language?: string
  }

  export interface SpeechRecognitionState {
    browserSupportsSpeechRecognition: boolean
    finalTranscript: string
    resetTranscript: () => void
    transcript: string
  }

  export function useSpeechRecognition(): SpeechRecognitionState

  const SpeechRecognition: {
    abortListening: () => Promise<void>
    startListening: (options?: SpeechRecognitionOptions) => Promise<void>
    stopListening: () => Promise<void>
  }

  export default SpeechRecognition
}
