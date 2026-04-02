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
import { Microphone, Stop, Upload, Trash, Info, Sparkle, Image, TextT, FileText } from '@phosphor-icons/react'
import { Input } from '@/components/ui/input'
import { StorySubmission, OwningTeam } from '@/lib/types'
import { OWNING_TEAMS } from '@/lib/story-utils'
import { parseDocxFile } from '@/lib/document-utils'
import { toast } from 'sonner'

interface VoiceNoteDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (submission: StorySubmission) => Promise<void>
  defaultInputMethod?: InputMethod
}

export type InputMethod = 'none' | 'textbox' | 'voice' | 'document'
type RecordingState = 'idle' | 'recording' | 'stopped' | 'uploaded'

export function VoiceNoteDialog({ open, onOpenChange, onSubmit, defaultInputMethod }: VoiceNoteDialogProps) {
  // Required fields
  const [customerName, setCustomerName] = useState<string>('')
  const [industry, setIndustry] = useState<string>('')
  const [logoDataUrl, setLogoDataUrl] = useState<string>('')
  const [logoFileName, setLogoFileName] = useState<string>('')
  const [submitterName, setSubmitterName] = useState<string>('')

  // Input method selection
  const [inputMethod, setInputMethod] = useState<InputMethod>('none')

  // Textbox entry fields
  const [tbCustomerBackground, setTbCustomerBackground] = useState<string>('')
  const [tbBusinessChallenge, setTbBusinessChallenge] = useState<string>('')
  const [tbMicrosoftSolution, setTbMicrosoftSolution] = useState<string>('')
  const [tbCopilotAgents, setTbCopilotAgents] = useState<string>('')
  const [tbImpactOutcomes, setTbImpactOutcomes] = useState<string>('')
  const [tbNextSteps, setTbNextSteps] = useState<string>('')

  // Voice / document shared state
  const [recordingState, setRecordingState] = useState<RecordingState>('idle')
  const [audioDataUrl, setAudioDataUrl] = useState<string>('')
  const [fileName, setFileName] = useState<string>('')
  const [duration, setDuration] = useState<number>(0)
  const [transcript, setTranscript] = useState<string>('')
  const [isTranscribing, setIsTranscribing] = useState(false)
  const [editableTranscript, setEditableTranscript] = useState(false)

  // Common
  const [owningTeam, setOwningTeam] = useState<OwningTeam>('Business Value Advisory')
  const [sanitized, setSanitized] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const audioBlobRef = useRef<Blob | null>(null)
  const timerRef = useRef<number | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const docInputRef = useRef<HTMLInputElement>(null)
  const logoInputRef = useRef<HTMLInputElement>(null)
  const recordingStateRef = useRef<RecordingState>('idle')
  const transcribeAbortRef = useRef<AbortController | null>(null)

  // Keep recordingStateRef in sync so the stopRecording closure can read current state
  useEffect(() => { recordingStateRef.current = recordingState }, [recordingState])

  useEffect(() => {
    if (!open) {
      resetState()
    } else if (defaultInputMethod && defaultInputMethod !== 'none') {
      setInputMethod(defaultInputMethod)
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
    setCustomerName('')
    setIndustry('')
    setLogoDataUrl('')
    setLogoFileName('')
    setSubmitterName('')
    setInputMethod('none')
    setTbCustomerBackground('')
    setTbBusinessChallenge('')
    setTbMicrosoftSolution('')
    setTbCopilotAgents('')
    setTbImpactOutcomes('')
    setTbNextSteps('')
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

  // Convert any audio blob to WAV (PCM 16-bit mono 16 kHz) for reliable Azure STT
  const blobToWav = async (blob: Blob): Promise<Blob> => {
    const arrayBuffer = await blob.arrayBuffer()
    const audioCtx = new AudioContext()
    const decoded = await audioCtx.decodeAudioData(arrayBuffer)
    await audioCtx.close()

    const targetSampleRate = 16000
    const offlineCtx = new OfflineAudioContext(1, Math.ceil(decoded.duration * targetSampleRate), targetSampleRate)
    const source = offlineCtx.createBufferSource()
    source.buffer = decoded
    source.connect(offlineCtx.destination)
    source.start(0)
    const resampled = await offlineCtx.startRendering()

    const pcm = resampled.getChannelData(0)
    const int16 = new Int16Array(pcm.length)
    for (let i = 0; i < pcm.length; i++) {
      int16[i] = Math.max(-32768, Math.min(32767, Math.round(pcm[i] * 32767)))
    }
    const wavHeader = new ArrayBuffer(44)
    const view = new DataView(wavHeader)
    const writeStr = (offset: number, s: string) => { for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i)) }
    writeStr(0, 'RIFF')
    view.setUint32(4, 36 + int16.byteLength, true)
    writeStr(8, 'WAVE')
    writeStr(12, 'fmt ')
    view.setUint32(16, 16, true)
    view.setUint16(20, 1, true)        // PCM
    view.setUint16(22, 1, true)        // mono
    view.setUint32(24, targetSampleRate, true)
    view.setUint32(28, targetSampleRate * 2, true)
    view.setUint16(32, 2, true)
    view.setUint16(34, 16, true)
    writeStr(36, 'data')
    view.setUint32(40, int16.byteLength, true)
    return new Blob([wavHeader, int16.buffer], { type: 'audio/wav' })
  }

  const transcribeBlob = async (blob: Blob) => {
    transcribeAbortRef.current?.abort()
    const controller = new AbortController()
    transcribeAbortRef.current = controller

    setIsTranscribing(true)
    try {
      const wavBlob = await blobToWav(blob)
      const res = await fetch('/api/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'audio/wav' },
        body: wavBlob,
        signal: controller.signal,
      })
      // If endpoint doesn't exist (e.g. running in Spark), fall back silently
      if (res.status === 404) {
        toast.info('Auto-transcription is not available — please type your transcript manually.')
        return
      }
      const data = await res.json() as { transcript?: string; error?: string }
      if (data.error === 'not_configured') {
        // Key not set yet — silent fallback, user can type manually
      } else if (!res.ok) {
        toast.error(`Transcription failed: ${data.error || 'unknown error'}`)
      } else {
        setTranscript(data.transcript || '')
        if (data.transcript) toast.success('Transcription complete')
        else toast.info('No speech detected — you can type the transcript manually.')
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        // Transcription server not available — silent fallback
        toast.info('Auto-transcription is not available — please type your transcript manually.')
      }
    } finally {
      setIsTranscribing(false)
    }
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/ogg;codecs=opus')
          ? 'audio/ogg;codecs=opus'
          : 'audio/webm'
      const mediaRecorder = new MediaRecorder(stream, { mimeType })
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data)
      }

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: mediaRecorder.mimeType || 'audio/webm;codecs=opus' })
        audioBlobRef.current = audioBlob
        const reader = new FileReader()
        reader.readAsDataURL(audioBlob)
        reader.onloadend = () => setAudioDataUrl(reader.result as string)
        setFileName(`voice-note-${Date.now()}.webm`)
        setRecordingState('stopped')
        setEditableTranscript(true)
        stream.getTracks().forEach(track => track.stop())
        // POST the audio blob to the server-side Azure proxy
        transcribeBlob(audioBlob)
      }

      mediaRecorder.start()
      setRecordingState('recording')
      setDuration(0)
      setTranscript('')

      timerRef.current = window.setInterval(() => {
        setDuration(prev => {
          if (prev + 1 >= 180) stopRecording()
          return prev + 1
        })
      }, 1000)

      toast.success('Recording started — speak now')
    } catch (error) {
      toast.error('Could not access microphone. Please check browser permissions.')
      console.error('Recording error:', error)
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && recordingStateRef.current === 'recording') {
      mediaRecorderRef.current.stop()
    }
    if (timerRef.current) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
  }

  // ── Manual "Transcribe" retry ────────────────────────────────────────────────
  const startRetranscribe = () => {
    if (!audioBlobRef.current) {
      toast.error('No recording found — please re-record.')
      return
    }
    transcribeBlob(audioBlobRef.current)
  }

  const stopRetranscribe = () => {
    transcribeAbortRef.current?.abort()
  }

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const maxSize = 5 * 1024 * 1024
    if (file.size > maxSize) {
      toast.error('Logo file must be under 5MB')
      return
    }

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file')
      return
    }

    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => {
      setLogoDataUrl(reader.result as string)
      setLogoFileName(file.name)
      toast.success('Logo uploaded')
    }
    reader.onerror = () => {
      toast.error('Failed to read logo file')
    }
  }

  const handleDocumentUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const maxSize = 50 * 1024 * 1024
    if (file.size > maxSize) {
      toast.error('File must be under 50MB')
      return
    }

    try {
      if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
          file.name.endsWith('.docx')) {
        const text = await parseDocxFile(file)
        setTranscript(text)
        setFileName(file.name)
        setEditableTranscript(true)
        toast.success('Document parsed — review the transcript below')
      } else if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
        const text = await file.text()
        setTranscript(text)
        setFileName(file.name)
        setEditableTranscript(true)
        toast.success('Text file loaded — review the transcript below')
      } else if (file.type.startsWith('audio/')) {
        const reader = new FileReader()
        reader.readAsDataURL(file)
        reader.onload = () => {
          setAudioDataUrl(reader.result as string)
          setFileName(file.name)
          setRecordingState('uploaded')
          toast.success('Audio file uploaded')
        }
        reader.onerror = () => toast.error('Failed to read audio file')
      } else {
        toast.error('Unsupported file type. Please upload a .docx, .txt, or audio file.')
      }
    } catch (error) {
      toast.error('Failed to read file')
      console.error('Document upload error:', error)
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

  // No auto-transcription for uploaded files — Web Speech API requires live mic input.

  const submitTextboxEntry = async () => {
    if (!sanitized) {
      toast.error('Please confirm the story is sanitized and safe to share internally')
      return
    }
    setIsSubmitting(true)
    try {
      const submission: StorySubmission = {
        title: `${customerName}: ${industry} Story`,
        customer: customerName,
        logoDataUrl: logoDataUrl || undefined,
        submitterName: submitterName || undefined,
        industry,
        scenario: tbNextSteps,
        businessProblem: tbBusinessChallenge,
        currentApproach: tbCustomerBackground,
        copilotSolution: [tbMicrosoftSolution, tbCopilotAgents].filter(Boolean).join('\n\n'),
        impact: tbImpactOutcomes,
        maturityStage: 'POC',
        owningTeam,
        sanitized: true,
      }

      await onSubmit(submission)
      resetState()
      onOpenChange(false)
      toast.success('Story ready for review!')
    } catch (error) {
      toast.error('Failed to create story')
      console.error('Textbox submission error:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const generateStoryFromTranscript = async () => {
    if (!sanitized) {
      toast.error('Please confirm the story is sanitized and safe to share internally')
      return
    }

    setIsSubmitting(true)
    try {
      // Build the submission directly from what the user provided.
      // The approval dialog runs generateStoryContent to do all AI structuring.
      const submission: StorySubmission = {
        title: `${customerName}: ${industry} Story`,
        customer: customerName,
        logoDataUrl: logoDataUrl || undefined,
        submitterName: submitterName || undefined,
        industry,
        scenario: '',
        businessProblem: transcript,
        currentApproach: '',
        copilotSolution: '',
        impact: '',
        maturityStage: 'POC',
        owningTeam,
        sanitized: true,
        voiceNote: audioDataUrl ? {
          audioDataUrl,
          fileName,
          transcript,
          duration: duration || undefined
        } : undefined,
        capturedViaVoice: true
      }

      await onSubmit(submission)
      resetState()
      onOpenChange(false)
      toast.success('Story ready for review!')
    } catch (error) {
      toast.error('Failed to submit story')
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

  const canProceedToChooseMethod = customerName.trim() !== '' && industry.trim() !== '' && submitterName.trim() !== ''
  const canSubmitTextbox = tbCustomerBackground.trim() !== '' && tbBusinessChallenge.trim() !== '' && tbMicrosoftSolution.trim() !== '' && tbCopilotAgents.trim() !== '' && tbImpactOutcomes.trim() !== '' && tbNextSteps.trim() !== '' && sanitized && !isSubmitting
  const canSubmitVoice = recordingState === 'stopped' && sanitized && !isSubmitting
  const canSubmitVoiceDoc = transcript.trim() !== '' && sanitized && !isSubmitting

  // ── Shared footer (owning team + sanitized checkbox) ───────────────────────
  const renderFooter = (onSubmitFn: () => void, canSubmit: boolean, label: string) => (
    <div className="space-y-4 pt-2">
      <Separator />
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
              <SelectItem key={team} value={team}>{team}</SelectItem>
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
            Confirm that sensitive data and confidential details have been removed or anonymized.
          </p>
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting} className="flex-1">
          Cancel
        </Button>
        <Button onClick={onSubmitFn} disabled={!canSubmit} className="flex-1 gap-2">
          {isSubmitting ? (
            <><Sparkle className="animate-spin" weight="fill" />{label}...</>
          ) : (
            <><Sparkle weight="fill" />{label}</>
          )}
        </Button>
      </div>
    </div>
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="text-2xl flex items-center gap-2">
            <Microphone className="text-accent" weight="fill" />
            Add Story
          </DialogTitle>
          <DialogDescription>
            Provide your customer story details to generate a structured story entry.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 min-h-0 overflow-y-auto pr-2">
          <div className="space-y-6 py-2">

            {/* ── Required fields ─────────────────────────────────────────── */}
            <div className="space-y-4 p-4 border rounded-lg bg-muted/30">
              <p className="text-sm font-semibold">Required Information</p>

              <div className="space-y-2">
                <Label htmlFor="voice-customer-name" className="text-sm font-medium">
                  Name of Customer <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="voice-customer-name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Contoso Ltd."
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Logo of Customer <span className="text-muted-foreground text-xs">(optional)</span></Label>
                {logoDataUrl ? (
                  <div className="flex items-center gap-3 p-3 border rounded-lg bg-background">
                    <img src={logoDataUrl} alt="Customer logo" className="h-10 w-10 object-contain rounded" />
                    <span className="text-sm flex-1 truncate text-muted-foreground">{logoFileName}</span>
                    <Button type="button" variant="ghost" size="sm"
                      onClick={() => { setLogoDataUrl(''); setLogoFileName(''); if (logoInputRef.current) logoInputRef.current.value = '' }}>
                      <Trash className="text-destructive h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <Button type="button" variant="outline" className="w-full gap-2" onClick={() => logoInputRef.current?.click()}>
                    <Image />Upload Logo
                  </Button>
                )}
                <input ref={logoInputRef} type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="voice-industry" className="text-sm font-medium">
                  Industry <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="voice-industry"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  placeholder="e.g. Financial Services, Healthcare, Retail"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="voice-submitter-name" className="text-sm font-medium">
                  Name of Submitter <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="voice-submitter-name"
                  value={submitterName}
                  onChange={(e) => setSubmitterName(e.target.value)}
                  placeholder="Your full name"
                />
              </div>
            </div>

            {/* ── Input method selector ────────────────────────────────────── */}
            {canProceedToChooseMethod && (
              <>
                <div className="space-y-3">
                  <p className="text-sm font-semibold">How would you like to add your story?</p>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setInputMethod('textbox')}
                      className={`flex flex-col items-center gap-1.5 p-3 rounded-lg border-2 transition-colors text-xs font-medium
                        ${inputMethod === 'textbox' ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:border-primary/50 hover:bg-muted/50'}`}
                    >
                      <TextT size={22} weight={inputMethod === 'textbox' ? 'fill' : 'regular'} />
                      Textbox Entry
                    </button>
                    <button
                      type="button"
                      onClick={() => { setInputMethod('voice'); setRecordingState('idle') }}
                      className={`flex flex-col items-center gap-1.5 p-3 rounded-lg border-2 transition-colors text-xs font-medium
                        ${inputMethod === 'voice' ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:border-primary/50 hover:bg-muted/50'}`}
                    >
                      <Microphone size={22} weight={inputMethod === 'voice' ? 'fill' : 'regular'} />
                      Voice Recording
                    </button>
                    <button
                      type="button"
                      onClick={() => setInputMethod('document')}
                      className={`flex flex-col items-center gap-1.5 p-3 rounded-lg border-2 transition-colors text-xs font-medium
                        ${inputMethod === 'document' ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:border-primary/50 hover:bg-muted/50'}`}
                    >
                      <FileText size={22} weight={inputMethod === 'document' ? 'fill' : 'regular'} />
                      Document Upload
                    </button>
                  </div>
                </div>

                {/* ── TEXTBOX ENTRY ────────────────────────────────────────── */}
                {inputMethod === 'textbox' && (
                  <div className="space-y-4">
                    {[
                      { id: 'tb-background', label: 'Customer Background', placeholder: 'Brief context on the organization and their operating environment', value: tbCustomerBackground, setter: setTbCustomerBackground, required: true },
                      { id: 'tb-challenge', label: 'Business Challenge', placeholder: 'The problem or challenge the customer was facing', value: tbBusinessChallenge, setter: setTbBusinessChallenge, required: true },
                      { id: 'tb-solution', label: 'Microsoft Solution', placeholder: 'The Microsoft solution implemented — be specific and name the product', value: tbMicrosoftSolution, setter: setTbMicrosoftSolution, required: true },
                      { id: 'tb-copilot', label: 'Copilot & Agents', placeholder: 'How Copilot, 1P agents, or custom agents were used', value: tbCopilotAgents, setter: setTbCopilotAgents, required: true },
                      { id: 'tb-impact', label: 'Impact & Outcomes', placeholder: 'The results achieved, including specific metrics and measurable outcomes', value: tbImpactOutcomes, setter: setTbImpactOutcomes, required: true },
                      { id: 'tb-next', label: 'Next Steps', placeholder: 'What the customer is exploring or planning next', value: tbNextSteps, setter: setTbNextSteps, required: true },
                    ].map(({ id, label, placeholder, value, setter, required }) => (
                      <div key={id} className="space-y-1">
                        <Label htmlFor={id} className="text-sm font-medium">
                          {label}{required && <span className="text-destructive ml-1">*</span>}
                        </Label>
                        <Textarea
                          id={id}
                          value={value}
                          onChange={(e) => setter(e.target.value)}
                          placeholder={placeholder}
                          rows={3}
                        />
                      </div>
                    ))}
                    {renderFooter(submitTextboxEntry, canSubmitTextbox, 'Generate Story')}
                  </div>
                )}

                {/* ── VOICE RECORDING ─────────────────────────────────────── */}
                {inputMethod === 'voice' && (
                  <div className="space-y-4">
                    <Alert className="border-accent/20 bg-accent/5">
                      <Info className="h-4 w-4 text-accent" />
                      <AlertTitle className="text-accent font-semibold">Recording Instructions</AlertTitle>
                      <AlertDescription className="text-sm space-y-1">
                        <p>Cover the following topics in your voice note (2–3 minutes max):</p>
                        <ul className="list-disc list-inside space-y-1 ml-2">
                          <li><strong>Customer Overview:</strong> Customer name and industry</li>
                          <li><strong>Customer Background:</strong> Brief context on the organization and their operating environment</li>
                          <li><strong>Business Challenge:</strong> The problem or challenge the customer was facing</li>
                          <li><strong>Microsoft Solution:</strong> The Microsoft solution implemented to address the challenge (be specific and name the product)</li>
                          <li><strong>Copilot &amp; Agents:</strong> How Copilot, 1P agents, or custom agents were used</li>
                          <li><strong>Impact &amp; Outcomes:</strong> The results achieved, including specific metrics and measurable outcomes</li>
                          <li><strong>Next Steps:</strong> What the customer is exploring or planning next</li>
                        </ul>
                      </AlertDescription>
                    </Alert>

                    <div className="flex flex-col sm:flex-row gap-3">
                      {recordingState === 'idle' && (
                        <>
                          <Button onClick={startRecording} className="flex-1 gap-2" size="lg">
                            <Microphone weight="fill" />Start Recording
                          </Button>
                          <Button onClick={() => fileInputRef.current?.click()} variant="outline" className="flex-1 gap-2" size="lg">
                            <Upload />Upload Audio File
                          </Button>
                          <input ref={fileInputRef} type="file" accept="audio/*" onChange={handleFileUpload} className="hidden" />
                        </>
                      )}
                    {recordingState === 'recording' && (
                        <div className="flex-1 space-y-3">
                          <div className="flex items-center justify-between p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                            <div className="flex items-center gap-3">
                              <div className="w-3 h-3 bg-destructive rounded-full animate-pulse" />
                              <span className="font-semibold text-destructive">Recording…</span>
                            </div>
                            <span className="text-lg font-mono font-bold">{formatDuration(duration)}</span>
                          </div>
                          <Button onClick={stopRecording} variant="destructive" className="w-full gap-2" size="lg">
                            <Stop weight="fill" />Stop Recording
                          </Button>
                        </div>
                      )}
                      {recordingState === 'stopped' && (
                        <div className="flex-1 space-y-3">
                          <div className="flex items-center justify-between p-4 bg-primary/10 border border-primary/20 rounded-lg">
                            <div>
                              <p className="font-semibold text-primary">Recording complete</p>
                              {duration > 0 && <p className="text-xs text-muted-foreground">Duration: {formatDuration(duration)}</p>}
                            </div>
                            <Button onClick={removeAudio} variant="ghost" size="sm">
                              <Trash className="text-destructive" />
                            </Button>
                          </div>
                          {audioDataUrl && <audio controls className="w-full" src={audioDataUrl}>Your browser does not support audio playback.</audio>}
                        </div>
                      )}
                    </div>

                    {recordingState === 'stopped' && (
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <Label className="text-sm font-medium">Transcript</Label>
                            {isTranscribing ? (
                              <Button size="sm" variant="destructive" className="h-7 text-xs gap-1 px-2" onClick={stopRetranscribe}>
                                <Stop size={12} weight="fill" />Cancel
                              </Button>
                            ) : (
                              <Button size="sm" variant="outline" className="h-7 text-xs gap-1 px-2" onClick={startRetranscribe}>
                                <Sparkle size={12} />Retry Transcription
                              </Button>
                            )}
                          </div>
                          <Textarea
                            value={transcript}
                            onChange={(e) => setTranscript(e.target.value)}
                            placeholder={isTranscribing ? 'Transcribing…' : 'Transcript appears here automatically. Click Retry if empty, or type manually.'}
                            rows={5}
                            className="text-sm"
                          />
                          <p className="text-xs text-muted-foreground">
                            {isTranscribing
                              ? 'Sending audio to transcription service…'
                              : 'Review and edit before submitting.'}
                          </p>
                        </div>

                        {renderFooter(generateStoryFromTranscript, canSubmitVoice, 'Generate Story')}
                      </div>
                    )}
                  </div>
                )}

                {/* ── DOCUMENT UPLOAD ──────────────────────────────────────── */}
                {inputMethod === 'document' && (
                  <div className="space-y-4">
                    <Alert className="border-accent/20 bg-accent/5">
                      <Info className="h-4 w-4 text-accent" />
                      <AlertTitle className="text-accent font-semibold">Document Upload</AlertTitle>
                      <AlertDescription className="text-sm">
                        Upload a transcript or notes document. Accepted formats: <span className="whitespace-nowrap"><strong>.docx</strong>, <strong>.txt</strong></span>
                      </AlertDescription>
                    </Alert>

                    {!transcript && recordingState !== 'uploaded' ? (
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full gap-2 h-16 text-base"
                        onClick={() => docInputRef.current?.click()}
                      >
                        <Upload size={20} />Upload Document (.docx or .txt)
                      </Button>
                    ) : (
                      <div className="flex items-center justify-between p-4 bg-primary/10 border border-primary/20 rounded-lg">
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-primary truncate">{fileName}</p>
                        </div>
                        <Button
                          onClick={() => { setTranscript(''); setFileName(''); setRecordingState('idle'); setAudioDataUrl(''); setEditableTranscript(false); if (docInputRef.current) docInputRef.current.value = '' }}
                          variant="ghost" size="sm" className="ml-2"
                        >
                          <Trash className="text-destructive" />
                        </Button>
                      </div>
                    )}

                    <input ref={docInputRef} type="file" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.txt,text/plain" onChange={handleDocumentUpload} className="hidden" />

                    {recordingState === 'uploaded' && audioDataUrl && (
                      <div className="space-y-2">
                        <audio controls className="w-full" src={audioDataUrl}>Your browser does not support audio playback.</audio>
                        <p className="text-xs text-amber-600 dark:text-amber-400">
                          Audio transcription is not available — please type or paste the transcript in the box below.
                        </p>
                      </div>
                    )}

                    {(transcript || recordingState === 'uploaded') && (
                      <div className="space-y-2">
                        <Label className="text-base font-semibold">Transcript / Content</Label>
                        <Textarea
                          value={transcript}
                          onChange={(e) => setTranscript(e.target.value)}
                          placeholder="Paste or type the transcript here..."
                          className="font-mono text-sm resize-none break-words whitespace-pre-wrap"
                          style={{ minHeight: '120px', maxHeight: '220px', overflowY: 'auto' }}
                        />
                        <p className="text-xs text-muted-foreground">Review and edit the content before generating the story.</p>
                        {renderFooter(generateStoryFromTranscript, canSubmitVoiceDoc, 'Generate Story')}
                      </div>
                    )}

                    {!transcript && recordingState !== 'uploaded' && (
                      <div className="flex gap-3 pt-2">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">Cancel</Button>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            {!canProceedToChooseMethod && (
              <p className="text-xs text-muted-foreground text-center">Fill in the required fields above to continue.</p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
