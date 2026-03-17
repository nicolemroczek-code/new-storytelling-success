import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Card, CardContent } from '@/components/ui/card'
import {
  ArrowLeft, Sparkle, Copy, Check, Eye, Microphone,
  PresentationChart, FileText, Trophy, Globe,
  MicrosoftWordLogo, FilePpt, SpeakerHigh, SpeakerSlash,
} from '@phosphor-icons/react'
import { Story, OutputFormat, Tone } from '@/lib/types'
import { getTeamColors } from '@/lib/team-colors'
import { formatDate } from '@/lib/story-utils'
import { generateStoryPowerPoint, generateStoryWordDocument, downloadBlob, StoryExportData } from '@/lib/export-utils'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { motion, AnimatePresence } from 'framer-motion'

interface StoryDetailPageProps {
  story: Story
  onBack: () => void
  onGenerate: (format: OutputFormat, tone: Tone) => void
}

type UserTone = 'Executive' | 'Marketing' | 'Conversational'

const FORMAT_OPTIONS: {
  id: OutputFormat
  label: string
  description: string
  icon: React.ReactNode
  suggestedTone: UserTone
}[] = [
  {
    id: 'marketing-slide',
    label: 'Marketing Slide',
    description: 'Challenge · Solution · Impact · Next Steps',
    icon: <PresentationChart size={24} weight="fill" />,
    suggestedTone: 'Marketing',
  },
  {
    id: 's500-nomination',
    label: 'S500 Nomination',
    description: 'Structured S500 form questions',
    icon: <Trophy size={24} weight="fill" />,
    suggestedTone: 'Executive',
  },
  {
    id: 'emea-advocacy',
    label: 'EMEA Advocacy',
    description: 'EMEA customer advocacy format',
    icon: <Globe size={24} weight="fill" />,
    suggestedTone: 'Executive',
  },
]

const TONE_OPTIONS: { value: UserTone; label: string; description: string }[] = [
  { value: 'Executive', label: 'Executive', description: 'Strategic, board-ready' },
  { value: 'Marketing', label: 'Marketing', description: 'Compelling, benefit-focused' },
  { value: 'Conversational', label: 'Conversational', description: 'Warm, human, natural' },
]

const TONE_MAP: Record<UserTone, Tone> = {
  Executive: 'Executive',
  Marketing: 'Marketing',
  Conversational: 'Conversational',
}

