import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Story } from '@/lib/types'
import { truncateText, formatDate } from '@/lib/story-utils'
import { Eye, Tag } from '@phosphor-icons/react'
import { motion } from 'framer-motion'

interface StoryCardProps {
  story: Story
  onClick: () => void
}

export function StoryCard({ story, onClick }: StoryCardProps) {
  const { submission, generated, viewCount, createdAt } = story

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <Card
        className="cursor-pointer h-full hover:border-accent hover:shadow-lg transition-all"
        onClick={onClick}
      >
        <CardHeader className="space-y-3 pb-3">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-lg leading-tight line-clamp-2">
              {submission.title}
            </h3>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {submission.industry && (
              <Badge variant="secondary" className="text-xs">
                {submission.industry}
              </Badge>
            )}
            {submission.scenario && (
              <Badge variant="outline" className="text-xs">
                {submission.scenario}
              </Badge>
            )}
            <Badge variant="default" className="text-xs">
              {submission.owningTeam}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {submission.maturityStage}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground line-clamp-3">
            {truncateText(generated.pitch30sec, 150)}
          </p>

          {generated.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {generated.tags.slice(0, 4).map((tag, idx) => (
                <Badge
                  key={idx}
                  variant="outline"
                  className="text-[10px] uppercase font-medium"
                >
                  <Tag size={10} className="mr-1" weight="fill" />
                  {tag}
                </Badge>
              ))}
              {generated.tags.length > 4 && (
                <Badge variant="outline" className="text-[10px] uppercase font-medium">
                  +{generated.tags.length - 4} more
                </Badge>
              )}
            </div>
          )}

          <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
            <span>{formatDate(createdAt)}</span>
            <div className="flex items-center gap-1">
              <Eye size={14} />
              <span>{viewCount}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
