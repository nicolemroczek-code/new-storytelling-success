import { Story } from './types'
import { generateStoryContent } from './story-utils'
import { sparkKV } from './spark-compat'

export async function addNetworkRailStory() {
  const existingStories = await sparkKV.get<Story[]>('customer-stories') || []
  
  const alreadyExists = existingStories.some(story => 
    story.submission.customer === 'Network Rail' && 
    story.submission.title === 'Data-Driven Adoption Fuels Confident Copilot Expansion'
  )
  
  if (alreadyExists) {
    return null
  }
  
  const networkRailSubmission = {
    title: 'Data-Driven Adoption Fuels Confident Copilot Expansion',
    customer: 'Network Rail',
    industry: 'Transportation / Rail Infrastructure',
    scenario: 'Analytics-driven Copilot adoption and expansion strategy',
    businessProblem: 'Network Rail relied heavily on survey-based and qualitative data to demonstrate Copilot value. Low response rates reduced leadership confidence, and leaders needed clearer proof of impact before approving expansion.',
    currentApproach: 'Microsoft partnered with Network Rail to embed telemetry-based Copilot and agent analytics into their adoption strategy. Role-level insights supported targeted upskilling, executive reporting, and leadership decision-making.',
    copilotSolution: 'Microsoft partnered with Network Rail to embed telemetry-based Copilot and agent analytics into their adoption strategy. Role-level insights supported targeted upskilling, executive reporting, and leadership decision-making.',
    impact: 'Copilot Chat monthly active usage increased by approximately 75% in four months. AI literacy was uplifted for around 40,000 employees. Copilot Chat was standardized enterprise-wide, and a $3M Unified renewal was secured in October 2025.',
    maturityStage: 'Live' as const,
    owningTeam: 'Copilot Analytics' as const,
    sanitized: true
  }

  const generated = await generateStoryContent(networkRailSubmission)

  const networkRailStory: Story = {
    id: '01NETWORKRAIL' + Date.now().toString(36),
    createdAt: Date.now(),
    updatedAt: Date.now(),
    viewCount: 0,
    submission: networkRailSubmission,
    generated
  }

  const updatedStories = [networkRailStory, ...existingStories]
  
  await sparkKV.set('customer-stories', updatedStories)
  
  return networkRailStory
}
