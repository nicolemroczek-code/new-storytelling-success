import { StorySubmission, GeneratedContent, OwningTeam, MaturityStage } from './types'

export async function generateStoryContent(submission: StorySubmission): Promise<GeneratedContent> {
  const prompt = window.spark.llmPrompt`You are a professional consultant helping craft compelling customer stories for the Copilot Growth team. 

Given the following structured customer story, generate pitch content:

Title: ${submission.title}
Customer: ${submission.customer}
Industry: ${submission.industry}
Scenario: ${submission.scenario}
Owning Team: ${submission.owningTeam}
Maturity Stage: ${submission.maturityStage}

Business Problem: ${submission.businessProblem}
Current Approach: ${submission.currentApproach}
Copilot Solution: ${submission.copilotSolution}
Impact: ${submission.impact}

Generate a JSON object with the following structure:
{
  "pitch30sec": "A concise 2-3 sentence pitch (max 250 characters) suitable for elevator conversations or quick updates",
  "pitch2min": "A comprehensive 3-4 paragraph narrative (max 800 characters) suitable for presentations or detailed discussions. Include context, the story, impact, and implications.",
  "audioPitchText": "A natural, conversational 30-60 second spoken pitch that sounds like a trusted advisor explaining this story to a customer. Structure it loosely as: 1) One-sentence context about who the customer is, 2) The problem they faced, 3) How Copilot or agents helped, 4) What changed as a result, 5) A natural closing like 'This is the kind of scenario we see often'. Use plain English, be conversational and confident but human, avoid buzzwords and exaggerated claims, no precise ROI numbers. This should sound like someone talking, not reading a script.",
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5", "tag6", "tag7"]
}

STRICT CONSISTENCY GUIDELINES:
- 30-second pitch must be 2-3 sentences, maximum 250 characters
- 2-minute pitch must be 3-4 paragraphs, maximum 800 characters
- Audio pitch text must be 30-60 seconds when spoken aloud, conversational and natural
- All content must be concise and direct - no fluff or filler words
- Use qualitative outcomes or ranges only - no exact ROI promises
- Do not reference any data beyond what is provided
- For audio pitch: sound like a human advisor, not a marketing script

TAGGING GUIDELINES:
- Generate 7-10 relevant tags total
- Include keywords: industry terms, technical concepts, specific technologies mentioned
- Include 1-2 VALUE THEMES from this list: "productivity", "risk reduction", "quality improvement", "cost savings", "customer experience", "time to market", "developer experience", "security", "scalability", "compliance"
- Tags should be lowercase, 1-3 words each
- Be specific and concrete, using details from the submission
- Maintain professional tone appropriate for internal Microsoft communications`

  const response = await window.spark.llm(prompt, 'gpt-4o', true)
  const generated = JSON.parse(response) as GeneratedContent
  
  return generated
}

export function generateStoryId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2)
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength).trim() + '...'
}

export function formatDate(timestamp: number): string {
  const date = new Date(timestamp)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  
  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) return `${diffDays} days ago`
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`
  return date.toLocaleDateString()
}

export const OWNING_TEAMS: OwningTeam[] = [
  'Business Value Advisory',
  'Workforce Transformation',
  'Copilot Analytics',
  'Transformation Programs',
  'Operations',
  'Scale Integration',
  'Voice of Customer'
]

export const MATURITY_STAGES: MaturityStage[] = ['POC', 'Live', 'Scaling']

export function checkSensitivity(formData: StorySubmission): Array<{ message: string; count: number }> {
  const warnings: Array<{ message: string; count: number }> = []
  
  const allText = [
    formData.title,
    formData.customer,
    formData.industry,
    formData.scenario,
    formData.businessProblem,
    formData.currentApproach,
    formData.copilotSolution,
    formData.impact
  ].join(' ')

  const patterns = [
    { pattern: /password|pwd|passwd|secret|key|token/gi, message: 'Possible password or secret reference' },
    { pattern: /https?:\/\/[^\s]+/gi, message: 'Private URLs or links' },
    { pattern: /\b\d{3}-\d{2}-\d{4}\b/g, message: 'Social security number pattern' },
    { pattern: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, message: 'Email addresses' },
    { pattern: /\b\d{16}\b|\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, message: 'Credit card number pattern' }
  ]

  patterns.forEach(({ pattern, message }) => {
    const matches = allText.match(pattern)
    if (matches && matches.length > 0) {
      warnings.push({ message, count: matches.length })
    }
  })

  return warnings
}
