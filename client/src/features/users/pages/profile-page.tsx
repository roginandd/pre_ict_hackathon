import {
  BriefcaseBusiness,
  FolderKanban,
  GraduationCap,
  Link as LinkIcon,
  Mail,
  MapPin,
  Sparkles,
  UserRound,
} from 'lucide-react'
import { useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'

import { AuthenticatedNavbar } from '@/components/shared/authenticated-navbar'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { LoadingState } from '@/components/ui/loading-state'
import { useAuth } from '@/features/auth/auth-context'
import { APP_ROUTES } from '@/lib/constants'

type ApplicantProfile = {
  basicInfo?: {
    fullName?: string
    email?: string
    phone?: string
    location?: string
    links?: {
      linkedin?: string
      portfolio?: string
      github?: string
    }
  }
  targetJob?: {
    desiredJobTitles?: string[]
    preferredWorkSetup?: string
    employmentType?: string
  }
  skills?: {
    technical?: Array<{ name: string; proficiencyLevel?: string; yearsOfExperience?: number }>
    soft?: Array<{ name: string; rating?: number }>
  }
  certifications?: Array<{
    name: string
    issuingOrganization?: string
    dateObtained?: string
    expiryDate?: string
  }>
  workExperience?: Array<{
    jobTitle: string
    companyName: string
    startDate: string
    endDate?: string
    responsibilities: string[]
    toolsAndTechnologiesUsed: string[]
  }>
  education?: Array<{
    degree: string
    schoolName: string
    yearGraduated?: string
    honorsOrAwards?: string[]
  }>
  projects?: Array<{
    projectTitle: string
    description: string
    technologiesUsed: string[]
    role?: string
    link?: string
  }>
}

export function ProfilePage() {
  const { isAuthenticated, isReady, user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!isReady) {
      return
    }

    if (!isAuthenticated) {
      navigate(APP_ROUTES.login, { replace: true })
    }
  }, [isAuthenticated, isReady, navigate])

  const profile = useMemo(() => (user?.applicantProfile as ApplicantProfile | undefined) ?? undefined, [user])

  if (!isReady) {
    return <LoadingState className="page-loader" label="Loading profile" />
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f8fbff_0%,#eef4ff_45%,#f7faff_100%)]">
      <AuthenticatedNavbar />

      <main className="relative overflow-x-hidden px-6 pb-10 pt-3 md:px-8 lg:px-10">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(circle_at_top,#dce8ff_0%,rgba(220,232,255,0.35)_42%,transparent_76%)]" />
        <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-8">
          <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
            <Card className="rounded-[2rem] border-white/70 bg-white/92 shadow-[0_24px_70px_-44px_rgba(37,99,235,0.24)] backdrop-blur">
              <CardContent className="flex flex-col gap-6 p-8 md:flex-row md:items-end md:justify-between">
                <div className="flex items-start gap-5">
                  <div className="flex size-20 items-center justify-center rounded-[1.8rem] bg-linear-to-br from-slate-950 via-blue-700 to-cyan-400 text-white shadow-lg">
                    <UserRound className="size-9" />
                  </div>
                  <div className="space-y-2">
                    <Badge className="rounded-full bg-blue-50 px-4 py-1.5 text-[0.72rem] font-bold uppercase tracking-[0.18em] text-blue-700">
                      Applicant profile
                    </Badge>
                    <h1 className="text-4xl font-black tracking-[-0.05em] text-slate-950 md:text-5xl">
                      {profile?.basicInfo?.fullName || user.displayName || 'Your profile'}
                    </h1>
                    <p className="max-w-2xl text-sm leading-7 text-slate-600">
                      Keep your profile current so your applications, interviews, and roadmap stay aligned with the roles you want.
                    </p>
                    <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
                      <InlineMeta icon={Mail} text={profile?.basicInfo?.email || user.email} />
                      <InlineMeta icon={MapPin} text={profile?.basicInfo?.location || 'Location not specified'} />
                    </div>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <StatCard
                    label="Technical Skills"
                    value={String(profile?.skills?.technical?.length ?? 0)}
                  />
                  <StatCard
                    label="Projects"
                    value={String(profile?.projects?.length ?? 0)}
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-[2rem] border-white/70 bg-white/92 shadow-[0_24px_70px_-44px_rgba(37,99,235,0.24)] backdrop-blur">
              <CardHeader className="p-8 pb-4">
                <CardTitle className="text-2xl font-black tracking-[-0.04em] text-slate-950">Target Role</CardTitle>
                <CardDescription className="text-sm leading-7 text-slate-500">
                  Your current role preferences and work setup.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 p-8 pt-2">
                <p className="text-lg font-semibold text-slate-950">
                  {profile?.targetJob?.desiredJobTitles?.length
                    ? profile.targetJob.desiredJobTitles.join(', ')
                    : 'No target job titles yet'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {profile?.targetJob?.preferredWorkSetup ? (
                    <Badge variant="outline">{profile.targetJob.preferredWorkSetup}</Badge>
                  ) : null}
                  {profile?.targetJob?.employmentType ? (
                    <Badge variant="outline">{profile.targetJob.employmentType}</Badge>
                  ) : null}
                </div>
                <div className="rounded-[1.4rem] border border-slate-200 bg-slate-50/80 p-4 text-sm leading-7 text-slate-600">
                  Update these preferences whenever your target role or preferred work arrangement changes.
                </div>
              </CardContent>
            </Card>
          </section>

          {!profile ? (
            <Alert>
              <AlertTitle>No applicant profile found</AlertTitle>
              <AlertDescription>
                Complete onboarding first so this page can render your applicant information.
              </AlertDescription>
            </Alert>
          ) : (
            <>
              <section className="grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(300px,0.95fr)]">
                <ProfileSection
                  icon={Sparkles}
                  title="Technical Skills"
                  description="Skills currently highlighted in your profile."
                >
                  <TagList
                    items={
                      profile.skills?.technical?.map((skill) =>
                        skill.yearsOfExperience
                          ? `${skill.name} • ${skill.proficiencyLevel || 'Level'} • ${skill.yearsOfExperience} yr`
                          : `${skill.name}${skill.proficiencyLevel ? ` • ${skill.proficiencyLevel}` : ''}`,
                      ) ?? []
                    }
                    emptyLabel="No technical skills added yet."
                  />
                </ProfileSection>

                <ProfileSection
                  icon={LinkIcon}
                  title="Links and Certifications"
                  description="Public links and certifications attached to your profile."
                >
                  <div className="space-y-4">
                    <LinkList
                      items={[
                        profile.basicInfo?.links?.linkedin,
                        profile.basicInfo?.links?.github,
                        profile.basicInfo?.links?.portfolio,
                      ].filter(Boolean) as string[]}
                    />
                    <DetailList
                      items={
                        profile.certifications?.map((certification) =>
                          certification.issuingOrganization
                            ? `${certification.name} — ${certification.issuingOrganization}`
                            : certification.name,
                        ) ?? []
                      }
                      emptyLabel="No certifications listed."
                    />
                  </div>
                </ProfileSection>
              </section>

              <section className="grid gap-6 xl:grid-cols-2">
                <ProfileSection
                  icon={BriefcaseBusiness}
                  title="Work Experience"
                  description="Relevant experience listed in your profile."
                >
                  <TimelineList
                    items={
                      profile.workExperience?.map((experience) => ({
                        title: `${experience.jobTitle} • ${experience.companyName}`,
                        subtitle: `${experience.startDate} — ${experience.endDate || 'Present'}`,
                        body:
                          experience.responsibilities.join(' ') ||
                          'No responsibilities recorded for this experience.',
                        tags: experience.toolsAndTechnologiesUsed,
                      })) ?? []
                    }
                    emptyLabel="No work experience listed."
                  />
                </ProfileSection>

                <ProfileSection
                  icon={FolderKanban}
                  title="Projects"
                  description="Projects that support your current applications."
                >
                  <TimelineList
                    items={
                      profile.projects?.map((project) => ({
                        title: project.projectTitle,
                        subtitle: project.role || 'Project work',
                        body: project.description,
                        tags: project.technologiesUsed,
                        link: project.link,
                      })) ?? []
                    }
                    emptyLabel="No projects listed."
                  />
                </ProfileSection>
              </section>

              <ProfileSection
                icon={GraduationCap}
                title="Education"
                description="Academic background included in your profile."
              >
                <TimelineList
                  items={
                    profile.education?.map((education) => ({
                      title: education.degree,
                      subtitle: `${education.schoolName}${education.yearGraduated ? ` • ${education.yearGraduated}` : ''}`,
                      body: education.honorsOrAwards?.join(', ') || 'No additional academic notes.',
                      tags: [],
                    })) ?? []
                  }
                  emptyLabel="No education listed."
                />
              </ProfileSection>
            </>
          )}
        </div>
      </main>
    </div>
  )
}

function ProfileSection({
  children,
  description,
  icon: Icon,
  title,
}: {
  children: React.ReactNode
  description: string
  icon: typeof Sparkles
  title: string
}) {
  return (
    <Card className="rounded-[2rem] border-white/70 bg-white/92 shadow-[0_24px_70px_-44px_rgba(37,99,235,0.24)] backdrop-blur">
      <CardHeader className="p-7 pb-4">
        <div className="flex items-start gap-4">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
            <Icon className="size-5" />
          </div>
          <div className="space-y-1">
            <CardTitle className="text-2xl font-black tracking-[-0.04em] text-slate-950">{title}</CardTitle>
            <CardDescription className="text-sm leading-7 text-slate-500">{description}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-7 pt-2">{children}</CardContent>
    </Card>
  )
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.4rem] border border-white/20 bg-white/10 p-4">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-50/80">{label}</p>
      <p className="mt-2 text-3xl font-black tracking-[-0.05em] text-white">{value}</p>
    </div>
  )
}

