import { StorySubmission, GeneratedContent, OwningTeam, MaturityStage } from './types'
import { callLLM } from './spark-compat'

export async function generateStoryContent(submission: StorySubmission): Promise<GeneratedContent> {
  const prompt = `You are a professional consultant helping craft compelling customer stories for the Copilot Growth team. 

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

  const response = await callLLM(prompt, 'gpt-4o', true)
  const generated = JSON.parse(response) as GeneratedContent
  
  return generated
}

export interface TranscriptSections {
  customerOverview: string
  businessChallenge: string
  microsoftSolution: string
  copilotAgents: string
  impactOutcomes: string
  nextSteps: string
}

export interface ApprovalContent {
  sections: TranscriptSections
  title: string
  pitch30sec: string
  pitch2min: string
  marketingSummary: string
  tags: string[]
}

/**
 * Single unified function for the approval page — uses TWO LLM calls to stay
 * within the Spark SDK's hardcoded max_tokens: 1000 per call limit.
 * Call 1: 7 executive summary sections + title
 * Call 2: 30-sec pitch, 2-min pitch, tags
 */
export async function generateApprovalContent(submission: StorySubmission): Promise<ApprovalContent> {
  const NOT_ENOUGH = 'Not enough information'

  let sourceData: string
  if (submission.capturedViaVoice) {
    // For voice/audio submissions businessProblem holds the raw transcript.
    // Fall back to voiceNote.transcript in case businessProblem wasn't populated.
    const rawTranscript =
      submission.businessProblem?.trim() ||
      submission.voiceNote?.transcript?.trim() ||
      ''
    sourceData = [
      submission.customer && `Customer: ${submission.customer}`,
      submission.industry && `Industry: ${submission.industry}`,
      rawTranscript && `Transcript / Story Notes:\n${rawTranscript}`,
    ].filter(Boolean).join('\n\n')
  } else {
    sourceData = [
      submission.customer && `Customer: ${submission.customer}`,
      submission.industry && `Industry: ${submission.industry}`,
      submission.currentApproach && `Customer Background: ${submission.currentApproach}`,
      submission.businessProblem && `Business Challenge: ${submission.businessProblem}`,
      submission.copilotSolution && `Microsoft Solution / Copilot & Agents: ${submission.copilotSolution}`,
      submission.impact && `Impact & Outcomes: ${submission.impact}`,
      submission.scenario && `Next Steps: ${submission.scenario}`,
    ].filter(Boolean).join('\n\n')
  }

  const safeJSON = (raw: string): Record<string, unknown> => {
    // Strip markdown code fences
    let cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim()
    // If there's any preamble text before the JSON object, extract the first {...} block
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/)
    if (jsonMatch) cleaned = jsonMatch[0]
    return JSON.parse(cleaned)
  }

  const section = (val: unknown) =>
    typeof val === 'string' && val.trim() ? val.trim() : NOT_ENOUGH

  // Truncate large transcripts so the prompt stays within token limits.
  // ~6000 chars ≈ 1500 words — enough context without risking a truncated response.
  const MAX_SOURCE_CHARS = 6000
  const truncatedSourceData = sourceData.length > MAX_SOURCE_CHARS
    ? sourceData.slice(0, MAX_SOURCE_CHARS) + '\n\n[Source truncated for length — summarize from the above only]'
    : sourceData

  // ── Call 1: executive summary sections + title ────────────────────────────
  const promptSections = `You are an analyst summarizing customer stories for Microsoft's Copilot Growth team.

CUSTOMER: ${submission.customer} | INDUSTRY: ${submission.industry} | TEAM: ${submission.owningTeam}

SOURCE (use ONLY what is written here — do not invent any facts):
---
${truncatedSourceData}
---

RULES: Use only explicit source content. Keep each field brief. If a section has no source info, return exactly: "Not enough information"

Return JSON (keep values SHORT — 1-2 sentences max per field):
{
  "title": "A snappy 5-word marketing title",
  "customerOverview": "1 sentence: who the customer is",
  "businessChallenge": "1-2 sentences on the key problem",
  "microsoftSolution": "1-2 sentences on Microsoft products used",
  "copilotAgents": "1-2 sentences on Copilot or agents used",
  "impactOutcomes": "1-2 sentences on results achieved",
  "nextSteps": "1 sentence on future plans"
}`

  // ── Call 2: pitch content + tags ─────────────────────────────────────────
  const promptPitches = `You are a Microsoft Copilot Growth team analyst. Write pitch content based only on the facts below.

CUSTOMER: ${submission.customer} | INDUSTRY: ${submission.industry}

SOURCE (use ONLY these facts — do not invent details):
---
${truncatedSourceData}
---

Return JSON (keep values SHORT to fit within token limits):
{
  "pitch30sec": "2-3 sentence elevator pitch, max 180 chars",
  "pitch2min": "2 short paragraphs max, under 500 chars total",
  "marketingSummary": "2 punchy sentences, outcome-first, no jargon",
  "tags": ["4 to 6 lowercase keyword tags"]
}`

  let data1: Record<string, unknown> = {}
  let data2: Record<string, unknown> = {}

  try {
    const r1 = await callLLM(promptSections, 'gpt-4o', true)
    data1 = safeJSON(r1)
  } catch (e) {
    console.error('[generateApprovalContent] sections call failed:', e)
    throw new Error(`Sections generation failed: ${e instanceof Error ? e.message : String(e)}`)
  }

  try {
    const r2 = await callLLM(promptPitches, 'gpt-4o', true)
    data2 = safeJSON(r2)
  } catch (e) {
    console.error('[generateApprovalContent] pitches call failed:', e)
    // Pitches failing is non-fatal — return sections with empty pitches
    console.warn('Pitch generation failed; sections are still available.')
  }

  return {
    sections: {
      customerOverview: section(data1.customerOverview),
      businessChallenge: section(data1.businessChallenge),
      microsoftSolution: section(data1.microsoftSolution),
      copilotAgents: section(data1.copilotAgents),
      impactOutcomes: section(data1.impactOutcomes),
      nextSteps: section(data1.nextSteps),
    },
    title: typeof data1.title === 'string' && data1.title.trim()
      ? data1.title.trim()
      : `${submission.customer}: ${submission.industry} Story`,
    pitch30sec: typeof data2.pitch30sec === 'string' ? data2.pitch30sec.trim() : '',
    pitch2min: typeof data2.pitch2min === 'string' ? data2.pitch2min.trim() : '',
    marketingSummary: typeof data2.marketingSummary === 'string' ? data2.marketingSummary.trim() : '',
    tags: Array.isArray(data2.tags) ? data2.tags : [],
  }
}

export function generateStoryId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2)
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength).trim() + '…'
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
