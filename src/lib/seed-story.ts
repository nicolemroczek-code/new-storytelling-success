import { Story } from './types'
import { sparkKV } from './spark-compat'

export async function seedStoryIfNeeded() {
  const existingStories = await sparkKV.get<Story[]>('customer-stories')
  
  if (existingStories && existingStories.length > 0) {
    return true
  }

  const realStories: Story[] = [
    {
      id: '01JH8M0000000000000001',
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 5,
      updatedAt: Date.now() - 1000 * 60 * 60 * 24 * 5,
      viewCount: 0,
      submission: {
        title: 'Modernizing Skills Matching with AI',
        customer: 'Cognizant',
        industry: 'Technology Consulting',
        scenario: 'Skills matching and team assembly',
        businessProblem: 'Reliance on outdated spreadsheets and manual processes. Employees struggled to advocate for skills beyond informal networks. Bench time risked terminations if employees were unassigned within 30 days.',
        currentApproach: 'Manual processes using spreadsheets. Skills identification relied on informal networks. No unified system for matching employee skills to project needs.',
        copilotSolution: 'Implemented People Skills to infer employee skillsets automatically. Enabled People Agent to support project managers in identifying qualified candidates. Established a unified, AI-driven approach to skill-based team assembly.',
        impact: 'Ongoing pilot with 40 users. Early indicators show reduced manual effort and improved efficiency.',
        maturityStage: 'POC' as const,
        owningTeam: 'Workforce Transformation' as const,
        sanitized: true
      },
      generated: {
        pitch30sec: `Cognizant is transforming how they assemble project teams with AI. Moving away from manual spreadsheets and informal networks, they're using People Skills and People Agent to automatically identify and match employee skills to project needs. Their pilot with 40 users is already showing reduced manual effort and improved efficiency—addressing a critical problem where unassigned employees faced termination after just 30 days.`,
        pitch2min: `Cognizant, a leading technology consulting firm, faced a critical challenge in how they assembled client project teams. They relied on outdated spreadsheets and manual processes, which meant employees had to advocate for their skills through informal networks—an inefficient system that left many talented people overlooked. The stakes were high: if an employee remained on the bench for more than 30 days, they risked termination. To solve this, Cognizant implemented Microsoft's AI-powered tools. People Skills automatically infers employee skillsets, creating a comprehensive, data-driven view of their workforce capabilities. People Agent then helps project managers quickly identify qualified candidates who match specific project requirements. Together, these tools establish a unified, AI-driven approach to skill-based team assembly. The early results from their pilot with 40 users are promising. They're seeing reduced manual effort in the matching process and improved efficiency in team assembly. Cognizant plans to expand this solution company-wide, tracking metrics like time-to-fill and gathering end-user feedback as they scale.`,
        tags: ['People Skills', 'People Agent', 'Workforce', 'Skills Matching', 'Team Assembly', 'Efficiency', 'Technology Consulting', 'AI Automation', 'Talent Management', 'Productivity']
      }
    },
    {
      id: '01JH8M0000000000000002',
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 3,
      updatedAt: Date.now() - 1000 * 60 * 60 * 24 * 3,
      viewCount: 0,
      submission: {
        title: 'Accelerating Copilot Adoption at Enterprise Scale',
        customer: 'Walgreens Boots Alliance',
        industry: 'Retail / Healthcare',
        scenario: 'Copilot adoption and ROI measurement',
        businessProblem: 'Heavy Copilot investment with stalled adoption. Leadership changes slowed prioritization. No standard ROI model. Fragmented and manual AI exploration.',
        currentApproach: 'Fragmented approach to Copilot adoption with no centralized intake or standard measurement framework. Manual, ad-hoc AI exploration across the organization.',
        copilotSolution: 'Centralized intake and prioritization model. Unified ROI framework. Curated use cases and targeted enablement. Executive dashboards and reporting templates.',
        impact: '93.2% activation rate (945 of 963 enabled users). Weekly Copilot actions growing (+1.2%). 1,254 Copilot-assisted hours weekly. Reduction in after-hours work (22%), meetings (9%), email (12%), chat (16%).',
        maturityStage: 'Live' as const,
        owningTeam: 'Business Value Advisory' as const,
        sanitized: true
      },
      generated: {
        pitch30sec: `Walgreens Boots Alliance turned around stalled Copilot adoption by partnering with Microsoft to standardize their approach. Despite heavy investment, they had no clear ROI model and fragmented adoption. Now they have 93.2% activation, with users spending 1,254 Copilot-assisted hours weekly. They're seeing measurable impact: 22% reduction in after-hours work, 9% fewer meetings, and reduced time in email and chat. A centralized intake model and unified ROI framework made all the difference.`,
        pitch2min: `Walgreens Boots Alliance made a significant investment in Microsoft Copilot, but adoption had stalled. Leadership changes disrupted prioritization, there was no standard way to measure ROI, and teams were exploring AI in fragmented, manual ways. The potential value was there, but they needed a systematic approach to realize it. Microsoft's Business Value Advisory team partnered with Walgreens to transform their approach. They established a centralized intake and prioritization model, created a unified ROI framework that worked across the organization, curated high-impact use cases, and delivered targeted enablement to specific teams. They also built executive dashboards and reporting templates to maintain visibility and momentum. The results speak for themselves. They achieved a 93.2% activation rate—945 of 963 enabled users are actively using Copilot. Weekly Copilot actions are growing at 1.2%, representing 1,254 hours of Copilot-assisted work each week. Most importantly, they're seeing quality-of-life improvements: 22% reduction in after-hours work, 9% fewer meetings, and significant decreases in time spent on email (12%) and chat (16%). Walgreens is now expanding their power user base, targeting underperforming teams for additional enablement, scaling function-specific training, and highlighting champion success stories across the organization.`,
        tags: ['Copilot Adoption', 'ROI Measurement', 'Change Management', 'Enterprise Scale', 'Retail', 'Healthcare', 'Activation Rate', 'Work-Life Balance', 'Executive Dashboard', 'Productivity']
      }
    },
    {
      id: '01JH8M0000000000000003',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      viewCount: 0,
      submission: {
        title: 'AI-Powered Work, Proven at Scale',
        customer: 'American Express',
        industry: 'Financial Services',
        scenario: 'Copilot enterprise-wide deployment with governance and analytics',
        businessProblem: 'Fragmented reporting limited visibility into Copilot usage and ROI. Governance, compliance, and data protection requirements slowed scale. Competitive pressure from ChatGPT Enterprise required clear Copilot differentiation.',
        currentApproach: 'Initial ~2,000 Copilot licenses deployed, but facing challenges with fragmented reporting, governance barriers, and need to demonstrate clear value differentiation.',
        copilotSolution: 'Secured an 80,000-seat Copilot agreement. Delivered Super User analysis and executive dashboards. Modeled productivity gains through AI Vision & Value workshops. Addressed governance through compliance alignment. Accelerated readiness with prompt-a-thons and tailored training.',
        impact: 'Strong adoption from an initial ~2,000 licenses. Positioned as one of the world\'s largest Copilot adopters.',
        maturityStage: 'Scaling' as const,
        owningTeam: 'Business Value Advisory' as const,
        sanitized: true
      },
      generated: {
        pitch30sec: `American Express transformed from 2,000 initial Copilot licenses to securing an 80,000-seat agreement—positioning themselves as one of the world's largest Copilot adopters. They overcame fragmented reporting, governance challenges, and competitive pressure from ChatGPT Enterprise through executive dashboards, Super User analysis, and AI Vision & Value workshops. With prompt-a-thons and tailored training accelerating readiness, they're now executing a phased rollout with advanced analytics including Copilot Chat Intelligence.`,
        pitch2min: `American Express faced a critical inflection point with their Copilot deployment. While they had strong adoption among their initial ~2,000 licenses, three major challenges threatened their ability to scale: fragmented reporting that limited visibility into usage and ROI, governance and compliance requirements that slowed expansion, and competitive pressure from ChatGPT Enterprise that demanded clear differentiation. Microsoft's Business Value Advisory team partnered with American Express to address these challenges systematically. They secured an ambitious 80,000-seat Copilot agreement and built the foundation for success through multiple initiatives: Super User analysis and executive dashboards provided the visibility leadership needed, AI Vision & Value workshops modeled productivity gains to justify the investment, compliance alignment addressed governance concerns, and prompt-a-thons combined with tailored training accelerated organizational readiness. The impact has been transformative. American Express is now positioned as one of the world's largest Copilot adopters, with strong momentum from their initial deployment. Looking ahead, they're executing a phased rollout of all 80,000 licenses, implementing advanced analytics including Copilot Chat Intelligence for deeper insights, and exploring Copilot Studio use cases to extend value even further. This story demonstrates how addressing governance, demonstrating clear ROI, and investing in enablement can unlock enterprise-scale AI adoption.`,
        tags: ['Enterprise Scale', 'Financial Services', 'Governance', 'Compliance', 'Executive Dashboard', 'Super Users', 'Copilot Chat Intelligence', 'Change Management', 'ROI', 'Training']
      }
    }
  ]

  await sparkKV.set('customer-stories', realStories)
  return true
}
