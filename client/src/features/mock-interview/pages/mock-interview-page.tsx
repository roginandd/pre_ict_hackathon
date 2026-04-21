import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Bot,
  BriefcaseBusiness,
  Mic,
  MicOff,
  RefreshCcw,
  Send,
  Sparkles,
  SquareTerminal,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { AuthenticatedNavbar } from '@/components/shared/authenticated-navbar'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { LoadingState } from '@/components/ui/loading-state'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/features/auth/auth-context'
import { apiClient, extractApiData, getApiErrorMessage } from '@/lib/axios'
import { STORAGE_KEYS, APP_ROUTES } from '@/lib/constants'
import { env } from '@/lib/env'

type InterviewMode = 'intro' | 'technical' | 'jobFit'

interface JobPostingSummary {
  id: string
  companyName: string
  title: string
  roleLevel: string
  industry: string
}

interface ApplicationRecord {
  id: string
  jobPostingId: string
  status: string
}

type StartedInterviewMap = Record<string, string>

interface FinalEvaluation {
  scores: Record<string, number>
  hiringRecommendation: string
  overallStrengths: string[]
  overallImprovements: string[]
  advice: string
  summary: string
}

interface FinalDecisionResult {
  decision: string
  overallScore: number
  summary: string
}

interface TranscriptEntry {
  id: string
  kind: 'ai' | 'system' | 'user'
  text: string
}

interface TechnicalProblem {
  title: string
  description: string
  difficulty: string
  starterCode: string
}

const defaultCode = `function solve() {\n  return true\n}`

