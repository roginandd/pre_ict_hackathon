const defaultApiBaseUrl = 'http://localhost:3000/api/v1'

function getBrowserOrigin() {
  if (typeof window === 'undefined') {
    return 'http://localhost:5173'
  }

  return window.location.origin
}

function normalizeUrl(value: string, fallback: string) {
  return value.trim() || fallback
}

const apiBaseUrl = normalizeUrl(import.meta.env.VITE_API_BASE_URL?.trim() ?? '', defaultApiBaseUrl)
const apiOrigin = apiBaseUrl.replace(/\/api\/v1\/?$/, '')

export const env = {
  apiBaseUrl,
  apiOrigin,
  appOrigin: normalizeUrl(import.meta.env.VITE_APP_ORIGIN?.trim() ?? '', getBrowserOrigin()),
  appName: import.meta.env.VITE_APP_NAME?.trim() || 'Pre-ICT Hackathon',
  firebase: {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim() ?? '',
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() ?? '',
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() ?? '',
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() ?? '',
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() ?? '',
    appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim() ?? '',
    measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID?.trim() ?? '',
  },
  onlineCompiler: {
    baseUrl:
      import.meta.env.VITE_ONLINECOMPILER_BASE_URL?.trim() || 'https://api.onlinecompiler.io',
    webSocketKey: import.meta.env.VITE_ONLINECOMPILER_WS_KEY?.trim() ?? '',
  },
  voiceChatWebSocketUrl:
    import.meta.env.VITE_VOICE_CHAT_WS_URL?.trim() ??
    `${apiOrigin.replace(/^http/i, 'ws')}/ws/voice-chat`,
}
