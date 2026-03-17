import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sparkle,
  Copy,
  FilePpt,
  ArrowLeft,
  MicrosoftWordLogo,
} from '@phosphor-icons/react'
import type { EMEAContent, Tone, OwningTeam } from '@/lib/types'
import { EditableField } from './EditableField'
import { toast } from 'sonner'
import { getTeamColors } from '@/lib/team-colors'
import { cn } from '@/lib/utils'

interface EMEAOutputScreenProps {
  customerName: string
  customerLogo: string | null
  submittedBy?: string
  submitterName?: string
  submittedDate?: string
  industry?: string
  content: EMEAContent
  tone: Tone
  isGenerating: boolean
  onContentChange: (content: EMEAContent) => void
  onToneChange: (tone: Tone) => void
  onRegenerateAll: () => void
  onRegenerateSection: (section: keyof EMEAContent) => void
  onExportWord: () => void
  onExportPowerPoint: () => void
  onBack: () => void
}

export function EMEAOutputScreen({
  customerName,
  customerLogo,
  submittedBy,
  submitterName,
  submittedDate,
  industry,
  content,
  tone,
  isGenerating,
  onContentChange,
  onToneChange,
  onRegenerateAll,
  onRegenerateSection,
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
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 md:px-6 py-6 max-w-5xl space-y-6">
        {/* Back button */}
        <Button variant="ghost" size="sm" onClick={onBack} className="gap-2">
          <ArrowLeft size={16} weight="bold" />
          Back
        </Button>

        {/* Header: company name left, logo right */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Customer</p>
            <h2 className="text-2xl md:text-3xl font-bold leading-tight">{customerName}</h2>
            {(submittedBy || industry) && (
              <div className="flex flex-wrap items-center gap-2 mt-2">
                {submittedBy && (() => { const tc = getTeamColors(submittedBy as OwningTeam); return <Badge className={cn('font-medium', tc.badge, tc.badgeText)}>{submittedBy}</Badge> })()}
                {industry && <Badge variant="secondary">{industry}</Badge>}
              </div>
            )}
          </div>
          {customerLogo && (
            <img src={customerLogo} alt={`${customerName} logo`} className="h-24 w-24 object-contain rounded shrink-0" />
          )}
        </div>

        {/* Meta row + export buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground flex-1">
            {submitterName && <span><strong>Submitted by:</strong> {submitterName}</span>}
            {submittedDate && <span>{submittedDate}</span>}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={onExportWord} disabled={isGenerating} className="gap-1.5 text-xs">
              <MicrosoftWordLogo size={14} weight="fill" className="text-blue-600" />
              Export Word
            </Button>
            <Button variant="outline" size="sm" onClick={onExportPowerPoint} disabled={isGenerating} className="gap-1.5 text-xs">
              <FilePpt size={14} weight="fill" className="text-orange-500" />
              Export PowerPoint
            </Button>
          </div>
        </div>

        {/* Format title + controls */}
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div className="space-y-1">
            <h1 className="text-xl font-semibold">EMEA Advocacy Nomination Form</h1>
            <p className="text-sm text-muted-foreground">Click any field to edit • Regenerate to refresh content</p>
          </div>
          <div className="flex flex-wrap gap-3 items-end">
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Tone</label>
              <Select value={tone} onValueChange={(v) => onToneChange(v as Tone)}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Executive">Executive</SelectItem>
                  <SelectItem value="Marketing">Marketing</SelectItem>
                  <SelectItem value="Conversational">Conversational</SelectItem>
                  <SelectItem value="Technical">Technical</SelectItem>
                  <SelectItem value="Neutral">Neutral</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={onRegenerateAll} disabled={isGenerating} size="sm" className="gap-2">
              <Sparkle size={16} />
              Regenerate All
            </Button>
          </div>
        </div>

        <Card className="p-6 md:p-8 space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Story Summary: The Challenge</h3>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => copyToClipboard(content.challenge, 'Challenge')}><Copy size={16} /></Button>
                <Button variant="outline" size="sm" onClick={() => onRegenerateSection('challenge')} disabled={isGenerating} className="gap-1"><Sparkle size={14} />Regenerate</Button>
              </div>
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
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => copyToClipboard(content.solution, 'Solution')}><Copy size={16} /></Button>
                <Button variant="outline" size="sm" onClick={() => onRegenerateSection('solution')} disabled={isGenerating} className="gap-1"><Sparkle size={14} />Regenerate</Button>
              </div>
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
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => copyToClipboard(content.benefits, 'Benefits')}><Copy size={16} /></Button>
                <Button variant="outline" size="sm" onClick={() => onRegenerateSection('benefits')} disabled={isGenerating} className="gap-1"><Sparkle size={14} />Regenerate</Button>
              </div>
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
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => copyToClipboard(content.timeline, 'Timeline')}><Copy size={16} /></Button>
                <Button variant="outline" size="sm" onClick={() => onRegenerateSection('timeline')} disabled={isGenerating} className="gap-1"><Sparkle size={14} />Regenerate</Button>
              </div>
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
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => copyToClipboard(content.dealSize, 'Deal Size')}><Copy size={16} /></Button>
                <Button variant="outline" size="sm" onClick={() => onRegenerateSection('dealSize')} disabled={isGenerating} className="gap-1"><Sparkle size={14} />Regenerate</Button>
              </div>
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