export function MockInterviewPage() {
  const { isAuthenticated, isReady } = useAuth()
  const navigate = useNavigate()
  const wsRef = useRef<WebSocket | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const mediaStreamRef = useRef<MediaStream | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const [jobs, setJobs] = useState<JobPostingSummary[]>([])
  const [applications, setApplications] = useState<ApplicationRecord[]>([])
  const [selectedJobId, setSelectedJobId] = useState('')
  const [selectedApplicationId, setSelectedApplicationId] = useState('')
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'connecting' | 'open' | 'closed'>('idle')
  const [activeMode, setActiveMode] = useState<InterviewMode | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isRecording, setIsRecording] = useState(false)
  const [isSubmittingDecision, setIsSubmittingDecision] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([])
  const [currentProblem, setCurrentProblem] = useState<TechnicalProblem | null>(null)
  const [code, setCode] = useState(defaultCode)
  const [phase1Evaluation, setPhase1Evaluation] = useState<FinalEvaluation | null>(null)
  const [phase2Evaluation, setPhase2Evaluation] = useState<FinalEvaluation | null>(null)
  const [phase3Evaluation, setPhase3Evaluation] = useState<FinalEvaluation | null>(null)
  const [finalDecision, setFinalDecision] = useState<FinalDecisionResult | null>(null)
  const [startedInterviews, setStartedInterviews] = useState<StartedInterviewMap>({})

  const selectedJob = useMemo(
    () => jobs.find((job) => job.id === selectedJobId) ?? null,
    [jobs, selectedJobId],
  )
  const interviewAlreadyStarted = Boolean(selectedApplicationId && startedInterviews[selectedApplicationId])

  useEffect(() => {
    if (!isReady) {
      return
    }

    if (!isAuthenticated) {
      navigate(APP_ROUTES.login, { replace: true })
      return
    }

    void loadInterviewData()
  }, [isAuthenticated, isReady, navigate])

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEYS.startedInterviews)
      if (saved) {
        setStartedInterviews(JSON.parse(saved) as StartedInterviewMap)
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEYS.startedInterviews)
    }
  }, [])

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEYS.finalDecisionDraft)
    if (!saved) {
      return
    }

    try {
      const parsed = JSON.parse(saved) as {
        jobPostingId?: string
        phase1Evaluation?: FinalEvaluation
        phase2Evaluation?: FinalEvaluation
        phase3Evaluation?: FinalEvaluation
      }

      if (parsed.jobPostingId) {
        setSelectedJobId(parsed.jobPostingId)
      }
      setPhase1Evaluation(parsed.phase1Evaluation ?? null)
      setPhase2Evaluation(parsed.phase2Evaluation ?? null)
      setPhase3Evaluation(parsed.phase3Evaluation ?? null)
    } catch {
      window.localStorage.removeItem(STORAGE_KEYS.finalDecisionDraft)
    }
  }, [])

  useEffect(() => {
    window.localStorage.setItem(
      STORAGE_KEYS.finalDecisionDraft,
      JSON.stringify({
        jobPostingId: selectedJobId,
        phase1Evaluation,
        phase2Evaluation,
        phase3Evaluation,
      }),
    )
  }, [phase1Evaluation, phase2Evaluation, phase3Evaluation, selectedJobId])

  useEffect(() => {
    if (!selectedJobId) {
      setSelectedApplicationId('')
      return
    }

    const matchingApplication = applications.find((item) => item.jobPostingId === selectedJobId)
    if (matchingApplication) {
      setSelectedApplicationId(matchingApplication.id)
    } else {
      setSelectedApplicationId('')
    }
  }, [applications, selectedJobId])

  useEffect(() => {
    return () => {
      wsRef.current?.close()
      mediaRecorderRef.current?.stop()
      mediaStreamRef.current?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  const loadInterviewData = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const [jobsResponse, applicationsResponse] = await Promise.all([
        apiClient.get('/voice-chat/job-postings'),
        apiClient.get('/applications'),
      ])

      setJobs(extractApiData<JobPostingSummary[]>(jobsResponse.data) ?? [])
      setApplications(
        extractApiData<{ applications: ApplicationRecord[] }>(applicationsResponse.data)?.applications ?? [],
      )
    } catch (loadError) {
      setError(getApiErrorMessage(loadError))
    } finally {
      setIsLoading(false)
    }
  }

  const appendTranscript = (kind: TranscriptEntry['kind'], text: string) => {
    setTranscript((current) => [...current, { id: `${kind}-${Date.now()}-${current.length}`, kind, text }])
  }

  const ensureSocket = async () => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return wsRef.current
    }

    setConnectionStatus('connecting')

    await new Promise<void>((resolve, reject) => {
      const socket = new WebSocket(env.voiceChatWebSocketUrl)
      wsRef.current = socket

      socket.onopen = () => {
        setConnectionStatus('open')
        appendTranscript('system', 'WebSocket connected to voice-chat backend.')
        resolve()
      }

      socket.onerror = () => {
        setConnectionStatus('closed')
        reject(new Error('Could not connect to the voice-chat WebSocket.'))
      }

      socket.onclose = () => {
        setConnectionStatus('closed')
      }

      socket.onmessage = (event) => {
        const message = JSON.parse(event.data) as Record<string, unknown>

        switch (message.type) {
          case 'session_started':
            setSessionId(String(message.sessionId))
            appendTranscript('system', `Session started: ${String(message.sessionId)}`)
            break
          case 'processing':
            appendTranscript('system', 'Backend is processing your latest input.')
            break
          case 'response_text':
            appendTranscript('ai', String(message.text))
            break
          case 'technical_problem': {
            const problem = message.problem as TechnicalProblem
            setCurrentProblem(problem)
            setCode(problem.starterCode || defaultCode)
            appendTranscript('system', `Technical problem received: ${problem.title}`)
            break
          }
          case 'interview_complete':
            setPhase1Evaluation(message.evaluation as FinalEvaluation)
            appendTranscript('system', 'Introduction interview evaluation received.')
            break
          case 'technical_interview_complete':
            setPhase2Evaluation(message.evaluation as FinalEvaluation)
            appendTranscript('system', 'Technical interview evaluation received.')
            break
          case 'job_fit_interview_complete':
            setPhase3Evaluation(message.evaluation as FinalEvaluation)
            appendTranscript('system', 'Job-fit interview evaluation received.')
            break
          case 'error':
            setError(String(message.message))
            appendTranscript('system', `Error: ${String(message.message)}`)
            break
          default:
            break
        }
      }
    })

    return wsRef.current
  }

  const startMode = async (mode: InterviewMode) => {
    if (!selectedJobId) {
      setError('Select a job posting first.')
      return
    }
    if (!selectedApplicationId) {
      setError('Select an application before starting an interview.')
      return
    }
    if (startedInterviews[selectedApplicationId]) {
      setError('This application already has a started interview. Re-entry is blocked for this record.')
      return
    }

    try {
      setError(null)
      const socket = await ensureSocket()

      if (!socket) {
        return
      }

      setActiveMode(mode)
      setCurrentProblem(null)
      setTranscript([])

      const message =
        mode === 'intro'
          ? { type: 'start_session', jobPostingId: selectedJobId }
          : mode === 'technical'
            ? { type: 'start_technical_session', jobPostingId: selectedJobId }
            : { type: 'start_job_fit_session', jobPostingId: selectedJobId }

      socket.send(JSON.stringify(message))
      const nextStartedInterviews = {
        ...startedInterviews,
        [selectedApplicationId]: new Date().toISOString(),
      }
      setStartedInterviews(nextStartedInterviews)
      window.localStorage.setItem(STORAGE_KEYS.startedInterviews, JSON.stringify(nextStartedInterviews))
    } catch (startError) {
      setError(getApiErrorMessage(startError))
    }
  }

  const blobToBase64 = async (blob: Blob) => {
    const buffer = await blob.arrayBuffer()
    const bytes = new Uint8Array(buffer)
    let binary = ''

    bytes.forEach((byte) => {
      binary += String.fromCharCode(byte)
    })

    return window.btoa(binary)
  }

  const handleRecordToggle = async () => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      setError('Open a voice-chat session before sending audio.')
      return
    }

    if (isRecording) {
      mediaRecorderRef.current?.stop()
      return
    }

    try {
      setError(null)
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      mediaStreamRef.current = stream
      audioChunksRef.current = []

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm'

      const recorder = new MediaRecorder(stream, { mimeType })
      mediaRecorderRef.current = recorder

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      recorder.onstop = async () => {
        const blob = new Blob(audioChunksRef.current, { type: mimeType })
        const audio = await blobToBase64(blob)
        appendTranscript('user', 'Audio answer sent to the backend.')
        wsRef.current?.send(JSON.stringify({ type: 'audio_message', audio, mimeType }))
        stream.getTracks().forEach((track) => track.stop())
        setIsRecording(false)
      }

      recorder.start()
      setIsRecording(true)
    } catch (recordError) {
      setError(getApiErrorMessage(recordError))
    }
  }

  const handleCodeSubmit = () => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      setError('Start a technical interview first.')
      return
    }

    wsRef.current.send(
      JSON.stringify({
        type: 'code_submit',
        problemIndex: 0,
        code,
        language: 'javascript',
      }),
    )
    appendTranscript('user', 'Code submitted to the technical interview backend.')
  }

  const handleSubmitFinalDecision = async () => {
    if (!selectedApplicationId || !selectedJobId || !phase1Evaluation || !phase2Evaluation || !phase3Evaluation) {
      setError('Application, job, and all three phase evaluations are required.')
      return
    }

    setIsSubmittingDecision(true)
    setError(null)

    try {
      const response = await apiClient.post('/hiring/final-decision', {
        applicationId: selectedApplicationId,
        jobPostingId: selectedJobId,
        phase1Evaluation,
        phase2Evaluation,
        phase3Evaluation,
      })

      const decision = extractApiData<FinalDecisionResult>(response.data)
      if (decision) {
        setFinalDecision(decision)
      }
    } catch (decisionError) {
      setError(getApiErrorMessage(decisionError))
    } finally {
      setIsSubmittingDecision(false)
    }
  }

  if (!isReady || isLoading) {
    return <LoadingState className="page-loader" label="Loading interview workspace" />
  }

  return (
    <div className="min-h-screen bg-[#101622] text-slate-50">
      <AuthenticatedNavbar />

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-6 pb-10 pt-4">
        <section className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
          <Card className="rounded-[1.8rem] border-slate-800 bg-[#161f2e] text-white">
            <CardHeader>
              <CardTitle className="text-2xl font-bold tracking-[-0.04em]">Interview control</CardTitle>
              <CardDescription className="text-slate-300">
                Select a job and run the backend voice-chat phases.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {error ? (
                <Alert variant="destructive">
                  <AlertTitle>Interview error</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              ) : null}

              <div className="space-y-2">
                <label className="text-sm font-semibold text-white" htmlFor="job-select">
                  Job posting
                </label>
                <select
                  className="h-12 w-full rounded-2xl border border-slate-700 bg-[#101622] px-4 text-sm text-white"
                  id="job-select"
                  value={selectedJobId}
                  onChange={(event) => setSelectedJobId(event.target.value)}
                >
                  <option value="">Choose a job posting</option>
                  {jobs.map((job) => (
                    <option key={job.id} value={job.id}>
                      {job.title} • {job.companyName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-white" htmlFor="application-select">
                  Application
                </label>
                <select
                  className="h-12 w-full rounded-2xl border border-slate-700 bg-[#101622] px-4 text-sm text-white"
                  id="application-select"
                  value={selectedApplicationId}
                  onChange={(event) => setSelectedApplicationId(event.target.value)}
                >
                  <option value="">Choose an application</option>
                  {applications
                    .filter((application) => !selectedJobId || application.jobPostingId === selectedJobId)
                    .map((application) => (
                      <option key={application.id} value={application.id}>
                        {application.id} • {application.status}
                      </option>
                    ))}
                </select>
              </div>

              <div className="grid gap-3">
                <Button disabled={!selectedApplicationId || interviewAlreadyStarted} onClick={() => void startMode('intro')} variant="outline">
                  Start intro phase
                </Button>
                <Button disabled={!selectedApplicationId || interviewAlreadyStarted} onClick={() => void startMode('technical')} variant="outline">
                  Start technical phase
                </Button>
                <Button disabled={!selectedApplicationId || interviewAlreadyStarted} onClick={() => void startMode('jobFit')} variant="outline">
                  Start job-fit phase
                </Button>
              </div>

              <div className="rounded-2xl border border-slate-700 bg-[#101622] p-4 text-sm text-slate-300">
                {!selectedApplicationId
                  ? 'Select an application to unlock interview start.'
                  : interviewAlreadyStarted
                    ? `Interview already started for this application on ${new Date(startedInterviews[selectedApplicationId]).toLocaleString()}.`
                    : 'This application has not started an interview yet. You can start one now.'}
              </div>

              <div className="grid gap-3">
                <Button onClick={() => void handleRecordToggle()}>
                  {isRecording ? <MicOff data-icon="inline-start" /> : <Mic data-icon="inline-start" />}
                  {isRecording ? 'Stop and send audio' : 'Record answer'}
                </Button>
                {activeMode === 'technical' ? (
                  <Button onClick={handleCodeSubmit} variant="outline">
                    <Send data-icon="inline-start" />
                    Submit technical code
                  </Button>
                ) : null}
                <Button disabled={isSubmittingDecision} onClick={() => void handleSubmitFinalDecision()}>
                  {isSubmittingDecision ? 'Submitting decision…' : 'Submit final hiring decision'}
                </Button>
              </div>

              <div className="rounded-2xl border border-slate-700 bg-[#101622] p-4 text-sm text-slate-300">
                <p>Connection: {connectionStatus}</p>
                <p>Session: {sessionId || 'Not started'}</p>
                <p>Mode: {activeMode || 'Idle'}</p>
              </div>

              <div className="space-y-3">
                <EvaluationBadge label="Intro" value={phase1Evaluation?.hiringRecommendation} />
                <EvaluationBadge label="Technical" value={phase2Evaluation?.hiringRecommendation} />
                <EvaluationBadge label="Job fit" value={phase3Evaluation?.hiringRecommendation} />
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6">
            <Card className="rounded-[1.8rem] border-slate-800 bg-[#161f2e] text-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-2xl font-bold tracking-[-0.04em]">
                  <BriefcaseBusiness className="text-blue-400" />
                  Active interview context
                </CardTitle>
                <CardDescription className="text-slate-300">
                  The frontend uses `/voice-chat/job-postings`, the WebSocket contract, and
                  `/hiring/final-decision`.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {selectedJob ? (
                  <div className="rounded-2xl border border-slate-700 bg-[#101622] p-5">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-2xl font-bold">{selectedJob.title}</h2>
                      <Badge>{selectedJob.roleLevel}</Badge>
                    </div>
                    <p className="mt-2 text-slate-300">
                      {selectedJob.companyName} • {selectedJob.industry}
                    </p>
                  </div>
                ) : (
                  <Alert>
                    <AlertTitle>No job selected</AlertTitle>
                    <AlertDescription>Pick a job posting before starting an interview phase.</AlertDescription>
                  </Alert>
                )}

                {currentProblem ? (
                  <div className="rounded-2xl border border-slate-700 bg-[#101622] p-5">
                    <div className="flex items-center gap-3">
                      <SquareTerminal className="text-yellow-400" />
                      <div>
                        <p className="font-semibold text-white">{currentProblem.title}</p>
                        <p className="text-sm text-slate-400">{currentProblem.difficulty}</p>
                      </div>
                    </div>
                    <p className="mt-4 text-sm leading-7 text-slate-300">{currentProblem.description}</p>
                  </div>
                ) : null}

                <div className="overflow-hidden rounded-2xl border border-slate-800">
                  <div className="flex items-center justify-between border-b border-slate-800 bg-[#131b29] px-4 py-3">
                    <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-400">
                      Technical editor
                    </p>
                    <Button className="rounded-xl" onClick={() => setCode(currentProblem?.starterCode || defaultCode)} variant="outline">
                      <RefreshCcw data-icon="inline-start" />
                      Reset code
                    </Button>
                  </div>
                  <div className="bg-[#0d1117] p-4">
                    <Textarea
                      className="min-h-[320px] border-slate-700 bg-[#0d1117] font-mono text-sm text-slate-100"
                      onChange={(event) => setCode(event.target.value)}
                      value={code}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-[1.8rem] border-slate-800 bg-[#161f2e] text-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-2xl font-bold tracking-[-0.04em]">
                  <Bot className="text-blue-400" />
                  Live transcript
                </CardTitle>
                <CardDescription className="text-slate-300">
                  Real `response_text`, system events, and send acknowledgements.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {transcript.length ? (
                  transcript.map((entry) => (
                    <div key={entry.id} className="rounded-2xl border border-slate-700 bg-[#101622] p-4">
                      <div className="mb-2 flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-slate-400">
                        {entry.kind === 'ai' ? <Sparkles className="size-3.5" /> : null}
                        {entry.kind}
                      </div>
                      <p className="text-sm leading-7 text-slate-200">{entry.text}</p>
                    </div>
                  ))
                ) : (
                  <LoadingState className="justify-start text-slate-300" label="No transcript yet" />
                )}
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      <Dialog
        description="This response came from the backend hiring decision service."
        footer={<Button onClick={() => setFinalDecision(null)}>Close</Button>}
        onClose={() => setFinalDecision(null)}
        open={finalDecision !== null}
        title="Final hiring decision"
      >
        {finalDecision ? (
          <div className="space-y-4 text-sm leading-7 text-slate-600">
            <p>
              Decision: <strong>{finalDecision.decision}</strong>
            </p>
            <p>
              Overall score: <strong>{finalDecision.overallScore}</strong>
            </p>
            <p>{finalDecision.summary}</p>
          </div>
        ) : null}
      </Dialog>
    </div>
  )
}

function EvaluationBadge({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-slate-700 bg-[#101622] px-4 py-3 text-sm">
      <span>{label}</span>
      <Badge variant="outline">{value || 'Pending'}</Badge>
    </div>
  )
}
