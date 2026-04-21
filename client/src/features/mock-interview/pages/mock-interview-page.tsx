<<<<<<< HEAD
import { useEffect, useMemo, useRef, useState } from 'react'
import Editor from '@monaco-editor/react'
import {
  Bot,
  Camera,
  Captions,
  Clock3,
  Code2,
  Lightbulb,
  Mic,
  MicOff,
=======
import Editor from '@monaco-editor/react'
import { useEffect, useRef, useState } from 'react'
import {
  Bot,
  Captions,
  ChevronDown,
  CircleHelp,
  Clock3,
  Code2,
  Lightbulb,
  LogOut,
  Mic,
  MicOff,
  MoreHorizontal,
>>>>>>> a9cdb58 (feat: add ToastProvider and Toast component for notification handling)
  PhoneOff,
  Play,
  RotateCcw,
  Settings,
  Share2,
<<<<<<< HEAD
  Sparkles,
=======
  TimerReset,
>>>>>>> a9cdb58 (feat: add ToastProvider and Toast component for notification handling)
  Video,
  VideoOff,
} from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'

<<<<<<< HEAD
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LoadingState } from '@/components/ui/loading-state'
import { useAuth } from '@/features/auth/auth-context'
import { APP_ROUTES } from '@/lib/constants'
import { cn } from '@/lib/utils'

type InterviewPhase = 'introduction' | 'technical'
type TechnicalLanguage = 'javascript' | 'typescript'

const introPrompts = [
  "Hello! It's great to meet you. Thank you for joining this introductory session. To start, could you tell me a little bit about yourself and your background?",
  'Walk me through the experience on your resume that best prepared you for this role.',
  'What made you interested in this position, and why now?',
]

const technicalPrompt =
  'Let’s move into the technical phase. Please solve Two Sum, explain your approach out loud, and tell me the time and space complexity before you hit Run Code.'

const technicalLanguages: Array<{
  compiler: string
  id: TechnicalLanguage
  label: string
}> = [
  { compiler: 'typescript-deno', id: 'javascript', label: 'JavaScript' },
  { compiler: 'typescript-deno', id: 'typescript', label: 'TypeScript' },
]

const starterCodeByLanguage: Record<TechnicalLanguage, string> = {
  javascript: `/**
=======
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/features/auth/auth-context'
import { APP_ROUTES } from '@/lib/constants'

type InterviewPhase = 'intro' | 'technical'

type TranscriptEntry = {
  id: string
  kind: 'ai' | 'user'
  speaker: string
  text: string
}

const introInterviewerImage =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAzjFUK44s3zwyzgMjJSEo3QMXHMGf9c5b1rzBucjYaZ2MUnJH_AZiy3-ga_1-VVHB3Jhkxjb4v0nIXY6L1Hp3M2RipOHozEn40N86d0OWg2yud0TlIaiNo2dfpiqmMfpGeeSILq6Ij2PWWYz3A6-8WWgSUSpULDF_boL43jMvsq_oaOmoplvYGRZJrCC3U0LQvvxOtnzoVg1fnZ3TMj9QmkDgahim4k3dSMUTNfX4eyQWj9qBb6Pv-kmO_hstU_ugfls9Ltybt7Qw'

const technicalInterviewerImage =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAFmh8wpjQ96X18mqLwCRLU9s-3aBxd3pjKHImQMtXcZ8bcPu3DL2Z0Z4XSkMj65BAkTGgi4COHTUTy7bQ7pfpJGMCefcsVfyue2ZjXaBF0Ho9O9MfJF_mvcdU0B9PLnyBf4EpIu3lsXFvKYaj29NXEW8zc7UIPZgruKOGhuoI3zIgyZFodMu-gP05kN_JNK9udVlNOCY46vrbAat2s9F6sfp4Kuj-znP2HqndtORG4qMEqJtXmbhYqysjH041mmkQaZfaK_3dqUHk'

const introTranscript: TranscriptEntry[] = [
  {
    id: 'ai-intro',
    kind: 'ai',
    speaker: 'Sarah (AI)',
    text: "Hello! It's great to meet you. Thank you for joining this introductory session. To start, could you please tell me a little bit about yourself and your background in IT?",
  },
  {
    id: 'user-reply',
    kind: 'user',
    speaker: 'You',
    text: "Hi Sarah, thanks for having me. Sure. I'm currently a senior computer science student. I've been focusing primarily on full-stack development...",
  },
]

const defaultCode = `/**
>>>>>>> a9cdb58 (feat: add ToastProvider and Toast component for notification handling)
 * @param {number[]} nums
 * @param {number} target
 * @return {number[]}
 */
var twoSum = function(nums, target) {
<<<<<<< HEAD
  const map = new Map()

  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i]

    if (map.has(complement)) {
      return [map.get(complement), i]
    }

    map.set(nums[i], i)
  }

  return []
};`,
  typescript: `function twoSum(nums: number[], target: number): number[] {
  const map = new Map<number, number>()

  for (let index = 0; index < nums.length; index += 1) {
    const complement = target - nums[index]

    if (map.has(complement)) {
      return [map.get(complement)!, index]
    }

    map.set(nums[index], index)
  }

  return []
}`,
}

function getInterviewAnalysisRoute(role: string) {
  return `${APP_ROUTES.interviewAnalysis}?role=${encodeURIComponent(role)}`
=======
    // Initialize a map to store the complement and its index
    const map = new Map();

    for (let i = 0; i < nums.length; i++) {
        const complement = target - nums[i];

        // Check if complement exists in map
        if (map.has(complement)) {
            return [map.get(complement), i];
        }

        // Add current number and index to map
        map.set(nums[i], i);
    }

    return [];
};`

const technicalPrompt = {
  title: 'Two Sum',
  difficulty: 'Easy',
  description: [
    'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
    'You may assume that each input would have exactly one solution, and you may not use the same element twice.',
    'You can return the answer in any order.',
  ],
  examples: [
    {
      label: 'Example 1',
      input: 'nums = [2,7,11,15], target = 9',
      output: '[0,1]',
      explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].',
    },
    {
      label: 'Example 2',
      input: 'nums = [3,2,4], target = 6',
      output: '[1,2]',
    },
  ],
  constraints: [
    '2 <= nums.length <= 10^4',
    '-10^9 <= nums[i] <= 10^9',
    '-10^9 <= target <= 10^9',
    'Only one valid answer exists.',
  ],
>>>>>>> a9cdb58 (feat: add ToastProvider and Toast component for notification handling)
}

