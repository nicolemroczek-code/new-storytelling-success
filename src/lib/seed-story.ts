import { Story } from './types'
import { generateStoryId } from './story-utils'

export const FREIGHT_COST_STORY: Story = {
  id: generateStoryId(),
  createdAt: Date.now(),
  updatedAt: Date.now(),
  viewCount: 0,
  submission: {
    title: 'Copilot reducing freight costs at a chemical manufacturing company',
    customer: 'X Chemical Company (sanitized / anonymized)',
    industry: 'Chemical Manufacturing',
    scenario: 'Freight cost reconciliation and invoice leakage detection',
    persona: '',
    problem: 'Current freight costs at X are approximately $X billion annually. Manual billing processes lead to an estimated 3–10% in cost overages due to leakage, inconsistencies, and duplicate invoice payments.',
    whatTheyBuilt: 'X has shipments in 151 countries by road, air, sea, and rail. Leakage includes overbilling against contracted rates, price discrepancies, and duplicate invoice payments. Reconciliation is manual, with data spread across thousands of PDFs. Agents ingest freight and invoice documents into machine-readable formats. PDFs are extracted into structured data. The team is presented with recommended actions based on automated discrepancy detection. Invoices can be automatically rejected and returned to carriers with detailed explanations, systems of record are updated, and automated workflows can be configured by lane, carrier, or route. Declarative agents allow pattern exploration.',
    outcome: '- Benchmarked annual leakage: $X–Y million (based on 3–10% industry benchmarks)\n- Proof of concept: ~$XM in projected overbilling identified from analysis of truck shipments in US/Canada\n- Projected 3-year savings: ~$XM with scaled savings against estimated leakage',
    proofPoint: 'Proof of concept identified ~$XM in projected overbilling from truck shipments in US/Canada',
    safeToShare: true,
    transcript: '',
    audioFileName: '',
    audioDataUrl: ''
  },
  generated: {
    headline: 'Chemical manufacturer uses Copilot agents to detect and prevent freight invoice leakage',
    theWhat: 'A global chemical company with $X billion in annual freight costs across 151 countries struggled with 3-10% cost overages from manual reconciliation of thousands of PDFs. They built Copilot agents to extract invoice data, detect discrepancies against contracted rates, and automate rejection workflows.',
    theSoWhat: 'The POC identified ~$XM in overbilling from just US/Canada truck shipments. With projected 3-year savings of ~$XM against estimated $X-Y million annual leakage, the solution transforms freight operations from reactive manual checks to proactive, intelligent cost control at scale.',
    whatsNext: [
      'Explore freight/logistics invoice reconciliation scenarios with similar customers',
      'Position Copilot Agents for document-heavy financial process automation',
      'Leverage this use case for cost optimization and leakage detection pitches'
    ],
    pitch30sec: 'A chemical company is using Copilot agents to automatically detect freight invoice leakage across 151 countries. Their POC found ~$XM in overbilling from truck shipments alone, with projected 3-year savings of ~$XM.',
    pitch2min: 'A global chemical manufacturer ships by road, air, sea, and rail to 151 countries, spending approximately $X billion annually on freight. Manual reconciliation of thousands of PDF invoices led to 3-10% cost overages from leakage—including overbilling against contracted rates, price discrepancies, and duplicate payments.\n\nThey deployed Copilot agents to ingest freight and invoice documents into machine-readable structured data. The agents automatically detect discrepancies, present recommended actions to the team, and can reject invoices back to carriers with detailed explanations. Automated workflows are configurable by lane, carrier, or route, and declarative agents enable pattern exploration across the data.\n\nThe proof of concept focused on US/Canada truck shipments and identified approximately $XM in projected overbilling. Industry benchmarks suggest their annual leakage ranges from $X-Y million. The projected 3-year savings is approximately $XM, with the potential to scale these savings as the solution expands to other transportation modes and geographies.\n\nThis story demonstrates how Copilot agents can transform document-heavy financial processes from reactive, manual operations into proactive, intelligent cost control systems at enterprise scale.',
    tags: [
      'cost savings',
      'freight logistics',
      'invoice reconciliation',
      'document automation',
      'copilot agents',
      'chemical manufacturing',
      'leakage detection',
      'financial operations'
    ]
  }
}

export async function seedStoryIfNeeded() {
  const existingStories = await spark.kv.get<Story[]>('customer-stories')
  
  if (!existingStories || existingStories.length === 0) {
    await spark.kv.set('customer-stories', [FREIGHT_COST_STORY])
    return true
  }
  
  const hasFreightStory = existingStories.some(
    story => story.submission.title?.includes('freight costs at a chemical manufacturing')
  )
  
  const hasOnlyFreightStory = existingStories.length === 1 && hasFreightStory
  
  if (!hasOnlyFreightStory) {
    await spark.kv.set('customer-stories', [FREIGHT_COST_STORY])
    return true
  }
  
  return false
}
