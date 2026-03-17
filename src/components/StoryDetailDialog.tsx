import { useState, useEffect, useRef } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Story, VoiceStyle } from '@/lib/types'
import { formatDate } from '@/lib/story-utils'
import { getTeamColors } from '@/lib/team-colors'
import { AudioPitchPlayer } from '@/components/AudioPitchPlayer'
import { Copy, Check, Tag, Eye, Microphone, Sparkle, SpeakerHigh, SpeakerSlash } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'

interface StoryDetailDialogProps {
  story: Story | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onGenerateContent?: (story: Story) => void
}

export function StoryDetailDialog({ story, open, onOpenChange, onGenerateContent }: StoryDetailDialogProps) {
  const [copied30, setCopied30] = useState(false)
  const [copied2min, setCopied2min] = useState(false)
  const [selectedVoice, setSelectedVoice] = useState<VoiceStyle>('Confident Executive')
  const [playingPitch, setPlayingPitch] = useState<'30sec' | '2min' | null>(null)
  const pitchUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

  useEffect(() => {
    return () => { window.speechSynthesis.cancel() }
  }, [])

  const voiceParams: Record<VoiceStyle, { rate: number; pitch: number }> = {
    'Confident Executive': { rate: 0.95, pitch: 0.9 },
    'Conversational & Warm': { rate: 1.0, pitch: 1.1 },
    'Analytical & Calm': { rate: 0.85, pitch: 0.95 },
    'Energetic & Persuasive': { rate: 1.1, pitch: 1.15 },
  }

  const playPitch = (text: string, type: '30sec' | '2min') => {
    if (playingPitch === type) {
      window.speechSynthesis.cancel()
      setPlayingPitch(null)
      return
    }
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    const params = voiceParams[selectedVoice]
    utterance.rate = params.rate
    utterance.pitch = params.pitch
    utterance.onend = () => setPlayingPitch(null)
    utterance.onerror = () => setPlayingPitch(null)
    pitchUtteranceRef.current = utterance
    setPlayingPitch(type)
    window.speechSynthesis.speak(utterance)
  }

  if (!story) return null

  const { submission, generated, viewCount, createdAt } = story
  const teamColors = getTeamColors(submission.owningTeam)

  const copyToClipboard = async (text: string, type: '30sec' | '2min') => {
    try {
      await navigator.clipboard.writeText(text)
      if (type === '30sec') {
        setCopied30(true)
        setTimeout(() => setCopied30(false), 2000)
      } else {
        setCopied2min(true)
        setTimeout(() => setCopied2min(false), 2000)
      }
      toast.success(`${type === '30sec' ? '30-second' : '2-minute'} pitch copied to clipboard!`)
    } catch (error) {
      toast.error('Failed to copy to clipboard')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl leading-tight pr-8">
            {submission.title}
          </DialogTitle>
          <div className="flex flex-wrap items-center gap-2 pt-2">
            {submission.industry && (
              <Badge variant="secondary">{submission.industry}</Badge>
            )}
            {submission.scenario && (
              <Badge variant="outline">{submission.scenario}</Badge>
            )}
            <Badge 
              className={cn(
                "font-medium",
                teamColors.badge,
                teamColors.badgeText
              )}
            >
              {submission.owningTeam}
            </Badge>
            <Badge variant="outline">{submission.maturityStage}</Badge>
            <Badge variant="outline" className="ml-auto">
              <Eye size={14} className="mr-1" />
              {viewCount} views
            </Badge>
          </div>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(90vh-200px)] pr-4">
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-muted-foreground">
                  Pitch voice (demo)
                </label>
              </div>
              <Select value={selectedVoice} onValueChange={(value) => setSelectedVoice(value as VoiceStyle)}>
                <SelectTrigger className="w-full max-w-xs">
                  <SelectValue placeholder="Select a voice style" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Confident Executive">Confident Executive</SelectItem>
                  <SelectItem value="Conversational & Warm">Conversational & Warm</SelectItem>
                  <SelectItem value="Analytical & Calm">Analytical & Calm</SelectItem>
                  <SelectItem value="Energetic & Persuasive">Energetic & Persuasive</SelectItem>
                </SelectContent>
              </Select>
              <AudioPitchPlayer 
                story={{
                  ...story,
                  submission: {
                    ...story.submission,
                    voiceStyle: selectedVoice
                  }
                }} 
                variant="detail" 
              />
            </div>
            <Separator />

            {submission.capturedViaVoice && submission.voiceNote && (
              <>
                <div className="bg-accent/10 border border-accent/20 p-4 rounded-lg space-y-3">
                  <div className="flex items-center gap-2 text-accent font-semibold">
                    <Microphone weight="fill" />
                    <span>Captured via Voice Note – Internal Use Only</span>
                  </div>
                  {submission.voiceNote.audioDataUrl && (
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">
                        {submission.voiceNote.fileName}
                        {submission.voiceNote.duration && ` (${Math.floor(submission.voiceNote.duration / 60)}:${(submission.voiceNote.duration % 60).toString().padStart(2, '0')})`}
                      </p>
                      <audio controls className="w-full" src={submission.voiceNote.audioDataUrl}>
                        Your browser does not support audio playback.
                      </audio>
                    </div>
                  )}
                  {submission.voiceNote.transcript && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Transcript:</p>
                      <p className="text-sm text-muted-foreground italic bg-background/50 p-3 rounded border">
                        {submission.voiceNote.transcript}
                      </p>
                    </div>
                  )}
                </div>
                <Separator />
              </>
            )}

            <div>
              <h3 className="text-sm font-bold uppercase tracking-wide text-primary mb-2">
                Customer
              </h3>
              <p className="text-base leading-relaxed">{submission.customer}</p>
            </div>

            <Separator />

            <div>
              <h3 className="text-sm font-bold uppercase tracking-wide text-primary mb-2">
                Business Problem
              </h3>
              <p className="text-base leading-relaxed">{submission.businessProblem}</p>
            </div>

            <div>
              <h3 className="text-sm font-bold uppercase tracking-wide text-primary mb-2">
                Current Approach
              </h3>
              <p className="text-base leading-relaxed">{submission.currentApproach}</p>
            </div>

            <div>
              <h3 className="text-sm font-bold uppercase tracking-wide text-primary mb-2">
                Copilot / Agent Solution
              </h3>
              <p className="text-base leading-relaxed">{submission.copilotSolution}</p>
            </div>

            <div>
              <h3 className="text-sm font-bold uppercase tracking-wide text-primary mb-2">
                Impact
              </h3>
              <p className="text-base leading-relaxed">{submission.impact}</p>
            </div>

            <Separator />

            <div className="space-y-3 bg-muted p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wide text-primary">
                  30-Second Pitch
                </h3>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => playPitch(generated.pitch30sec, '30sec')}
                    className="gap-2"
                  >
                    {playingPitch === '30sec' ? <SpeakerSlash size={15} /> : <SpeakerHigh size={15} />}
                    {playingPitch === '30sec' ? 'Stop' : 'Listen'}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboard(generated.pitch30sec, '30sec')}
                    className="gap-2"
                  >
                    <AnimatePresence mode="wait">
                      {copied30 ? (
                        <motion.div
                          key="check"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                        >
                          <Check weight="bold" className="text-green-600" />
                        </motion.div>
                      ) : (
                        <motion.div
                          key="copy"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                        >
                          <Copy />
                        </motion.div>
                      )}
                    </AnimatePresence>
                    Copy
                  </Button>
                </div>
              </div>
              <p className="text-base leading-relaxed">{generated.pitch30sec}</p>
            </div>

            <div className="space-y-3 bg-muted p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wide text-primary">
                  2-Minute Pitch
                </h3>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => playPitch(generated.pitch2min, '2min')}
                    className="gap-2"
                  >
                    {playingPitch === '2min' ? <SpeakerSlash size={15} /> : <SpeakerHigh size={15} />}
                    {playingPitch === '2min' ? 'Stop' : 'Listen'}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboard(generated.pitch2min, '2min')}
                    className="gap-2"
                  >
                    <AnimatePresence mode="wait">
                      {copied2min ? (
                        <motion.div
                          key="check"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                        >
                          <Check weight="bold" className="text-green-600" />
                        </motion.div>
                      ) : (
                        <motion.div
                          key="copy"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                        >
                          <Copy />
                        </motion.div>
                      )}
                    </AnimatePresence>
                    Copy
                  </Button>
                </div>
              </div>
              <p className="text-base leading-relaxed whitespace-pre-line">{generated.pitch2min}</p>
            </div>

            <Separator />

            <div>
              <h3 className="text-sm font-bold uppercase tracking-wide text-primary mb-3 flex items-center gap-2">
                <Tag weight="fill" />
                Tags
              </h3>
              <div className="flex flex-wrap gap-2">
                {generated.tags.map((tag, idx) => (
                  <Badge key={idx} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>

            <Separator />

            <div className="space-y-2 text-sm text-muted-foreground">
              <div>
                <span className="font-medium">Submitted:</span> {formatDate(createdAt)}
              </div>
              <div>
                <span className="font-medium">Maturity Stage:</span> {submission.maturityStage}
              </div>
              <div>
                <span className="font-medium">Owning Team:</span> {submission.owningTeam}
              </div>
            </div>
          </div>
        </ScrollArea>

        {onGenerateContent && (
          <div className="pt-4 border-t">
            <Button
              onClick={() => onGenerateContent(story)}
              className="w-full gap-2"
              size="lg"
            >
              <Sparkle size={18} weight="duotone" />
              Generate Content (Marketing Slide, S500, EMEA)
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
