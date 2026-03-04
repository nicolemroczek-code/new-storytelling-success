import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Play, Pause, ArrowCounterClockwise, Headphones } from '@phosphor-icons/react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'

interface AudioPitchPlayerProps {
  pitchText: string
  className?: string
  variant?: 'card' | 'inline'
}

export function AudioPitchPlayer({ pitchText, className, variant = 'card' }: AudioPitchPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [showText, setShowText] = useState(false)
  const [isReady, setIsReady] = useState(false)
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setIsReady(true)
      
      const loadVoices = () => {
        window.speechSynthesis.getVoices()
      }
      
      loadVoices()
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = loadVoices
      }
    }

    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  const createUtterance = () => {
    const utterance = new SpeechSynthesisUtterance(pitchText)
    utterance.rate = 0.95
    utterance.pitch = 1.0
    utterance.volume = 1.0
    
    const voices = window.speechSynthesis.getVoices()
    const preferredVoice = voices.find(voice => 
      voice.lang.startsWith('en') && 
      !voice.name.includes('Google') &&
      (voice.name.includes('Natural') || voice.name.includes('Premium') || voice.name.includes('Enhanced') || voice.name.includes('Samantha') || voice.name.includes('Alex'))
    ) || voices.find(voice => voice.lang.startsWith('en-US')) || voices.find(voice => voice.lang.startsWith('en'))
    
    if (preferredVoice) {
      utterance.voice = preferredVoice
    }

    utterance.onend = () => {
      setIsPlaying(false)
    }

    utterance.onerror = (error) => {
      console.error('Speech synthesis error:', error)
      setIsPlaying(false)
    }

    return utterance
  }

  const togglePlay = () => {
    if (!isReady) return

    if (isPlaying) {
      window.speechSynthesis.cancel()
      setIsPlaying(false)
    } else {
      const utterance = createUtterance()
      utteranceRef.current = utterance
      window.speechSynthesis.speak(utterance)
      setIsPlaying(true)
    }
  }

  const restart = () => {
    if (!isReady) return
    
    window.speechSynthesis.cancel()
    const utterance = createUtterance()
    utteranceRef.current = utterance
    window.speechSynthesis.speak(utterance)
    setIsPlaying(true)
  }

  if (!isReady) {
    return null
  }

  if (variant === 'inline') {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        <Button
          variant="outline"
          size="sm"
          onClick={togglePlay}
          className="gap-2"
        >
          <Headphones weight="fill" />
          {isPlaying ? (
            <>
              <Pause weight="fill" size={16} />
              Listening...
            </>
          ) : (
            <>
              <Play weight="fill" size={16} />
              Listen to 60-second client pitch
            </>
          )}
        </Button>
        {isPlaying && (
          <Button
            variant="ghost"
            size="sm"
            onClick={restart}
          >
            <ArrowCounterClockwise size={16} />
          </Button>
        )}
      </div>
    )
  }

  return (
    <Card className={cn("p-4 space-y-3 bg-gradient-to-br from-accent/5 to-accent/10 border-accent/20", className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={cn(
            "w-10 h-10 rounded-full flex items-center justify-center transition-all",
            isPlaying ? "bg-accent text-accent-foreground animate-pulse" : "bg-accent/20 text-accent"
          )}>
            <Headphones weight="fill" size={20} />
          </div>
          <div>
            <h4 className="text-sm font-semibold">🎧 Listen to 60‑second client pitch</h4>
            <p className="text-xs text-muted-foreground">Example conversational pitch – internal use only</p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          onClick={togglePlay}
          variant={isPlaying ? "secondary" : "default"}
          size="sm"
          className="gap-2"
        >
          <AnimatePresence mode="wait">
            {isPlaying ? (
              <motion.div
                key="pause"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
              >
                <Pause weight="fill" />
              </motion.div>
            ) : (
              <motion.div
                key="play"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
              >
                <Play weight="fill" />
              </motion.div>
            )}
          </AnimatePresence>
          {isPlaying ? 'Pause' : 'Play'}
        </Button>

        <Button
          onClick={restart}
          variant="outline"
          size="sm"
          className="gap-2"
        >
          <ArrowCounterClockwise />
          Restart
        </Button>

        <Button
          onClick={() => setShowText(!showText)}
          variant="ghost"
          size="sm"
          className="ml-auto"
        >
          {showText ? 'Hide' : 'Show'} pitch text
        </Button>
      </div>

      <AnimatePresence>
        {showText && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="pt-3 border-t">
              <p className="text-sm leading-relaxed text-foreground/90 whitespace-pre-line">
                {pitchText}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {isPlaying && (
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            {[0, 1, 2, 3].map((i) => (
              <motion.div
                key={i}
                className="w-1 bg-accent rounded-full"
                animate={{
                  height: ["8px", "16px", "8px"],
                }}
                transition={{
                  duration: 0.6,
                  repeat: Infinity,
                  delay: i * 0.1,
                }}
              />
            ))}
          </div>
          <span className="text-xs text-muted-foreground">Playing...</span>
        </div>
      )}
    </Card>
  )
}
