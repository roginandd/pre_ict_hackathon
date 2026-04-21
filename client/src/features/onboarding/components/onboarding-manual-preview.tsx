import { FileText } from 'lucide-react'

import type { ManualFormData } from '@/features/onboarding/lib/onboarding-manual-content'

interface OnboardingManualPreviewProps {
  data: ManualFormData
}

export function OnboardingManualPreview({ data }: OnboardingManualPreviewProps) {
  const previewText = data.resumeText.trim()

  return (
    <div className="lg:sticky lg:top-24">
      <div className="rounded-[1.8rem] border border-slate-200/80 bg-white/90 p-4 shadow-[0_28px_70px_-42px_rgba(15,23,42,0.18)] backdrop-blur-xl md:p-5">
        <div className="mb-4 flex items-center justify-between px-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
              Live preview
            </p>
            <p className="mt-1 text-sm text-slate-500">Your pasted resume text appears here.</p>
          </div>
          <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">
            Text
          </div>
        </div>

        <div className="aspect-[0.74] overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
          {previewText ? (
            <div className="h-full overflow-y-auto whitespace-pre-wrap text-sm leading-7 text-slate-700">
              {previewText}
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center rounded-[1.25rem] border border-dashed border-slate-200 bg-slate-50/70 px-6 text-center">
              <div className="rounded-2xl bg-blue-50 p-4 text-blue-600">
                <FileText className="size-7" />
              </div>
              <p className="mt-4 text-lg font-semibold tracking-[-0.03em] text-slate-900">
                Resume preview will appear here
              </p>
              <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">
                Paste your resume content on the left. This panel lets you check the raw text before
                continuing.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