export function MockInterviewPage() {
  const { isAuthenticated, isReady } = useAuth()
  const navigate = useNavigate()
<<<<<<< HEAD
  const [searchParams] = useSearchParams()
  const role = searchParams.get('role') ?? 'Technical Support Engineer'
  const initialPhase = searchParams.get('phase') === 'technical' ? 'technical' : 'introduction'
  const [phase, setPhase] = useState<InterviewPhase>(initialPhase)
  const videoRef = useRef<HTMLVideoElement>(null)
  const pipVideoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [cameraReady, setCameraReady] = useState(false)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [captionsEnabled, setCaptionsEnabled] = useState(true)
  const [isMicMuted, setIsMicMuted] = useState(false)
  const [isSharing, setIsSharing] = useState(false)
  const [isVideoOff, setIsVideoOff] = useState(false)
  const [secondsElapsed, setSecondsElapsed] = useState(765)
  const [selectedLanguage, setSelectedLanguage] = useState<TechnicalLanguage>('javascript')
  const [code, setCode] = useState(starterCodeByLanguage.javascript)

  const selectedLanguageConfig = useMemo(
    () => technicalLanguages.find((language) => language.id === selectedLanguage) ?? technicalLanguages[0],
    [selectedLanguage]
  )
=======
  const [searchParams, setSearchParams] = useSearchParams()
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [elapsedSeconds, setElapsedSeconds] = useState(765)
  const [isMicMuted, setIsMicMuted] = useState(false)
  const [isCameraEnabled, setIsCameraEnabled] = useState(true)
  const [isCaptionsEnabled, setIsCaptionsEnabled] = useState(true)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [code, setCode] = useState(defaultCode)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const phase = (searchParams.get('phase') ?? 'intro') as InterviewPhase
  const role = searchParams.get('role') ?? 'Technical Support Engineer'
  const isTechnical = phase === 'technical'
>>>>>>> a9cdb58 (feat: add ToastProvider and Toast component for notification handling)

  const durationSeconds = isTechnical ? 45 * 60 : elapsedSeconds
  useEffect(() => {
    if (!isReady) {
      return
    }

    if (!isAuthenticated) {
      navigate(APP_ROUTES.login, { replace: true })
    }
  }, [isAuthenticated, isReady, navigate])

  useEffect(() => {
<<<<<<< HEAD
    const timer = window.setInterval(() => {
      setSecondsElapsed((current) => current + 1)
    }, 1000)

    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!isReady || !isAuthenticated) {
      return
    }

    let active = true

    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: { facingMode: 'user' },
        })

        if (!active) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }

        streamRef.current = stream
        setCameraReady(true)
        setCameraError(null)
      } catch {
        setCameraReady(false)
        setCameraError('Camera access is unavailable. Check browser permissions and try again.')
      }
    }

    void startCamera()

    return () => {
      active = false
      streamRef.current?.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
  }, [isAuthenticated, isReady])

  useEffect(() => {
    const stream = streamRef.current
    if (!stream) {
      return
    }

    stream.getVideoTracks().forEach((track) => {
      track.enabled = !isVideoOff
    })

    stream.getAudioTracks().forEach((track) => {
      track.enabled = !isMicMuted
    })
  }, [isMicMuted, isVideoOff])

  useEffect(() => {
    const stream = streamRef.current
    const elements = [videoRef.current, pipVideoRef.current]

    if (!stream || cameraError) {
      return
    }

    elements.forEach((element) => {
      if (!element) {
        return
      }

      element.srcObject = stream
      void element.play().catch(() => {
        setCameraError('Camera preview could not start automatically. Refresh and allow camera access.')
      })
    })
  }, [cameraReady, cameraError, phase])

  const formattedTime = useMemo(() => {
    const minutes = Math.floor(secondsElapsed / 60)
    const seconds = secondsElapsed % 60
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
  }, [secondsElapsed])

  const transcriptRows =
    phase === 'introduction'
      ? [
          {
            body: introPrompts[0],
            icon: Bot,
            name: 'Sarah (AI)',
            tone: 'text-blue-300',
          },
          {
            body: `Hi Sarah, thanks for having me. I'm excited to be here. I'm preparing for a ${role} role, and I've been building up my experience through projects, coursework, and practical problem solving.`,
            icon: Sparkles,
            name: 'You',
            tone: 'text-emerald-300',
          },
        ]
      : [
          {
            body: technicalPrompt,
            icon: Bot,
            name: 'Sarah (AI)',
            tone: 'text-blue-300',
          },
          {
            body: 'I’ll use a hash map so I can find complements in constant time while iterating through the array once.',
            icon: Sparkles,
            name: 'You',
            tone: 'text-emerald-300',
          },
        ]

  const handleSubmitCode = () => {
    navigate(getInterviewAnalysisRoute(role))
  }

  const handleExitInterview = () => {
    navigate(phase === 'technical' ? getInterviewAnalysisRoute(role) : APP_ROUTES.dashboard)
  }

  const handleLanguageChange = (language: TechnicalLanguage) => {
    setSelectedLanguage(language)
    setCode(starterCodeByLanguage[language])
  }

  if (!isReady) {
    return <LoadingState className="page-loader" label="Loading interview workspace" />
=======
    if (isTechnical) {
      return
    }

    const timerId = window.setInterval(() => {
      setElapsedSeconds((current) => current + 1)
    }, 1000)

    return () => {
      window.clearInterval(timerId)
    }
  }, [isTechnical])

  useEffect(() => {
    if (!isReady || !isAuthenticated) {
      return
    }

    if (!isCameraEnabled) {
      if (videoRef.current) {
        videoRef.current.srcObject = null
      }
      streamRef.current?.getTracks().forEach((track) => track.stop())
      streamRef.current = null
      return
    }

    let isCancelled = false

    const startCamera = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Camera preview is not supported in this browser.')
        return
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user',
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        })

        if (isCancelled) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }

        streamRef.current?.getTracks().forEach((track) => track.stop())
        streamRef.current = stream

        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play().catch(() => undefined)
        }

        setCameraError(null)
      } catch {
        setCameraError('Camera access was blocked. Enable permissions to show your live feed.')
      }
    }

    void startCamera()

    return () => {
      isCancelled = true
      streamRef.current?.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
  }, [isAuthenticated, isCameraEnabled, isReady])

  const formattedTime = `${String(Math.floor(durationSeconds / 60)).padStart(2, '0')}:${String(
    durationSeconds % 60,
  ).padStart(2, '0')}`

  const handleExit = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    navigate(APP_ROUTES.dashboard)
  }

  const handleCameraToggle = () => {
    setCameraError(null)
    setIsCameraEnabled((current) => !current)
>>>>>>> a9cdb58 (feat: add ToastProvider and Toast component for notification handling)
  }

  const handleNextPhase = () => {
    const nextParams = new URLSearchParams(searchParams)
    nextParams.set('phase', 'technical')
    setSearchParams(nextParams)
  }

  const handleSubmitCode = () => {
    setIsSubmitting(true)
    streamRef.current?.getTracks().forEach((track) => track.stop())
    window.setTimeout(() => {
      navigate(`${APP_ROUTES.interviewAnalysis}?role=${encodeURIComponent(role)}`)
    }, 300)
  }

  const handleResetCode = () => {
    setCode(defaultCode)
  }

  return isTechnical ? (
    <TechnicalInterviewLayout
      cameraError={cameraError}
      code={code}
      formattedTime={formattedTime}
      handleCameraToggle={handleCameraToggle}
      handleExit={handleExit}
      handleResetCode={handleResetCode}
      handleSubmitCode={handleSubmitCode}
      isCameraEnabled={isCameraEnabled}
      isMicMuted={isMicMuted}
      isSubmitting={isSubmitting}
      onCodeChange={setCode}
      setIsMicMuted={setIsMicMuted}
      videoRef={videoRef}
    />
  ) : (
    <IntroInterviewLayout
      cameraError={cameraError}
      formattedTime={formattedTime}
      handleCameraToggle={handleCameraToggle}
      handleExit={handleExit}
      handleNextPhase={handleNextPhase}
      isCameraEnabled={isCameraEnabled}
      isCaptionsEnabled={isCaptionsEnabled}
      isMicMuted={isMicMuted}
      setIsCaptionsEnabled={setIsCaptionsEnabled}
      setIsMicMuted={setIsMicMuted}
      videoRef={videoRef}
    />
  )
}

