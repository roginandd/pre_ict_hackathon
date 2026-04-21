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
  PhoneOff,
  Play,
  RotateCcw,
  Settings,
  Share2,
  Sparkles,
  Video,
  VideoOff,
} from 'lucide-react'
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition'
import { useNavigate, useSearchParams } from 'react-router-dom'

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
 * @param {number[]} nums
 * @param {number} target
 * @return {number[]}
 */
var twoSum = function(nums, target) {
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
}

export function MockInterviewPage() {
  const { isAuthenticated, isReady } = useAuth()
  const navigate = useNavigate()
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
  const [isPushToTalkActive, setIsPushToTalkActive] = useState(false)
  const [spokenTranscriptRows, setSpokenTranscriptRows] = useState<string[]>([])
  const [secondsElapsed, setSecondsElapsed] = useState(765)
  const [selectedLanguage, setSelectedLanguage] = useState<TechnicalLanguage>('javascript')
  const [code, setCode] = useState(starterCodeByLanguage.javascript)
  const {
    browserSupportsSpeechRecognition,
    finalTranscript,
    resetTranscript,
    transcript,
  } = useSpeechRecognition()

  const selectedLanguageConfig = useMemo(
    () => technicalLanguages.find((language) => language.id === selectedLanguage) ?? technicalLanguages[0],
    [selectedLanguage]
  )

  useEffect(() => {
    if (!isReady) {
      return
    }

    if (!isAuthenticated) {
      navigate(APP_ROUTES.login, { replace: true })
    }
  }, [isAuthenticated, isReady, navigate])

  useEffect(() => {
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

  useEffect(() => {
    if (!isReady || !isAuthenticated || !browserSupportsSpeechRecognition) {
      return
    }

    const isEditableTarget = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) {
        return false
      }

      return (
        target.isContentEditable ||
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.closest('[contenteditable="true"]') !== null
      )
    }

    const startPushToTalk = async () => {
      resetTranscript()
      setIsPushToTalkActive(true)
      await SpeechRecognition.startListening({
        continuous: true,
        language: 'en-US',
      })
    }

    const stopPushToTalk = async () => {
      await SpeechRecognition.stopListening()
      setIsPushToTalkActive(false)
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space' || event.repeat || isEditableTarget(event.target)) {
        return
      }

      event.preventDefault()

      if (isPushToTalkActive) {
        return
      }

      void startPushToTalk()
    }

    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.code !== 'Space' || isEditableTarget(event.target)) {
        return
      }

      event.preventDefault()

      if (!isPushToTalkActive) {
        return
      }

      void stopPushToTalk()
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      void SpeechRecognition.abortListening()
    }
  }, [browserSupportsSpeechRecognition, isAuthenticated, isPushToTalkActive, isReady, resetTranscript])

  useEffect(() => {
    if (!finalTranscript.trim()) {
      return
    }

    setSpokenTranscriptRows((current) => [...current, finalTranscript.trim()])
    resetTranscript()
  }, [finalTranscript, resetTranscript])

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

  const transcriptEntries = [
    ...transcriptRows,
    ...spokenTranscriptRows.map((body) => ({
      body,
      icon: Sparkles,
      name: 'You',
      tone: 'text-emerald-300',
    })),
    ...(isPushToTalkActive && transcript.trim()
      ? [
          {
            body: transcript.trim(),
            icon: Sparkles,
            name: 'You (live)',
            tone: 'text-emerald-300',
          },
        ]
      : []),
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
  }

  return (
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
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-3">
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
              variant="outline"
            >
              <Settings />
            </Button>
            <Button
              className="rounded-2xl border-red-500/20 bg-red-500/10 px-5 text-red-300 hover:bg-red-500/20"
              onClick={handleExitInterview}
              variant="outline"
            >
              <PhoneOff data-icon="inline-start" />
              {phase === 'technical' ? 'Finish Interview' : 'Exit Interview'}
            </Button>
          </div>
        </div>
      </header>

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
            <TranscriptPanel
              helperText={
                browserSupportsSpeechRecognition
                  ? isPushToTalkActive
                    ? transcript.trim()
                      ? `Listening: ${transcript.trim()}`
                      : 'Listening... release Space to post your speech.'
                    : 'Hold Space to record your speech and release to post it.'
                  : 'Speech recognition is not supported in this browser.'
              }
              isListening={isPushToTalkActive}
              rows={transcriptEntries}
            />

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
  helperText,
  isListening,
  rows,
}: {
  helperText?: string
  isListening?: boolean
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
        {helperText ? (
          <div
            className={cn(
              'rounded-2xl border px-4 py-3 text-sm leading-6',
              isListening
                ? 'border-blue-400/30 bg-blue-500/10 text-blue-100'
                : 'border-slate-700 bg-slate-900/40 text-slate-300'
            )}
          >
            {helperText}
          </div>
        ) : null}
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
    </div>
  )
}

function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-[#161b22] p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <p className="mt-2 text-sm text-slate-300">{value}</p>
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
