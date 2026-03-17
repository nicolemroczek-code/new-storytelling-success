import type { Tone, SummaryLength, MarketingContent, S500Content, EMEAContent, OutputFormat, ContentOutput } from './types'

interface GenerationOptions {
  tone: Tone
  summaryLength: SummaryLength
  format: OutputFormat
  bvaName?: string
}

export async function generateContent(
  transcript: string,
  options: GenerationOptions
): Promise<ContentOutput> {
  if (options.format === 'marketing-slide') {
    return generateMarketingContent(transcript, options)
  } else if (options.format === 's500-nomination') {
    return generateS500Content(transcript)
  } else {
    return generateEMEAContent(transcript)
  }
}

export async function generateMarketingContent(
  transcript: string,
  options: { tone: Tone; summaryLength: SummaryLength; bvaName?: string }
): Promise<MarketingContent> {
  const toneDescriptions = {
    Executive: 'executive (strategic, high-level, board-ready)',
    Marketing: 'marketing (compelling, benefit-focused, engaging)',
    Technical: 'technical (precise, detailed, implementation-focused)',
    Neutral: 'neutral (balanced, factual, straightforward)',
    Conversational: 'conversational (warm, natural, human — sounds like a trusted colleague sharing an insight)',
  }

  const lengthDescriptions = {
    Tight: '2 sentences exactly',
    Expanded: '3-4 sentences',
  }

  const prompt = window.spark.llmPrompt`You are an expert marketing content generator. Your task is to analyze a customer transcript and extract structured marketing content.

CRITICAL RULES:
1. Use ONLY information explicitly stated in the transcript
2. Do NOT invent, assume, or hallucinate any facts
3. If information for a bullet point is not available, output exactly: "not enough information"
4. For Impact bullets, prioritize explicit metrics (numbers, percentages, time saved, cost reduction, adoption rates)
5. If no metrics are mentioned for an Impact bullet, use "not enough information" for that specific bullet
${options.bvaName ? `6. Include the BVA name "${options.bvaName}" naturally in the summary` : ''}

TRANSCRIPT:
${transcript}

TASK:
Generate marketing content with a ${toneDescriptions[options.tone]} tone.

OUTPUT FORMAT (return as valid JSON):
{
  "title": "A 5-word marketing title that captures the essence",
  "summary": "A ${lengthDescriptions[options.summaryLength]} summary of the customer story${options.bvaName ? ` that naturally mentions the BVA "${options.bvaName}"` : ''}",
  "challenge": ["First challenge bullet", "Second challenge bullet", "Third challenge bullet"],
  "solution": ["First solution bullet", "Second solution bullet", "Third solution bullet"],
  "impact": ["First impact bullet (prefer metrics)", "Second impact bullet (prefer metrics)", "Third impact bullet (prefer metrics)"],
  "nextSteps": ["First next step", "Second next step", "Third next step"]
}

Remember:
- Title must be EXACTLY 5 words
- Each array must have EXACTLY 3 items
- Use "not enough information" when transcript lacks details
- Be faithful to the transcript content`

  const response = await window.spark.llm(prompt, 'gpt-4o', true)
  const parsed = JSON.parse(response)

  return {
    title: parsed.title || '',
    summary: parsed.summary || '',
    challenge: parsed.challenge || ['', '', ''],
    solution: parsed.solution || ['', '', ''],
    impact: parsed.impact || ['', '', ''],
    nextSteps: parsed.nextSteps || ['', '', ''],
  }
}

export async function regenerateSection(
  transcript: string,
  sectionName: keyof MarketingContent,
  options: GenerationOptions
): Promise<string | string[]> {
  const toneDescriptions = {
    Executive: 'executive (strategic, high-level, board-ready)',
    Marketing: 'marketing (compelling, benefit-focused, engaging)',
    Technical: 'technical (precise, detailed, implementation-focused)',
    Neutral: 'neutral (balanced, factual, straightforward)',
    Conversational: 'conversational (warm, natural, human — sounds like a trusted colleague sharing an insight)',
  }

  const lengthDescriptions = {
    Tight: '2 sentences exactly',
    Expanded: '3-4 sentences',
  }

  let prompt: string

  if (sectionName === 'title') {
    prompt = window.spark.llmPrompt`Analyze this customer transcript and generate a 5-word marketing title that captures the essence.

Use a ${toneDescriptions[options.tone]} tone.
The title must be EXACTLY 5 words.
Use only information from the transcript.

TRANSCRIPT:
${transcript}

Return only the 5-word title, nothing else.`
    
    const response = await window.spark.llm(prompt, 'gpt-4o')
    return response.trim()
  }

  if (sectionName === 'summary') {
    prompt = window.spark.llmPrompt`Analyze this customer transcript and generate a summary.

Use a ${toneDescriptions[options.tone]} tone.
Length: ${lengthDescriptions[options.summaryLength]}
Use only information from the transcript.

TRANSCRIPT:
${transcript}

Return only the summary, nothing else.`

    const response = await window.spark.llm(prompt, 'gpt-4o')
    return response.trim()
  }

  const sectionInstructions = {
    challenge: 'List 3 key challenges or problems the customer faced. If not enough information for all 3, use "not enough information" for missing bullets.',
    solution: 'List 3 key solutions or approaches implemented. If not enough information for all 3, use "not enough information" for missing bullets.',
    impact: 'List 3 measurable impacts or outcomes. PRIORITIZE explicit metrics (numbers, percentages, time saved, cost). If no metrics available for a bullet, use "not enough information".',
    nextSteps: 'List 3 next steps or future plans. If not mentioned in transcript, use "not enough information".',
  }

  prompt = window.spark.llmPrompt`Analyze this customer transcript and extract information for the "${sectionName}" section.

${sectionInstructions[sectionName as keyof typeof sectionInstructions]}

Use a ${toneDescriptions[options.tone]} tone.
Use ONLY information from the transcript.

TRANSCRIPT:
${transcript}

Return as valid JSON object with a single property called "bullets" that contains exactly 3 strings:
{
  "bullets": ["First bullet", "Second bullet", "Third bullet"]
}`

  const response = await window.spark.llm(prompt, 'gpt-4o', true)
  const parsed = JSON.parse(response)
  return parsed.bullets || ['not enough information', 'not enough information', 'not enough information']
}

