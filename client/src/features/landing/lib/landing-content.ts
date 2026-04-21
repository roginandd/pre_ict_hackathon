import { BarChart3, Brain, Upload, type LucideIcon } from "lucide-react"

export interface LandingStep {
  description: string
  icon: LucideIcon
  step: string
  title: string
}

export interface LandingFooterColumn {
  links: string[]
  title: string
}

export const landingSteps: LandingStep[] = [
  {
    description:
      "Our AI analyzes your experience, skills, and the target job description to tailor the interview experience specifically for you.",
    icon: Upload,
    step: "1",
    title: "Upload Resume",
  },
  {
    description:
      "Engage in a realistic, voice-enabled or text-based interview with an AI agent that adapts its questioning based on your responses.",
    icon: Brain,
    step: "2",
    title: "AI Simulation",
  },
  {
    description:
      "Receive a detailed breakdown of your performance, including sentiment analysis, clarity scores, and specific areas for improvement.",
    icon: BarChart3,
    step: "3",
    title: "Get Feedback",
  },
]

export const landingFooterColumns: LandingFooterColumn[] = [
  {
    links: ["Careers", "Contact Us", "Community"],
    title: "Company",
  },
  {
    links: ["Documentation", "Pricing", "Privacy Policy"],
    title: "Product",
  },
  {
    links: ["Terms of Service", "Cookie Policy"],
    title: "Legal",
  },
]
