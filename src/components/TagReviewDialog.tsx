import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tag, Plus, X, Sparkle, Check } from '@phosphor-icons/react'
import { motion, AnimatePresence } from 'framer-motion'

interface TagReviewDialogProps {
  open: boolean
  suggestedTags: string[]
  onConfirm: (finalTags: string[]) => void
  onBack: () => void
}

export function TagReviewDialog({ open, suggestedTags, onConfirm, onBack }: TagReviewDialogProps) {
  const [tags, setTags] = useState<string[]>(suggestedTags)
  const [newTag, setNewTag] = useState('')

  const handleAddTag = () => {
    const trimmedTag = newTag.trim().toLowerCase()
    if (trimmedTag && !tags.includes(trimmedTag)) {
      setTags((prev) => [...prev, trimmedTag])
      setNewTag('')
    }
  }

  const handleRemoveTag = (tagToRemove: string) => {
    setTags((prev) => prev.filter(tag => tag !== tagToRemove))
  }

  const handleConfirm = () => {
    onConfirm(tags)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddTag()
    }
  }

  const valueThemes = tags.filter(tag => 
    ['productivity', 'risk reduction', 'quality improvement', 'cost savings', 
     'customer experience', 'time to market', 'developer experience', 'security', 
     'scalability', 'compliance'].includes(tag)
  )

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <Tag className="text-accent" weight="fill" />
            Review & Edit Tags
          </DialogTitle>
          <DialogDescription>
            Review the AI-suggested tags and make any adjustments. Tags help others discover your story.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh]">
          <div className="space-y-6">
            <Alert className="border-accent/20 bg-accent/5">
              <Sparkle className="h-4 w-4 text-accent" weight="fill" />
              <AlertDescription>
                <strong className="text-accent">Smart tags generated!</strong> These include keywords and value themes to help your team find relevant stories.
              </AlertDescription>
            </Alert>

            {valueThemes.length > 0 && (
              <div className="space-y-2">
                <div className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                  Value Themes ({valueThemes.length})
                </div>
                <div className="flex flex-wrap gap-2">
                  <AnimatePresence>
                    {valueThemes.map((tag) => (
                      <motion.div
                        key={tag}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <Badge variant="default" className="gap-1.5 py-1.5 px-3">
                          <Check size={12} weight="bold" />
                          {tag}
                          <button
                            onClick={() => handleRemoveTag(tag)}
                            className="ml-1 hover:text-destructive transition-colors"
                            aria-label={`Remove ${tag}`}
                          >
                            <X size={14} weight="bold" />
                          </button>
                        </Badge>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <div className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                All Tags ({tags.length})
              </div>
              <div className="flex flex-wrap gap-2">
                <AnimatePresence>
                  {tags.map((tag) => (
                    <motion.div
                      key={tag}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Badge 
                        variant={valueThemes.includes(tag) ? "default" : "secondary"} 
                        className="gap-1.5 py-1.5 px-3"
                      >
                        {tag}
                        <button
                          onClick={() => handleRemoveTag(tag)}
                          className="ml-1 hover:text-destructive transition-colors"
                          aria-label={`Remove ${tag}`}
                        >
                          <X size={14} weight="bold" />
                        </button>
                      </Badge>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-medium">Add Custom Tag</div>
              <div className="flex gap-2">
                <Input
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="e.g., ai-assisted, automation, healthcare"
                  className="flex-1"
                />
                <Button
                  type="button"
                  size="icon"
                  onClick={handleAddTag}
                  disabled={!newTag.trim()}
                >
                  <Plus weight="bold" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Press Enter or click + to add. Tags will be converted to lowercase.
              </p>
            </div>
          </div>
        </ScrollArea>

        <div className="flex gap-3 pt-4 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={onBack}
            className="flex-1"
          >
            Back
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            className="flex-1 gap-2"
          >
            <Check weight="bold" />
            Confirm & Save Story
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
