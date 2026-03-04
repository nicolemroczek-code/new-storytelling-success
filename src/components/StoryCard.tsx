import { Badge } from '@/components/ui/badge'
import { Story } from '@/lib/types'
import { formatDate } from '@/lib/story-utils'
import { getTeamColors } from '@/lib/team-colors'
import { AudioPitchPlayer } from '@/components/AudioPitchPlayer'
import { Eye, Tag } from '@phosphor-icons/react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface StoryCardProps {
  story: Story
  onClick: () => void
}

export function StoryCard({ story, onClick }: StoryCardProps) {
  const { submission, generated, viewCount, createdAt } = story
  const teamColors = getTeamColors(submission.owningTeam)

  const truncateTitle = (title: string) => {
    if (title.length <= 70) return title
    return title.substring(0, 70) + '…'
  }

  const truncateSummary = (text: string) => {
    if (text.length <= 150) return text
    return text.substring(0, 150) + '…'
  }

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -4 }}
      transition={{ duration: 0.2 }}
      onClick={onClick}
      className={cn(
        "cursor-pointer rounded-lg border border-border bg-card shadow-sm hover:shadow-lg transition-all border-l-[6px] overflow-hidden",
        teamColors.border,
        teamColors.hover
      )}
      style={{ 
        maxHeight: '320px',
        height: '320px',
        boxSizing: 'border-box'
      }}
    >
      <div className="h-full flex flex-col p-4 overflow-hidden">
        <div className="flex-shrink-0 mb-2">
          <h3 
            className="font-semibold text-base leading-tight mb-2"
            style={{
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              lineHeight: '1.3',
              color: 'oklch(0.25 0.01 280)'
            }}
          >
            {truncateTitle(submission.title)}
          </h3>
          
          <div className="flex flex-wrap gap-1.5 mb-2 overflow-hidden" style={{ maxHeight: '24px' }}>
            {submission.industry && (
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0.5 flex-shrink-0 text-foreground">
                {submission.industry}
              </Badge>
            )}
            {submission.scenario && (
              <Badge variant="outline" className="text-[10px] px-1.5 py-0.5 flex-shrink-0 text-foreground">
                {submission.scenario}
              </Badge>
            )}
          </div>

          <div className="flex gap-1.5 mb-2 overflow-hidden" style={{ maxHeight: '22px' }}>
            <Badge 
              className={cn(
                "text-[10px] font-medium px-2 py-0.5 flex-shrink-0 rounded-full",
                teamColors.badge
              )}
              style={{ color: 'oklch(1 0 0)' }}
            >
              {submission.owningTeam}
            </Badge>
            <Badge variant="outline" className="text-[10px] px-2 py-0.5 flex-shrink-0 rounded-full border-2 text-foreground">
              {submission.maturityStage}
            </Badge>
          </div>
        </div>

        <p 
          className="text-sm leading-snug flex-shrink-0 mb-2"
          style={{
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            lineHeight: '1.4',
            color: 'oklch(0.45 0.01 280)'
          }}
        >
          {truncateSummary(generated.pitch30sec)}
        </p>

        {generated.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 flex-shrink-0 mb-2 overflow-hidden" style={{ maxHeight: '28px' }}>
            {generated.tags.slice(0, 4).map((tag, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 text-[10px] px-2 py-1 rounded-md bg-accent/10 border border-accent/20"
                style={{ color: 'oklch(0.35 0.01 280)' }}
              >
                <Tag size={10} weight="fill" />
                {tag}
              </span>
            ))}
            {generated.tags.length > 4 && (
              <span className="inline-flex items-center text-[10px] px-2 py-1 rounded-md bg-muted" style={{ color: 'oklch(0.45 0.01 280)' }}>
                +{generated.tags.length - 4} more
              </span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between text-[10px] pt-2 border-t border-border mt-auto flex-shrink-0" style={{ color: 'oklch(0.50 0.02 280)' }}>
          <span>{formatDate(createdAt)}</span>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <Eye size={12} />
              <span>{viewCount}</span>
            </div>
            <AudioPitchPlayer story={story} variant="card" />
          </div>
        </div>
      </div>
    </motion.div>
  )
}
