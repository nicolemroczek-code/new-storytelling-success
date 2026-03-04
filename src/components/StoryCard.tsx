import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Story } from '@/lib/types'
import { truncateText, formatDate } from '@/lib/story-utils'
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

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <Card
        className={cn(
          "cursor-pointer h-full hover:shadow-lg transition-all border-l-[6px]",
          teamColors.border,
          teamColors.hover
        )}
        onClick={onClick}
      >
        <CardHeader className="space-y-3 pb-3">
          <div className="flex items-start justify-between gap-2 min-w-0">
            <h3 
              className="font-semibold text-lg leading-tight"
              style={{
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'normal',
                minWidth: 0
              }}
            >
              {submission.title}
            </h3>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {submission.industry && (
              <Badge variant="secondary" className="text-xs truncate max-w-full">
                {submission.industry}
              </Badge>
            )}
            {submission.scenario && (
              <Badge variant="outline" className="text-xs truncate max-w-full">
                {submission.scenario}
              </Badge>
            )}
            <Badge 
              className={cn(
                "text-xs font-medium truncate max-w-full",
                teamColors.badge,
                teamColors.badgeText
              )}
            >
              {submission.owningTeam}
            </Badge>
            <Badge variant="outline" className="text-xs truncate max-w-full">
              {submission.maturityStage}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground line-clamp-3 break-words overflow-hidden">
            {generated.pitch30sec}
          </p>

          {generated.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {generated.tags.slice(0, 4).map((tag, idx) => (
                <Badge
                  key={idx}
                  variant="outline"
                  className="text-[10px] uppercase font-medium truncate max-w-[120px]"
                >
                  <Tag size={10} className="mr-1 flex-shrink-0" weight="fill" />
                  <span className="truncate">{tag}</span>
                </Badge>
              ))}
              {generated.tags.length > 4 && (
                <Badge variant="outline" className="text-[10px] uppercase font-medium flex-shrink-0">
                  +{generated.tags.length - 4} more
                </Badge>
              )}
            </div>
          )}

          <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
            <span className="truncate mr-2">{formatDate(createdAt)}</span>
            <div className="flex items-center gap-1 flex-shrink-0">
              <Eye size={14} />
              <span>{viewCount}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