function IntroInterviewLayout({
  cameraError,
  formattedTime,
  handleCameraToggle,
  handleExit,
  handleNextPhase,
  isCameraEnabled,
  isCaptionsEnabled,
  isMicMuted,
  setIsCaptionsEnabled,
  setIsMicMuted,
  videoRef,
}: {
  cameraError: string | null
  formattedTime: string
  handleCameraToggle: () => void
  handleExit: () => void
  handleNextPhase: () => void
  isCameraEnabled: boolean
  isCaptionsEnabled: boolean
  isMicMuted: boolean
  setIsCaptionsEnabled: React.Dispatch<React.SetStateAction<boolean>>
  setIsMicMuted: React.Dispatch<React.SetStateAction<boolean>>
  videoRef: React.RefObject<HTMLVideoElement | null>
}) {
  return (
<<<<<<< HEAD
    <div className="min-h-screen overflow-hidden bg-[#101622] text-slate-50">
      <header className="border-b border-slate-800 bg-[#121a28]">
        <div className="mx-auto flex max-w-[1720px] items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-blue-500/12 text-blue-400">
              {phase === 'technical' ? <Code2 /> : <Bot />}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-black tracking-[-0.05em] text-white">
                {phase === 'technical' ? 'TechJobSim' : 'JobSim AI'}
              </h1>
              <Badge className="rounded-full bg-slate-800 px-3 py-1 text-xs font-medium text-slate-300">
                {phase === 'technical' ? 'Phase 2: Technical Interview' : 'Phase 1: Introduction'}
=======
    <div className="min-h-screen bg-[#0d1422] text-white">
      <header className="border-b border-white/10 bg-[#0f1727] px-5 py-4">
        <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-[#135bec]/15 text-[#2f77ff]">
              <Bot />
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[2rem] font-semibold tracking-tight">JobSim AI</span>
              <Badge className="border border-white/8 bg-[#182236] px-3 py-1 text-sm text-[#9fb0ca]" variant="outline">
                Phase 1: Introduction
>>>>>>> a9cdb58 (feat: add ToastProvider and Toast component for notification handling)
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-3">
<<<<<<< HEAD
            <Badge className="hidden rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-400 md:flex">
              <span className="mr-2 size-2 rounded-full bg-emerald-400" />
              Connection Stable
            </Badge>
            <Badge className="rounded-full border border-slate-700 bg-slate-800 px-4 py-2 text-base font-mono text-slate-100">
              <Clock3 className="mr-2 size-4 text-slate-400" />
              {phase === 'technical' ? '45:00' : formattedTime}
            </Badge>
            <Button
              className="rounded-full border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
              size="icon-lg"
=======
            <Badge className="h-11 gap-3 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-5 text-[1.05rem] text-emerald-400">
              <span className="size-3 rounded-full bg-emerald-400" />
              Connection Stable
            </Badge>
            <Badge className="h-11 gap-2 rounded-full border border-white/10 bg-[#182236] px-5 font-mono text-[1.05rem] text-white">
              <Clock3 />
              {formattedTime}
            </Badge>
            <div className="mx-1 hidden h-8 w-px bg-white/10 md:block" />
            <Button
              aria-label="Settings"
              className="size-11 rounded-full border border-white/10 bg-transparent text-[#c3cee3] hover:bg-white/5"
              size="icon"
>>>>>>> a9cdb58 (feat: add ToastProvider and Toast component for notification handling)
              variant="outline"
            >
              <Settings />
            </Button>
            <Button
<<<<<<< HEAD
              className="rounded-2xl border-red-500/20 bg-red-500/10 px-5 text-red-300 hover:bg-red-500/20"
              onClick={handleExitInterview}
              variant="outline"
            >
              <PhoneOff data-icon="inline-start" />
              {phase === 'technical' ? 'Finish Interview' : 'Exit Interview'}
=======
              aria-label="Help"
              className="size-11 rounded-full border border-white/10 bg-transparent text-[#c3cee3] hover:bg-white/5"
              size="icon"
              variant="outline"
            >
              <CircleHelp />
            </Button>
            <Button
              className="h-12 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 text-lg font-medium text-red-300 hover:bg-red-500/20"
              onClick={handleExit}
              variant="outline"
            >
              <LogOut data-icon="inline-start" />
              Exit Interview
>>>>>>> a9cdb58 (feat: add ToastProvider and Toast component for notification handling)
            </Button>
          </div>
        </div>
      </header>

<<<<<<< HEAD
      {phase === 'introduction' ? (
        <main className="mx-auto flex max-w-[1600px] flex-col gap-4 p-4">
          <div className="grid min-h-[calc(100vh-264px)] gap-4 xl:grid-cols-2">
            <Card className="relative overflow-hidden rounded-[1.75rem] border border-slate-800 bg-[#192334] text-white shadow-[0_28px_60px_-42px_rgba(0,0,0,0.7)]">
              <CardContent className="relative flex h-full min-h-[420px] items-center justify-center p-8">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.12),transparent_42%),linear-gradient(180deg,rgba(255,255,255,0.02),rgba(0,0,0,0.08))]" />
                <div className="absolute left-5 top-5 z-10">
                  <Badge className="rounded-full bg-black/35 px-3 py-1.5 text-sm font-medium text-white backdrop-blur">
                    <Bot className="mr-1 size-4 text-blue-400" />
                    Sarah (AI Recruiter)
                  </Badge>
                </div>

                <div className="relative z-10 flex flex-col items-center gap-6 text-center">
                  <div className="flex size-[8.5rem] items-center justify-center rounded-full border border-blue-400/20 bg-linear-to-br from-blue-500/20 via-sky-400/10 to-transparent shadow-[0_30px_80px_-40px_rgba(59,130,246,0.55)]">
                    <div className="flex size-24 items-center justify-center rounded-full bg-blue-500/12 text-blue-300">
                      <Bot className="size-12" />
                    </div>
                  </div>
                  <div className="max-w-xl space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-[0.28em] text-blue-300/80">
                      AI interviewer active
                    </p>
                    <h2 className="text-4xl font-black tracking-[-0.05em] text-white">{role}</h2>
                    <p className="text-base leading-8 text-slate-300">
                      Introductory interview mode. Sarah will assess communication, role fit, and
                      confidence before moving into technical follow-ups.
                    </p>
                  </div>
                </div>

                <div className="absolute bottom-5 left-5 flex items-end gap-1">
                  {[10, 18, 8, 22, 12].map((height, index) => (
                    <span
                      className="w-1.5 rounded-full bg-blue-500/90"
                      key={`${height}-${index}`}
                      style={{ height }}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>

            <UserCameraPanel
              cameraError={cameraError}
              cameraReady={cameraReady}
              isVideoOff={isVideoOff}
              videoRef={videoRef}
            />
          </div>

          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
            <TranscriptPanel rows={transcriptRows} />

            <div className="flex flex-col justify-end gap-3">
              <div className="grid grid-cols-4 gap-2">
                <ControlButton
                  active={!isMicMuted}
                  icon={isMicMuted ? MicOff : Mic}
                  label="Mute"
                  onClick={() => setIsMicMuted((current) => !current)}
                />
                <ControlButton
                  active={!isVideoOff}
                  icon={isVideoOff ? VideoOff : Video}
                  label="Cam"
                  onClick={() => setIsVideoOff((current) => !current)}
                />
                <ControlButton
                  active={captionsEnabled}
                  icon={Captions}
                  label="Captions"
                  onClick={() => setCaptionsEnabled((current) => !current)}
                />
                <ControlButton
                  active={isSharing}
                  icon={Share2}
                  label="Share"
                  onClick={() => setIsSharing((current) => !current)}
                />
              </div>

              <Button
                className="h-14 rounded-2xl bg-blue-600 text-lg font-bold text-white hover:bg-blue-500"
                onClick={() => setPhase('technical')}
              >
                <Code2 data-icon="inline-start" />
                Proceed To Technical
              </Button>
              <Button
                className="h-14 rounded-2xl bg-red-600 text-lg font-bold text-white hover:bg-red-500"
                onClick={handleExitInterview}
              >
                <PhoneOff data-icon="inline-start" />
                End Interview
              </Button>
            </div>
          </div>
        </main>
      ) : (
        <main className="flex h-[calc(100vh-72px)] overflow-hidden">
          <div className="flex w-full flex-col lg:w-5/12 xl:w-1/3">
            <div className="flex flex-1 flex-col overflow-y-auto border-r border-slate-800 bg-[#101622]">
              <div className="border-b border-slate-800 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Interviewer
                  </h3>
                  <div className="flex gap-2">
                    <Button className="rounded-full border-slate-700 bg-transparent text-slate-400 hover:bg-slate-800 hover:text-white" size="icon-sm" variant="outline">
                      <MicOff />
                    </Button>
                    <Button className="rounded-full border-slate-700 bg-transparent text-slate-400 hover:bg-slate-800 hover:text-white" size="icon-sm" variant="outline">
                      <VideoOff />
                    </Button>
                  </div>
                </div>

                <Card className="overflow-hidden rounded-2xl border border-slate-800 bg-[#192334] text-white shadow-[0_20px_40px_-24px_rgba(0,0,0,0.65)]">
                  <CardContent className="relative aspect-video p-0">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.16),transparent_32%),linear-gradient(180deg,#172133_0%,#121927_100%)]" />
                    <div className="absolute left-3 top-3 z-10">
                      <Badge className="rounded-md border border-emerald-500/20 bg-black/35 px-2.5 py-1 text-xs font-medium text-white">
                        <span className="mr-1.5 inline-block size-2 rounded-full bg-emerald-400" />
                        AI Active
                      </Badge>
                    </div>

                    <div className="relative z-10 flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
                      <div className="flex size-20 items-center justify-center rounded-full border border-blue-400/20 bg-blue-500/10 text-blue-300">
                        <Bot className="size-10" />
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-2xl font-bold tracking-[-0.04em] text-white">Sarah (AI)</h3>
                        <p className="text-sm leading-7 text-slate-300">
                          Technical interviewer guiding your live coding round.
                        </p>
                      </div>
                    </div>

                    <div className="absolute bottom-3 right-3 z-10 aspect-video w-28 overflow-hidden rounded-lg border border-white/15 bg-slate-900 shadow-lg">
                      {cameraReady && !cameraError && !isVideoOff ? (
                        <video
                          autoPlay
                          className="h-full w-full object-cover"
                          muted
                          onLoadedMetadata={(event) => {
                            void event.currentTarget.play().catch(() => {
                              setCameraError(
                                'Camera preview could not start automatically. Refresh and allow camera access.'
                              )
                            })
                          }}
                          playsInline
                          ref={pipVideoRef}
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-[#141c2b] text-slate-500">
                          <Camera className="size-5" />
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="flex-1 p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h1 className="text-3xl font-black tracking-[-0.05em] text-white">Two Sum</h1>
                  <Badge className="rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-400">
                    Easy
                  </Badge>
                </div>

                <div className="space-y-5 text-sm leading-8 text-slate-300">
                  <p>
                    Given an array of integers <code>nums</code> and an integer <code>target</code>,
                    return the indices of the two numbers such that they add up to <code>target</code>.
                  </p>
                  <p>
                    You may assume that each input has exactly one solution, and you may not use the
                    same element twice.
                  </p>

                  <ExampleCard
                    label="Example 1"
                    lines={[
                      ['Input', 'nums = [2,7,11,15], target = 9'],
                      ['Output', '[0,1]'],
                      ['Explanation', 'Because nums[0] + nums[1] == 9, we return [0, 1].'],
                    ]}
                  />

                  <ExampleCard
                    label="Example 2"
                    lines={[
                      ['Input', 'nums = [3,2,4], target = 6'],
                      ['Output', '[1,2]'],
                    ]}
                  />

                  <div>
                    <h3 className="mb-2 text-base font-bold text-white">Constraints</h3>
                    <ul className="list-disc space-y-1 pl-5 marker:text-blue-400">
                      <li>2 &lt;= nums.length &lt;= 10^4</li>
                      <li>-10^9 &lt;= nums[i] &lt;= 10^9</li>
                      <li>-10^9 &lt;= target &lt;= 10^9</li>
                      <li>Only one valid answer exists.</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-800 bg-slate-900/50 p-4">
                <div className="flex gap-3">
                  <div className="flex h-fit rounded-full bg-blue-500/12 p-2 text-blue-400">
                    <Lightbulb className="size-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">Need a hint?</p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Ask the interviewer clarifying questions before coding.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex min-w-0 flex-1 flex-col bg-[#0d1117]">
            <div className="flex items-center justify-between border-b border-slate-800 bg-[#161b22] px-4 py-2">
              <label className="relative flex items-center gap-2 rounded-md border border-slate-700 bg-[#0d1117] px-2 py-1 text-xs text-slate-300">
                <Code2 className="size-4 text-yellow-500" />
                <select
                  aria-label="Select programming language"
                  className="min-w-32 appearance-none bg-transparent pr-6 text-xs font-medium text-slate-200 outline-none"
                  onChange={(event) => handleLanguageChange(event.target.value as TechnicalLanguage)}
                  value={selectedLanguage}
                >
                  {technicalLanguages.map((language) => (
                    <option className="bg-slate-900 text-slate-100" key={language.id} value={language.id}>
                      {language.label}
                    </option>
                  ))}
                </select>
                <span className="pointer-events-none absolute right-2 text-[10px] text-slate-500">▼</span>
              </label>

              <div className="flex items-center gap-3">
                <Button
                  className="rounded-md border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                  onClick={() => {
                    setCode(starterCodeByLanguage[selectedLanguage])
                  }}
                  variant="outline"
                >
                  <RotateCcw data-icon="inline-start" />
                  Reset
                </Button>
                <Button
                  className="rounded-md bg-blue-600 text-white hover:bg-blue-500"
                  onClick={handleSubmitCode}
                >
                  <Play data-icon="inline-start" />
                  Submit Code
                </Button>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-hidden">
              <Editor
                defaultLanguage="javascript"
                language={selectedLanguage}
                onChange={(value) => setCode(value ?? '')}
                options={{
                  automaticLayout: true,
                  fontSize: 14,
                  minimap: { enabled: false },
                  padding: { top: 16 },
                  scrollBeyondLastLine: false,
                }}
                theme="vs-dark"
                value={code}
              />
            </div>

            <div className="flex h-[32%] min-h-[220px] flex-col border-t border-slate-800 bg-[#0d1117]">
              <div className="border-b border-slate-800 bg-[#161b22] px-4 py-2">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-slate-400">
                  Submission Summary
                </p>
              </div>

              <div className="flex flex-1 flex-col justify-between gap-4 p-4">
                <div className="rounded-xl border border-slate-800 bg-[#161b22] p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                    Ready to submit
                  </p>
                  <p className="mt-3 text-sm leading-7 text-slate-300">
                    Submit your final solution when you are ready to end the coding portion. You
                    will be redirected to the interview analysis page immediately after submission.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <InfoTile label="Language" value={selectedLanguageConfig.label} />
                  <InfoTile label="Compiler" value={selectedLanguageConfig.compiler} />
                </div>
              </div>
            </div>
          </div>
        </main>
      )}
    </div>
  )
}

function UserCameraPanel({
  cameraError,
  cameraReady,
  isVideoOff,
  videoRef,
}: {
  cameraError: string | null
  cameraReady: boolean
  isVideoOff: boolean
  videoRef: React.RefObject<HTMLVideoElement | null>
}) {
  return (
    <Card className="relative overflow-hidden rounded-[1.75rem] border border-slate-800 bg-[#192334] text-white shadow-[0_28px_60px_-42px_rgba(0,0,0,0.7)]">
      <CardContent className="relative h-full min-h-[420px] p-0">
        <div className="absolute left-5 top-5 z-10">
          <Badge className="rounded-full bg-black/35 px-3 py-1.5 text-sm font-medium text-white backdrop-blur">
            You
          </Badge>
        </div>
        <div className="absolute right-5 top-5 z-10">
          <Badge className="rounded-md bg-red-500 px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-white">
            <span className="mr-1.5 inline-block size-2 rounded-full bg-white" />
            Rec
          </Badge>
        </div>

        {cameraReady && !cameraError ? (
          <video
            autoPlay
            className={cn('h-full w-full object-cover', isVideoOff && 'opacity-0')}
            muted
            onLoadedMetadata={(event) => {
              void event.currentTarget.play().catch(() => undefined)
            }}
            playsInline
            ref={videoRef}
          />
        ) : null}

        {isVideoOff || cameraError ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.1),transparent_30%),#141c2b] px-8 text-center">
            <div className="flex size-24 items-center justify-center rounded-full bg-slate-800 text-slate-300">
              {cameraError ? <Camera className="size-10" /> : <VideoOff className="size-10" />}
            </div>
            <div className="max-w-md space-y-2">
              <h3 className="text-2xl font-bold tracking-[-0.04em] text-white">
                {cameraError ? 'Camera unavailable' : 'Camera paused'}
              </h3>
              <p className="text-sm leading-7 text-slate-400">
                {cameraError ??
                  'Turn your camera back on to continue the mock interview with live presence enabled.'}
              </p>
            </div>
          </div>
        ) : null}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/55" />
      </CardContent>
    </Card>
  )
}