export function StoryDetailPage({ story, onBack, onGenerate }: StoryDetailPageProps) {
  const [copied30, setCopied30] = useState(false)
  const [copied2min, setCopied2min] = useState(false)
  const [copiedSection, setCopiedSection] = useState<string | null>(null)
  const [selectedFormat, setSelectedFormat] = useState<number>(0)
  const [selectedTone, setSelectedTone] = useState<UserTone>('Executive')
  const [exportingWord, setExportingWord] = useState(false)
  const [exportingPpt, setExportingPpt] = useState(false)
  const [playingPitch, setPlayingPitch] = useState<'30sec' | '2min' | null>(null)
  const pitchUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

  useEffect(() => {
    return () => { window.speechSynthesis.cancel() }
  }, [])

  const playPitch = (text: string, type: '30sec' | '2min') => {
    if (playingPitch === type) {
      window.speechSynthesis.cancel()
      setPlayingPitch(null)
      return
    }
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.onend = () => setPlayingPitch(null)
    utterance.onerror = () => setPlayingPitch(null)
    pitchUtteranceRef.current = utterance
    setPlayingPitch(type)
    window.speechSynthesis.speak(utterance)
  }

  const { submission, generated, viewCount, createdAt } = story
  const teamColors = getTeamColors(submission.owningTeam)
  const fmt = FORMAT_OPTIONS[selectedFormat]

  const handleFormatSelect = (idx: number) => {
    setSelectedFormat(idx)
    setSelectedTone(FORMAT_OPTIONS[idx].suggestedTone)
  }

  const copyToClipboard = async (text: string, type: '30sec' | '2min') => {
    try {
      await navigator.clipboard.writeText(text)
      if (type === '30sec') { setCopied30(true); setTimeout(() => setCopied30(false), 2000) }
      else { setCopied2min(true); setTimeout(() => setCopied2min(false), 2000) }
      toast.success('Copied to clipboard')
    } catch {
      toast.error('Failed to copy')
    }
  }

  const handleGenerate = () => {
    onGenerate(fmt.id, TONE_MAP[selectedTone])
  }

  const buildExportData = (): StoryExportData => ({
    customerName: submission.customer || submission.title,
    submitterName: submission.submitterName,
    logoDataUrl: submission.logoDataUrl,
    title: submission.title,
    highlight: generated.marketingSummary,
    sections: [
      { label: 'Business Problem', content: submission.businessProblem },
      { label: 'Current Approach', content: submission.currentApproach },
      { label: 'Copilot & Agent Solution', content: submission.copilotSolution },
      { label: 'Impact & Outcomes', content: submission.impact },
      { label: 'Next Steps', content: submission.scenario },
    ].filter(s => s.content),
    pitch30sec: generated.pitch30sec,
    pitch2min: generated.pitch2min,
  })

  const handleExportWord = async () => {
    setExportingWord(true)
    try {
      const blob = await generateStoryWordDocument(buildExportData())
      downloadBlob(blob, `${submission.customer || submission.title}.docx`)
      toast.success('Word document downloaded!')
    } catch { toast.error('Failed to export Word') }
    finally { setExportingWord(false) }
  }

  const handleExportPpt = async () => {
    setExportingPpt(true)
    try {
      const blob = await generateStoryPowerPoint(buildExportData())
      downloadBlob(blob, `${submission.customer || submission.title}.pptx`)
      toast.success('PowerPoint downloaded!')
    } catch { toast.error('Failed to export PowerPoint') }
    finally { setExportingPpt(false) }
  }

  const copySection = async (label: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedSection(label)
      setTimeout(() => setCopiedSection(null), 2000)
      toast.success('Copied!')
    } catch { toast.error('Failed to copy') }
  }

  const Section = ({ title, content }: { title: string; content?: string }) => {
    if (!content || content === 'Not enough information') return null
    return (
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{title}</h3>
          <Button size="sm" variant="ghost" className="h-6 gap-1 text-xs px-2"
            onClick={() => copySection(title, content)}>
            {copiedSection === title
              ? <Check size={11} weight="bold" />
              : <Copy size={11} />}
            {copiedSection === title ? 'Copied' : 'Copy'}
          </Button>
        </div>
        <p className="text-sm leading-relaxed">{content}</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 md:px-6 py-6 max-w-5xl">
        {/* Back button */}
        <Button variant="ghost" size="sm" onClick={onBack} className="gap-2 mb-5">
          <ArrowLeft size={16} weight="bold" />
          Back
        </Button>

        {/* Header: company name left, logo right */}
        <div className="flex items-center justify-between gap-4 mb-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Customer</p>
            <h2 className="text-2xl md:text-3xl font-bold leading-tight">
              {submission.customer || submission.title}
            </h2>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <Badge className={cn('font-medium', teamColors.badge, teamColors.badgeText)}>
                {submission.owningTeam}
              </Badge>
              {submission.industry && <Badge variant="secondary">{submission.industry}</Badge>}
              <Badge variant="outline" className="gap-1">
                <Eye size={12} />
                {viewCount} views
              </Badge>
            </div>
          </div>
          {submission.logoDataUrl && (
            <img src={submission.logoDataUrl} alt="logo" className="h-24 w-24 object-contain rounded shrink-0" />
          )}
        </div>

        {/* Story title */}
        <h1 className="text-xl font-semibold mt-4 mb-4 text-muted-foreground leading-snug">
          {submission.title}
        </h1>

        {/* Highlight — each sentence on its own line */}
        {generated.marketingSummary && (
          <div className="mb-6 p-4 rounded-lg border-l-4 border-accent bg-accent/5">
            {generated.marketingSummary
              .split(/(?<=[.!?])\s+/)
              .filter(Boolean)
              .map((sentence, i) => (
                <p key={i} className={cn('text-base font-medium leading-relaxed', i > 0 && 'mt-3')}>
                  {sentence}
                </p>
              ))}
          </div>
        )}

        {/* Meta row + export buttons */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground flex-1">
            {submission.submitterName && <span><strong>Submitted by:</strong> {submission.submitterName}</span>}
            <span>{formatDate(createdAt)}</span>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={handleExportWord} disabled={exportingWord}>
              <MicrosoftWordLogo size={14} weight="fill" className="text-blue-600" />
              {exportingWord ? 'Exporting…' : 'Export Word'}
            </Button>
            <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={handleExportPpt} disabled={exportingPpt}>
              <FilePpt size={14} weight="fill" className="text-orange-500" />
              {exportingPpt ? 'Exporting…' : 'Export PPT'}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* ── Left: Story content ── */}
          <div className="lg:col-span-2 space-y-6">

            {/* Story sections */}
            <Card>
              <CardContent className="pt-5 space-y-5">
                <Section title="Business Problem" content={submission.businessProblem} />
                <Section title="Current Approach" content={submission.currentApproach} />
                <Section title="Copilot & Agent Solution" content={submission.copilotSolution} />
                <Section title="Impact & Outcomes" content={submission.impact} />
                {submission.scenario && <Section title="Next Steps" content={submission.scenario} />}
              </CardContent>
            </Card>

            {/* Voice note */}
            {submission.capturedViaVoice && submission.voiceNote && (
              <Card className="border-accent/30 bg-accent/5">
                <CardContent className="pt-5 space-y-3">
                  <div className="flex items-center gap-2 text-accent font-semibold text-sm">
                    <Microphone weight="fill" size={16} />
                    Captured via Voice Note
                  </div>
                  {submission.voiceNote.audioDataUrl && (
                    <audio controls className="w-full" src={submission.voiceNote.audioDataUrl} />
                  )}
                  {submission.voiceNote.transcript && (
                    <p className="text-sm text-muted-foreground italic bg-background/60 p-3 rounded border">
                      {submission.voiceNote.transcript}
                    </p>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Pitches */}
            {(generated.pitch30sec || generated.pitch2min) && (
              <Card>
                <CardContent className="pt-5 space-y-4">
                  {generated.pitch30sec && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">30-Second Pitch</h3>
                        <div className="flex gap-1">
                          <Button size="sm" variant="ghost" className="h-7 gap-1 text-xs"
                            onClick={() => playPitch(generated.pitch30sec, '30sec')}>
                            {playingPitch === '30sec' ? <SpeakerSlash size={12} /> : <SpeakerHigh size={12} />}
                            {playingPitch === '30sec' ? 'Stop' : 'Listen'}
                          </Button>
                          <Button size="sm" variant="ghost" className="h-7 gap-1 text-xs"
                            onClick={() => copyToClipboard(generated.pitch30sec, '30sec')}>
                            <AnimatePresence mode="wait">
                              {copied30
                                ? <motion.span key="c" initial={{ scale: 0 }} animate={{ scale: 1 }}><Check size={12} /></motion.span>
                                : <motion.span key="u" initial={{ scale: 0 }} animate={{ scale: 1 }}><Copy size={12} /></motion.span>}
                            </AnimatePresence>
                            Copy
                          </Button>
                        </div>
                      </div>
                      <p className="text-sm leading-relaxed">{generated.pitch30sec}</p>
                    </div>
                  )}
                  {generated.pitch30sec && generated.pitch2min && <Separator />}
                  {generated.pitch2min && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">2-Minute Pitch</h3>
                        <div className="flex gap-1">
                          <Button size="sm" variant="ghost" className="h-7 gap-1 text-xs"
                            onClick={() => playPitch(generated.pitch2min, '2min')}>
                            {playingPitch === '2min' ? <SpeakerSlash size={12} /> : <SpeakerHigh size={12} />}
                            {playingPitch === '2min' ? 'Stop' : 'Listen'}
                          </Button>
                          <Button size="sm" variant="ghost" className="h-7 gap-1 text-xs"
                            onClick={() => copyToClipboard(generated.pitch2min, '2min')}>
                            <AnimatePresence mode="wait">
                              {copied2min
                                ? <motion.span key="c" initial={{ scale: 0 }} animate={{ scale: 1 }}><Check size={12} /></motion.span>
                                : <motion.span key="u" initial={{ scale: 0 }} animate={{ scale: 1 }}><Copy size={12} /></motion.span>}
                            </AnimatePresence>
                            Copy
                          </Button>
                        </div>
                      </div>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{generated.pitch2min}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Tags */}
            {generated.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {generated.tags.map((tag, i) => (
                  <Badge key={i} variant="secondary" className="text-xs">{tag}</Badge>
                ))}
              </div>
            )}
          </div>

          {/* ── Right: Generate content ── */}
          <div className="space-y-4">
            <Card className="sticky top-6">
              <CardContent className="pt-5 space-y-4">
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <Sparkle weight="fill" className="text-accent" size={16} />
                  Generate Content
                </div>

                {/* Format selector */}
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Format</p>
                  <div className="grid grid-cols-1 gap-2">
                    {FORMAT_OPTIONS.map((option, idx) => (
                      <button
                        key={`${option.id}-${idx}`}
                        onClick={() => handleFormatSelect(idx)}
                        className={cn(
                          'flex items-start gap-3 p-3 rounded-lg border text-left transition-all',
                          selectedFormat === idx
                            ? 'border-neutral-6 border-l-4 border-l-neutral-9 bg-neutral-3 text-foreground'
                            : 'border-border hover:border-neutral-6 hover:bg-neutral-2'
                        )}
                      >
                        <span className={selectedFormat === idx ? 'text-neutral-11' : 'text-muted-foreground'}>
                          {option.icon}
                        </span>
                        <div>
                          <p className="text-sm font-semibold leading-tight">{option.label}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{option.description}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tone selector */}
                <div className="space-y-2">
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Tone</p>
                    <div className="grid grid-cols-1 gap-1.5">
                      {TONE_OPTIONS.map((tone) => (
                        <button
                          key={tone.value}
                          onClick={() => setSelectedTone(tone.value)}
                          className={cn(
                            'flex items-center justify-between px-3 py-2 rounded-lg border text-left text-sm transition-all',
                            selectedTone === tone.value
                              ? 'border-neutral-6 border-l-4 border-l-neutral-9 bg-neutral-3 text-foreground font-semibold'
                              : 'border-border hover:border-neutral-6 hover:bg-neutral-2'
                          )}
                        >
                          <span>{tone.label}</span>
                          <span className="text-xs text-muted-foreground font-normal">{tone.description}</span>
                        </button>
                      ))}
                    </div>
                </div>

                <Button onClick={handleGenerate} className="w-full gap-2">
                  <Sparkle weight="fill" size={14} />
                  Generate {fmt.label}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
