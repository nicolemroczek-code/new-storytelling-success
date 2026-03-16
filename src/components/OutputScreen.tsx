import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import {
  Sparkle,
  Copy,
  FileDoc,
  FilePpt,
  LockSimple,
  LockSimpleOpen,
  ArrowLeft,
} from '@phosphor-icons/react'
import type { MarketingContent, Tone, SummaryLength, SectionLocks } from '@/lib/types'
import { EditableField } from './EditableField'
import { EditableBulletList } from './EditableBulletList'
import { toast } from 'sonner'

interface OutputScreenProps {
  customerName: string
  customerLogo: string | null
  content: MarketingContent
  tone: Tone
  summaryLength: SummaryLength
  locks: SectionLocks
  isGenerating: boolean
  onContentChange: (content: MarketingContent) => void
  onToneChange: (tone: Tone) => void
  onSummaryLengthChange: (length: SummaryLength) => void
  onLockToggle: (section: keyof SectionLocks) => void
  onRegenerateSection: (section: keyof MarketingContent) => void
  onRegenerateAll: () => void
  onExportWord: () => void
  onExportPowerPoint: () => void
  onBack: () => void
}

export function OutputScreen({
  customerName,
  customerLogo,
  content,
  tone,
  summaryLength,
  locks,
  isGenerating,
  onContentChange,
  onToneChange,
  onSummaryLengthChange,
  onLockToggle,
  onRegenerateSection,
  onRegenerateAll,
  onExportWord,
  onExportPowerPoint,
  onBack,
}: OutputScreenProps) {
  const copyToClipboard = (text: string, sectionName: string) => {
    navigator.clipboard.writeText(text)
    toast.success(`${sectionName} copied to clipboard`)
  }

  const copyAll = () => {
    const fullText = `${customerName}

${content.title}

${content.summary}

Challenge:
${content.challenge.map((item, i) => `${i + 1}. ${item}`).join('\n')}

Solution:
${content.solution.map((item, i) => `${i + 1}. ${item}`).join('\n')}

Impact:
${content.impact.map((item, i) => `${i + 1}. ${item}`).join('\n')}

What's Next:
${content.nextSteps.map((item, i) => `${i + 1}. ${item}`).join('\n')}`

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

        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold">Marketing Content</h1>
            <p className="text-sm text-muted-foreground">
              Click any field to edit • Lock sections to prevent regeneration
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Tone</label>
              <Select value={tone} onValueChange={(v) => onToneChange(v as Tone)}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Executive">Executive</SelectItem>
                  <SelectItem value="Marketing">Marketing</SelectItem>
                  <SelectItem value="Technical">Technical</SelectItem>
                  <SelectItem value="Neutral">Neutral</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Summary Length</label>
              <Select
                value={summaryLength}
                onValueChange={(v) => onSummaryLengthChange(v as SummaryLength)}
              >
                <SelectTrigger className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Tight">Tight (2 sent.)</SelectItem>
                  <SelectItem value="Expanded">Expanded (3-4)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-muted-foreground invisible">Action</label>
              <Button
                onClick={onRegenerateAll}
                disabled={isGenerating}
                size="sm"
                className="gap-2"
              >
                <Sparkle size={16} />
                Regenerate All
              </Button>
            </div>
          </div>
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
              <div className="flex items-center gap-2">
                {locks.title && (
                  <Badge variant="secondary" className="text-xs">Locked</Badge>
                )}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onLockToggle('title')}
                >
                  {locks.title ? (
                    <LockSimple size={16} weight="fill" />
                  ) : (
                    <LockSimpleOpen size={16} />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(content.title, 'Title')}
                >
                  <Copy size={16} />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onRegenerateSection('title')}
                  disabled={isGenerating || locks.title}
                  className="gap-1"
                >
                  <Sparkle size={14} />
                  Regenerate
                </Button>
              </div>
            </div>
            <EditableField
              value={content.title}
              onChange={(value) => onContentChange({ ...content, title: value })}
              className="text-2xl font-semibold text-primary"
            />
          </div>

          <Separator />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-medium">Summary</h3>
                {locks.summary && (
                  <Badge variant="secondary" className="text-xs">Locked</Badge>
                )}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onLockToggle('summary')}
                >
                  {locks.summary ? (
                    <LockSimple size={16} weight="fill" />
                  ) : (
                    <LockSimpleOpen size={16} />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(content.summary, 'Summary')}
                >
                  <Copy size={16} />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onRegenerateSection('summary')}
                  disabled={isGenerating || locks.summary}
                  className="gap-1"
                >
                  <Sparkle size={14} />
                  Regenerate
                </Button>
              </div>
            </div>
            <EditableField
              value={content.summary}
              onChange={(value) => onContentChange({ ...content, summary: value })}
              className="text-base leading-relaxed"
              multiline
            />
          </div>

          <Separator />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-medium">Challenge</h3>
                {locks.challenge && (
                  <Badge variant="secondary" className="text-xs">Locked</Badge>
                )}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onLockToggle('challenge')}
                >
                  {locks.challenge ? (
                    <LockSimple size={16} weight="fill" />
                  ) : (
                    <LockSimpleOpen size={16} />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    copyToClipboard(content.challenge.join('\n'), 'Challenge')
                  }
                >
                  <Copy size={16} />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onRegenerateSection('challenge')}
                  disabled={isGenerating || locks.challenge}
                  className="gap-1"
                >
                  <Sparkle size={14} />
                  Regenerate
                </Button>
              </div>
            </div>
            <EditableBulletList
              items={content.challenge}
              onChange={(items) => onContentChange({ ...content, challenge: items })}
            />
          </div>

          <Separator />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-medium">Solution</h3>
                {locks.solution && (
                  <Badge variant="secondary" className="text-xs">Locked</Badge>
                )}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onLockToggle('solution')}
                >
                  {locks.solution ? (
                    <LockSimple size={16} weight="fill" />
                  ) : (
                    <LockSimpleOpen size={16} />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    copyToClipboard(content.solution.join('\n'), 'Solution')
                  }
                >
                  <Copy size={16} />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onRegenerateSection('solution')}
                  disabled={isGenerating || locks.solution}
                  className="gap-1"
                >
                  <Sparkle size={14} />
                  Regenerate
                </Button>
              </div>
            </div>
            <EditableBulletList
              items={content.solution}
              onChange={(items) => onContentChange({ ...content, solution: items })}
            />
          </div>

          <Separator />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-medium">Impact</h3>
                {locks.impact && (
                  <Badge variant="secondary" className="text-xs">Locked</Badge>
                )}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onLockToggle('impact')}
                >
                  {locks.impact ? (
                    <LockSimple size={16} weight="fill" />
                  ) : (
                    <LockSimpleOpen size={16} />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    copyToClipboard(content.impact.join('\n'), 'Impact')
                  }
                >
                  <Copy size={16} />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onRegenerateSection('impact')}
                  disabled={isGenerating || locks.impact}
                  className="gap-1"
                >
                  <Sparkle size={14} />
                  Regenerate
                </Button>
              </div>
            </div>
            <EditableBulletList
              items={content.impact}
              onChange={(items) => onContentChange({ ...content, impact: items })}
            />
          </div>

          <Separator />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-medium">What's Next</h3>
                {locks.nextSteps && (
                  <Badge variant="secondary" className="text-xs">Locked</Badge>
                )}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onLockToggle('nextSteps')}
                >
                  {locks.nextSteps ? (
                    <LockSimple size={16} weight="fill" />
                  ) : (
                    <LockSimpleOpen size={16} />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    copyToClipboard(content.nextSteps.join('\n'), "What's Next")
                  }
                >
                  <Copy size={16} />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onRegenerateSection('nextSteps')}
                  disabled={isGenerating || locks.nextSteps}
                  className="gap-1"
                >
                  <Sparkle size={14} />
                  Regenerate
                </Button>
              </div>
            </div>
            <EditableBulletList
              items={content.nextSteps}
              onChange={(items) => onContentChange({ ...content, nextSteps: items })}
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
