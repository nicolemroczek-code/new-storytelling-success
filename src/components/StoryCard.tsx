import { Badge } from '@/components/ui/badge'
import { Story } from '@/lib/types'
import { formatDate } from '@/lib/story-utils'
import { getTeamColors } from '@/lib/team-colors'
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
        <div className="flex-shrink-0 mb-3">
          <h3 
            className="font-semibold text-base leading-tight text-card-foreground mb-2"
            style={{
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              lineHeight: '1.3'
            }}
          >
            {truncateTitle(submission.title)}
          </h3>
          
          <div className="flex flex-wrap gap-1.5 overflow-hidden" style={{ maxHeight: '60px' }}>
            {submission.industry && (
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0.5 flex-shrink-0">
                {submission.industry}
              </Badge>
            )}
            {submission.scenario && (
              <Badge variant="outline" className="text-[10px] px-1.5 py-0.5 flex-shrink-0">
                {submission.scenario}
              </Badge>
            )}
            <Badge 
              className={cn(
                "text-[10px] font-medium px-1.5 py-0.5 flex-shrink-0",
                teamColors.badge,
                teamColors.badgeText
              )}
            >
              {submission.owningTeam}
            </Badge>
            <Badge variant="outline" className="text-[10px] px-1.5 py-0.5 flex-shrink-0">
              {submission.maturityStage}
            </Badge>
          </div>
        </div>

        <p 
          className="text-sm text-muted-foreground leading-snug flex-shrink-0 mb-3"
          style={{
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            lineHeight: '1.4'
          }}
        >
          {truncateSummary(generated.pitch30sec)}
        </p>

        {generated.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 flex-shrink-0 mb-3 overflow-hidden" style={{ maxHeight: '32px' }}>
            {generated.tags.slice(0, 4).map((tag, idx) => (
              <Badge
                key={idx}
                variant="outline"
                className="text-[9px] uppercase font-medium px-1.5 py-0.5 flex-shrink-0"
              >
                <Tag size={9} className="mr-0.5 flex-shrink-0" weight="fill" />
                <span className="truncate">{tag}</span>
              </Badge>
            ))}
            {generated.tags.length > 4 && (
              <Badge variant="outline" className="text-[9px] uppercase font-medium px-1.5 py-0.5 flex-shrink-0">
                +{generated.tags.length - 4}
              </Badge>
            )}
          </div>
        )}

        <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-2 border-t border-border mt-auto flex-shrink-0">
          <span>{formatDate(createdAt)}</span>
          <div className="flex items-center gap-1">
            <Eye size={12} />
            <span>{viewCount}</span>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