function InlineMeta({ icon: Icon, text }: { icon: typeof Mail; text: string }) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="size-4" />
      <span>{text}</span>
    </div>
  )
}

function TagList({ items, emptyLabel }: { items: string[]; emptyLabel: string }) {
  if (!items.length) {
    return <p className="text-sm text-slate-500">{emptyLabel}</p>
  }

  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <Badge
          key={item}
          className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-700"
          variant="outline"
        >
          {item}
        </Badge>
      ))}
    </div>
  )
}

function LinkList({ items }: { items: string[] }) {
  if (!items.length) {
    return <p className="text-sm text-slate-500">No profile links listed.</p>
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <a
          key={item}
          className="flex items-center justify-between rounded-[1.2rem] border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-slate-950"
          href={item}
          rel="noreferrer"
          target="_blank"
        >
          <span className="truncate">{item}</span>
          <LinkIcon className="ml-3 size-4 shrink-0 text-blue-700" />
        </a>
      ))}
    </div>
  )
}

function DetailList({ items, emptyLabel }: { items: string[]; emptyLabel: string }) {
  if (!items.length) {
    return <p className="text-sm text-slate-500">{emptyLabel}</p>
  }

  return (
    <ul className="space-y-3 text-sm leading-7 text-slate-600">
      {items.map((item) => (
        <li className="flex gap-3" key={item}>
          <span className="mt-2 size-2 shrink-0 rounded-full bg-blue-500" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

function TimelineList({
  items,
  emptyLabel,
}: {
  items: Array<{
    title: string
    subtitle: string
    body: string
    tags: string[]
    link?: string
  }>
  emptyLabel: string
}) {
  if (!items.length) {
    return <p className="text-sm text-slate-500">{emptyLabel}</p>
  }

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50/80 p-5" key={`${item.title}-${item.subtitle}`}>
          <div className="space-y-1">
            <h3 className="text-lg font-bold tracking-[-0.03em] text-slate-950">{item.title}</h3>
            <p className="text-sm font-medium text-slate-500">{item.subtitle}</p>
          </div>
          <p className="mt-3 text-sm leading-7 text-slate-600">{item.body}</p>
          {item.tags.length ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {item.tags.map((tag) => (
                <Badge key={`${item.title}-${tag}`} variant="outline">
                  {tag}
                </Badge>
              ))}
            </div>
          ) : null}
          {item.link ? (
            <a
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 underline underline-offset-4"
              href={item.link}
              rel="noreferrer"
              target="_blank"
            >
              Open project link
            </a>
          ) : null}
        </div>
      ))}
    </div>
  )
}
