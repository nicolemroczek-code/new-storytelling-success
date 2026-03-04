import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Sparkle } from '@phosphor-icons/react'
import { StorySubmission, INDUSTRIES, SCENARIOS, PERSONAS } from '@/lib/types'
import { toast } from 'sonner'

interface StoryFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (submission: StorySubmission) => Promise<void>
}

export function StoryFormDialog({ open, onOpenChange, onSubmit }: StoryFormDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState<StorySubmission>({
    title: '',
    customer: '',
    industry: '',
    scenario: '',
    persona: '',
    problem: '',
    whatTheyBuilt: '',
    outcome: '',
    proofPoint: '',
    transcript: '',
    safeToShare: false
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.problem.trim()) {
      newErrors.problem = 'Problem/context is required'
    }
    if (!formData.whatTheyBuilt.trim()) {
      newErrors.whatTheyBuilt = 'What they built/tried is required'
    }
    if (!formData.outcome.trim()) {
      newErrors.outcome = 'Outcome/impact is required'
    }
    if (!formData.safeToShare) {
      newErrors.safeToShare = 'Please confirm this is safe to share internally'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      toast.error('Please fill in all required fields')
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit(formData)
      setFormData({
        title: '',
        customer: '',
        industry: '',
        scenario: '',
        persona: '',
        problem: '',
        whatTheyBuilt: '',
        outcome: '',
        proofPoint: '',
        transcript: '',
        safeToShare: false
      })
      setErrors({})
      onOpenChange(false)
      toast.success('Story submitted successfully!')
    } catch (error) {
      toast.error('Failed to generate story. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const updateField = (field: keyof StorySubmission, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <Sparkle className="text-accent" weight="fill" />
            Submit New Customer Story
          </DialogTitle>
          <DialogDescription>
            Share a customer anecdote and we'll generate a reusable pitch story for the team.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(90vh-200px)] pr-4">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-sm font-medium">
                  Story Title <span className="text-muted-foreground">(optional)</span>
                </Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="e.g., Healthcare startup builds HIPAA-compliant chatbot"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="customer" className="text-sm font-medium">
                    Customer/Organization <span className="text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="customer"
                    value={formData.customer}
                    onChange={(e) => updateField('customer', e.target.value)}
                    placeholder="e.g., Acme Corp or Anonymous"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="industry" className="text-sm font-medium">
                    Industry <span className="text-muted-foreground">(optional)</span>
                  </Label>
                  <Select value={formData.industry} onValueChange={(val) => updateField('industry', val)}>
                    <SelectTrigger id="industry">
                      <SelectValue placeholder="Select industry" />
                    </SelectTrigger>
                    <SelectContent>
                      {INDUSTRIES.map(industry => (
                        <SelectItem key={industry} value={industry}>{industry}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="scenario" className="text-sm font-medium">
                    Scenario/Use Case <span className="text-muted-foreground">(optional)</span>
                  </Label>
                  <Select value={formData.scenario} onValueChange={(val) => updateField('scenario', val)}>
                    <SelectTrigger id="scenario">
                      <SelectValue placeholder="Select scenario" />
                    </SelectTrigger>
                    <SelectContent>
                      {SCENARIOS.map(scenario => (
                        <SelectItem key={scenario} value={scenario}>{scenario}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="persona" className="text-sm font-medium">
                    Role/Persona <span className="text-muted-foreground">(optional)</span>
                  </Label>
                  <Select value={formData.persona} onValueChange={(val) => updateField('persona', val)}>
                    <SelectTrigger id="persona">
                      <SelectValue placeholder="Select persona" />
                    </SelectTrigger>
                    <SelectContent>
                      {PERSONAS.map(persona => (
                        <SelectItem key={persona} value={persona}>{persona}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="problem" className="text-sm font-medium">
                  Problem / Context <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="problem"
                  value={formData.problem}
                  onChange={(e) => updateField('problem', e.target.value)}
                  placeholder="What challenge were they facing? What was the context?"
                  className={errors.problem ? 'border-destructive' : ''}
                  rows={3}
                />
                {errors.problem && (
                  <p className="text-sm text-destructive">{errors.problem}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="whatTheyBuilt" className="text-sm font-medium">
                  What They Built / Tried <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="whatTheyBuilt"
                  value={formData.whatTheyBuilt}
                  onChange={(e) => updateField('whatTheyBuilt', e.target.value)}
                  placeholder="What did they create or attempt? What solution did they implement?"
                  className={errors.whatTheyBuilt ? 'border-destructive' : ''}
                  rows={3}
                />
                {errors.whatTheyBuilt && (
                  <p className="text-sm text-destructive">{errors.whatTheyBuilt}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="outcome" className="text-sm font-medium">
                  Outcome / Impact <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="outcome"
                  value={formData.outcome}
                  onChange={(e) => updateField('outcome', e.target.value)}
                  placeholder="What was the result? What impact did it have?"
                  className={errors.outcome ? 'border-destructive' : ''}
                  rows={3}
                />
                {errors.outcome && (
                  <p className="text-sm text-destructive">{errors.outcome}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="proofPoint" className="text-sm font-medium">
                  Proof Point <span className="text-muted-foreground">(optional)</span>
                </Label>
                <Textarea
                  id="proofPoint"
                  value={formData.proofPoint}
                  onChange={(e) => updateField('proofPoint', e.target.value)}
                  placeholder="Quote, metric, or observation that validates the story"
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="transcript" className="text-sm font-medium">
                  Additional Context / Transcript <span className="text-muted-foreground">(optional)</span>
                </Label>
                <Textarea
                  id="transcript"
                  value={formData.transcript}
                  onChange={(e) => updateField('transcript', e.target.value)}
                  placeholder="Paste conversation transcript or additional notes here..."
                  rows={4}
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Checkbox
                  id="safeToShare"
                  checked={formData.safeToShare}
                  onCheckedChange={(checked) => updateField('safeToShare', checked as boolean)}
                  className={errors.safeToShare ? 'border-destructive' : ''}
                />
                <div className="space-y-1">
                  <Label htmlFor="safeToShare" className="text-sm font-medium cursor-pointer">
                    This story is sanitized and safe to share internally <span className="text-destructive">*</span>
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Confirm that customer names, sensitive data, and confidential details have been removed or anonymized.
                  </p>
                  {errors.safeToShare && (
                    <p className="text-sm text-destructive">{errors.safeToShare}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="flex-1"
              >
                {isSubmitting ? (
                  <>
                    <Sparkle className="animate-spin mr-2" />
                    Generating Story...
                  </>
                ) : (
                  <>
                    <Sparkle className="mr-2" weight="fill" />
                    Generate Story
                  </>
                )}
              </Button>
            </div>
          </form>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
