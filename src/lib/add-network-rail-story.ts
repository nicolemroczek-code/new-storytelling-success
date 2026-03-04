import { Story } from './types'
import { generateStoryContent } from './story-utils'

export async function addNetworkRailStory() {
  const existingStories = await window.spark.kv.get<Story[]>('customer-stories') || []
  
  const networkRailSubmission = {
    title: 'Data-Driven Adoption Fuels Confident Copilot Expansion',
    customer: 'Network Rail',
    industry: 'Transportation / Rail Infrastructure',
    scenario: 'Analytics-driven Copilot adoption and expansion strategy',
    businessProblem: 'Heavy reliance on survey-based and qualitative data to demonstrate Copilot value. Low survey response rates reduced leadership confidence. Leaders needed clearer proof of impact before approving expansion.',
    currentApproach: 'Relying primarily on surveys and qualitative feedback to assess Copilot value and usage. Low response rates and lack of quantitative data made it difficult to demonstrate ROI to leadership.',
    copilotSolution: 'Built an AI-in-One analytics approach covering Copilot, agents, and Copilot Chat. Enabled role-level adoption insights to support targeted upskilling. Co-delivered executive insights ahead of expansion decisions. Embedded Copilot analytics into training and enablement strategy.',
    impact: 'Copilot Chat MAU increased by approximately 75% within 4 months. AI literacy uplift delivered for around 40k employees. Copilot Chat standardized enterprise-wide. $3M Unified renewal secured (October 2025).',
    maturityStage: 'Live' as const,
    owningTeam: 'Business Value Advisory' as const,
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
  
  await window.spark.kv.set('customer-stories', updatedStories)
  
  return networkRailStory
}
