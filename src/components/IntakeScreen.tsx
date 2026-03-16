import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { UploadSimple, ClipboardText, CheckCircle, PresentationChart, FileText, Globe, ArrowLeft } from '@phosphor-icons/react'
import { parseDocxFile, countWords, fileToBase64 } from '@/lib/document-utils'
import type { OutputFormat } from '@/lib/types'
import { toast } from 'sonner'

interface IntakeScreenProps {
  customerName: string
  customerLogo: string | null
  bvaName: string
  transcriptText: string
  wordCount: number
  outputFormat: OutputFormat
  onCustomerNameChange: (name: string) => void
  onCustomerLogoChange: (logo: string | null) => void
  onBvaNameChange: (name: string) => void
  onTranscriptChange: (text: string, wordCount: number) => void
  onOutputFormatChange: (format: OutputFormat) => void
  onGenerate: () => void
  onBackToLibrary?: () => void
}

export function IntakeScreen({
  customerName,
  customerLogo,
  bvaName,
  transcriptText,
  wordCount,
  outputFormat,
  onCustomerNameChange,
  onCustomerLogoChange,
  onBvaNameChange,
  onTranscriptChange,
  onOutputFormatChange,
  onGenerate,
  onBackToLibrary,
}: IntakeScreenProps) {
  const [uploadMethod, setUploadMethod] = useState<'upload' | 'paste'>('upload')
  const [isProcessing, setIsProcessing] = useState(false)

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.name.endsWith('.docx')) {
      toast.error('Please upload a .docx file')
      return
    }

    setIsProcessing(true)
    try {
      const text = await parseDocxFile(file)
      const words = countWords(text)
      onTranscriptChange(text, words)
      toast.success(`Transcript extracted: ${words} words`)
    } catch (error) {
      console.error('Failed to parse file:', error)
      toast.error('Failed to read file. Try pasting the text instead.')
      setUploadMethod('paste')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file')
      return
    }

    try {
      const base64 = await fileToBase64(file)
      onCustomerLogoChange(base64)
      toast.success('Logo uploaded')
    } catch (error) {
      console.error('Failed to upload logo:', error)
      toast.error('Failed to upload logo')
    }
  }

  const handleTextPaste = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value
    const words = countWords(text)
    onTranscriptChange(text, words)
  }

  const isValid = customerName.trim() && customerLogo && transcriptText.trim()

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        {onBackToLibrary && (
          <Button variant="ghost" size="sm" onClick={onBackToLibrary} className="gap-2">
            <ArrowLeft size={16} />
            Back to Story Library
          </Button>
        )}
        <div className="text-center space-y-2">
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">
            Generate Content
          </h1>
          <p className="text-muted-foreground">
            Transform customer or internal account team conversations into polished marketing content, nomination forms, or advocacy documents
          </p>
        </div>

        <Card className="p-6 space-y-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="customer-name" className="text-sm font-medium">
                Customer Name *
              </Label>
              <Input
                id="customer-name"
                value={customerName}
                onChange={(e) => onCustomerNameChange(e.target.value)}
                placeholder="Enter customer or company name"
                className="mt-1.5"
              />
            </div>

            <div>
              <Label htmlFor="customer-logo" className="text-sm font-medium">
                Customer Logo *
              </Label>
              <div className="mt-1.5">
                <Input
                  id="customer-logo"
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="cursor-pointer"
                />
                {customerLogo && (
                  <div className="mt-3 flex items-center gap-2">
                    <img
                      src={customerLogo}
                      alt="Customer logo preview"
                      className="h-12 w-auto object-contain border rounded"
                    />
                    <Badge variant="secondary" className="gap-1">
                      <CheckCircle size={14} weight="fill" />
                      Logo uploaded
                    </Badge>
                  </div>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="bva-name" className="text-sm font-medium">
                BVA Name
              </Label>
              <Input
                id="bva-name"
                value={bvaName}
                onChange={(e) => onBvaNameChange(e.target.value)}
                placeholder="Enter BVA name (optional)"
                className="mt-1.5"
              />
            </div>

            <div className="space-y-3">
              <Label className="text-sm font-medium">
                Output Format *
              </Label>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => onOutputFormatChange('marketing-slide')}
                  className={`p-4 rounded-lg border-2 transition-all text-left ${
                    outputFormat === 'marketing-slide'
                      ? 'border-primary bg-primary/5'
                      : 'border-border bg-card hover:border-primary/50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-md ${
                      outputFormat === 'marketing-slide'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    }`}>
                      <PresentationChart size={20} weight="duotone" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="font-medium text-sm">Marketing Slide</div>
                      <div className="text-xs text-muted-foreground leading-snug">
                        Polished content with title, summary, and key points
                      </div>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onOutputFormatChange('s500-nomination')}
                  className={`p-4 rounded-lg border-2 transition-all text-left ${
                    outputFormat === 's500-nomination'
                      ? 'border-primary bg-primary/5'
                      : 'border-border bg-card hover:border-primary/50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-md ${
                      outputFormat === 's500-nomination'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    }`}>
                      <FileText size={20} weight="duotone" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="font-medium text-sm">S500 Nomination</div>
                      <div className="text-xs text-muted-foreground leading-snug">
                        S500 Copilot nomination form responses
                      </div>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onOutputFormatChange('emea-advocacy')}
                  className={`p-4 rounded-lg border-2 transition-all text-left ${
                    outputFormat === 'emea-advocacy'
                      ? 'border-primary bg-primary/5'
                      : 'border-border bg-card hover:border-primary/50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-md ${
                      outputFormat === 'emea-advocacy'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    }`}>
                      <Globe size={20} weight="duotone" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="font-medium text-sm">EMEA Advocacy</div>
                      <div className="text-xs text-muted-foreground leading-snug">
                        Advocacy nomination with timeline and metrics
                      </div>
                    </div>
                  </div>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-sm font-medium">Transcript *</Label>
              
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant={uploadMethod === 'upload' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setUploadMethod('upload')}
                  className="gap-2"
                >
                  <UploadSimple size={16} />
                  Upload .docx
                </Button>
                <Button
                  type="button"
                  variant={uploadMethod === 'paste' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setUploadMethod('paste')}
                  className="gap-2"
                >
                  <ClipboardText size={16} />
                  Paste Text
                </Button>
              </div>

              {uploadMethod === 'upload' ? (
                <div>
                  <Input
                    id="transcript-upload"
                    type="file"
                    accept=".docx"
                    onChange={handleFileUpload}
                    disabled={isProcessing}
                    className="cursor-pointer"
                  />
                  {isProcessing && (
                    <p className="text-sm text-muted-foreground mt-2">
                      Processing document...
                    </p>
                  )}
                </div>
              ) : (
                <Textarea
                  id="transcript-paste"
                  value={transcriptText}
                  onChange={handleTextPaste}
                  placeholder="Paste your customer transcript here..."
                  className="min-h-[200px] font-mono text-sm"
                />
              )}

              {transcriptText && (
                <Badge variant="secondary" className="gap-1">
                  <CheckCircle size={14} weight="fill" />
                  {wordCount} words
                </Badge>
              )}
            </div>
          </div>

          <Button
            onClick={onGenerate}
            disabled={!isValid}
            size="lg"
            className="w-full gap-2"
          >
            Generate Content
          </Button>
        </Card>
      </div>
    </div>
  )
}
