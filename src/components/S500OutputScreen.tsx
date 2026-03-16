import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Copy,
  FileDoc,
  FilePpt,
  ArrowLeft,
} from '@phosphor-icons/react'
import type { S500Content } from '@/lib/types'
import { EditableField } from './EditableField'
import { toast } from 'sonner'

interface S500OutputScreenProps {
  customerName: string
  customerLogo: string | null
  content: S500Content
  isGenerating: boolean
  onContentChange: (content: S500Content) => void
  onExportWord: () => void
  onExportPowerPoint: () => void
  onBack: () => void
}

export function S500OutputScreen({
  customerName,
  customerLogo,
  content,
  isGenerating,
  onContentChange,
  onExportWord,
  onExportPowerPoint,
  onBack,
}: S500OutputScreenProps) {
  const copyToClipboard = (text: string, sectionName: string) => {
    navigator.clipboard.writeText(text)
    toast.success(`${sectionName} copied to clipboard`)
  }

  const copyAll = () => {
    const fullText = `${customerName}

S500 NOMINATION FORM

What specific business challenge was the customer aiming to address with Copilot?
${content.businessChallenge}

Include the main message, target audience, and any specific goals.
${content.mainMessage}

Highlight a specific business area where Copilot has made a significant impact.
${content.impactHighlight}

Did the customer consider alternative solutions?
${content.alternatives}`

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
          <h1 className="text-2xl font-semibold">S500 Nomination Form</h1>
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
              <h3 className="text-lg font-medium">What specific business challenge was the customer aiming to address with Copilot?</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyToClipboard(content.businessChallenge, 'Business Challenge')}
              >
                <Copy size={16} />
              </Button>
            </div>
            <EditableField
              value={content.businessChallenge}
              onChange={(value) => onContentChange({ ...content, businessChallenge: value })}
              className="text-base leading-relaxed"
              multiline
            />
          </div>

          <Separator />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Include the main message, target audience, and any specific goals</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyToClipboard(content.mainMessage, 'Main Message')}
              >
                <Copy size={16} />
              </Button>
            </div>
            <EditableField
              value={content.mainMessage}
              onChange={(value) => onContentChange({ ...content, mainMessage: value })}
              className="text-base leading-relaxed"
              multiline
            />
          </div>

          <Separator />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Highlight a specific business area where Copilot has made a significant impact</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyToClipboard(content.impactHighlight, 'Impact Highlight')}
              >
                <Copy size={16} />
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Include details about the agent itself, along with relevant metrics and the overall impact.
            </p>
            <EditableField
              value={content.impactHighlight}
              onChange={(value) => onContentChange({ ...content, impactHighlight: value })}
              className="text-base leading-relaxed"
              multiline
            />
          </div>

          <Separator />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Did the customer consider alternative solutions?</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyToClipboard(content.alternatives, 'Alternatives')}
              >
                <Copy size={16} />
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Which ones were evaluated and what led to the decision to choose Copilot over the others?
            </p>
            <EditableField
              value={content.alternatives}
              onChange={(value) => onContentChange({ ...content, alternatives: value })}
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
