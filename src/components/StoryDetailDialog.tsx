import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Story } from '@/lib/types'
import { formatDate } from '@/lib/story-utils'
import { Copy, Check, Tag, Eye, Microphone, Info, Chats } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { motion, AnimatePresence } from 'framer-motion'

interface StoryDetailDialogProps {
  story: Story | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onStartDemo?: () => void
}

export function StoryDetailDialog({ story, open, onOpenChange, onStartDemo }: StoryDetailDialogProps) {
  const [copied30, setCopied30] = useState(false)
  const [copied2min, setCopied2min] = useState(false)

  if (!story) return null

  const { submission, generated, viewCount, createdAt } = story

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
            {submission.title || generated.headline}
          </DialogTitle>
          <div className="flex flex-wrap items-center gap-2 pt-2">
            {submission.industry && (
              <Badge variant="secondary">{submission.industry}</Badge>
            )}
            {submission.scenario && (
              <Badge variant="outline">{submission.scenario}</Badge>
            )}
            {submission.persona && (
              <Badge variant="outline">{submission.persona}</Badge>
            )}
            <Badge variant="outline" className="ml-auto">
              <Eye size={14} className="mr-1" />
              {viewCount} views
            </Badge>
          </div>
          {onStartDemo && (
            <Button
              onClick={onStartDemo}
              variant="default"
              className="gap-2 mt-4"
            >
              <Chats weight="fill" />
              Start Interactive Demo
            </Button>
          )}
        </DialogHeader>

        <ScrollArea className="max-h-[calc(90vh-200px)] pr-4">
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wide text-primary mb-2">
                Headline
              </h3>
              <p className="text-lg font-semibold leading-relaxed">{generated.headline}</p>
            </div>

            <Separator />

            <div>
              <h3 className="text-sm font-bold uppercase tracking-wide text-primary mb-2">
                The What
              </h3>
              <p className="text-base leading-relaxed">{generated.theWhat}</p>
            </div>

            <div>
              <h3 className="text-sm font-bold uppercase tracking-wide text-primary mb-2">
                The So What
              </h3>
              <p className="text-base leading-relaxed">{generated.theSoWhat}</p>
            </div>

            <div>
              <h3 className="text-sm font-bold uppercase tracking-wide text-primary mb-3">
                What's Next
              </h3>
              <ul className="space-y-2">
                {generated.whatsNext.map((item, idx) => (
                  <li key={idx} className="flex gap-3">
                    <span className="text-accent font-bold flex-shrink-0">•</span>
                    <span className="text-base leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Separator />

            <div className="space-y-3 bg-muted p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wide text-primary">
                  30-Second Pitch
                </h3>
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
              <p className="text-base leading-relaxed">{generated.pitch30sec}</p>
            </div>

            <div className="space-y-3 bg-muted p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wide text-primary">
                  2-Minute Pitch
                </h3>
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

            {submission.audioDataUrl && (
              <>
                <Separator />
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wide text-primary mb-3 flex items-center gap-2">
                    <Microphone weight="fill" />
                    Voice Note
                  </h3>
                  <div className="space-y-3">
                    <div className="bg-muted p-4 rounded-lg">
                      <div className="flex items-center gap-3 mb-3">
                        <Microphone size={20} className="text-accent" weight="fill" />
                        <span className="text-sm font-medium">{submission.audioFileName}</span>
                      </div>
                      <audio controls className="w-full">
                        <source src={submission.audioDataUrl} />
                        Your browser does not support the audio element.
                      </audio>
                    </div>
                    {!submission.transcript && (
                      <Alert className="border-muted-foreground/20">
                        <Info className="h-4 w-4" />
                        <AlertDescription className="text-xs">
                          Transcript pending – audio file attached but no transcript was provided.
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                </div>
              </>
            )}

            <Separator />

            <div className="space-y-3 text-sm text-muted-foreground">
              <div className="grid grid-cols-2 gap-4">
                {submission.customer && (
                  <div>
                    <span className="font-medium">Customer:</span> {submission.customer}
                  </div>
                )}
                <div>
                  <span className="font-medium">Submitted:</span> {formatDate(createdAt)}
                </div>
              </div>
              {submission.proofPoint && (
                <div>
                  <span className="font-medium">Proof Point:</span> {submission.proofPoint}
                </div>
              )}
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
