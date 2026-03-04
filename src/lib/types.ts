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

export const INDUSTRIES = [
  'Technology',
  'Financial Services',
  'Healthcare',
  'Retail',
  'Manufacturing',
  'Education',
  'Government',
  'Media & Entertainment',
  'Other'
]

export const SCENARIOS = [
  'Code Completion',
  'Code Review',
  'Testing & Debugging',
  'Documentation',
  'Learning New Codebase',
  'Refactoring',
  'Security Analysis',
  'API Integration',
  'Other'
]

export const PERSONAS = [
  'Software Engineer',
  'Senior/Lead Engineer',
  'Engineering Manager',
  'Product Manager',
  'Designer',
  'Data Scientist',
  'DevOps Engineer',
  'QA/Test Engineer',
  'Technical Writer',
  'Other'
]
