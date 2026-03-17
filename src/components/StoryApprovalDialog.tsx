import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Sparkle, ArrowCounterClockwise, PencilSimple, Check } from '@phosphor-icons/react'
import { StorySubmission, GeneratedContent } from '@/lib/types'
import { generateApprovalContent, TranscriptSections } from '@/lib/story-utils'
import { toast } from 'sonner'

interface StoryApprovalDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  submission: StorySubmission | null
  onPublish: (submission: StorySubmission, generated: GeneratedContent) => void
}

type SectionKey = keyof TranscriptSections | 'title' | 'pitch30sec' | 'pitch2min' | 'marketingSummary' | 'tags'

const SECTION_LABELS: Record<keyof TranscriptSections, string> = {
  customerOverview: 'Customer Overview',
  businessChallenge: 'Business Challenge',
  microsoftSolution: 'Microsoft Solution',
  copilotAgents: 'Copilot & Agents',
  impactOutcomes: 'Impact & Outcomes',
  nextSteps: 'Next Steps',
}

const EMPTY_SECTIONS: TranscriptSections = {
  customerOverview: '', businessChallenge: '',
  microsoftSolution: '', copilotAgents: '', impactOutcomes: '', nextSteps: '',
}

export function StoryApprovalDialog({ open, onOpenChange, submission, onPublish }: StoryApprovalDialogProps) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [regenerating, setRegenerating] = useState<SectionKey | null>(null)
  const [isPublishing, setIsPublishing] = useState(false)
  const [editing, setEditing] = useState<SectionKey | null>(null)

  const [sections, setSections] = useState<TranscriptSections>(EMPTY_SECTIONS)
  const [title, setTitle] = useState('')
  const [pitch30sec, setPitch30sec] = useState('')
  const [pitch2min, setPitch2min] = useState('')
  const [marketingSummary, setMarketingSummary] = useState('')
  const [tagsRaw, setTagsRaw] = useState('')

  useEffect(() => {
    if (open && submission) {
      runGenerateAll()
    } else if (!open) {
      setEditing(null)
      setRegenerating(null)
      setIsPublishing(false)
      setSections(EMPTY_SECTIONS)
      setTitle('')
      setPitch30sec('')
      setPitch2min('')
      setMarketingSummary('')
      setTagsRaw('')
    }
  }, [open])

  const applyContent = (content: Awaited<ReturnType<typeof generateApprovalContent>>) => {
    setSections(content.sections)
    setTitle(content.title)
    setPitch30sec(content.pitch30sec)
    setPitch2min(content.pitch2min)
    setMarketingSummary(content.marketingSummary)
    setTagsRaw(content.tags.join(', '))
  }

  const runGenerateAll = async () => {
    if (!submission) return
    setIsGenerating(true)
    try {
      const content = await generateApprovalContent(submission)
      applyContent(content)
    } catch (e) {
      console.error('Approval generation error:', e)
      const msg = e instanceof Error ? e.message : String(e)
      toast.error(`Generation failed: ${msg.slice(0, 120)}`, { duration: 8000 })
    } finally {
      setIsGenerating(false)
    }
  }

  const regenerateSection = async (key: SectionKey) => {
    if (!submission) return
    setRegenerating(key)
    try {
      const content = await generateApprovalContent(submission)
      if (key in SECTION_LABELS) {
        setSections(prev => ({ ...prev, [key]: content.sections[key as keyof TranscriptSections] }))
      } else if (key === 'title') setTitle(content.title)
      else if (key === 'pitch30sec') setPitch30sec(content.pitch30sec)
      else if (key === 'pitch2min') setPitch2min(content.pitch2min)
      else if (key === 'marketingSummary') setMarketingSummary(content.marketingSummary)
      else if (key === 'tags') setTagsRaw(content.tags.join(', '))
      toast.success('Section regenerated')
    } catch {
      toast.error('Regeneration failed')
    } finally {
      setRegenerating(null)
    }
  }

  const handlePublish = () => {
    if (!submission) return
    setIsPublishing(true)
    try {
      const tags = tagsRaw.split(',').map(t => t.trim()).filter(Boolean)
      const generated: GeneratedContent = { pitch30sec, pitch2min, marketingSummary, tags }
      const clean = (s: string, fallback: string) =>
        s && s !== 'Not enough information' ? s : fallback
      const finalSubmission: StorySubmission = {
        ...submission,
        title,
        businessProblem: clean(sections.businessChallenge, submission.businessProblem),
        currentApproach: submission.currentApproach,
        copilotSolution: [sections.microsoftSolution, sections.copilotAgents]
          .filter(s => s && s !== 'Not enough information').join('\n\n') || submission.copilotSolution,
        impact: clean(sections.impactOutcomes, submission.impact),
        scenario: clean(sections.nextSteps, submission.scenario),
      }
      onPublish(finalSubmission, generated)
      onOpenChange(false)
    } finally {
      setIsPublishing(false)
    }
  }

  const renderField = (
    key: SectionKey,
    label: string,
    value: string,
    setter: (v: string) => void,
    multiline = true
  ) => {
    const isEditing = editing === key
    const isRegen = regenerating === key
    const busy = isRegen || isGenerating || isPublishing
    return (
      <div className="space-y-2 p-4 border rounded-lg bg-card">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-semibold">{label}</Label>
          <div className="flex gap-1">
            <Button size="sm" variant="ghost" className="gap-1 text-xs h-7 px-2"
              onClick={() => regenerateSection(key)} disabled={busy}>
              <ArrowCounterClockwise size={12} className={isRegen ? 'animate-spin' : ''} />
              {isRegen ? 'Regenerating…' : 'Regenerate'}
            </Button>
            <Button size="sm" variant="ghost" className="gap-1 text-xs h-7 px-2"
              onClick={() => setEditing(isEditing ? null : key)} disabled={isPublishing}>
              {isEditing ? <Check size={12} weight="bold" /> : <PencilSimple size={12} />}
              {isEditing ? 'Done' : 'Edit'}
            </Button>
          </div>
        </div>
        {isEditing ? (
          multiline
            ? <Textarea value={value} onChange={e => setter(e.target.value)} rows={3} className="text-sm font-normal" />
            : <Input value={value} onChange={e => setter(e.target.value)} className="text-sm" />
        ) : value === 'Not enough information' ? (
          <p className={`text-xs italic text-amber-600 dark:text-amber-400 ${isRegen ? 'opacity-40' : ''}`}>
            Not enough information — add more detail to your submission or click Edit to fill in manually.
          </p>
        ) : (
          <p className={`text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap ${isRegen ? 'opacity-40' : ''}`}>
            {value || <em className="opacity-40 not-italic">Click Edit to add manually</em>}
          </p>
        )}
      </div>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[95vh] flex flex-col gap-0">
        <DialogHeader className="pb-3">
          <DialogTitle className="text-xl flex items-center gap-2">
            <Sparkle className="text-accent" weight="fill" />
            Review &amp; Approve Story
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="flex-1 pr-2 overflow-y-auto" style={{ maxHeight: 'calc(95vh - 180px)' }}>
          {isGenerating ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Sparkle size={40} className="text-accent animate-spin" weight="fill" />
              <p className="text-muted-foreground text-sm">Generating executive summaries…</p>
            </div>
          ) : (
            <div className="space-y-3 pb-2">
              {/* Summary bar */}
              {submission && (
                <div className="p-3 rounded-lg bg-muted/40 flex items-center gap-3 flex-wrap text-xs text-muted-foreground">
                  {submission.logoDataUrl && (
                    <img src={submission.logoDataUrl} alt="logo" className="h-6 w-6 object-contain rounded" />
                  )}
                  <span><strong>Customer:</strong> {submission.customer}</span>
                  <span><strong>Industry:</strong> {submission.industry}</span>
                  <span><strong>Team:</strong> {submission.owningTeam}</span>
                  {submission.submitterName && <span><strong>Submitted by:</strong> {submission.submitterName}</span>}
                </div>
              )}

              {/* Story Title */}
              {renderField('title', 'Story Title', title, setTitle, false)}

              {/* Marketing Summary */}
              <div className="space-y-2 p-4 border-2 border-accent/40 rounded-lg bg-accent/5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkle size={14} weight="fill" className="text-accent" />
                    <Label className="text-sm font-semibold">Highlight</Label>
                  </div>
                  <div className="flex gap-1">
                    <Button size="sm" variant="ghost" className="gap-1 text-xs h-7 px-2"
                      onClick={() => regenerateSection('marketingSummary')}
                      disabled={regenerating === 'marketingSummary' || isGenerating || isPublishing}>
                      <ArrowCounterClockwise size={12} className={regenerating === 'marketingSummary' ? 'animate-spin' : ''} />
                      {regenerating === 'marketingSummary' ? 'Regenerating…' : 'Regenerate'}
                    </Button>
                    <Button size="sm" variant="ghost" className="gap-1 text-xs h-7 px-2"
                      onClick={() => setEditing(editing === 'marketingSummary' ? null : 'marketingSummary')}
                      disabled={isPublishing}>
                      {editing === 'marketingSummary' ? <Check size={12} weight="bold" /> : <PencilSimple size={12} />}
                      {editing === 'marketingSummary' ? 'Done' : 'Edit'}
                    </Button>
                  </div>
                </div>
                {editing === 'marketingSummary' ? (
                  <Textarea value={marketingSummary} onChange={e => setMarketingSummary(e.target.value)}
                    rows={3} className="text-sm font-normal" />
                ) : (
                  <p className={`text-sm leading-relaxed italic font-medium ${
                    regenerating === 'marketingSummary' ? 'opacity-40' : 'text-foreground'
                  }`}>
                    {marketingSummary || <span className="text-muted-foreground font-normal not-italic">Generating…</span>}
                  </p>
                )}
              </div>

              <Separator />
              <p className="text-sm font-semibold">Executive Summaries</p>

              {(Object.keys(SECTION_LABELS) as (keyof TranscriptSections)[]).map(key =>
                renderField(key, SECTION_LABELS[key], sections[key],
                  v => setSections(prev => ({ ...prev, [key]: v })))
              )}

              <Separator />
              <p className="text-sm font-semibold">Generated Pitches</p>

              {renderField('pitch30sec', '30-Second Pitch', pitch30sec, setPitch30sec)}
              {renderField('pitch2min', '2-Minute Pitch', pitch2min, setPitch2min)}

              {/* Tags */}
              <div className="space-y-2 p-4 border rounded-lg bg-card">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-semibold">Tags</Label>
                  <div className="flex gap-1">
                    <Button size="sm" variant="ghost" className="gap-1 text-xs h-7 px-2"
                      onClick={() => regenerateSection('tags')}
                      disabled={regenerating === 'tags' || isGenerating || isPublishing}>
                      <ArrowCounterClockwise size={12} className={regenerating === 'tags' ? 'animate-spin' : ''} />
                      {regenerating === 'tags' ? 'Regenerating…' : 'Regenerate'}
                    </Button>
                    <Button size="sm" variant="ghost" className="gap-1 text-xs h-7 px-2"
                      onClick={() => setEditing(editing === 'tags' ? null : 'tags')}
                      disabled={isPublishing}>
                      {editing === 'tags' ? <Check size={12} weight="bold" /> : <PencilSimple size={12} />}
                      {editing === 'tags' ? 'Done' : 'Edit'}
                    </Button>
                  </div>
                </div>
                {editing === 'tags' ? (
                  <Input value={tagsRaw} onChange={e => setTagsRaw(e.target.value)}
                    placeholder="tag1, tag2, tag3" className="text-sm" />
                ) : (
                  <div className={`flex flex-wrap gap-1.5 ${regenerating === 'tags' ? 'opacity-40' : ''}`}>
                    {tagsRaw.split(',').map(t => t.trim()).filter(Boolean).map((tag, i) => (
                      <Badge key={i} variant="secondary" className="text-xs">{tag}</Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </ScrollArea>

        {!isGenerating && (
          <>
            <Separator className="mt-3" />
            <div className="flex items-center gap-3 pt-3">
              <Button variant="outline" onClick={runGenerateAll}
                disabled={isGenerating || isPublishing} className="gap-2 text-sm">
                <ArrowCounterClockwise size={14} />
                Regenerate All
              </Button>
              <div className="flex-1" />
              <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isPublishing}>
                Cancel
              </Button>
              <Button onClick={handlePublish} disabled={isPublishing || !pitch30sec} className="gap-2">
                <Check size={14} weight="bold" />
                {isPublishing ? 'Publishing…' : 'Approve & Publish'}
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
