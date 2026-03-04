import { useState, useMemo } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Toaster } from '@/components/ui/sonner'
import { StoryFormDialog } from '@/components/StoryFormDialog'
import { TagReviewDialog } from '@/components/TagReviewDialog'
import { StoryCard } from '@/components/StoryCard'
import { StoryDetailDialog } from '@/components/StoryDetailDialog'
import { Story, StorySubmission, GeneratedContent, INDUSTRIES, SCENARIOS, PERSONAS } from '@/lib/types'
import { generateStoryContent, generateStoryId } from '@/lib/story-utils'
import { Plus, MagnifyingGlass, Funnel, Clock, Eye, Info } from '@phosphor-icons/react'
import { toast } from 'sonner'

type SortType = 'newest' | 'mostViewed'

function App() {
  const [stories, setStories] = useKV<Story[]>('customer-stories', [])
  const [formOpen, setFormOpen] = useState(false)
  const [tagReviewOpen, setTagReviewOpen] = useState(false)
  const [pendingSubmission, setPendingSubmission] = useState<StorySubmission | null>(null)
  const [pendingGenerated, setPendingGenerated] = useState<GeneratedContent | null>(null)
  const [selectedStory, setSelectedStory] = useState<Story | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  
  const [searchQuery, setSearchQuery] = useState('')
  const [filterIndustry, setFilterIndustry] = useState<string>('')
  const [filterScenario, setFilterScenario] = useState<string>('')
  const [filterPersona, setFilterPersona] = useState<string>('')
  const [sortBy, setSortBy] = useState<SortType>('newest')

  const handleSubmitStory = async (submission: StorySubmission) => {
    const generated = await generateStoryContent(submission)
    
    setPendingSubmission(submission)
    setPendingGenerated(generated)
    setFormOpen(false)
    setTagReviewOpen(true)
  }

  const handleConfirmTags = (finalTags: string[]) => {
    if (!pendingSubmission || !pendingGenerated) return

    const newStory: Story = {
      id: generateStoryId(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      viewCount: 0,
      submission: pendingSubmission,
      generated: {
        ...pendingGenerated,
        tags: finalTags
      }
    }

    setStories((current) => [newStory, ...(current || [])])
    setTagReviewOpen(false)
    setPendingSubmission(null)
    setPendingGenerated(null)
    toast.success('Story created successfully!')
  }

  const handleBackToForm = () => {
    setTagReviewOpen(false)
    setFormOpen(true)
  }

  const handleViewStory = (story: Story) => {
    setSelectedStory(story)
    setDetailOpen(true)
    
    setStories((current) =>
      (current || []).map((s) =>
        s.id === story.id ? { ...s, viewCount: s.viewCount + 1 } : s
      )
    )
  }

  const filteredAndSortedStories = useMemo(() => {
    let filtered = (stories || []).filter((story) => {
      const matchesSearch = 
        searchQuery === '' ||
        story.submission.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        story.submission.customer?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        story.submission.problem.toLowerCase().includes(searchQuery.toLowerCase()) ||
        story.submission.outcome.toLowerCase().includes(searchQuery.toLowerCase()) ||
        story.generated.headline.toLowerCase().includes(searchQuery.toLowerCase()) ||
        story.generated.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))

      const matchesIndustry = !filterIndustry || story.submission.industry === filterIndustry
      const matchesScenario = !filterScenario || story.submission.scenario === filterScenario
      const matchesPersona = !filterPersona || story.submission.persona === filterPersona

      return matchesSearch && matchesIndustry && matchesScenario && matchesPersona
    })

    if (sortBy === 'newest') {
      filtered.sort((a, b) => b.createdAt - a.createdAt)
    } else {
      filtered.sort((a, b) => b.viewCount - a.viewCount)
    }

    return filtered
  }, [stories, searchQuery, filterIndustry, filterScenario, filterPersona, sortBy])

  const clearFilters = () => {
    setSearchQuery('')
    setFilterIndustry('')
    setFilterScenario('')
    setFilterPersona('')
  }

  const hasActiveFilters = searchQuery || filterIndustry || filterScenario || filterPersona

  return (
    <div className="min-h-screen bg-background">
      <Toaster />
      
      <Alert className="border-l-4 border-l-accent rounded-none">
        <Info className="h-4 w-4" />
        <AlertDescription className="font-medium">
          Internal Use Only - Customer Story Pitch Bank for Copilot Growth Team
        </AlertDescription>
      </Alert>

      <div className="container mx-auto px-4 md:px-6 py-8 max-w-7xl">
        <header className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-3 tracking-tight">
            Customer Story Pitch Bank
          </h1>
          <p className="text-lg text-muted-foreground">
            Capture customer anecdotes and generate reusable pitch stories for the team
          </p>
        </header>

        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
            <Input
              placeholder="Search stories by title, customer, tags, or keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button onClick={() => setFormOpen(true)} size="lg" className="gap-2">
            <Plus weight="bold" />
            Submit New Story
          </Button>
        </div>

        <div className="flex flex-col md:flex-row gap-3 mb-6 items-start md:items-center">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Funnel size={16} />
            <span className="font-medium">Filters:</span>
          </div>
          
          <div className="flex flex-wrap gap-3 flex-1">
            <Select value={filterIndustry} onValueChange={setFilterIndustry}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="All Industries" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value=" ">All Industries</SelectItem>
                {INDUSTRIES.map(industry => (
                  <SelectItem key={industry} value={industry}>{industry}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filterScenario} onValueChange={setFilterScenario}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="All Scenarios" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value=" ">All Scenarios</SelectItem>
                {SCENARIOS.map(scenario => (
                  <SelectItem key={scenario} value={scenario}>{scenario}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filterPersona} onValueChange={setFilterPersona}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="All Personas" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value=" ">All Personas</SelectItem>
                {PERSONAS.map(persona => (
                  <SelectItem key={persona} value={persona}>{persona}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                Clear filters
              </Button>
            )}
          </div>

          <div className="flex gap-2">
            <Button
              variant={sortBy === 'newest' ? 'secondary' : 'outline'}
              size="sm"
              onClick={() => setSortBy('newest')}
              className="gap-2"
            >
              <Clock size={16} />
              Newest
            </Button>
            <Button
              variant={sortBy === 'mostViewed' ? 'secondary' : 'outline'}
              size="sm"
              onClick={() => setSortBy('mostViewed')}
              className="gap-2"
            >
              <Eye size={16} />
              Most Viewed
            </Button>
          </div>
        </div>

        {filteredAndSortedStories.length === 0 ? (
          <div className="text-center py-16">
            {(stories || []).length === 0 ? (
              <div className="max-w-md mx-auto space-y-4">
                <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto">
                  <Plus size={32} className="text-accent" weight="bold" />
                </div>
                <h3 className="text-2xl font-semibold">No stories yet</h3>
                <p className="text-muted-foreground">
                  Get started by submitting your first customer story. The AI will generate a polished pitch that your team can use.
                </p>
                <Button onClick={() => setFormOpen(true)} size="lg" className="gap-2 mt-4">
                  <Plus weight="bold" />
                  Submit Your First Story
                </Button>
              </div>
            ) : (
              <div className="max-w-md mx-auto space-y-4">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto">
                  <MagnifyingGlass size={32} className="text-muted-foreground" />
                </div>
                <h3 className="text-2xl font-semibold">No stories match your filters</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search or filters to find what you're looking for.
                </p>
                <Button variant="outline" onClick={clearFilters}>
                  Clear all filters
                </Button>
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="text-sm text-muted-foreground mb-4">
              {filteredAndSortedStories.length} {filteredAndSortedStories.length === 1 ? 'story' : 'stories'} found
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAndSortedStories.map((story) => (
                <StoryCard
                  key={story.id}
                  story={story}
                  onClick={() => handleViewStory(story)}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <StoryFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        onSubmit={handleSubmitStory}
      />

      <TagReviewDialog
        open={tagReviewOpen}
        suggestedTags={pendingGenerated?.tags || []}
        onConfirm={handleConfirmTags}
        onBack={handleBackToForm}
      />

      <StoryDetailDialog
        story={selectedStory}
        open={detailOpen}
        onOpenChange={setDetailOpen}
      />
    </div>
  )
}

export default App