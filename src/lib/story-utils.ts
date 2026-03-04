import { StorySubmission, GeneratedContent } from './types'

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
  "theWhat": "2-3 sentences describing what happened - the scenario, the customer, and what they did",
  "theSoWhat": "2-3 sentences explaining why it matters - the impact, the value, the transformation",
  "whatsNext": ["Action item 1", "Action item 2", "Action item 3"],
  "pitch30sec": "A concise 2-3 sentence pitch suitable for elevator conversations or quick updates",
  "pitch2min": "A comprehensive 3-4 paragraph narrative suitable for presentations or detailed discussions. Include context, the story, impact, and implications.",
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5", "tag6", "tag7", "tag8"]
}

Guidelines:
- Make headlines punchy and outcome-focused
- "The What" should set context and describe the situation factually
- "The So What" should emphasize business value and transformation
- "What's Next" should be 3 specific, actionable items others can try
- The 30-second pitch should be conversational and memorable
- The 2-minute pitch should flow naturally with clear narrative structure
- Generate 5-10 relevant tags including industry, scenario, persona, technologies, outcomes, and themes
- Be specific and concrete, using details from the submission
- Maintain professional tone appropriate for internal Microsoft communications`

  const response = await spark.llm(prompt, 'gpt-4o', true)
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
