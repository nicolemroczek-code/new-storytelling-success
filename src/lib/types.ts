export interface StorySubmission {
  title?: string
  customer?: string
  industry?: string
  scenario?: string
  persona?: string
  problem: string
  whatTheyBuilt: string
  outcome: string
  proofPoint?: string
  safeToShare: boolean
  transcript?: string
  audioFile?: File
  audioFileName?: string
  audioDataUrl?: string
}

export interface GeneratedContent {
  headline: string
  theWhat: string
  theSoWhat: string
  whatsNext: string[]
  pitch30sec: string
  pitch2min: string
  tags: string[]
}

export interface Story {
  id: string
  createdAt: number
  updatedAt: number
  viewCount: number
  submission: StorySubmission
  generated: GeneratedContent
}

export interface SensitivityWarning {
  type: 'password' | 'api-key' | 'private-url' | 'email' | 'ssn' | 'token'
  message: string
  count: number
}
