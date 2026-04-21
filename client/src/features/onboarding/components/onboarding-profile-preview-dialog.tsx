import { useEffect, useMemo, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import type { ApplicantProfile } from '@/features/auth/types'

interface OnboardingProfilePreviewDialogProps {
  error?: string | null
  isSaving?: boolean
  onClose: () => void
  onSave: (profile: ApplicantProfile) => Promise<void>
  open: boolean
  profile: ApplicantProfile | null
  sourceLabel: string
}

type DraftProfile = {
  basicInfo: Omit<NonNullable<ApplicantProfile['basicInfo']>, 'email' | 'fullName' | 'links'> & {
    email: string
    fullName: string
    links: NonNullable<NonNullable<ApplicantProfile['basicInfo']>['links']>
  }
  certifications: NonNullable<ApplicantProfile['certifications']>
  education: NonNullable<ApplicantProfile['education']>
  projects: NonNullable<ApplicantProfile['projects']>
  skills: {
    soft: NonNullable<NonNullable<ApplicantProfile['skills']>['soft']>
    technical: NonNullable<NonNullable<ApplicantProfile['skills']>['technical']>
  }
  targetJob: NonNullable<ApplicantProfile['targetJob']> & {
    desiredJobTitles: NonNullable<NonNullable<ApplicantProfile['targetJob']>['desiredJobTitles']>
  }
  workExperience: NonNullable<ApplicantProfile['workExperience']>
}

const WORK_SETUP_OPTIONS = ['Remote', 'On-site', 'Hybrid'] as const
const EMPLOYMENT_TYPE_OPTIONS = ['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship'] as const
const TECHNICAL_LEVEL_OPTIONS = ['Beginner', 'Intermediate', 'Advanced'] as const

const cloneProfile = (profile: ApplicantProfile | null): DraftProfile => ({
  basicInfo: {
    email: profile?.basicInfo?.email ?? '',
    fullName: profile?.basicInfo?.fullName ?? '',
    links: {
      github: profile?.basicInfo?.links?.github ?? '',
      linkedin: profile?.basicInfo?.links?.linkedin ?? '',
      portfolio: profile?.basicInfo?.links?.portfolio ?? '',
    },
    location: profile?.basicInfo?.location ?? '',
    phone: profile?.basicInfo?.phone ?? '',
  },
  certifications: (profile?.certifications ?? []).map((item) => ({ ...item })),
  education: (profile?.education ?? []).map((item) => ({
    ...item,
    honorsOrAwards: [...(item.honorsOrAwards ?? [])],
  })),
  projects: (profile?.projects ?? []).map((item) => ({ ...item, technologiesUsed: [...(item.technologiesUsed ?? [])] })),
  skills: {
    soft: (profile?.skills?.soft ?? []).map((item) => ({ ...item })),
    technical: (profile?.skills?.technical ?? []).map((item) => ({ ...item })),
  },
  targetJob: {
    desiredJobTitles: [...(profile?.targetJob?.desiredJobTitles ?? [])],
    employmentType: profile?.targetJob?.employmentType,
    preferredWorkSetup: profile?.targetJob?.preferredWorkSetup,
  },
  workExperience: (profile?.workExperience ?? []).map((item) => ({
    ...item,
    responsibilities: [...(item.responsibilities ?? [])],
    toolsAndTechnologiesUsed: [...(item.toolsAndTechnologiesUsed ?? [])],
  })),
})

const toOptionalString = (value?: string) => {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

const toSafeOptionalUrl = (value?: string) => {
  const trimmed = value?.trim()
  if (!trimmed) {
    return undefined
  }

  try {
    return new URL(trimmed).toString()
  } catch {
    try {
      return new URL(`https://${trimmed}`).toString()
    } catch {
      return undefined
    }
  }
}

const splitList = (value: string) =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)

const sanitizeProfileForRequest = (profile: DraftProfile): ApplicantProfile => ({
  basicInfo: {
    email: profile.basicInfo.email.trim(),
    fullName: profile.basicInfo.fullName.trim(),
    links: {
      github: toSafeOptionalUrl(profile.basicInfo.links?.github),
      linkedin: toSafeOptionalUrl(profile.basicInfo.links?.linkedin),
      portfolio: toSafeOptionalUrl(profile.basicInfo.links?.portfolio),
    },
    location: toOptionalString(profile.basicInfo.location),
    phone: toOptionalString(profile.basicInfo.phone),
  },
  certifications: (profile.certifications ?? [])
    .map((item) => ({
      dateObtained: toOptionalString(item.dateObtained),
      expiryDate: toOptionalString(item.expiryDate),
      issuingOrganization: toOptionalString(item.issuingOrganization),
      name: item.name.trim(),
    }))
    .filter((item) => item.name),
  education: (profile.education ?? [])
    .map((item) => ({
      degree: item.degree.trim(),
      honorsOrAwards: (item.honorsOrAwards ?? []).map((entry) => entry.trim()).filter(Boolean),
      schoolName: item.schoolName.trim(),
      yearGraduated: toOptionalString(item.yearGraduated),
    }))
    .filter((item) => item.degree && item.schoolName),
  projects: (profile.projects ?? [])
    .map((item) => ({
      description: item.description.trim(),
      link: toSafeOptionalUrl(item.link),
      projectTitle: item.projectTitle.trim(),
      role: toOptionalString(item.role),
      technologiesUsed: (item.technologiesUsed ?? []).map((entry) => entry.trim()).filter(Boolean),
    }))
    .filter((item) => item.projectTitle && item.description),
  skills: {
    soft: (profile.skills?.soft ?? [])
      .map((item) => ({
        name: item.name.trim(),
        rating: item.rating,
      }))
      .filter((item) => item.name),
    technical: (profile.skills?.technical ?? [])
      .map((item) => ({
        name: item.name.trim(),
        proficiencyLevel: item.proficiencyLevel ?? 'Intermediate',
        yearsOfExperience: item.yearsOfExperience,
      }))
      .filter((item) => item.name),
  },
  targetJob: {
    desiredJobTitles: (profile.targetJob?.desiredJobTitles ?? []).map((item) => item.trim()).filter(Boolean),
    employmentType: profile.targetJob?.employmentType,
    preferredWorkSetup: profile.targetJob?.preferredWorkSetup,
  },
  workExperience: (profile.workExperience ?? [])
    .map((item) => ({
      companyName: item.companyName.trim(),
      endDate: toOptionalString(item.endDate),
      jobTitle: item.jobTitle.trim(),
      responsibilities: (item.responsibilities ?? []).map((entry) => entry.trim()).filter(Boolean),
      startDate: item.startDate.trim(),
      toolsAndTechnologiesUsed: (item.toolsAndTechnologiesUsed ?? []).map((entry) => entry.trim()).filter(Boolean),
    }))
    .filter((item) => item.jobTitle && item.companyName && item.startDate),
})

export function OnboardingProfilePreviewDialog({
  error,
  isSaving,
  onClose,
  onSave,
  open,
  profile,
  sourceLabel,
}: OnboardingProfilePreviewDialogProps) {
  const [draftProfile, setDraftProfile] = useState<DraftProfile>(cloneProfile(profile))

  useEffect(() => {
    if (!open) {
      return
    }

    setDraftProfile(cloneProfile(profile))
  }, [open, profile])

  const isSaveDisabled = useMemo(
    () => !draftProfile.basicInfo.fullName.trim() || !draftProfile.basicInfo.email.trim() || isSaving,
    [draftProfile.basicInfo.email, draftProfile.basicInfo.fullName, isSaving],
  )

  const updateBasicInfo = (field: 'fullName' | 'email' | 'phone' | 'location', value: string) => {
    setDraftProfile((current) => ({
      ...current,
      basicInfo: {
        ...current.basicInfo,
        [field]: value,
      },
    }))
  }

  const updateLink = (field: 'linkedin' | 'github' | 'portfolio', value: string) => {
    setDraftProfile((current) => ({
      ...current,
      basicInfo: {
        ...current.basicInfo,
        links: {
          ...current.basicInfo.links,
          [field]: value,
        },
      },
    }))
  }

  const updateTechnicalSkill = (index: number, field: 'name' | 'proficiencyLevel' | 'yearsOfExperience', value: string) => {
    setDraftProfile((current) => ({
      ...current,
      skills: {
        ...current.skills,
        technical: current.skills.technical?.map((item, itemIndex) =>
          itemIndex === index
            ? {
                ...item,
                [field]:
                  field === 'yearsOfExperience'
                    ? value === ''
                      ? undefined
                      : Number(value)
                    : value,
              }
            : item,
        ) ?? [],
      },
    }))
  }

  const updateSoftSkill = (index: number, field: 'name' | 'rating', value: string) => {
    setDraftProfile((current) => ({
      ...current,
      skills: {
        ...current.skills,
        soft: current.skills.soft?.map((item, itemIndex) =>
          itemIndex === index
            ? {
                ...item,
                [field]:
                  field === 'rating'
                    ? value === ''
                      ? undefined
                      : Number(value)
                    : value,
              }
            : item,
        ) ?? [],
      },
    }))
  }

  const updateCertification = (index: number, field: 'name' | 'issuingOrganization' | 'dateObtained' | 'expiryDate', value: string) => {
    setDraftProfile((current) => ({
      ...current,
      certifications: current.certifications?.map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,
              [field]: value,
            }
          : item,
      ) ?? [],
    }))
  }

  const updateEducation = (index: number, field: 'degree' | 'schoolName' | 'yearGraduated' | 'honorsOrAwards', value: string) => {
    setDraftProfile((current) => ({
      ...current,
      education: current.education?.map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,
              [field]: field === 'honorsOrAwards' ? splitList(value) : value,
            }
          : item,
      ) ?? [],
    }))
  }

  const updateProject = (
    index: number,
    field: 'projectTitle' | 'description' | 'role' | 'link' | 'technologiesUsed',
    value: string,
  ) => {
    setDraftProfile((current) => ({
      ...current,
      projects: current.projects?.map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,
              [field]: field === 'technologiesUsed' ? splitList(value) : value,
            }
          : item,
      ) ?? [],
    }))
  }

  const updateWorkExperience = (
    index: number,
    field: 'jobTitle' | 'companyName' | 'startDate' | 'endDate' | 'responsibilities' | 'toolsAndTechnologiesUsed',
    value: string,
  ) => {
    setDraftProfile((current) => ({
      ...current,
      workExperience: current.workExperience?.map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,
              [field]:
                field === 'responsibilities' || field === 'toolsAndTechnologiesUsed'
                  ? splitList(value)
                  : value,
            }
          : item,
      ) ?? [],
    }))
  }

  const handleSave = async () => {
    await onSave(sanitizeProfileForRequest(draftProfile))
  }

  return (
    <Dialog
      className="max-h-[96vh] w-[min(96vw,1180px)] overflow-hidden"
      description={`Review the extracted profile from ${sourceLabel}. The preview keeps the original profile structure and only updates the fields you edit.`}
      footer={
        <div className="flex w-full flex-col gap-3 sm:flex-row sm:justify-end">
          <Button onClick={onClose} variant="outline">
            Close
          </Button>
          <Button disabled={isSaveDisabled} onClick={() => void handleSave()}>
            {isSaving ? 'Saving profile…' : 'Save profile and continue'}
          </Button>
        </div>
      }
      onClose={onClose}
      open={open}
      title="Preview applicant profile"
    >
      <div className="flex flex-col gap-5">
        {error ? (
          <Alert variant="destructive">
            <AlertTitle>Could not save profile</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_360px]">
          <div className="grid gap-5">
            <PreviewSection title="Basic Information">
              <div className="grid gap-3 md:grid-cols-2">
                <Input
                  placeholder="Full name"
                  value={draftProfile.basicInfo.fullName ?? ''}
                  onChange={(event) => updateBasicInfo('fullName', event.target.value)}
                />
                <Input
                  placeholder="Email"
                  value={draftProfile.basicInfo.email ?? ''}
                  onChange={(event) => updateBasicInfo('email', event.target.value)}
                />
                <Input
                  placeholder="Phone"
                  value={draftProfile.basicInfo.phone ?? ''}
                  onChange={(event) => updateBasicInfo('phone', event.target.value)}
                />
                <Input
                  placeholder="Location"
                  value={draftProfile.basicInfo.location ?? ''}
                  onChange={(event) => updateBasicInfo('location', event.target.value)}
                />
                <Input
                  placeholder="LinkedIn URL"
                  value={draftProfile.basicInfo.links?.linkedin ?? ''}
                  onChange={(event) => updateLink('linkedin', event.target.value)}
                />
                <Input
                  placeholder="GitHub URL"
                  value={draftProfile.basicInfo.links?.github ?? ''}
                  onChange={(event) => updateLink('github', event.target.value)}
                />
                <Input
                  className="md:col-span-2"
                  placeholder="Portfolio URL"
                  value={draftProfile.basicInfo.links?.portfolio ?? ''}
                  onChange={(event) => updateLink('portfolio', event.target.value)}
                />
              </div>
            </PreviewSection>

            <PreviewSection title="Target Role">
              <div className="grid gap-3">
                <Textarea
                  className="min-h-24"
                  placeholder="Desired job titles separated by commas"
                  value={(draftProfile.targetJob?.desiredJobTitles ?? []).join(', ')}
                  onChange={(event) =>
                    setDraftProfile((current) => ({
                      ...current,
                      targetJob: {
                        ...current.targetJob,
                        desiredJobTitles: splitList(event.target.value),
                      },
                    }))
                  }
                />
                <div className="grid gap-3 md:grid-cols-2">
                  <Select
                    onValueChange={(value) =>
                      setDraftProfile((current) => ({
                        ...current,
                        targetJob: {
                          ...current.targetJob,
                          preferredWorkSetup: value as ApplicantProfile['targetJob'] extends infer T
                            ? T extends { preferredWorkSetup?: infer U }
                              ? U
                              : never
                            : never,
                        },
                      }))
                    }
                    value={draftProfile.targetJob?.preferredWorkSetup ?? ''}
                  >
                    <SelectTrigger className="h-11 w-full">
                      <SelectValue placeholder="Preferred work setup" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {WORK_SETUP_OPTIONS.map((option) => (
                          <SelectItem key={option} value={option}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>

                  <Select
                    onValueChange={(value) =>
                      setDraftProfile((current) => ({
                        ...current,
                        targetJob: {
                          ...current.targetJob,
                          employmentType: value as ApplicantProfile['targetJob'] extends infer T
                            ? T extends { employmentType?: infer U }
                              ? U
                              : never
                            : never,
                        },
                      }))
                    }
                    value={draftProfile.targetJob?.employmentType ?? ''}
                  >
                    <SelectTrigger className="h-11 w-full">
                      <SelectValue placeholder="Employment type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {EMPLOYMENT_TYPE_OPTIONS.map((option) => (
                          <SelectItem key={option} value={option}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </PreviewSection>

            <PreviewSection
              title="Technical Skills"
              action={
                <Button
                  onClick={() =>
                    setDraftProfile((current) => ({
                      ...current,
                      skills: {
                        ...current.skills,
                        technical: [
                          ...(current.skills.technical ?? []),
                          { name: '', proficiencyLevel: 'Intermediate', yearsOfExperience: 0 },
                        ],
                      },
                    }))
                  }
                  size="sm"
                  variant="outline"
                >
                  <Plus data-icon="inline-start" />
                  Add skill
                </Button>
              }
            >
              <div className="grid gap-3">
                {(draftProfile.skills.technical ?? []).map((item, index) => (
                  <EditorRow
                    key={`technical-${index}`}
                    onRemove={() =>
                      setDraftProfile((current) => ({
                        ...current,
                        skills: {
                          ...current.skills,
                          technical: (current.skills.technical ?? []).filter((_, itemIndex) => itemIndex !== index),
                        },
                      }))
                    }
                  >
                    <Input
                      placeholder="Skill name"
                      value={item.name}
                      onChange={(event) => updateTechnicalSkill(index, 'name', event.target.value)}
                    />
                    <Select
                      onValueChange={(value) => updateTechnicalSkill(index, 'proficiencyLevel', value)}
                      value={item.proficiencyLevel ?? 'Intermediate'}
                    >
                      <SelectTrigger className="h-11 w-full">
                        <SelectValue placeholder="Level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {TECHNICAL_LEVEL_OPTIONS.map((option) => (
                            <SelectItem key={option} value={option}>
                              {option}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <Input
                      placeholder="Years"
                      type="number"
                      value={item.yearsOfExperience ?? ''}
                      onChange={(event) => updateTechnicalSkill(index, 'yearsOfExperience', event.target.value)}
                    />
                  </EditorRow>
                ))}
              </div>
            </PreviewSection>

            <PreviewSection
              title="Soft Skills"
              action={
                <Button
                  onClick={() =>
                    setDraftProfile((current) => ({
                      ...current,
                      skills: {
                        ...current.skills,
                        soft: [...(current.skills.soft ?? []), { name: '', rating: 3 }],
                      },
                    }))
                  }
                  size="sm"
                  variant="outline"
                >
                  <Plus data-icon="inline-start" />
                  Add skill
                </Button>
              }
            >
              <div className="grid gap-3">
                {(draftProfile.skills.soft ?? []).map((item, index) => (
                  <EditorRow
                    key={`soft-${index}`}
                    onRemove={() =>
                      setDraftProfile((current) => ({
                        ...current,
                        skills: {
                          ...current.skills,
                          soft: (current.skills.soft ?? []).filter((_, itemIndex) => itemIndex !== index),
                        },
                      }))
                    }
                  >
                    <Input
                      placeholder="Skill name"
                      value={item.name}
                      onChange={(event) => updateSoftSkill(index, 'name', event.target.value)}
                    />
                    <Input
                      placeholder="Rating"
                      type="number"
                      value={item.rating ?? ''}
                      onChange={(event) => updateSoftSkill(index, 'rating', event.target.value)}
                    />
                  </EditorRow>
                ))}
              </div>
            </PreviewSection>

            <PreviewSection
              title="Work Experience"
              action={
                <Button
                  onClick={() =>
                    setDraftProfile((current) => ({
                      ...current,
                      workExperience: [
                        ...(current.workExperience ?? []),
                        {
                          companyName: '',
                          jobTitle: '',
                          responsibilities: [],
                          startDate: '',
                          toolsAndTechnologiesUsed: [],
                        },
                      ],
                    }))
                  }
                  size="sm"
                  variant="outline"
                >
                  <Plus data-icon="inline-start" />
                  Add role
                </Button>
              }
            >
              <div className="grid gap-4">
                {(draftProfile.workExperience ?? []).map((item, index) => (
                  <NestedEditorCard
                    key={`work-${index}`}
                    onRemove={() =>
                      setDraftProfile((current) => ({
                        ...current,
                        workExperience: (current.workExperience ?? []).filter((_, itemIndex) => itemIndex !== index),
                      }))
                    }
                    title={item.jobTitle || `Role ${index + 1}`}
                  >
                    <div className="grid gap-3 md:grid-cols-2">
                      <Input
                        placeholder="Job title"
                        value={item.jobTitle}
                        onChange={(event) => updateWorkExperience(index, 'jobTitle', event.target.value)}
                      />
                      <Input
                        placeholder="Company"
                        value={item.companyName}
                        onChange={(event) => updateWorkExperience(index, 'companyName', event.target.value)}
                      />
                      <Input
                        placeholder="Start date"
                        value={item.startDate}
                        onChange={(event) => updateWorkExperience(index, 'startDate', event.target.value)}
                      />
                      <Input
                        placeholder="End date"
                        value={item.endDate ?? ''}
                        onChange={(event) => updateWorkExperience(index, 'endDate', event.target.value)}
                      />
                    </div>
                    <Textarea
                      className="min-h-24"
                      placeholder="Responsibilities separated by commas"
                      value={(item.responsibilities ?? []).join(', ')}
                      onChange={(event) => updateWorkExperience(index, 'responsibilities', event.target.value)}
                    />
                    <Textarea
                      className="min-h-20"
                      placeholder="Tools and technologies separated by commas"
                      value={(item.toolsAndTechnologiesUsed ?? []).join(', ')}
                      onChange={(event) =>
                        updateWorkExperience(index, 'toolsAndTechnologiesUsed', event.target.value)
                      }
                    />
                  </NestedEditorCard>
                ))}
              </div>
            </PreviewSection>
          </div>

          <div className="grid gap-5">
            <PreviewSection
              title="Certifications"
              action={
                <Button
                  onClick={() =>
                    setDraftProfile((current) => ({
                      ...current,
                      certifications: [...(current.certifications ?? []), { name: '' }],
                    }))
                  }
                  size="sm"
                  variant="outline"
                >
                  <Plus data-icon="inline-start" />
                  Add certification
                </Button>
              }
            >
              <div className="grid gap-3">
                {(draftProfile.certifications ?? []).map((item, index) => (
                  <NestedEditorCard
                    key={`cert-${index}`}
                    onRemove={() =>
                      setDraftProfile((current) => ({
                        ...current,
                        certifications: (current.certifications ?? []).filter((_, itemIndex) => itemIndex !== index),
                      }))
                    }
                    title={item.name || `Certification ${index + 1}`}
                  >
                    <Input
                      placeholder="Certification name"
                      value={item.name}
                      onChange={(event) => updateCertification(index, 'name', event.target.value)}
                    />
                    <Input
                      placeholder="Issuer"
                      value={item.issuingOrganization ?? ''}
                      onChange={(event) => updateCertification(index, 'issuingOrganization', event.target.value)}
                    />
                    <div className="grid gap-3 md:grid-cols-2">
                      <Input
                        placeholder="Date obtained"
                        value={item.dateObtained ?? ''}
                        onChange={(event) => updateCertification(index, 'dateObtained', event.target.value)}
                      />
                      <Input
                        placeholder="Expiry date"
                        value={item.expiryDate ?? ''}
                        onChange={(event) => updateCertification(index, 'expiryDate', event.target.value)}
                      />
                    </div>
                  </NestedEditorCard>
                ))}
              </div>
            </PreviewSection>

            <PreviewSection
              title="Education"
              action={
                <Button
                  onClick={() =>
                    setDraftProfile((current) => ({
                      ...current,
                      education: [...(current.education ?? []), { degree: '', honorsOrAwards: [], schoolName: '' }],
                    }))
                  }
                  size="sm"
                  variant="outline"
                >
                  <Plus data-icon="inline-start" />
                  Add education
                </Button>
              }
            >
              <div className="grid gap-3">
                {(draftProfile.education ?? []).map((item, index) => (
                  <NestedEditorCard
                    key={`education-${index}`}
                    onRemove={() =>
                      setDraftProfile((current) => ({
                        ...current,
                        education: (current.education ?? []).filter((_, itemIndex) => itemIndex !== index),
                      }))
                    }
                    title={item.degree || `Education ${index + 1}`}
                  >
                    <Input
                      placeholder="Degree"
                      value={item.degree}
                      onChange={(event) => updateEducation(index, 'degree', event.target.value)}
                    />
                    <Input
                      placeholder="School"
                      value={item.schoolName}
                      onChange={(event) => updateEducation(index, 'schoolName', event.target.value)}
                    />
                    <Input
                      placeholder="Year graduated"
                      value={item.yearGraduated ?? ''}
                      onChange={(event) => updateEducation(index, 'yearGraduated', event.target.value)}
                    />
                    <Textarea
                      className="min-h-20"
                      placeholder="Honors or awards separated by commas"
                      value={(item.honorsOrAwards ?? []).join(', ')}
                      onChange={(event) => updateEducation(index, 'honorsOrAwards', event.target.value)}
                    />
                  </NestedEditorCard>
                ))}
              </div>
            </PreviewSection>

            <PreviewSection
              title="Projects"
              action={
                <Button
                  onClick={() =>
                    setDraftProfile((current) => ({
                      ...current,
                      projects: [
                        ...(current.projects ?? []),
                        { description: '', projectTitle: '', technologiesUsed: [] },
                      ],
                    }))
                  }
                  size="sm"
                  variant="outline"
                >
                  <Plus data-icon="inline-start" />
                  Add project
                </Button>
              }
            >
              <div className="grid gap-3">
                {(draftProfile.projects ?? []).map((item, index) => (
                  <NestedEditorCard
                    key={`project-${index}`}
                    onRemove={() =>
                      setDraftProfile((current) => ({
                        ...current,
                        projects: (current.projects ?? []).filter((_, itemIndex) => itemIndex !== index),
                      }))
                    }
                    title={item.projectTitle || `Project ${index + 1}`}
                  >
                    <Input
                      placeholder="Project title"
                      value={item.projectTitle}
                      onChange={(event) => updateProject(index, 'projectTitle', event.target.value)}
                    />
                    <Textarea
                      className="min-h-24"
                      placeholder="Project description"
                      value={item.description}
                      onChange={(event) => updateProject(index, 'description', event.target.value)}
                    />
                    <Input
                      placeholder="Role"
                      value={item.role ?? ''}
                      onChange={(event) => updateProject(index, 'role', event.target.value)}
                    />
                    <Input
                      placeholder="Project link"
                      value={item.link ?? ''}
                      onChange={(event) => updateProject(index, 'link', event.target.value)}
                    />
                    <Textarea
                      className="min-h-20"
                      placeholder="Technologies separated by commas"
                      value={(item.technologiesUsed ?? []).join(', ')}
                      onChange={(event) => updateProject(index, 'technologiesUsed', event.target.value)}
                    />
                  </NestedEditorCard>
                ))}
              </div>
            </PreviewSection>

          </div>
        </div>
      </div>
    </Dialog>
  )
}

function PreviewSection({
  action,
  children,
  title,
}: {
  action?: React.ReactNode
  children: React.ReactNode
  title: string
}) {
  return (
    <Card className="rounded-[1.5rem] border-slate-200 bg-slate-50/80 shadow-none">
      <CardHeader className="flex flex-row items-center justify-between gap-3 pb-3">
        <CardTitle className="text-lg font-bold tracking-[-0.03em] text-slate-950">{title}</CardTitle>
        {action}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

function EditorRow({
  children,
  onRemove,
}: {
  children: React.ReactNode
  onRemove: () => void
}) {
  return (
    <div className="grid gap-3 rounded-[1.2rem] border border-slate-200 bg-white p-4 md:grid-cols-[minmax(0,1fr)_200px_120px_auto]">
      {children}
      <Button className="h-11" onClick={onRemove} size="icon" type="button" variant="outline">
        <Trash2 />
      </Button>
    </div>
  )
}

function NestedEditorCard({
  children,
  onRemove,
  title,
}: {
  children: React.ReactNode
  onRemove: () => void
  title: string
}) {
  return (
    <Card className="rounded-[1.2rem] border-slate-200 bg-white shadow-none">
      <CardHeader className="flex flex-row items-center justify-between gap-3 pb-3">
        <div className="flex items-center gap-2">
          <CardTitle className="text-sm font-semibold text-slate-950">{title}</CardTitle>
          <Badge variant="outline">Profile item</Badge>
        </div>
        <Button onClick={onRemove} size="icon" type="button" variant="outline">
          <Trash2 />
        </Button>
      </CardHeader>
      <CardContent className="grid gap-3">{children}</CardContent>
    </Card>
  )
}
