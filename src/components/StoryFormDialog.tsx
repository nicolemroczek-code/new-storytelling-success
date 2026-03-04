import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sparkle, Warning, ShieldCheck } from '@phosphor-icons/react'
import { StorySubmission } from '@/lib/types'
import { checkSensitivity, OWNING_TEAMS, MATURITY_STAGES } from '@/lib/story-utils'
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
    businessProblem: '',
    currentApproach: '',
    copilotSolution: '',
    impact: '',
    maturityStage: 'POC',
    owningTeam: 'Business Value Advisory',
    voiceStyle: 'Confident Executive',
    sanitized: false
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  const sensitivityWarnings = checkSensitivity(formData)
  
  useEffect(() => {
    if (!open) {
      setFormData({
        title: '',
        customer: '',
        industry: '',
        scenario: '',
        businessProblem: '',
        currentApproach: '',
        copilotSolution: '',
        impact: '',
        maturityStage: 'POC',
        owningTeam: 'Business Value Advisory',
        sanitized: false
      })
      setErrors({})
    }
  }, [open])

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required'
    }
    if (!formData.businessProblem.trim()) {
      newErrors.businessProblem = 'Business problem is required'
    }
    if (!formData.currentApproach.trim()) {
      newErrors.currentApproach = 'Current approach is required'
    }
    if (!formData.copilotSolution.trim()) {
      newErrors.copilotSolution = 'Copilot solution is required'
    }
    if (!formData.impact.trim()) {
      newErrors.impact = 'Impact is required'
    }
    if (!formData.sanitized) {
      newErrors.sanitized = 'Please confirm this is sanitized and safe to share internally'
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
        businessProblem: '',
        currentApproach: '',
        copilotSolution: '',
        impact: '',
        maturityStage: 'POC',
        owningTeam: 'Business Value Advisory',
        voiceStyle: 'Confident Executive',
        sanitized: false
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
      <DialogContent className="max-w-3xl max-h-[90vh] p-0">
        <DialogHeader className="px-8 pt-8 pb-6 space-y-3">
          <DialogTitle className="text-3xl font-bold flex items-center gap-3">
            <Sparkle className="text-accent" weight="fill" size={28} />
            Submit New Customer Story
          </DialogTitle>
          <DialogDescription className="text-base text-muted-foreground leading-relaxed">
            Share a Copilot Growth customer story and generate pitch content for the team.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(90vh-180px)] px-8">
          <form onSubmit={handleSubmit} className="space-y-10 pb-8">
            <section className="space-y-6">
              <div className="space-y-3">
                <Label htmlFor="title" className="text-sm font-semibold text-foreground">
                  Story Title <span className="text-destructive text-base">*</span>
                </Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="Copilot reducing freight costs"
                  className={`h-11 text-base ${errors.title ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                />
                {errors.title && (
                  <p className="text-sm text-destructive mt-1.5">{errors.title}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <Label htmlFor="customer" className="text-sm font-semibold text-foreground">
                    Customer/Organization
                  </Label>
                  <p className="text-xs text-muted-foreground -mt-1">Sanitized or anonymized</p>
                  <Input
                    id="customer"
                    value={formData.customer}
                    onChange={(e) => updateField('customer', e.target.value)}
                    placeholder="X Chemical Company"
                    className="h-11 text-base"
                  />
                </div>

                <div className="space-y-3">
                  <Label htmlFor="industry" className="text-sm font-semibold text-foreground">
                    Industry
                  </Label>
                  <p className="text-xs text-muted-foreground -mt-1 opacity-0">Placeholder</p>
                  <Input
                    id="industry"
                    value={formData.industry}
                    onChange={(e) => updateField('industry', e.target.value)}
                    placeholder="Chemical Manufacturing"
                    className="h-11 text-base"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <Label htmlFor="scenario" className="text-sm font-semibold text-foreground">
                  Scenario / Use Case
                </Label>
                <Input
                  id="scenario"
                  value={formData.scenario}
                  onChange={(e) => updateField('scenario', e.target.value)}
                  placeholder="Invoice leakage detection"
                  className="h-11 text-base"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <Label htmlFor="maturityStage" className="text-sm font-semibold text-foreground">
                    Maturity Stage <span className="text-destructive text-base">*</span>
                  </Label>
                  <Select
                    value={formData.maturityStage}
                    onValueChange={(value) => updateField('maturityStage', value)}
                  >
                    <SelectTrigger id="maturityStage" className="h-11 text-base">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {MATURITY_STAGES.map((stage) => (
                        <SelectItem key={stage} value={stage}>
                          {stage}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="owningTeam" className="text-sm font-semibold text-foreground">
                    Owning Team <span className="text-destructive text-base">*</span>
                  </Label>
                  <Select
                    value={formData.owningTeam}
                    onValueChange={(value) => updateField('owningTeam', value)}
                  >
                    <SelectTrigger id="owningTeam" className="h-11 text-base">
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
              </div>

              <div className="space-y-3">
                <Label htmlFor="voiceStyle" className="text-sm font-semibold text-foreground">
                  Pitch Voice Style (Demo)
                </Label>
                <p className="text-xs text-muted-foreground -mt-1">
                  Choose a voice style for the audio pitch
                </p>
                <Select
                  value={formData.voiceStyle || 'Confident Executive'}
                  onValueChange={(value) => updateField('voiceStyle', value)}
                >
                  <SelectTrigger id="voiceStyle" className="h-11 text-base">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Confident Executive">Confident Executive</SelectItem>
                    <SelectItem value="Conversational & Warm">Conversational & Warm</SelectItem>
                    <SelectItem value="Analytical & Calm">Analytical & Calm</SelectItem>
                    <SelectItem value="Energetic & Persuasive">Energetic & Persuasive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </section>

            <Separator className="bg-border/50" />

            <section className="space-y-6">
              <div>
                <h3 className="text-base font-semibold text-foreground mb-1">Story Details</h3>
                <p className="text-sm text-muted-foreground">Describe the problem, approach, solution, and impact</p>
              </div>

              <div className="space-y-3">
                <Label htmlFor="businessProblem" className="text-sm font-semibold text-foreground">
                  Business Problem <span className="text-destructive text-base">*</span>
                </Label>
                <Textarea
                  id="businessProblem"
                  value={formData.businessProblem}
                  onChange={(e) => updateField('businessProblem', e.target.value)}
                  placeholder="Describe the customer's business problem or challenge"
                  className={`min-h-[100px] text-base resize-none ${errors.businessProblem ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                  rows={4}
                />
                {errors.businessProblem && (
                  <p className="text-sm text-destructive mt-1.5">{errors.businessProblem}</p>
                )}
              </div>

              <div className="space-y-3">
                <Label htmlFor="currentApproach" className="text-sm font-semibold text-foreground">
                  Current Approach <span className="text-destructive text-base">*</span>
                </Label>
                <Textarea
                  id="currentApproach"
                  value={formData.currentApproach}
                  onChange={(e) => updateField('currentApproach', e.target.value)}
                  placeholder="How are they currently handling this problem? What are the limitations?"
                  className={`min-h-[100px] text-base resize-none ${errors.currentApproach ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                  rows={4}
                />
                {errors.currentApproach && (
                  <p className="text-sm text-destructive mt-1.5">{errors.currentApproach}</p>
                )}
              </div>

              <div className="space-y-3">
                <Label htmlFor="copilotSolution" className="text-sm font-semibold text-foreground">
                  Copilot / Agent Solution <span className="text-destructive text-base">*</span>
                </Label>
                <Textarea
                  id="copilotSolution"
                  value={formData.copilotSolution}
                  onChange={(e) => updateField('copilotSolution', e.target.value)}
                  placeholder="Describe the Copilot or Agent solution implemented"
                  className={`min-h-[100px] text-base resize-none ${errors.copilotSolution ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                  rows={4}
                />
                {errors.copilotSolution && (
                  <p className="text-sm text-destructive mt-1.5">{errors.copilotSolution}</p>
                )}
              </div>

              <div className="space-y-3">
                <Label htmlFor="impact" className="text-sm font-semibold text-foreground">
                  Impact <span className="text-destructive text-base">*</span>
                </Label>
                <p className="text-xs text-muted-foreground -mt-1">Use ranges and benchmarks only; no exact ROI</p>
                <Textarea
                  id="impact"
                  value={formData.impact}
                  onChange={(e) => updateField('impact', e.target.value)}
                  placeholder="What impact or outcomes resulted? Use ranges and qualitative descriptions"
                  className={`min-h-[100px] text-base resize-none ${errors.impact ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                  rows={4}
                />
                {errors.impact && (
                  <p className="text-sm text-destructive mt-1.5">{errors.impact}</p>
                )}
              </div>
            </section>

            <Separator className="bg-border/50" />

            <section className="space-y-6">
              <div>
                <div className="flex items-center gap-2.5 mb-1">
                  <ShieldCheck className="text-primary" size={22} weight="fill" />
                  <h3 className="text-base font-semibold text-foreground">Sensitivity Check</h3>
                </div>
                <p className="text-sm text-muted-foreground">Ensure no confidential information is included</p>
              </div>
                
              {sensitivityWarnings.length > 0 ? (
                <Alert variant="destructive" className="border-l-4">
                  <Warning className="h-5 w-5" />
                  <AlertTitle className="text-base font-semibold">Potential sensitive content detected</AlertTitle>
                  <AlertDescription className="space-y-3 mt-3">
                    <p className="text-sm">Please review and remove any confidential information before submitting:</p>
                    <ul className="list-disc list-inside space-y-1.5 text-sm ml-1">
                      {sensitivityWarnings.map((warning, idx) => (
                        <li key={idx}>
                          {warning.message} ({warning.count} {warning.count === 1 ? 'match' : 'matches'})
                        </li>
                      ))}
                    </ul>
                    <p className="text-xs mt-3 opacity-90">
                      This is an advisory check. You can still proceed if you've verified the content is safe to share internally.
                    </p>
                  </AlertDescription>
                </Alert>
              ) : (
                <Alert className="border-primary/30 bg-primary/5 border-l-4 border-l-primary">
                  <ShieldCheck className="h-5 w-5 text-primary" />
                  <AlertDescription className="text-sm">
                    <strong className="text-primary font-semibold">No obvious sensitive patterns detected.</strong> Please still manually verify that customer names, private URLs, and confidential details have been removed or anonymized.
                  </AlertDescription>
                </Alert>
              )}

              <div className="flex items-start gap-4 p-4 rounded-lg border bg-muted/30">
                <Checkbox
                  id="sanitized"
                  checked={formData.sanitized}
                  onCheckedChange={(checked) => updateField('sanitized', checked as boolean)}
                  className={`mt-0.5 ${errors.sanitized ? 'border-destructive' : ''}`}
                />
                <div className="space-y-1.5 flex-1">
                  <Label htmlFor="sanitized" className="text-sm font-semibold text-foreground cursor-pointer leading-relaxed">
                    This story is sanitized and safe to share internally <span className="text-destructive text-base">*</span>
                  </Label>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Confirm that customer names, sensitive data, and confidential details have been removed or anonymized.
                  </p>
                  {errors.sanitized && (
                    <p className="text-sm text-destructive mt-2">{errors.sanitized}</p>
                  )}
                </div>
              </div>
            </section>
          </form>
        </ScrollArea>

        <div className="flex gap-4 px-8 py-6 border-t bg-muted/30">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
            className="flex-1 h-11 text-base font-medium"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            onClick={handleSubmit}
            className="flex-1 h-11 text-base font-semibold"
          >
            {isSubmitting ? (
              <>
                <Sparkle className="animate-spin" size={20} />
                Generating Story...
              </>
            ) : (
              <>
                <Sparkle weight="fill" size={20} />
                Generate Story
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