export async function generateS500Content(transcript: string): Promise<S500Content> {
  const prompt = window.spark.llmPrompt`You are an expert at analyzing customer transcripts for S500 Copilot nomination forms. Your task is to extract specific information.

CRITICAL RULES:
1. Use ONLY information explicitly stated in the transcript
2. Do NOT invent, assume, or hallucinate any facts
3. If information is not available in the transcript, respond with exactly: "Not enough information provided"
4. Focus specifically on Copilot-related content when present

TRANSCRIPT:
${transcript}

TASK:
Extract and generate responses for the S500 Nomination Form with the following questions:

1. What specific business challenge was the customer aiming to address with Copilot?
2. Include the main message, target audience, and any specific goals.
3. Highlight a specific business area where Copilot has made a significant impact. Please include details about the agent itself, along with relevant metrics and the overall impact.
4. Did the customer consider alternative solutions? If so, which ones were evaluated and what led to the decision to choose Copilot over the others?

OUTPUT FORMAT (return as valid JSON):
{
  "businessChallenge": "Response to question 1",
  "mainMessage": "Response to question 2",
  "impactHighlight": "Response to question 3",
  "alternatives": "Response to question 4"
}

For any question where the transcript lacks sufficient information, use "Not enough information provided" as the response.`

  const response = await window.spark.llm(prompt, 'gpt-4o', true)
  const parsed = JSON.parse(response)

  return {
    businessChallenge: parsed.businessChallenge || 'Not enough information provided',
    mainMessage: parsed.mainMessage || 'Not enough information provided',
    impactHighlight: parsed.impactHighlight || 'Not enough information provided',
    alternatives: parsed.alternatives || 'Not enough information provided'
  }
}

export async function generateEMEAContent(transcript: string): Promise<EMEAContent> {
  const prompt = window.spark.llmPrompt`You are an expert at analyzing customer transcripts for EMEA Advocacy nomination forms. Your task is to extract specific information.

CRITICAL RULES:
1. Use ONLY information explicitly stated in the transcript
2. Do NOT invent, assume, or hallucinate any facts
3. If information is not available in the transcript, respond with exactly: "Not enough information provided"
4. For metrics, include at least two actual metrics if available (e.g., "35% increase in productivity")
5. For timeline, provide actual dates or months if mentioned (e.g., "Live from February 2025")

TRANSCRIPT:
${transcript}

TASK:
Extract and generate responses for the EMEA Advocacy Nomination Form with the following sections:

1. Story summary: The Challenge - What business challenges and pain points was the customer trying to solve?
2. Story summary: The Solution - How did Microsoft solutions address their business challenge? How did we help?
3. Customer benefits and measurable impact - What concrete results has the customer experienced? Include at least two actual metrics if available.
4. Deployment timeline - When was the solution or product deployed, and how long has it been live? Define actual date/Month.
5. Deal size - number of seats, ACR, cloud revenue (Note: This is for internal purposes only)

OUTPUT FORMAT (return as valid JSON):
{
  "challenge": "Response to section 1",
  "solution": "Response to section 2",
  "benefits": "Response to section 3 - include metrics",
  "timeline": "Response to section 4 - include dates",
  "dealSize": "Response to section 5"
}

For any section where the transcript lacks sufficient information, use "Not enough information provided" as the response.`

  const response = await window.spark.llm(prompt, 'gpt-4o', true)
  const parsed = JSON.parse(response)

  return {
    challenge: parsed.challenge || 'Not enough information provided',
    solution: parsed.solution || 'Not enough information provided',
    benefits: parsed.benefits || 'Not enough information provided',
    timeline: parsed.timeline || 'Not enough information provided',
    dealSize: parsed.dealSize || 'Not enough information provided'
  }
}