function TranscriptPanel({
  rows,
}: {
  rows: Array<{ body: string; icon: typeof Bot; name: string; tone: string }>
}) {
  return (
    <Card className="overflow-hidden rounded-[1.25rem] border border-slate-800 bg-[#161f2e] text-white">
      <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-slate-800 bg-[#131b29] px-5 py-4">
        <CardTitle className="flex items-center gap-2 text-2xl font-bold tracking-[-0.04em]">
          <Captions className="size-5 text-blue-400" />
          Live Transcript
        </CardTitle>
        <Badge className="rounded-md bg-slate-700 px-3 py-1 text-xs font-medium text-slate-300">
          English (US)
        </Badge>
      </CardHeader>
      <CardContent className="flex flex-col gap-5 bg-[#111722] p-5">
        {rows.map((row) => (
          <TranscriptRow body={row.body} icon={row.icon} key={row.name + row.body} name={row.name} tone={row.tone} />
        ))}
      </CardContent>
    </Card>
  )
}

function ExampleCard({
  label,
  lines,
}: {
  label: string
  lines: Array<[string, string]>
}) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-800/50 p-4">
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">{label}</p>
      <div className="space-y-1 font-mono text-xs">
        {lines.map(([name, value]) => (
          <div key={name}>
            <span className="text-blue-400">{name}:</span> <span>{value}</span>
          </div>
        ))}
      </div>
=======
      <main className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 px-5 py-5">
        <section className="grid min-h-[58vh] grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <Card className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#1a2130] shadow-[0_20px_60px_rgba(0,0,0,0.35)]">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${introInterviewerImage})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/55" />

            <div className="relative flex h-full flex-col justify-between p-5">
              <div>
                <Badge className="gap-2 rounded-full border border-white/10 bg-black/40 px-4 py-2 text-base text-white backdrop-blur-sm">
                  <Bot />
                  Sarah (AI Recruiter)
                </Badge>
              </div>

              <div className="flex items-end justify-between">
                <div className="flex h-10 items-end gap-1">
                  {[10, 16, 8, 20, 12].map((height, index) => (
                    <span
                      key={`wave-${height}-${index}`}
                      className="w-1 rounded-full bg-[#2f77ff]"
                      style={{ height }}
                    />
                  ))}
                </div>

                <Button
                  aria-label="More interview controls"
                  className="size-14 rounded-full border border-white/10 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
                  size="icon"
                  variant="outline"
                >
                  <MoreHorizontal />
                </Button>
              </div>
            </div>
          </Card>

          <Card className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#1a2130] shadow-[0_20px_60px_rgba(0,0,0,0.35)]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.24),rgba(255,255,255,0.06)_40%,rgba(15,23,39,0.88)_100%)]" />

            <div className="relative h-full">
              <div className="absolute left-5 top-5 z-10">
                <Badge className="rounded-full border border-white/10 bg-black/40 px-4 py-2 text-base text-white backdrop-blur-sm">
                  You
                </Badge>
              </div>
              <div className="absolute right-5 top-5 z-10">
                <Badge className="gap-2 rounded-md border-none bg-[#ea5f61] px-3 py-2 text-sm font-semibold tracking-[0.18em] text-white">
                  <span className="size-2 rounded-full bg-white" />
                  REC
                </Badge>
              </div>

              {isCameraEnabled && !cameraError ? (
                <video ref={videoRef} autoPlay className="h-full w-full object-cover" muted playsInline />
              ) : (
                <div className="flex h-full items-center justify-center p-8">
                  <div className="max-w-sm text-center">
                    <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-white/10 text-white">
                      {isCameraEnabled ? <VideoOff /> : <Video />}
                    </div>
                    <h2 className="text-xl font-semibold">{isCameraEnabled ? 'Camera unavailable' : 'Camera paused'}</h2>
                    <p className="mt-2 text-sm text-[#c4cede]">
                      {cameraError ?? 'Turn the camera back on when you are ready to continue the interview.'}
                    </p>
                  </div>
                </div>
              )}

              {isMicMuted ? (
                <div className="absolute inset-0 flex items-center justify-center bg-black/45 backdrop-blur-[2px]">
                  <div className="rounded-2xl border border-white/10 bg-black/45 px-6 py-4 text-center">
                    <MicOff className="mx-auto mb-2" />
                    <p className="text-sm font-medium text-[#d6dcea]">Microphone is off</p>
                  </div>
                </div>
              ) : null}
            </div>
          </Card>
        </section>

        <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_420px]">
          <Card className="overflow-hidden rounded-[24px] border border-white/10 bg-[#101827] shadow-[0_20px_40px_rgba(0,0,0,0.25)]">
            <CardHeader className="flex flex-row items-center justify-between border-b border-white/10 bg-[#121b2c] px-5 py-4">
              <CardTitle className="flex items-center gap-3 text-[1.15rem] font-semibold text-white">
                <Captions className="text-[#2f77ff]" />
                Live Transcript
              </CardTitle>
              <Badge className="rounded-md border border-white/8 bg-[#2b3548] px-3 py-1.5 text-sm text-[#b2bfd7]" variant="outline">
                English (US)
              </Badge>
            </CardHeader>
            <CardContent className="flex flex-col gap-6 bg-[#0f1726] p-5">
              {isCaptionsEnabled ? (
                introTranscript.map((entry) => (
                  <div key={entry.id} className="flex gap-4">
                    <div
                      className={`flex size-10 shrink-0 items-center justify-center rounded-full ${
                        entry.kind === 'ai' ? 'bg-[#1c3265] text-[#2f77ff]' : 'bg-emerald-500/18 text-emerald-400'
                      }`}
                    >
                      {entry.kind === 'ai' ? <Bot /> : <span className="text-lg font-semibold">•</span>}
                    </div>
                    <div className="flex flex-col gap-2">
                      <span className="text-sm font-semibold text-[#8ea0bd]">{entry.speaker}</span>
                      <p className="max-w-[80ch] text-[1.1rem] leading-9 text-white">
                        {entry.text}
                        {entry.kind === 'user' ? <span className="ml-1 inline-block h-5 w-1 rounded-full bg-[#6f89b6]" /> : null}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <Alert className="border-white/10 bg-white/5 text-white">
                  <AlertTitle>Captions are turned off</AlertTitle>
                  <AlertDescription className="text-[#c4cede]">
                    Enable captions from the control panel to resume the live transcript.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          <div className="flex flex-col justify-end gap-4">
            {cameraError ? (
              <Alert className="border-amber-500/20 bg-amber-500/10 text-amber-100">
                <AlertTitle>Camera permission required</AlertTitle>
                <AlertDescription className="text-amber-50/90">{cameraError}</AlertDescription>
              </Alert>
            ) : null}

            <Button
              className="h-14 rounded-[20px] bg-[#2f77ff] text-lg font-semibold text-white hover:bg-[#2567e6]"
              onClick={handleNextPhase}
            >
              <Code2 data-icon="inline-start" />
              Continue To Technical Interview
            </Button>

            <div className="grid grid-cols-4 gap-3">
              <Button
                className="flex h-[92px] flex-col gap-2 rounded-[20px] border border-white/10 bg-[#162033] text-white hover:bg-[#1a2740]"
                onClick={() => setIsMicMuted((current) => !current)}
                variant="outline"
              >
                {isMicMuted ? <MicOff /> : <Mic />}
                <span className="text-sm font-medium text-[#c3cee3]">Mute</span>
              </Button>
              <Button
                className="flex h-[92px] flex-col gap-2 rounded-[20px] border border-white/10 bg-[#162033] text-white hover:bg-[#1a2740]"
                onClick={handleCameraToggle}
                variant="outline"
              >
                {isCameraEnabled ? <Video /> : <VideoOff />}
                <span className="text-sm font-medium text-[#c3cee3]">Cam</span>
              </Button>
              <Button
                className="flex h-[92px] flex-col gap-2 rounded-[20px] border border-white/10 bg-[#162033] text-white hover:bg-[#1a2740]"
                onClick={() => setIsCaptionsEnabled((current) => !current)}
                variant="outline"
              >
                <Captions />
                <span className="text-sm font-medium text-[#c3cee3]">Captions</span>
              </Button>
              <Button
                className="flex h-[92px] flex-col gap-2 rounded-[20px] border border-white/10 bg-[#162033] text-white hover:bg-[#1a2740]"
                variant="outline"
              >
                <Share2 />
                <span className="text-sm font-medium text-[#c3cee3]">Share</span>
              </Button>
            </div>

            <Button
              className="h-16 rounded-[20px] bg-[#e92223] text-xl font-semibold text-white hover:bg-[#cb1f20]"
              onClick={handleExit}
            >
              <PhoneOff data-icon="inline-start" />
              End Interview
            </Button>
          </div>
        </section>
      </main>
>>>>>>> a9cdb58 (feat: add ToastProvider and Toast component for notification handling)
    </div>
  )
}

<<<<<<< HEAD
function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-[#161b22] p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <p className="mt-2 text-sm text-slate-300">{value}</p>
=======
function TechnicalInterviewLayout({
  cameraError,
  code,
  formattedTime,
  handleCameraToggle,
  handleExit,
  handleResetCode,
  handleSubmitCode,
  isCameraEnabled,
  isMicMuted,
  isSubmitting,
  onCodeChange,
  setIsMicMuted,
  videoRef,
}: {
  cameraError: string | null
  code: string
  formattedTime: string
  handleCameraToggle: () => void
  handleExit: () => void
  handleResetCode: () => void
  handleSubmitCode: () => void
  isCameraEnabled: boolean
  isMicMuted: boolean
  isSubmitting: boolean
  onCodeChange: React.Dispatch<React.SetStateAction<string>>
  setIsMicMuted: React.Dispatch<React.SetStateAction<boolean>>
  videoRef: React.RefObject<HTMLVideoElement | null>
}) {
  return (
    <div className="flex min-h-screen flex-col overflow-hidden bg-[#101622] text-slate-100">
      <header className="shrink-0 border-b border-slate-800 bg-[#111827] px-6 py-4">
        <div className="flex items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="text-[#2f77ff]">
              <Bot className="size-9" />
            </div>
            <h1 className="text-4xl font-bold tracking-[-0.04em] text-white">TechJobSim</h1>
          </div>

          <div className="flex flex-1 items-center justify-end gap-8">
            <nav className="hidden items-center gap-10 md:flex">
              <button className="text-lg text-slate-200 transition-colors hover:text-white">Dashboard</button>
              <button className="text-lg text-[#2f77ff]">Practice</button>
              <button className="text-lg text-slate-200 transition-colors hover:text-white">My Profile</button>
            </nav>
            <div className="hidden h-8 w-px bg-slate-700 md:block" />
            <div className="flex items-center gap-2 text-xl font-medium text-slate-300">
              <Clock3 />
              <span>{formattedTime}</span>
            </div>
            <Button
              className="h-12 rounded-2xl border border-red-600/20 bg-red-600/10 px-5 text-lg font-semibold text-red-400 hover:bg-red-600/20"
              onClick={handleExit}
              variant="outline"
            >
              End Interview
            </Button>
            <div className="flex size-12 items-center justify-center overflow-hidden rounded-full border border-slate-700 bg-[#1c2434]">
              {isCameraEnabled && !cameraError ? (
                <video ref={videoRef} autoPlay className="h-full w-full object-cover" muted playsInline />
              ) : (
                <Bot className="text-slate-300" />
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="flex h-[calc(100vh-81px)] flex-1 overflow-hidden">
        <aside className="flex w-full flex-col overflow-y-auto border-r border-slate-800 bg-[#101622] lg:w-5/12 xl:w-1/3">
          <div className="border-b border-slate-800 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">Interviewer</h2>
              <div className="flex gap-2">
                <Button
                  aria-label="Toggle microphone"
                  className="size-9 border-none bg-transparent text-slate-400 hover:bg-slate-800 hover:text-white"
                  onClick={() => setIsMicMuted((current) => !current)}
                  size="icon"
                  variant="ghost"
                >
                  {isMicMuted ? <MicOff /> : <Mic />}
                </Button>
                <Button
                  aria-label="Toggle camera"
                  className="size-9 border-none bg-transparent text-slate-400 hover:bg-slate-800 hover:text-white"
                  onClick={handleCameraToggle}
                  size="icon"
                  variant="ghost"
                >
                  {isCameraEnabled ? <Video /> : <VideoOff />}
                </Button>
              </div>
            </div>

            <div className="relative aspect-video overflow-hidden rounded-xl border border-slate-700 bg-slate-950 shadow-lg">
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${technicalInterviewerImage})` }}
              />
              <div className="absolute left-4 top-4">
                <Badge className="gap-2 rounded-xl border-none bg-[#5f5549]/90 px-4 py-2 text-lg text-white">
                  <span className="size-3 rounded-full bg-emerald-400" />
                  AI Active
                </Badge>
              </div>

              <div className="absolute bottom-4 right-4 h-24 w-32 overflow-hidden rounded-lg border border-white/20 bg-slate-900 shadow-lg">
                {isCameraEnabled && !cameraError ? (
                  <video ref={videoRef} autoPlay className="h-full w-full object-cover" muted playsInline />
                ) : (
                  <div className="flex h-full items-center justify-center bg-[#1c2434] text-slate-400">
                    <VideoOff />
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex-1 p-6">
            <div className="mb-6 flex items-center justify-between gap-4">
              <h2 className="text-5xl font-bold tracking-[-0.05em] text-white">{technicalPrompt.title}</h2>
              <Badge className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-base font-bold text-emerald-400">
                {technicalPrompt.difficulty}
              </Badge>
            </div>

            <div className="flex flex-col gap-6 text-[1.1rem] leading-10 text-slate-300">
              {technicalPrompt.description.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}

              {technicalPrompt.examples.map((example) => (
                <Card key={example.label} className="rounded-2xl border border-slate-700 bg-[#172033] text-slate-300 shadow-none">
                  <CardContent className="p-5">
                    <p className="mb-3 text-sm font-bold uppercase tracking-[0.18em] text-slate-400">{example.label}</p>
                    <div className="font-mono text-lg leading-9">
                      <p>
                        <span className="text-[#2f77ff]">Input:</span> {example.input}
                      </p>
                      <p>
                        <span className="text-[#2f77ff]">Output:</span> {example.output}
                      </p>
                      {example.explanation ? <p className="text-slate-500">{example.explanation}</p> : null}
                    </div>
                  </CardContent>
                </Card>
              ))}

              <div>
                <h3 className="mb-3 text-3xl font-bold text-white">Constraints:</h3>
                <ul className="flex flex-col gap-3">
                  {technicalPrompt.constraints.map((constraint) => (
                    <li className="flex items-start gap-3 text-[1.1rem]" key={constraint}>
                      <span className="mt-3 size-2 rounded-full bg-[#2f77ff]" />
                      <span>{constraint}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-800 bg-slate-900/60 p-5">
            <div className="flex gap-4">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#2f77ff]/20 text-[#2f77ff]">
                <Lightbulb />
              </div>
              <div>
                <p className="text-xl font-medium text-white">Need a hint?</p>
                <p className="mt-1 text-base text-slate-400">
                  Ask the interviewer clarifying questions before coding.
                </p>
              </div>
            </div>
          </div>
        </aside>

        <section className="flex min-w-0 flex-1 flex-col bg-[#0d1117]">
          <div className="flex items-center justify-between border-b border-slate-800 bg-[#161b22] px-4 py-3">
            <div className="flex items-center gap-2 rounded-md border border-slate-700 bg-[#0d1117] px-3 py-2 text-sm text-slate-300">
              <Code2 className="text-yellow-400" />
              <span>JavaScript</span>
              <ChevronDown className="size-4 text-slate-500" />
            </div>

            <div className="flex items-center gap-3">
              <Button
                className="h-10 rounded-lg border border-slate-700 bg-slate-800 px-4 text-sm font-medium text-slate-300 hover:bg-slate-700"
                onClick={handleResetCode}
                variant="outline"
              >
                <RotateCcw data-icon="inline-start" />
                Reset
              </Button>
              <Button
                className="h-10 rounded-lg border border-slate-700 bg-slate-800 px-4 text-sm font-medium text-slate-300 hover:bg-slate-700"
                variant="outline"
              >
                <Settings data-icon="inline-start" />
                Settings
              </Button>
              <Button
                className="h-11 rounded-lg bg-[#2f77ff] px-5 text-sm font-bold text-white hover:bg-[#2567e6]"
                disabled={isSubmitting}
                onClick={handleSubmitCode}
              >
                <Play data-icon="inline-start" />
                {isSubmitting ? 'Submitting...' : 'Submit Code'}
              </Button>
            </div>
          </div>

          <div className="flex-1 overflow-auto bg-[#0d1117] font-mono">
            <div className="h-full min-h-[420px]">
              <Editor
                defaultLanguage="javascript"
                height="100%"
                onChange={(value) => onCodeChange(value ?? '')}
                options={{
                  automaticLayout: true,
                  cursorBlinking: 'smooth',
                  cursorSmoothCaretAnimation: 'on',
                  fontFamily: 'Geist Mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                  fontSize: 18,
                  lineHeight: 40,
                  minimap: { enabled: false },
                  padding: { top: 20, bottom: 20 },
                  renderLineHighlight: 'none',
                  roundedSelection: false,
                  scrollBeyondLastLine: false,
                  scrollbar: {
                    alwaysConsumeMouseWheel: false,
                    horizontalScrollbarSize: 10,
                    verticalScrollbarSize: 10,
                  },
                  tabSize: 2,
                }}
                theme="vs-dark"
                value={code}
              />
            </div>
          </div>

          <div className="flex h-80 flex-col border-t border-slate-800 bg-[#0d1117]">
            <div className="flex items-center gap-7 border-b border-slate-800 bg-[#161b22] px-5 py-3">
              <button className="border-b-2 border-[#2f77ff] pb-2 text-sm font-medium text-white">Console</button>
              <button className="pb-2 text-sm font-medium text-slate-500">Test Cases</button>
              <div className="flex-1" />
              <ChevronDown className="text-slate-500" />
            </div>

            <div className="flex-1 overflow-y-auto p-5 font-mono text-sm">
              {isSubmitting ? (
                <div className="flex h-full items-center gap-3 text-slate-300">
                  <TimerReset className="animate-spin text-[#2f77ff]" />
                  <span>Submitting solution and preparing your interview analysis...</span>
                </div>
              ) : (
                <div className="flex flex-col gap-5">
                  <div className="rounded-xl border border-slate-800 bg-[#161b22] p-4 text-slate-400">
                    <p className="mb-2 text-slate-500">Console</p>
                    <p>Use the submit button when you are ready to end the technical round.</p>
                  </div>

                  {cameraError ? (
                    <Alert className="border-amber-500/20 bg-amber-500/10 text-amber-100">
                      <AlertTitle>Camera permission required</AlertTitle>
                      <AlertDescription className="text-amber-50/90">{cameraError}</AlertDescription>
                    </Alert>
                  ) : null}

                  <div className="flex items-center gap-2 text-slate-500">
                    <span>&gt;</span>
                    <span className="animate-pulse">_</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
>>>>>>> a9cdb58 (feat: add ToastProvider and Toast component for notification handling)
    </div>
  )
}

interface TranscriptRowProps {
  body: string
  icon: typeof Bot
  name: string
  tone: string
}

function TranscriptRow({ body, icon: Icon, name, tone }: TranscriptRowProps) {
  return (
    <div className="flex gap-3">
      <div className={cn('flex size-10 shrink-0 items-center justify-center rounded-full bg-white/6', tone)}>
        <Icon className="size-4.5" />
      </div>
      <div className="flex flex-col gap-1">
        <span className={cn('text-sm font-semibold', tone)}>{name}</span>
        <p className="text-base leading-8 text-slate-100">{body}</p>
      </div>
    </div>
  )
}

interface ControlButtonProps {
  active: boolean
  icon: typeof Mic
  label: string
  onClick: () => void
}

function ControlButton({ active, icon: Icon, label, onClick }: ControlButtonProps) {
  return (
    <Button
      className={cn(
        'h-24 flex-col rounded-2xl border border-slate-700 bg-[#1b2435] text-slate-100 hover:bg-slate-700/60',
        !active && 'bg-slate-900 text-slate-400'
      )}
      onClick={onClick}
      variant="outline"
    >
      <Icon />
      <span className="text-xs font-medium uppercase tracking-[0.16em]">{label}</span>
    </Button>
  )
}
