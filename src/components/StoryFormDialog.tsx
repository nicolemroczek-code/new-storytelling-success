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
      <DialogContent className="max-w-3xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <Sparkle className="text-accent" weight="fill" />
            Submit New Customer Story
          </DialogTitle>
          <DialogDescription>
            Share a Copilot Growth customer story and generate pitch content for the team.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(90vh-200px)] pr-4">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-sm font-medium">
                  Story Title <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="e.g., Copilot reducing freight costs at chemical manufacturer"
                  className={errors.title ? 'border-destructive' : ''}
                />
                {errors.title && (
                  <p className="text-sm text-destructive">{errors.title}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="customer" className="text-sm font-medium">
                    Customer/Organization <span className="text-muted-foreground">(sanitized/anonymized)</span>
                  </Label>
                  <Input
                    id="customer"
                    value={formData.customer}
                    onChange={(e) => updateField('customer', e.target.value)}
                    placeholder="e.g., X Chemical Company"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="industry" className="text-sm font-medium">
                    Industry
                  </Label>
                  <Input
                    id="industry"
                    value={formData.industry}
                    onChange={(e) => updateField('industry', e.target.value)}
                    placeholder="e.g., Chemical Manufacturing, Healthcare"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="scenario" className="text-sm font-medium">
                  Scenario / Use Case
                </Label>
                <Input
                  id="scenario"
                  value={formData.scenario}
                  onChange={(e) => updateField('scenario', e.target.value)}
                  placeholder="e.g., Freight cost reconciliation, Invoice leakage detection"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="maturityStage" className="text-sm font-medium">
                    Maturity Stage <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={formData.maturityStage}
                    onValueChange={(value) => updateField('maturityStage', value)}
                  >
                    <SelectTrigger id="maturityStage">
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

                <div className="space-y-2">
                  <Label htmlFor="owningTeam" className="text-sm font-medium">
                    Owning Team <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={formData.owningTeam}
                    onValueChange={(value) => updateField('owningTeam', value)}
                  >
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
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="businessProblem" className="text-sm font-medium">
                  Business Problem <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="businessProblem"
                  value={formData.businessProblem}
                  onChange={(e) => updateField('businessProblem', e.target.value)}
                  placeholder="Describe the customer's business problem or challenge..."
                  className={errors.businessProblem ? 'border-destructive' : ''}
                  rows={3}
                />
                {errors.businessProblem && (
                  <p className="text-sm text-destructive">{errors.businessProblem}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="currentApproach" className="text-sm font-medium">
                  Current Approach <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="currentApproach"
                  value={formData.currentApproach}
                  onChange={(e) => updateField('currentApproach', e.target.value)}
                  placeholder="How are they currently handling this problem? What are the limitations?"
                  className={errors.currentApproach ? 'border-destructive' : ''}
                  rows={3}
                />
                {errors.currentApproach && (
                  <p className="text-sm text-destructive">{errors.currentApproach}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="copilotSolution" className="text-sm font-medium">
                  Copilot / Agent Solution <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="copilotSolution"
                  value={formData.copilotSolution}
                  onChange={(e) => updateField('copilotSolution', e.target.value)}
                  placeholder="Describe the Copilot or Agent solution implemented..."
                  className={errors.copilotSolution ? 'border-destructive' : ''}
                  rows={3}
                />
                {errors.copilotSolution && (
                  <p className="text-sm text-destructive">{errors.copilotSolution}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="impact" className="text-sm font-medium">
                  Impact <span className="text-destructive">*</span>
                  <span className="text-muted-foreground text-xs ml-2">(ranges and benchmarks only; no exact ROI)</span>
                </Label>
                <Textarea
                  id="impact"
                  value={formData.impact}
                  onChange={(e) => updateField('impact', e.target.value)}
                  placeholder="What impact or outcomes resulted? Use ranges and qualitative descriptions..."
                  className={errors.impact ? 'border-destructive' : ''}
                  rows={3}
                />
                {errors.impact && (
                  <p className="text-sm text-destructive">{errors.impact}</p>
                )}
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="text-primary" size={20} weight="fill" />
                  <h3 className="text-sm font-semibold">Sensitivity Check</h3>
                </div>
                
                {sensitivityWarnings.length > 0 ? (
                  <Alert variant="destructive">
                    <Warning className="h-4 w-4" />
                    <AlertTitle>Potential sensitive content detected</AlertTitle>
                    <AlertDescription className="space-y-2 mt-2">
                      <p>Please review and remove any confidential information before submitting:</p>
                      <ul className="list-disc list-inside space-y-1 text-sm">
                        {sensitivityWarnings.map((warning, idx) => (
                          <li key={idx}>
                            {warning.message} ({warning.count} {warning.count === 1 ? 'match' : 'matches'})
                          </li>
                        ))}
                      </ul>
                      <p className="text-xs mt-2">
                        This is an advisory check. You can still proceed if you've verified the content is safe to share internally.
                      </p>
                    </AlertDescription>
                  </Alert>
                ) : (
                  <Alert className="border-primary/20 bg-primary/5">
                    <ShieldCheck className="h-4 w-4 text-primary" />
                    <AlertDescription>
                      <strong className="text-primary">No obvious sensitive patterns detected.</strong> Please still manually verify that customer names, private URLs, and confidential details have been removed or anonymized.
                    </AlertDescription>
                  </Alert>
                )}
              </div>

              <div className="flex items-start gap-3">
                <Checkbox
                  id="sanitized"
                  checked={formData.sanitized}
                  onCheckedChange={(checked) => updateField('sanitized', checked as boolean)}
                  className={errors.sanitized ? 'border-destructive' : ''}
                />
                <div className="space-y-1">
                  <Label htmlFor="sanitized" className="text-sm font-medium cursor-pointer">
                    This story is sanitized and safe to share internally <span className="text-destructive">*</span>
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Confirm that customer names, sensitive data, and confidential details have been removed or anonymized.
                  </p>
                  {errors.sanitized && (
                    <p className="text-sm text-destructive">{errors.sanitized}</p>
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
