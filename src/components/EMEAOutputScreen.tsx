import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Copy,
  FileDoc,
  FilePpt,
  ArrowLeft,
} from '@phosphor-icons/react'
import type { EMEAContent } from '@/lib/types'
import { EditableField } from './EditableField'
import { toast } from 'sonner'

interface EMEAOutputScreenProps {
  customerName: string
  customerLogo: string | null
  content: EMEAContent
  isGenerating: boolean
  onContentChange: (content: EMEAContent) => void
  onExportWord: () => void
  onExportPowerPoint: () => void
  onBack: () => void
}

export function EMEAOutputScreen({
  customerName,
  customerLogo,
  content,
  isGenerating,
  onContentChange,
  onExportWord,
  onExportPowerPoint,
  onBack,
}: EMEAOutputScreenProps) {
  const copyToClipboard = (text: string, sectionName: string) => {
    navigator.clipboard.writeText(text)
    toast.success(`${sectionName} copied to clipboard`)
  }

  const copyAll = () => {
    const fullText = `${customerName}

EMEA ADVOCACY NOMINATION FORM

Story Summary: The Challenge
${content.challenge}

Story Summary: The Solution
${content.solution}

Customer Benefits and Measurable Impact
${content.benefits}

Deployment Timeline
${content.timeline}

Deal Size
${content.dealSize}`

    navigator.clipboard.writeText(fullText)
    toast.success('All content copied to clipboard')
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={onBack} className="gap-2">
            <ArrowLeft size={16} />
            Back to Intake
          </Button>
          
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onExportWord}
              disabled={isGenerating}
              className="gap-2"
            >
              <FileDoc size={16} />
              Export Word
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={onExportPowerPoint}
              disabled={isGenerating}
              className="gap-2"
            >
              <FilePpt size={16} />
              Export PowerPoint
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-semibold">EMEA Advocacy Nomination Form</h1>
          <p className="text-sm text-muted-foreground">
            Click any field to edit • Generated from customer transcript
          </p>
        </div>

        <Card className="p-6 md:p-8 space-y-6">
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">{customerName}</h2>
            {customerLogo && (
              <img
                src={customerLogo}
                alt={`${customerName} logo`}
                className="h-16 w-auto object-contain"
              />
            )}
          </div>

          <Separator />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Story Summary: The Challenge</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyToClipboard(content.challenge, 'Challenge')}
              >
                <Copy size={16} />
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              What business challenges and pain points was the customer trying to solve?
            </p>
            <EditableField
              value={content.challenge}
              onChange={(value) => onContentChange({ ...content, challenge: value })}
              className="text-base leading-relaxed"
              multiline
            />
          </div>

          <Separator />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Story Summary: The Solution</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyToClipboard(content.solution, 'Solution')}
              >
                <Copy size={16} />
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              How did Microsoft solutions address their business challenge? How did we help?
            </p>
            <EditableField
              value={content.solution}
              onChange={(value) => onContentChange({ ...content, solution: value })}
              className="text-base leading-relaxed"
              multiline
            />
          </div>

          <Separator />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Customer Benefits and Measurable Impact</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyToClipboard(content.benefits, 'Benefits')}
              >
                <Copy size={16} />
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              What concrete results has the customer experienced? Please include at least two actual metrics (e.g., 35% increase in customer service productivity).
            </p>
            <EditableField
              value={content.benefits}
              onChange={(value) => onContentChange({ ...content, benefits: value })}
              className="text-base leading-relaxed"
              multiline
            />
          </div>

          <Separator />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Deployment Timeline</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyToClipboard(content.timeline, 'Timeline')}
              >
                <Copy size={16} />
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              When was the solution or product deployed, and how long has it been live? Please define actual date/Month (e.g., Live from February 2025).
            </p>
            <EditableField
              value={content.timeline}
              onChange={(value) => onContentChange({ ...content, timeline: value })}
              className="text-base leading-relaxed"
              multiline
            />
          </div>

          <Separator />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Deal Size</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyToClipboard(content.dealSize, 'Deal Size')}
              >
                <Copy size={16} />
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Number of seats, ACR, cloud revenue. Note: This is for internal purposes only and cannot be shared in public success stories.
            </p>
            <EditableField
              value={content.dealSize}
              onChange={(value) => onContentChange({ ...content, dealSize: value })}
              className="text-base leading-relaxed"
              multiline
            />
          </div>
        </Card>

        <div className="flex justify-center">
          <Button onClick={copyAll} variant="secondary" className="gap-2">
            <Copy size={16} />
            Copy All Content
          </Button>
        </div>
      </div>
    </div>
  )
}
