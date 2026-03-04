import { StorySubmission, GeneratedContent, SensitivityWarning } from './types'

export async function generateStoryContent(submission: StorySubmission): Promise<GeneratedContent> {
  const prompt = spark.llmPrompt`You are a professional storyteller helping craft compelling customer stories for an internal team. 

Given the following customer story details, generate a structured pitch story:

Title: ${submission.title || 'Untitled'}
Customer/Org: ${submission.customer || 'Anonymous'}
Industry: ${submission.industry || 'Not specified'}
Scenario: ${submission.scenario || 'Not specified'}
Persona: ${submission.persona || 'Not specified'}
Problem/Context: ${submission.problem}
What They Built/Tried: ${submission.whatTheyBuilt}
Outcome/Impact: ${submission.outcome}
Proof Point: ${submission.proofPoint || 'Not provided'}
Additional Context: ${submission.transcript || 'None'}

Generate a JSON object with the following structure:
{
  "headline": "A compelling one-line headline (10-15 words)",
  "theWhat": "2-3 sentences (max 300 characters) describing what happened - the scenario, the customer, and what they did",
  "theSoWhat": "2-3 sentences (max 300 characters) explaining why it matters - the impact, the value, the transformation",
  "whatsNext": ["Action item 1 (concise)", "Action item 2 (concise)", "Action item 3 (concise)"],
  "pitch30sec": "A concise 2-3 sentence pitch (max 250 characters) suitable for elevator conversations or quick updates",
  "pitch2min": "A comprehensive 3-4 paragraph narrative (max 800 characters) suitable for presentations or detailed discussions. Include context, the story, impact, and implications.",
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5", "tag6", "tag7", "tag8"]
}

STRICT CONSISTENCY GUIDELINES:
- Headlines must be 10-15 words, punchy and outcome-focused
- "The What" must be EXACTLY 2-3 sentences, maximum 300 characters
- "The So What" must be EXACTLY 2-3 sentences, maximum 300 characters
- "What's Next" must be EXACTLY 3 actionable items, each under 80 characters
- 30-second pitch must be 2-3 sentences, maximum 250 characters
- 2-minute pitch must be 3-4 paragraphs, maximum 800 characters
- All content must be concise and direct - no fluff or filler words

TAGGING GUIDELINES:
- Generate 7-10 relevant tags total
- Include keywords: industry terms, technical concepts, specific technologies mentioned
- Include 1-2 VALUE THEMES from this list: "productivity", "risk reduction", "quality improvement", "cost savings", "customer experience", "time to market", "developer experience", "security", "scalability", "compliance"
- Tags should be lowercase, 1-3 words each
- Be specific and concrete, using details from the submission
- Maintain professional tone appropriate for internal Microsoft communications`

  const response = await spark.llm(prompt, 'gpt-4o', true)
  const generated = JSON.parse(response) as GeneratedContent
  
  return generated
}

export function checkSensitivity(submission: StorySubmission): SensitivityWarning[] {
  const warnings: SensitivityWarning[] = []
  const allText = [
    submission.title,
    submission.customer,
    submission.problem,
    submission.whatTheyBuilt,
    submission.outcome,
    submission.proofPoint,
    submission.transcript
  ].filter(Boolean).join(' ')

  const patterns = [
    {
      pattern: /(?:password|passwd|pwd)[\s:=]+[\w\S]+/gi,
      type: 'password' as const,
      message: 'Text appears to contain password references'
    },
    {
      pattern: /(?:api[_-]?key|apikey|access[_-]?key|secret[_-]?key)[\s:=]+[\w\S]+/gi,
      type: 'api-key' as const,
      message: 'Text appears to contain API keys or access tokens'
    },
    {
      pattern: /(?:https?:\/\/)[^\s]+(?:\.internal|\.corp|\.private|localhost|127\.0\.0\.1|192\.168)/gi,
      type: 'private-url' as const,
      message: 'Text contains private/internal URLs'
    },
    {
      pattern: /\b[A-Za-z0-9._%+-]+@(?!example\.com|test\.com|placeholder\.com)[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
      type: 'email' as const,
      message: 'Text contains email addresses'
    },
    {
      pattern: /\b(?:\d{3}[-.]?\d{2}[-.]?\d{4}|\d{9})\b/g,
      type: 'ssn' as const,
      message: 'Text may contain Social Security Numbers or similar IDs'
    },
    {
      pattern: /\b(?:Bearer|Basic|Token)\s+[A-Za-z0-9_\-\.]+/gi,
      type: 'token' as const,
      message: 'Text contains authentication tokens'
    }
  ]

  for (const { pattern, type, message } of patterns) {
    const matches = allText.match(pattern)
    if (matches && matches.length > 0) {
      warnings.push({ type, message, count: matches.length })
    }
  }

  return warnings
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
