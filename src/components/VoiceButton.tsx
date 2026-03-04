import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Microphone, WaveSine } from '@phosphor-icons/react'

interface VoiceButtonProps {
  onClick: () => void
  isRecording?: boolean
}

export function VoiceButton({ onClick, isRecording = false }: VoiceButtonProps) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <motion.button
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative group"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
    >
      <div className="relative overflow-hidden rounded-md h-10 px-6 bg-gradient-to-br from-[oklch(0.70_0.19_330)] to-[oklch(0.60_0.22_340)] text-white font-medium shadow-lg hover:shadow-xl transition-shadow duration-300">
        <AnimatePresence mode="wait">
          {!isRecording ? (
            <motion.div
              key="idle"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-3 h-full"
            >
              <div className="relative flex items-center justify-center">
                <motion.div
                  className="absolute inset-0 rounded-full bg-white/30"
                  animate={isHovered ? {
                    scale: [1, 1.5, 1],
                    opacity: [0.3, 0, 0.3]
                  } : {}}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
                <motion.div
                  animate={isHovered ? {
                    rotate: [0, -10, 10, -10, 0],
                  } : {}}
                  transition={{
                    duration: 0.5,
                    ease: "easeInOut"
                  }}
                >
                  <Microphone size={24} weight="fill" />
                </motion.div>
              </div>
              <span className="text-base font-semibold tracking-wide">
                Add Story by Voice
              </span>
            </motion.div>
          ) : (
            <motion.div
              key="recording"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-3 h-full"
            >
              <motion.div
                animate={{
                  scale: [1, 1.2, 1],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                <WaveSine size={24} weight="fill" />
              </motion.div>
              <span className="text-base font-semibold">
                Recording...
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          className="absolute inset-0 rounded-md"
          style={{
            background: 'radial-gradient(circle at center, rgba(255,255,255,0.15) 0%, transparent 70%)',
          }}
          animate={isHovered ? {
            scale: [1, 1.2],
            opacity: [0, 1, 0]
          } : {}}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeOut"
          }}
        />
      </div>

      <motion.div
        className="absolute -inset-1 rounded-md bg-gradient-to-br from-[oklch(0.70_0.19_330)] to-[oklch(0.60_0.22_340)] opacity-0 group-hover:opacity-30 blur-xl transition-opacity duration-500"
        animate={isHovered ? {
          scale: [1, 1.1, 1],
        } : {}}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
    </motion.button>
  )
}
