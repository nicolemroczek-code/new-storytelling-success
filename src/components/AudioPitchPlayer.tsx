import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Play, Pause, ArrowCounterClockwise, Waveform } from '@phosphor-icons/react'
import { Story, VoiceStyle } from '@/lib/types'
import { motion, AnimatePresence } from 'framer-motion'

interface AudioPitchPlayerProps {
  story: Story
  variant?: 'card' | 'detail'
}

function generatePitchScript(story: Story): string {
  const { submission, generated } = story
  
  const customerName = submission.customer || 'this customer'
  const industry = submission.industry ? `in the ${submission.industry} industry` : ''
  
  return `${customerName} ${industry} was facing a critical challenge. ${submission.businessProblem}. 

Their current approach ${submission.currentApproach}. 

By implementing ${submission.copilotSolution}, they achieved significant results. ${submission.impact}. 

This is exactly the kind of transformation we're seeing across enterprises who embrace AI-powered solutions.`
}

function getVoiceDescription(voiceStyle: VoiceStyle): { rate: number, pitch: number, label: string } {
  switch (voiceStyle) {
    case 'Confident Executive':
      return { rate: 0.95, pitch: 0.9, label: 'Confident Executive' }
    case 'Conversational & Warm':
      return { rate: 1.0, pitch: 1.1, label: 'Conversational & Warm' }
    case 'Analytical & Calm':
      return { rate: 0.85, pitch: 0.95, label: 'Analytical & Calm' }
    case 'Energetic & Persuasive':
      return { rate: 1.1, pitch: 1.15, label: 'Energetic & Persuasive' }
    default:
      return { rate: 1.0, pitch: 1.0, label: 'Confident Executive' }
  }
}

export function AudioPitchPlayer({ story, variant = 'card' }: AudioPitchPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)
  const progressIntervalRef = useRef<number | null>(null)

  const voiceStyle = story.submission.voiceStyle || 'Confident Executive'
  const voiceConfig = getVoiceDescription(voiceStyle)

  useEffect(() => {
    return () => {
      if (utteranceRef.current) {
        window.speechSynthesis.cancel()
      }
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current)
      }
    }
  }, [])

  const handlePlay = async () => {
    if (isPlaying) {
      window.speechSynthesis.pause()
      setIsPlaying(false)
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current)
      }
      return
    }

    if (window.speechSynthesis.paused && utteranceRef.current) {
      window.speechSynthesis.resume()
      setIsPlaying(true)
      startProgressTracking()
      return
    }

    setIsLoading(true)
    const pitchScript = generatePitchScript(story)
    
    const utterance = new SpeechSynthesisUtterance(pitchScript)
    utterance.rate = voiceConfig.rate
    utterance.pitch = voiceConfig.pitch
    utterance.volume = 1.0
    
    const estimatedDuration = (pitchScript.length / 15) * (1 / voiceConfig.rate)
    setDuration(estimatedDuration)

    utterance.onstart = () => {
      setIsLoading(false)
      setIsPlaying(true)
      startProgressTracking()
    }

    utterance.onend = () => {
      setIsPlaying(false)
      setProgress(0)
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current)
      }
    }

    utterance.onerror = () => {
      setIsLoading(false)
      setIsPlaying(false)
      setProgress(0)
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current)
      }
    }

    utteranceRef.current = utterance
    window.speechSynthesis.speak(utterance)
  }

  const startProgressTracking = () => {
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current)
    }
    
    const startTime = Date.now()
    progressIntervalRef.current = window.setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000
      const percentage = Math.min((elapsed / duration) * 100, 100)
      setProgress(percentage)
    }, 100)
  }

  const handleRestart = () => {
    window.speechSynthesis.cancel()
    setIsPlaying(false)
    setProgress(0)
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current)
    }
    setTimeout(() => handlePlay(), 100)
  }

  if (variant === 'card') {
    return (
      <div className="flex items-center gap-2">
        <Button
          onClick={(e) => {
            e.stopPropagation()
            handlePlay()
          }}
          variant="outline"
          size="sm"
          disabled={isLoading}
          className="gap-2 text-xs h-8"
        >
          {isLoading ? (
            <>
              <Waveform className="animate-pulse" size={14} />
              Loading...
            </>
          ) : isPlaying ? (
            <>
              <Pause size={14} weight="fill" />
              Pause
            </>
          ) : (
            <>
              <Play size={14} weight="fill" />
              Listen
            </>
          )}
        </Button>
        <AnimatePresence>
          {isPlaying && (
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              className="flex items-center gap-1"
            >
              <div className="flex gap-0.5">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-0.5 bg-accent rounded-full"
                    animate={{
                      height: ['4px', '12px', '4px'],
                    }}
                    transition={{
                      duration: 0.6,
                      repeat: Infinity,
                      delay: i * 0.15,
                    }}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <Button
          onClick={handlePlay}
          variant={isPlaying ? 'secondary' : 'default'}
          size="lg"
          disabled={isLoading}
          className="gap-2"
        >
          {isLoading ? (
            <>
              <Waveform className="animate-pulse" size={20} />
              Preparing pitch...
            </>
          ) : isPlaying ? (
            <>
              <Pause size={20} weight="fill" />
              Pause Pitch
            </>
          ) : (
            <>
              <Play size={20} weight="fill" />
              Listen to 60-sec Pitch
            </>
          )}
        </Button>
        
        {(isPlaying || progress > 0) && (
          <Button
            onClick={handleRestart}
            variant="outline"
            size="lg"
            className="gap-2"
          >
            <ArrowCounterClockwise size={20} />
            Restart
          </Button>
        )}
      </div>

      {isPlaying && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="flex items-center gap-2">
              <div className="flex gap-0.5">
                {[0, 1, 2, 3].map((i) => (
                  <motion.div
                    key={i}
                    className="w-1 bg-accent rounded-full"
                    animate={{
                      height: ['6px', '18px', '6px'],
                    }}
                    transition={{
                      duration: 0.7,
                      repeat: Infinity,
                      delay: i * 0.15,
                    }}
                  />
                ))}
              </div>
              Playing with {voiceConfig.label} voice
            </span>
            <span className="text-muted-foreground">
              {Math.round(progress)}%
            </span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-accent"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.1 }}
            />
          </div>
          <p className="text-xs text-muted-foreground italic">
            Demo voice – Internal use only
          </p>
        </div>
      )}
    </div>
  )
}
