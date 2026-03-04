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
