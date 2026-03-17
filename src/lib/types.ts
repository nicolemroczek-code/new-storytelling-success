export type OwningTeam = 
  | 'Business Value Advisory'
  | 'Workforce Transformation'
  | 'Copilot Analytics'
  | 'Transformation Programs'
  | 'Operations'
  | 'Scale Integration'
  | 'Voice of Customer'

export type MaturityStage = 'POC' | 'Live' | 'Scaling'

export type VoiceStyle = 
  | 'Confident Executive'
  | 'Conversational & Warm'
  | 'Analytical & Calm'
  | 'Energetic & Persuasive'

export interface StorySubmission {
  title: string
  customer: string
  logoDataUrl?: string
  submitterName?: string
  industry: string
  scenario: string
  businessProblem: string
  currentApproach: string
  copilotSolution: string
  impact: string
  maturityStage: MaturityStage
  owningTeam: OwningTeam
  sanitized: boolean
  voiceStyle?: VoiceStyle
  voiceNote?: {
    audioDataUrl: string
    fileName: string
    transcript: string
    duration?: number
  }
  capturedViaVoice?: boolean
}

export interface GeneratedContent {
  pitch30sec: string
  pitch2min: string
  tags: string[]
  marketingSummary?: string
  audioPitchText?: string
  audioPitchUrl?: string
}

export interface Story {
  id: string
  createdAt: number
  updatedAt: number
  viewCount: number
  submission: StorySubmission
  generated: GeneratedContent
}

// ─────────────────────────────────────────────
// Content Generator types (from Transcript to Story)
// ─────────────────────────────────────────────

export type Tone = 'Executive' | 'Marketing' | 'Technical' | 'Neutral' | 'Conversational'
export type SummaryLength = 'Tight' | 'Expanded'
export type OutputFormat = 'marketing-slide' | 's500-nomination' | 'emea-advocacy'

export interface MarketingContent {
  title: string
  summary: string
  challenge: string[]
  solution: string[]
  impact: string[]
  nextSteps: string[]
}

export interface S500Content {
  businessChallenge: string
  mainMessage: string
  impactHighlight: string
  alternatives: string
}

export interface EMEAContent {
  challenge: string
  solution: string
  benefits: string
  timeline: string
  dealSize: string
}

export type ContentOutput = MarketingContent | S500Content | EMEAContent

export interface SectionLocks {
  title?: boolean
  summary?: boolean
  challenge?: boolean
  solution?: boolean
  impact?: boolean
  nextSteps?: boolean
  businessChallenge?: boolean
  mainMessage?: boolean
  impactHighlight?: boolean
  alternatives?: boolean
  benefits?: boolean
  timeline?: boolean
  dealSize?: boolean
}

export interface AppData {
  customerName: string
  customerLogo: string | null
  bvaName: string
  submittedDate?: string
  submitterName?: string
  industry?: string
  transcriptText: string
  wordCount: number
  outputFormat: OutputFormat
  content: ContentOutput | null
  tone: Tone
  summaryLength: SummaryLength
  locks: SectionLocks
}

export const DEFAULT_CONTENT: MarketingContent = {
  title: '',
  summary: '',
  challenge: ['', '', ''],
  solution: ['', '', ''],
  impact: ['', '', ''],
  nextSteps: ['', '', ''],
}

export const DEFAULT_S500_CONTENT: S500Content = {
  businessChallenge: '',
  mainMessage: '',
  impactHighlight: '',
  alternatives: '',
}

export const DEFAULT_EMEA_CONTENT: EMEAContent = {
  challenge: '',
  solution: '',
  benefits: '',
  timeline: '',
  dealSize: '',
}

export const DEFAULT_LOCKS: SectionLocks = {}

export const DEFAULT_APP_DATA: AppData = {
  customerName: '',
  customerLogo: null,
  bvaName: '',
  submittedDate: '',
  submitterName: '',
  industry: '',
  transcriptText: '',
  wordCount: 0,
  outputFormat: 'marketing-slide',
  content: null,
  tone: 'Executive',
  summaryLength: 'Tight',
  locks: DEFAULT_LOCKS,
}
