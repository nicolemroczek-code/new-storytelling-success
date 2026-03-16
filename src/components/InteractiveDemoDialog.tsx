import { useState, useEffect, useRef } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Story } from '@/lib/types'
import { Copy, Check, ArrowCounterClockwise, PaperPlaneTilt, Info, Robot, User } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { motion, AnimatePresence } from 'framer-motion'

interface Message {
  role: 'copilot' | 'user'
  content: string
  timestamp: number
}

type DemoPhase = 'intro' | 'discovery' | 'walkthrough' | 'summary' | 'complete'

interface InteractiveDemoDialogProps {
  story: Story | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function InteractiveDemoDialog({ story, open, onOpenChange }: InteractiveDemoDialogProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [currentPhase, setCurrentPhase] = useState<DemoPhase>('intro')
  const [userInput, setUserInput] = useState('')
  const [isThinking, setIsThinking] = useState(false)
  const [questionCount, setQuestionCount] = useState(0)
  const [userResponses, setUserResponses] = useState<string[]>([])
  const [executiveSummary, setExecutiveSummary] = useState('')
  const [copiedSummary, setCopiedSummary] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open && story && messages.length === 0) {
      startDemo()
    }
  }, [open, story])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, isThinking])

  const startDemo = async () => {
    if (!story) return

    setMessages([])
    setCurrentPhase('intro')
    setQuestionCount(0)
    setUserResponses([])
    setExecutiveSummary('')
    setIsThinking(true)

    await new Promise(resolve => setTimeout(resolve, 800))

    const introPrompt = window.spark.llmPrompt`You are a Copilot solution consultant. Generate a brief, conversational introduction (2-3 sentences) to the following customer scenario. Be warm, professional, and set the stage for a discovery conversation.

Story context:
- Industry: ${story.submission.industry || 'their industry'}
- Scenario: ${story.submission.scenario || 'their use case'}
- Problem: ${story.submission.businessProblem}
- Solution: ${story.submission.copilotSolution}
- Outcome: ${story.submission.impact}

Do not use marketing language. Sound like a real consultant having a conversation.`

    const introMessage = await window.spark.llm(introPrompt)
    
    addMessage('copilot', introMessage)
    setIsThinking(false)

    await new Promise(resolve => setTimeout(resolve, 1500))
    setCurrentPhase('discovery')
    await askDiscoveryQuestion(0, [])
  }

  const askDiscoveryQuestion = async (index: number, responses: string[]) => {
    if (!story) return
    
    setIsThinking(true)
    await new Promise(resolve => setTimeout(resolve, 500))

    const questionPrompt = window.spark.llmPrompt`You are a Copilot solution consultant conducting discovery. Based on the following context, generate ONE short, specific discovery question (1 sentence).

Story context:
- Industry: ${story.submission.industry || 'their industry'}
- Scenario: ${story.submission.scenario || 'their use case'}
- Problem: ${story.submission.businessProblem}

Question number: ${index + 1} of 3
Previous responses: ${responses.join('; ') || 'none yet'}

Ask about their current environment, scale, processes, or pain points. Be specific and conversational. Do not ask yes/no questions.`

    const question = await window.spark.llm(questionPrompt)
    
    addMessage('copilot', question)
    setIsThinking(false)
  }

  const handleSendMessage = async () => {
    if (!userInput.trim() || !story) return

    const message = userInput.trim()
    setUserInput('')
    addMessage('user', message)

    const newResponses = [...userResponses, message]
    setUserResponses(newResponses)

    if (currentPhase === 'discovery') {
      const newCount = questionCount + 1
      setQuestionCount(newCount)

      if (newCount < 3) {
        await new Promise(resolve => setTimeout(resolve, 800))
        await askDiscoveryQuestion(newCount, newResponses)
      } else {
        await new Promise(resolve => setTimeout(resolve, 800))
        setCurrentPhase('walkthrough')
        await generateWalkthrough(newResponses)
      }
    }
  }

  const generateWalkthrough = async (responses: string[]) => {
    if (!story) return

    setIsThinking(true)
    await new Promise(resolve => setTimeout(resolve, 1000))

    const walkthroughPrompt = window.spark.llmPrompt`You are a Copilot solution consultant. Based on the user's responses, explain how the solution would work step-by-step. Use 3-4 short paragraphs.

Story context:
- Industry: ${story.submission.industry || 'their industry'}
- Scenario: ${story.submission.scenario || 'their use case'}
- Problem: ${story.submission.businessProblem}
- Solution: ${story.submission.copilotSolution}
- Outcome: ${story.submission.impact}

User's responses to discovery:
${responses.join('\n')}

Adapt the explanation to their specific context. Be concrete and consultative. Focus on HOW it works, not WHY they should buy. Use clear, simple language.`

    const walkthrough = await window.spark.llm(walkthroughPrompt)
    
    addMessage('copilot', walkthrough)
    setIsThinking(false)

    await new Promise(resolve => setTimeout(resolve, 1500))
    setCurrentPhase('summary')
    await generateExecutiveSummary(responses)
  }

  const generateExecutiveSummary = async (responses: string[]) => {
    if (!story) return

    setIsThinking(true)
    await new Promise(resolve => setTimeout(resolve, 1000))

    const summaryPrompt = window.spark.llmPrompt`You are a Copilot solution consultant. Generate a concise executive summary (3-4 sentences) for a business leader.

Story context:
- Industry: ${story.submission.industry || 'their industry'}
- Scenario: ${story.submission.scenario || 'their use case'}
- Problem: ${story.submission.businessProblem}
- Solution: ${story.submission.copilotSolution}
- Outcome: ${story.submission.impact}
- Proof point: ${story.submission.impact || 'similar organizations have seen measurable benefits'}

User's context:
${responses.join('\n')}

Focus on business value and impact. Use ranges and benchmarks only - do NOT claim exact ROI. Frame for a business leader. Be professional and concise.`

    const summary = await window.spark.llm(summaryPrompt)
    
    setExecutiveSummary(summary)
    addMessage('copilot', summary)
    setIsThinking(false)
    setCurrentPhase('complete')
  }

  const addMessage = (role: 'copilot' | 'user', content: string) => {
    setMessages(prev => [...prev, { role, content, timestamp: Date.now() }])
  }

  const handleRestart = () => {
    startDemo()
  }

  const handleCopySummary = async () => {
    if (!executiveSummary) return

    try {
      await navigator.clipboard.writeText(executiveSummary)
      setCopiedSummary(true)
      setTimeout(() => setCopiedSummary(false), 2000)
      toast.success('Executive summary copied!')
    } catch (error) {
      toast.error('Failed to copy to clipboard')
    }
  }

  if (!story) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-2xl leading-tight pr-8">
            Interactive Demo
          </DialogTitle>
          <div className="flex flex-wrap gap-2 pt-2">
            <Badge variant="secondary">{story.submission.industry}</Badge>
            {story.submission.scenario && (
              <Badge variant="outline">{story.submission.scenario}</Badge>
            )}
          </div>
        </DialogHeader>

        <Alert className="border-accent/30 bg-accent/5">
          <Info className="h-4 w-4 text-accent" />
          <AlertDescription className="text-xs">
            <strong>Simulated for demonstration purposes.</strong> This conversation uses AI to simulate a consultative demo based on the customer story.
          </AlertDescription>
        </Alert>

        <ScrollArea className="flex-1 pr-4 -mr-4">
          <div className="space-y-4 pb-4">
            <AnimatePresence mode="popLayout">
              {messages.map((message, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {message.role === 'copilot' && (
                    <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                      <Robot size={18} className="text-accent" weight="fill" />
                    </div>
                  )}
                  <div
                    className={`rounded-lg px-4 py-3 max-w-[80%] ${
                      message.role === 'copilot'
                        ? 'bg-muted text-foreground'
                        : 'bg-accent text-accent-foreground'
                    }`}
                  >
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                  </div>
                  {message.role === 'user' && (
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <User size={18} className="text-primary" weight="fill" />
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            {isThinking && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-3"
              >
                <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                  <Robot size={18} className="text-accent" weight="fill" />
                </div>
                <div className="bg-muted rounded-lg px-4 py-3">
                  <div className="flex gap-1">
                    <motion.div
                      className="w-2 h-2 bg-accent rounded-full"
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1.5, repeat: Infinity, delay: 0 }}
                    />
                    <motion.div
                      className="w-2 h-2 bg-accent rounded-full"
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
                    />
                    <motion.div
                      className="w-2 h-2 bg-accent rounded-full"
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 }}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            <div ref={scrollRef} />
          </div>
        </ScrollArea>

        <div className="flex gap-2 pt-4 border-t">
          {currentPhase !== 'complete' && currentPhase !== 'intro' && (
            <div className="flex-1 flex gap-2">
              <Input
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    handleSendMessage()
                  }
                }}
                placeholder="Type your response..."
                disabled={isThinking || currentPhase === 'complete'}
                className="flex-1"
              />
              <Button
                onClick={handleSendMessage}
                disabled={!userInput.trim() || isThinking || currentPhase === 'complete'}
                size="icon"
              >
                <PaperPlaneTilt weight="fill" />
              </Button>
            </div>
          )}
          
          <Button
            variant="outline"
            onClick={handleRestart}
            className="gap-2"
          >
            <ArrowCounterClockwise weight="bold" />
            Restart Demo
          </Button>

          {currentPhase === 'complete' && executiveSummary && (
            <Button
              onClick={handleCopySummary}
              className="gap-2"
            >
              <AnimatePresence mode="wait">
                {copiedSummary ? (
                  <motion.div
                    key="check"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                  >
                    <Check weight="bold" />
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
              Copy Summary
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
