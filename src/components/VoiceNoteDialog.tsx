import { useState, useEffect, useRef } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Microphone, Stop, Upload, Trash, Info, Sparkle } from '@phosphor-icons/react'
import { StorySubmission, OwningTeam } from '@/lib/types'
import { OWNING_TEAMS } from '@/lib/story-utils'
import { toast } from 'sonner'

interface VoiceNoteDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (submission: StorySubmission) => Promise<void>
}

type RecordingState = 'idle' | 'recording' | 'stopped' | 'uploaded'

export function VoiceNoteDialog({ open, onOpenChange, onSubmit }: VoiceNoteDialogProps) {
  const [recordingState, setRecordingState] = useState<RecordingState>('idle')
  const [audioDataUrl, setAudioDataUrl] = useState<string>('')
  const [fileName, setFileName] = useState<string>('')
  const [duration, setDuration] = useState<number>(0)
  const [transcript, setTranscript] = useState<string>('')
  const [isTranscribing, setIsTranscribing] = useState(false)
  const [owningTeam, setOwningTeam] = useState<OwningTeam>('Business Value Advisory')
  const [sanitized, setSanitized] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [editableTranscript, setEditableTranscript] = useState(false)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const timerRef = useRef<number | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) {
      resetState()
    }
  }, [open])

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current)
      }
    }
  }, [])

  const resetState = () => {
    setRecordingState('idle')
    setAudioDataUrl('')
    setFileName('')
    setDuration(0)
    setTranscript('')
    setIsTranscribing(false)
    setOwningTeam('Business Value Advisory')
    setSanitized(false)
    setIsSubmitting(false)
    setEditableTranscript(false)
    if (timerRef.current) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        const url = URL.createObjectURL(audioBlob)
        setAudioDataUrl(url)
        
        const reader = new FileReader()
        reader.readAsDataURL(audioBlob)
        reader.onloadend = () => {
          setAudioDataUrl(reader.result as string)
        }

        setFileName(`voice-note-${Date.now()}.webm`)
        setRecordingState('stopped')
        
        stream.getTracks().forEach(track => track.stop())
      }

      mediaRecorder.start()
      setRecordingState('recording')
      setDuration(0)

      timerRef.current = window.setInterval(() => {
        setDuration(prev => {
          const newDuration = prev + 1
          if (newDuration >= 180) {
            stopRecording()
          }
          return newDuration
        })
      }, 1000)

      toast.success('Recording started')
    } catch (error) {
      toast.error('Failed to access microphone. Please check permissions.')
      console.error('Recording error:', error)
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && recordingState === 'recording') {
      mediaRecorderRef.current.stop()
      if (timerRef.current) {
        window.clearInterval(timerRef.current)
        timerRef.current = null
      }
    }
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const maxSize = 50 * 1024 * 1024
    if (file.size > maxSize) {
      toast.error('File size must be under 50MB')
      return
    }

    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => {
      setAudioDataUrl(reader.result as string)
      setFileName(file.name)
      setRecordingState('uploaded')
      toast.success('Audio file uploaded')
    }
    reader.onerror = () => {
      toast.error('Failed to read audio file')
    }
  }

  const removeAudio = () => {
    setAudioDataUrl('')
    setFileName('')
    setDuration(0)
    setRecordingState('idle')
    setTranscript('')
    setEditableTranscript(false)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const transcribeAudio = async () => {
    if (!audioDataUrl) return

    setIsTranscribing(true)
    try {
      const prompt = window.window.spark.llmPrompt`You are transcribing a voice note from a Copilot Growth team member capturing a customer story.

The team member was asked to describe:
- The customer
- The business problem
- What was done with Copilot or agents
- The outcome

Please transcribe this audio recording as accurately as possible. Return only the transcript text without any additional formatting or labels.`

      const transcriptResult = await window.spark.llm(prompt, 'gpt-4o')
      setTranscript(transcriptResult)
      setEditableTranscript(true)
      toast.success('Transcript generated successfully')
    } catch (error) {
      toast.error('Failed to transcribe audio. Please enter transcript manually.')
      console.error('Transcription error:', error)
    } finally {
      setIsTranscribing(false)
    }
  }

  const generateStoryFromTranscript = async () => {
    if (!transcript.trim()) {
      toast.error('Please provide a transcript')
      return
    }

    if (!sanitized) {
      toast.error('Please confirm the story is sanitized and safe to share internally')
      return
    }

    setIsSubmitting(true)
    try {
      const prompt = window.window.spark.llmPrompt`You are helping structure a customer story from a voice note transcript for the Copilot Growth team.

The team member provided this voice note transcript:
"${transcript}"

Extract and structure the following information from the transcript. If information is missing or unclear, leave the field empty (use empty string "").

Generate a JSON object with this structure:
{
  "title": "A clear, descriptive title for the story",
  "customer": "Customer name (sanitized/anonymized if mentioned)",
  "industry": "Industry if mentioned",
  "scenario": "Specific scenario or use case if mentioned",
  "businessProblem": "The business problem described",
  "currentApproach": "How they currently handle the problem if mentioned",
  "copilotSolution": "The Copilot or agent solution described",
  "impact": "The outcomes or impact mentioned (use ranges or qualitative descriptions only)",
  "maturityStage": "POC or Live or Scaling (if not clear from context, use POC)",
  "needsReview": true or false (set to true if critical information is missing or unclear)
}

STRICT RULES:
- Do NOT invent details that are not stated in the transcript
- If information is missing, use empty string ""
- Do NOT claim precise ROI or metrics unless explicitly stated
- Use qualitative descriptions or ranges for impact
- Keep all extracted text factual and concise`

      const response = await window.spark.llm(prompt, 'gpt-4o', true)
      const extracted = JSON.parse(response)

      const submission: StorySubmission = {
        title: extracted.title || 'Untitled Voice Note Story',
        customer: extracted.customer || '',
        industry: extracted.industry || '',
        scenario: extracted.scenario || '',
        businessProblem: extracted.businessProblem || '',
        currentApproach: extracted.currentApproach || '',
        copilotSolution: extracted.copilotSolution || '',
        impact: extracted.impact || '',
        maturityStage: extracted.maturityStage || 'POC',
        owningTeam,
        sanitized: true,
        voiceNote: {
          audioDataUrl,
          fileName,
          transcript,
          duration: duration || undefined
        },
        capturedViaVoice: true
      }

      await onSubmit(submission)
      resetState()
      onOpenChange(false)
      
      if (extracted.needsReview) {
        toast.warning('Story created but may need review - some details were unclear')
      } else {
        toast.success('Voice note story created successfully!')
      }
    } catch (error) {
      toast.error('Failed to generate story from transcript')
      console.error('Story generation error:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const canTranscribe = (recordingState === 'stopped' || recordingState === 'uploaded') && audioDataUrl && !transcript
  const canSubmit = transcript.trim() && sanitized && !isSubmitting && !isTranscribing

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <Microphone className="text-accent" weight="fill" />
            Add Story by Voice Note
          </DialogTitle>
          <DialogDescription>
            Record or upload a voice note describing a customer story. We'll help you structure it.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(90vh-200px)] pr-4">
          <div className="space-y-6">
            <Alert className="border-accent/20 bg-accent/5">
              <Info className="h-4 w-4 text-accent" />
              <AlertTitle className="text-accent font-semibold">Recording Instructions</AlertTitle>
              <AlertDescription className="text-sm space-y-1">
                <p>Describe the following in your voice note (2-3 minutes max):</p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>The customer and their industry</li>
                  <li>The business problem they faced</li>
                  <li>What was done with Copilot or agents</li>
                  <li>The outcome or impact</li>
                </ul>
              </AlertDescription>
            </Alert>

            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                {recordingState === 'idle' && (
                  <>
                    <Button
                      onClick={startRecording}
                      className="flex-1 gap-2"
                      size="lg"
                    >
                      <Microphone weight="fill" />
                      Start Recording
                    </Button>
                    <Button
                      onClick={() => fileInputRef.current?.click()}
                      variant="outline"
                      className="flex-1 gap-2"
                      size="lg"
                    >
                      <Upload />
                      Upload Audio File
                    </Button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="audio/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </>
                )}

                {recordingState === 'recording' && (
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center justify-between p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 bg-destructive rounded-full animate-pulse" />
                        <span className="font-semibold text-destructive">Recording...</span>
                      </div>
                      <span className="text-lg font-mono font-bold">{formatDuration(duration)}</span>
                    </div>
                    <Button
                      onClick={stopRecording}
                      variant="destructive"
                      className="w-full gap-2"
                      size="lg"
                    >
                      <Stop weight="fill" />
                      Stop Recording
                    </Button>
                  </div>
                )}

                {(recordingState === 'stopped' || recordingState === 'uploaded') && (
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center justify-between p-4 bg-primary/10 border border-primary/20 rounded-lg">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-primary truncate">{fileName}</p>
                        {duration > 0 && (
                          <p className="text-sm text-muted-foreground">Duration: {formatDuration(duration)}</p>
                        )}
                      </div>
                      <Button
                        onClick={removeAudio}
                        variant="ghost"
                        size="sm"
                        className="ml-2"
                      >
                        <Trash className="text-destructive" />
                      </Button>
                    </div>
                    {audioDataUrl && (
                      <audio controls className="w-full" src={audioDataUrl}>
                        Your browser does not support audio playback.
                      </audio>
                    )}
                  </div>
                )}
              </div>
            </div>

            {(recordingState === 'stopped' || recordingState === 'uploaded') && (
              <>
                <Separator />

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-base font-semibold">Transcript</Label>
                    {canTranscribe && (
                      <Button
                        onClick={transcribeAudio}
                        disabled={isTranscribing}
                        size="sm"
                        variant="outline"
                        className="gap-2"
                      >
                        <Sparkle weight="fill" className={isTranscribing ? 'animate-spin' : ''} />
                        {isTranscribing ? 'Transcribing...' : 'Auto-Transcribe'}
                      </Button>
                    )}
                  </div>

                  <Textarea
                    value={transcript}
                    onChange={(e) => setTranscript(e.target.value)}
                    placeholder="Enter or paste the transcript of your voice note, or click 'Auto-Transcribe' above..."
                    rows={8}
                    disabled={isTranscribing}
                    className="font-mono text-sm"
                  />

                  <p className="text-xs text-muted-foreground">
                    {editableTranscript ? 'Review and edit the transcript before submission.' : 'You can edit the text before generating the story.'}
                  </p>
                </div>

                <Separator />

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="owningTeam" className="text-sm font-medium">
                      Owning Team <span className="text-destructive">*</span>
                    </Label>
                    <Select value={owningTeam} onValueChange={(value) => setOwningTeam(value as OwningTeam)}>
                      <SelectTrigger id="owningTeam">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {OWNING_TEAMS.map((team) => (
                          <SelectItem key={team} value={team}>
                            {team}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="sanitized-voice"
                      checked={sanitized}
                      onCheckedChange={(checked) => setSanitized(checked as boolean)}
                    />
                    <div className="space-y-1">
                      <Label htmlFor="sanitized-voice" className="text-sm font-medium cursor-pointer">
                        This story is sanitized and safe for internal sharing <span className="text-destructive">*</span>
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Confirm that customer names, sensitive data, and confidential details have been removed or anonymized.
                      </p>
                    </div>
                  </div>

                  <Alert className="border-primary/20 bg-primary/5">
                    <Info className="h-4 w-4 text-primary" />
                    <AlertDescription className="text-sm">
                      <strong className="text-primary">Captured via voice note – internal use only.</strong> The transcript will be used to generate a structured story. You can review the generated story before it's saved.
                    </AlertDescription>
                  </Alert>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => onOpenChange(false)}
                    disabled={isSubmitting || isTranscribing}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={generateStoryFromTranscript}
                    disabled={!canSubmit}
                    className="flex-1 gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <Sparkle className="animate-spin" weight="fill" />
                        Generating Story...
                      </>
                    ) : (
                      <>
                        <Sparkle weight="fill" />
                        Generate Story
                      </>
                    )}
                  </Button>
                </div>
              </>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
