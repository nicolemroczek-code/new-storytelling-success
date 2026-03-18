import { Badge } from '@/components/ui/badge'
import { Story } from '@/lib/types'
import { formatDate } from '@/lib/story-utils'
import { getTeamColors } from '@/lib/team-colors'
import { AudioPitchPlayer } from '@/components/AudioPitchPlayer'
import { Eye, User } from '@phosphor-icons/react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface StoryCardProps {
  story: Story
  onClick: () => void
}

export function StoryCard({ story, onClick }: StoryCardProps) {
  const { submission, viewCount, createdAt } = story
  const teamColors = getTeamColors(submission.owningTeam)

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -4 }}
      transition={{ duration: 0.2 }}
      onClick={onClick}
      className={cn(
        'cursor-pointer rounded-lg border border-border bg-card shadow-sm hover:shadow-lg transition-all border-l-[6px] overflow-hidden',
        teamColors.border,
        teamColors.hover
      )}
      style={{ height: '280px', boxSizing: 'border-box' }}
    >
      <div className="h-full flex flex-col p-4 overflow-hidden">

        {/* Customer name + logo */}
        <div className="flex items-start gap-3 flex-shrink-0 mb-2">
          {submission.logoDataUrl ? (
            <img
              src={submission.logoDataUrl}
              alt={`${submission.customer} logo`}
              className="h-10 w-10 object-contain rounded flex-shrink-0 border border-border bg-white p-0.5"
            />
          ) : (
            <div
              className={cn(
                'h-10 w-10 rounded flex-shrink-0 flex items-center justify-center text-white text-base font-bold',
                teamColors.badge
              )}
            >
              {(submission.customer || 'C').charAt(0).toUpperCase()}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h3
              className="font-semibold text-base leading-tight truncate"
              style={{ color: 'oklch(0.25 0.01 280)' }}
            >
              {submission.customer || submission.title}
            </h3>
            {submission.title && submission.customer && (
              <p className="text-xs font-medium leading-tight truncate mt-0.5" style={{ color: 'oklch(0.40 0.02 280)' }}>
                {submission.title}
              </p>
            )}
            {submission.submitterName && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                <User size={11} />
                <span className="truncate">{submission.submitterName}</span>
              </div>
            )}
          </div>
        </div>

        {/* Industry + Team badges */}
        <div className="flex flex-wrap gap-1.5 flex-shrink-0 mb-2 overflow-hidden" style={{ maxHeight: '46px' }}>
          {submission.industry && (
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0.5">
              {submission.industry}
            </Badge>
          )}
          <Badge
            className={cn('text-[10px] font-medium px-2 py-0.5 rounded-full', teamColors.badge)}
            style={{ color: 'oklch(1 0 0)' }}
          >
            {submission.owningTeam}
          </Badge>
        </div>

        {/* 30-second pitch highlight */}
        <p
          className="text-sm leading-snug flex-1 overflow-hidden mb-2"
          style={{
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical' as const,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            lineHeight: '1.45',
            color: 'oklch(0.45 0.01 280)',
          }}
        >
          {story.generated.pitch30sec || submission.businessProblem || ''}
        </p>

        {/* Footer: date + views + listen */}
        <div
          className="flex items-center justify-between text-[10px] pt-2 border-t border-border flex-shrink-0"
          style={{ color: 'oklch(0.50 0.02 280)' }}
        >
          <span>{formatDate(createdAt)}</span>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <Eye size={12} />
              <span>{viewCount} {viewCount === 1 ? 'view' : 'views'}</span>
            </div>
            <AudioPitchPlayer story={story} variant="card" />
          </div>
        </div>

      </div>
    </motion.div>
  )
}
