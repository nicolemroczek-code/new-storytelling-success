import { useState, useMemo, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Toaster } from '@/components/ui/sonner'
import { StoryFormDialog } from '@/components/StoryFormDialog'
import { VoiceNoteDialog } from '@/components/VoiceNoteDialog'
import { VoiceButton } from '@/components/VoiceButton'
import { StoryCard } from '@/components/StoryCard'
import { StoryDetailDialog } from '@/components/StoryDetailDialog'
import { Story, StorySubmission } from '@/lib/types'
import { generateStoryContent, generateStoryId } from '@/lib/story-utils'
import { seedStoryIfNeeded } from '@/lib/seed-story'
import { addNetworkRailStory } from '@/lib/add-network-rail-story'
import { Plus, MagnifyingGlass, Funnel, Clock, Eye, Info } from '@phosphor-icons/react'
import { toast } from 'sonner'
import copilotLogo from '@/assets/images/copilot-logo.svg'

type SortType = 'newest' | 'mostViewed'

function App() {
  const [stories, setStories] = useKV<Story[]>('customer-stories', [])
  const [isSeeded, setIsSeeded] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [voiceNoteOpen, setVoiceNoteOpen] = useState(false)
  const [selectedStory, setSelectedStory] = useState<Story | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  
  const [searchQuery, setSearchQuery] = useState('')
  const [filterIndustry, setFilterIndustry] = useState<string>('')
  const [filterCustomer, setFilterCustomer] = useState<string>('')
  const [filterOwningTeam, setFilterOwningTeam] = useState<string>('')
  const [sortBy, setSortBy] = useState<SortType>('newest')

  useEffect(() => {
    if (!isSeeded) {
      seedStoryIfNeeded().then(async () => {
        await addNetworkRailStory()
        
        const stories = await window.spark.kv.get<Story[]>('customer-stories') || []
        
        const updatedStories = stories.map(story => {
          if (
            story.submission.customer === 'Network Rail' && 
            story.submission.title === 'Data-Driven Adoption Fuels Confident Copilot Expansion' &&
            story.submission.owningTeam === 'Business Value Advisory'
          ) {
            return {
              ...story,
              submission: {
                ...story.submission,
                owningTeam: 'Copilot Analytics' as const
              },
              updatedAt: Date.now()
            }
          }
          return story
        })
        
        await window.spark.kv.set('customer-stories', updatedStories)
        setStories(updatedStories)
        setIsSeeded(true)
      })
    }
  }, [isSeeded, setStories])

  const handleSubmitStory = async (submission: StorySubmission) => {
    const generated = await generateStoryContent(submission)
    
    const newStory: Story = {
      id: generateStoryId(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      viewCount: 0,
      submission,
      generated
    }

    setStories((current) => [newStory, ...(current || [])])
    toast.success('Story created successfully!')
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
        story.submission.businessProblem.toLowerCase().includes(searchQuery.toLowerCase()) ||
        story.submission.impact.toLowerCase().includes(searchQuery.toLowerCase()) ||
        story.generated.pitch30sec.toLowerCase().includes(searchQuery.toLowerCase()) ||
        story.generated.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))

      const matchesIndustry = !filterIndustry || story.submission.industry?.toLowerCase().includes(filterIndustry.toLowerCase())
      const matchesCustomer = !filterCustomer || story.submission.customer?.toLowerCase().includes(filterCustomer.toLowerCase())
      const matchesOwningTeam = !filterOwningTeam || story.submission.owningTeam === filterOwningTeam

      return matchesSearch && matchesIndustry && matchesCustomer && matchesOwningTeam
    })

    if (sortBy === 'newest') {
      filtered.sort((a, b) => b.createdAt - a.createdAt)
    } else {
      filtered.sort((a, b) => b.viewCount - a.viewCount)
    }

    return filtered
  }, [stories, searchQuery, filterIndustry, filterCustomer, filterOwningTeam, sortBy])

  const clearFilters = () => {
    setSearchQuery('')
    setFilterIndustry('')
    setFilterCustomer('')
    setFilterOwningTeam('')
  }

  const hasActiveFilters = searchQuery || filterIndustry || filterCustomer || filterOwningTeam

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
          <div className="flex items-center gap-4 mb-3">
            <img 
              src={copilotLogo} 
              alt="Microsoft Copilot logo" 
              className="w-12 h-12 md:w-14 md:h-14"
            />
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              Copilot Growth Customer Story Bank
            </h1>
          </div>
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
          <div className="flex gap-3">
            <VoiceButton onClick={() => setVoiceNoteOpen(true)} />
            <Button onClick={() => setFormOpen(true)} size="lg" className="gap-2">
              <Plus weight="bold" />
              Submit New Story
            </Button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-3 mb-6 items-start md:items-center">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Funnel size={16} />
            <span className="font-medium">Filters:</span>
          </div>
          
          <div className="flex flex-wrap gap-3 flex-1">
            <Input
              placeholder="Industry..."
              value={filterIndustry}
              onChange={(e) => setFilterIndustry(e.target.value)}
              className="w-[160px]"
            />

            <Input
              placeholder="Customer..."
              value={filterCustomer}
              onChange={(e) => setFilterCustomer(e.target.value)}
              className="w-[160px]"
            />

            <select
              value={filterOwningTeam}
              onChange={(e) => setFilterOwningTeam(e.target.value)}
              className="h-10 w-[200px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <option value="">Team...</option>
              <option value="Business Value Advisory">Business Value Advisory</option>
              <option value="Workforce Transformation">Workforce Transformation</option>
              <option value="Copilot Analytics">Copilot Analytics</option>
              <option value="Transformation Programs">Transformation Programs</option>
              <option value="Operations">Operations</option>
              <option value="Scale Integration">Scale Integration</option>
              <option value="Voice of Customer">Voice of Customer</option>
            </select>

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
                  Add the first Copilot customer anecdote.
                </p>
                <Button onClick={() => setFormOpen(true)} size="lg" className="gap-2 mt-4">
                  <Plus weight="bold" />
                  Add Story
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

      <VoiceNoteDialog
        open={voiceNoteOpen}
        onOpenChange={setVoiceNoteOpen}
        onSubmit={handleSubmitStory}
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