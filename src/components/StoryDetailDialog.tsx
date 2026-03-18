import { useEffect, useRef, useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Story } from '@/lib/types'
import { getTeamColors } from '@/lib/team-colors'
import { SpeakerHigh, SpeakerSlash, Sparkle } from '@phosphor-icons/react'
import { cn } from '@/lib/utils'

interface StoryDetailDialogProps {
  story: Story | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onViewExecutiveSummary?: (story: Story) => void
}

export function StoryDetailDialog({ story, open, onOpenChange, onViewExecutiveSummary }: StoryDetailDialogProps) {
  const [playingPitch, setPlayingPitch] = useState<'30sec' | '2min' | null>(null)
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

  useEffect(() => {
    return () => { window.speechSynthesis.cancel() }
  }, [])

  useEffect(() => {
    if (!open) {
      window.speechSynthesis.cancel()
      setPlayingPitch(null)
    }
  }, [open])

  const playPitch = (text: string, type: '30sec' | '2min') => {
    if (playingPitch === type) {
      window.speechSynthesis.cancel()
      setPlayingPitch(null)
      return
    }
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 0.95
    utterance.pitch = 0.9
    utterance.onend = () => setPlayingPitch(null)
    utterance.onerror = () => setPlayingPitch(null)
    utteranceRef.current = utterance
    setPlayingPitch(type)
    window.speechSynthesis.speak(utterance)
  }

  if (!story) return null

  const { submission, generated } = story
  const teamColors = getTeamColors(submission.owningTeam)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col p-0">
        {/* Header */}
        <DialogHeader className="px-6 pt-6 pb-4 border-b flex-shrink-0">
          <div className="flex items-start gap-4">
            {submission.logoDataUrl ? (
              <img
                src={submission.logoDataUrl}
                alt={`${submission.customer} logo`}
                className="h-12 w-12 object-contain rounded border border-border bg-white p-0.5 flex-shrink-0"
              />
            ) : (
              <div className={cn('h-12 w-12 rounded flex-shrink-0 flex items-center justify-center text-white text-xl font-bold', teamColors.badge)}>
                {(submission.customer || 'C').charAt(0).toUpperCase()}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-0.5">Customer</p>
              <DialogTitle className="text-xl font-bold leading-tight">
                {submission.customer || submission.title}
              </DialogTitle>
              {submission.title && submission.customer && (
                <p className="text-sm text-muted-foreground mt-0.5 leading-snug">{submission.title}</p>
              )}
              {submission.industry && (
                <Badge variant="secondary" className="mt-2 text-xs">{submission.industry}</Badge>
              )}
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 min-h-0 overflow-y-auto px-6">
          <div className="space-y-5 py-5">

            {/* Pitch buttons */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => playPitch(generated.pitch30sec, '30sec')}
                className={cn(
                  'flex items-center justify-center gap-2 rounded-lg border-2 px-4 py-3 text-sm font-semibold transition-all',
                  playingPitch === '30sec'
                    ? 'border-violet-500 bg-violet-50 text-violet-700'
                    : 'border-border hover:border-violet-400 hover:bg-violet-50 hover:text-violet-700'
                )}
              >
                {playingPitch === '30sec' ? <SpeakerSlash size={18} weight="fill" /> : <SpeakerHigh size={18} weight="fill" />}
                {playingPitch === '30sec' ? 'Stop' : '▶ 30-Second Pitch'}
              </button>
              <button
                type="button"
                onClick={() => playPitch(generated.pitch2min, '2min')}
                className={cn(
                  'flex items-center justify-center gap-2 rounded-lg border-2 px-4 py-3 text-sm font-semibold transition-all',
                  playingPitch === '2min'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                    : 'border-border hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-700'
                )}
              >
                {playingPitch === '2min' ? <SpeakerSlash size={18} weight="fill" /> : <SpeakerHigh size={18} weight="fill" />}
                {playingPitch === '2min' ? 'Stop' : '▶ 2-Minute Pitch'}
              </button>
            </div>

            <Separator />

            {/* Story fields */}
            {submission.businessProblem && (
              <div className="space-y-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Business Problem</h3>
                <p className="text-sm leading-relaxed">{submission.businessProblem}</p>
              </div>
            )}

            {submission.copilotSolution && (
              <div className="space-y-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Copilot & Agent Solution</h3>
                <p className="text-sm leading-relaxed">{submission.copilotSolution}</p>
              </div>
            )}

            {submission.impact && (
              <div className="space-y-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Impact & Outcomes</h3>
                <p className="text-sm leading-relaxed">{submission.impact}</p>
              </div>
            )}

            {submission.scenario && (
              <div className="space-y-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Next Steps</h3>
                <p className="text-sm leading-relaxed">{submission.scenario}</p>
              </div>
            )}

          </div>
        </div>

        {/* Footer CTA */}
        <div className="px-6 py-4 border-t flex-shrink-0 bg-muted/30 space-y-2">
          <p className="text-xs text-center text-muted-foreground">Want the full breakdown with generate options?</p>
          <Button
            className="w-full gap-2"
            size="lg"
            onClick={() => {
              onOpenChange(false)
              if (onViewExecutiveSummary) onViewExecutiveSummary(story)
            }}
          >
            <Sparkle size={18} weight="fill" />
            View Executive Summary
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
