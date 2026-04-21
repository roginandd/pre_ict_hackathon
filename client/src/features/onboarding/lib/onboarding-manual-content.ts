export interface ManualFormData {
  resumeText: string
}

export interface ManualStep {
  description: string
  id: 'resume-paste'
  title: string
}

export const initialManualFormData: ManualFormData = {
  resumeText: '',
}

export const manualSteps: ManualStep[] = [
  {
    description:
      'Paste the contents of your resume below and continue directly to your home page.',
    id: 'resume-paste',
    title: 'Paste your resume',
  },
]

export function getManualCompletionScore(data: ManualFormData) {
  const length = data.resumeText.trim().length

  if (length === 0) {
    return 10
  }

  if (length >= 1200) {
    return 100
  }

  return Math.max(10, Math.round((length / 1200) * 100))
}
