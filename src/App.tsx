import { useState, useMemo, useEffect } from 'react'
import { useKV } from '@/hooks/use-kv'
import { sparkKV } from '@/lib/spark-compat'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Toaster } from '@/components/ui/sonner'
import { StoryFormDialog } from '@/components/StoryFormDialog'
import { VoiceNoteDialog } from '@/components/VoiceNoteDialog'
import type { InputMethod } from '@/components/VoiceNoteDialog'
import { StoryApprovalDialog } from '@/components/StoryApprovalDialog'
import { StoryCard } from '@/components/StoryCard'
import { StoryDetailDialog } from '@/components/StoryDetailDialog'
import { StoryDetailPage } from '@/components/StoryDetailPage'
import { IntakeScreen } from '@/components/IntakeScreen'
import { OutputScreen } from '@/components/OutputScreen'
import { S500OutputScreen } from '@/components/S500OutputScreen'
import { EMEAOutputScreen } from '@/components/EMEAOutputScreen'
import {
  Story,
  StorySubmission,
  GeneratedContent,
  AppData,
  MarketingContent,
  S500Content,
  EMEAContent,
  SectionLocks,
  Tone,
  SummaryLength,
  OutputFormat,
  DEFAULT_APP_DATA,
  DEFAULT_LOCKS,
  DEFAULT_CONTENT,
} from '@/lib/types'
import { generateStoryId } from '@/lib/story-utils'
import { generateContent, generateMarketingContent, generateS500Content, generateEMEAContent } from '@/lib/ai-utils'
import { generateWordDocument, generatePowerPointPresentation, downloadBlob } from '@/lib/export-utils'
import { seedStoryIfNeeded } from '@/lib/seed-story'
import { addNetworkRailStory } from '@/lib/add-network-rail-story'
import { Plus, MagnifyingGlass, Funnel, Clock, Eye, Info, Microphone, TextT, Upload } from '@phosphor-icons/react'
import { toast } from 'sonner'
import copilotLogo from '@/assets/images/copilot-logo.svg'

type SortType = 'newest' | 'mostViewed'
type MainView = 'library' | 'output-generation' | 'story-detail'
type OutputScreen = 'intake' | 'output'

function App() {
  // ─── Story Bank state ───────────────────────────────────
  const [_stories, setStories] = useKV<Story[]>('customer-stories', [])
  const stories = _stories ?? []
  const [isSeeded, setIsSeeded] = useState(false)
  const [voiceNoteOpen, setVoiceNoteOpen] = useState(false)
  const [voiceNoteInputMethod, setVoiceNoteInputMethod] = useState<InputMethod>('none')
  const [pendingSubmission, setPendingSubmission] = useState<StorySubmission | null>(null)
  const [approvalOpen, setApprovalOpen] = useState(false)
  const [selectedStory, setSelectedStory] = useState<Story | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterIndustry, setFilterIndustry] = useState<string>('')
  const [filterCustomer, setFilterCustomer] = useState<string>('')
  const [filterOwningTeam, setFilterOwningTeam] = useState<string>('')
  const [sortBy, setSortBy] = useState<SortType>('newest')

  // ─── Content Generator state ────────────────────────────
  const [mainView, setMainView] = useState<MainView>('library')
  const [outputScreen, setOutputScreen] = useState<OutputScreen>('intake')
  const [_appData, setAppData] = useKV<AppData>('app-data', DEFAULT_APP_DATA)
  const appData = _appData ?? DEFAULT_APP_DATA
  const [isGenerating, setIsGenerating] = useState(false)

  // ─── Seed stories on first load ─────────────────────────
  useEffect(() => {
    if (!isSeeded) {
      seedStoryIfNeeded().then(async () => {
        await addNetworkRailStory()
        const stories = await sparkKV.get<Story[]>('customer-stories') || []
        const updatedStories = stories.map(story => {
          if (
            story.submission.customer === 'Network Rail' &&
            story.submission.title === 'Data-Driven Adoption Fuels Confident Copilot Expansion' &&
            story.submission.owningTeam === 'Business Value Advisory'
          ) {
            return {
              ...story,
              submission: { ...story.submission, owningTeam: 'Copilot Analytics' as const },
              updatedAt: Date.now(),
            }
          }
          return story
        })
        await sparkKV.set('customer-stories', updatedStories)
        setStories(updatedStories)
        setIsSeeded(true)
      })
    }
  }, [isSeeded, setStories])

  // ─── Story Bank handlers ─────────────────────────────────
  // Open the approval/review dialog instead of saving immediately
  const handlePendingSubmission = async (submission: StorySubmission) => {
    setPendingSubmission(submission)
    setVoiceNoteOpen(false)
    setApprovalOpen(true)
  }

  // Called by approval dialog after user approves
  const handlePublishStory = (submission: StorySubmission, generated: GeneratedContent) => {
    const newStory: Story = {
      id: generateStoryId(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      viewCount: 0,
      submission,
      generated,
    }
    setStories((current = []) => [newStory, ...(current || [])])
    setPendingSubmission(null)
    toast.success('Story published successfully!')
  }

  const handleViewStory = (story: Story) => {
    setSelectedStory(story)
    setDetailOpen(true)
    setStories((current = []) =>
      (current || []).map((s) => (s.id === story.id ? { ...s, viewCount: s.viewCount + 1 } : s))
    )
  }

  const handleViewExecutiveSummary = (story: Story) => {
    setSelectedStory(story)
    setMainView('story-detail')
  }

  // ─── Generate Content bridge (Story Bank → Generator) ───
  const handleOpenGenerateContent = (story: Story, format: OutputFormat = 'marketing-slide', tone: Tone = 'Executive') => {
    const transcript = [
      story.submission.businessProblem,
      story.submission.currentApproach,
      story.submission.copilotSolution,
      story.submission.impact,
      story.submission.voiceNote?.transcript ?? '',
    ]
      .filter(Boolean)
      .join('\n\n')

    const newData = {
      ...DEFAULT_APP_DATA,
      customerName: story.submission.customer || story.submission.title,
      customerLogo: story.submission.logoDataUrl || null,
      bvaName: story.submission.owningTeam,
      submittedDate: new Date(story.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      submitterName: story.submission.submitterName || '',
      industry: story.submission.industry || '',
      transcriptText: transcript,
      wordCount: transcript.trim().split(/\s+/).filter(w => w.length > 0).length,
      outputFormat: format,
      tone,
    }

    if (format === 'marketing-slide') {
      // Use existing story content directly — no LLM call
      const toBullets = (text: string): string[] => {
        if (!text) return ['not enough information', '', '']
        const sentences = text.match(/[^.!?\n]+[.!?]*/g)?.map(s => s.trim()).filter(Boolean) ?? [text]
        const result = sentences.slice(0, 3)
        while (result.length < 3) result.push('')
        return result
      }
      const content: MarketingContent = {
        title: story.submission.title,
        summary: story.generated.marketingSummary || story.generated.pitch2min || story.generated.pitch30sec,
        challenge: toBullets(story.submission.businessProblem),
        solution: toBullets(story.submission.copilotSolution),
        impact: toBullets(story.submission.impact),
        nextSteps: toBullets(story.submission.scenario),
      }
      setAppData({ ...newData, content, locks: DEFAULT_LOCKS })
      setOutputScreen('output')
      setMainView('output-generation')
    } else {
      // S500 / EMEA — call LLM to answer format-specific questions
      setAppData(newData)
      generateWithParams(newData)
    }
  }

  // ─── Core generation logic (works with direct params, not stale state) ───
  const generateWithParams = async (params: typeof DEFAULT_APP_DATA) => {
    if (!params.transcriptText) return
    setIsGenerating(true)
    setOutputScreen('output')
    setMainView('output-generation')
    try {
      const content = await generateContent(params.transcriptText, {
        tone: params.tone,
        summaryLength: params.summaryLength,
        format: params.outputFormat,
        bvaName: params.bvaName,
      })
      setAppData((current = DEFAULT_APP_DATA) => ({ ...current, content, locks: DEFAULT_LOCKS }))
      toast.success('Content generated successfully!')
    } catch (error) {
      console.error('Generation failed:', error)
      toast.error('Failed to generate content. Please try again.')
      setOutputScreen('intake')
    } finally {
      setIsGenerating(false)
    }
  }

  // ─── Content Generator handlers ─────────────────────────
  const handleGenerate = async () => {
    if (!appData.transcriptText) return
    await generateWithParams(appData)
  }

  const handleRegenerateSection = async (section: keyof MarketingContent) => {
    if (!appData.content || !appData.transcriptText || appData.outputFormat !== 'marketing-slide') return
    setIsGenerating(true)
    try {
      const { regenerateSection } = await import('@/lib/ai-utils')
      const newContent = await regenerateSection(appData.transcriptText, section, {
        tone: appData.tone,
        summaryLength: appData.summaryLength,
        format: appData.outputFormat,
      })
      setAppData((current = DEFAULT_APP_DATA) => {
        if (!current.content || current.outputFormat !== 'marketing-slide') return current
        return { ...current, content: { ...(current.content as MarketingContent), [section]: newContent } }
      })
      toast.success(`${section} regenerated successfully!`)
    } catch (error) {
      console.error('Regeneration failed:', error)
      toast.error('Failed to regenerate section. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleRegenerateAll = async () => {
    if (!appData.transcriptText || appData.outputFormat !== 'marketing-slide') return
    const sectionsToRegenerate = (Object.keys(appData.locks) as (keyof SectionLocks)[]).filter(
      (key) => !appData.locks[key] && key in DEFAULT_CONTENT
    )
    if (sectionsToRegenerate.length === 0) {
      toast.info('All sections are locked')
      return
    }
    setIsGenerating(true)
    try {
      const content = await generateMarketingContent(appData.transcriptText, {
        tone: appData.tone,
        summaryLength: appData.summaryLength,
        bvaName: appData.bvaName,
      })
      setAppData((current = DEFAULT_APP_DATA) => {
        if (!current.content || current.outputFormat !== 'marketing-slide') return current
        const newContent = { ...(current.content as MarketingContent) }
        sectionsToRegenerate.forEach((key) => {
          if (key in content) (newContent as unknown as Record<string, unknown>)[key] = (content as unknown as Record<string, unknown>)[key]
        })
        return { ...current, content: newContent }
      })
      toast.success('Unlocked sections regenerated successfully!')
    } catch (error) {
      console.error('Regeneration failed:', error)
      toast.error('Failed to regenerate content. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleRegenerateAllFormat = async () => {
    if (!appData.transcriptText) return
    await generateWithParams(appData)
  }

  const handleRegenerateS500Section = async (section: keyof S500Content) => {
    if (!appData.transcriptText) return
    setIsGenerating(true)
    try {
      const full = await generateS500Content(appData.transcriptText)
      setAppData((c = DEFAULT_APP_DATA) => ({
        ...c,
        content: { ...(c.content as S500Content), [section]: full[section] },
      }))
      toast.success('Section regenerated!')
    } catch {
      toast.error('Failed to regenerate section.')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleRegenerateEMEASection = async (section: keyof EMEAContent) => {
    if (!appData.transcriptText) return
    setIsGenerating(true)
    try {
      const full = await generateEMEAContent(appData.transcriptText)
      setAppData((c = DEFAULT_APP_DATA) => ({
        ...c,
        content: { ...(c.content as EMEAContent), [section]: full[section] },
      }))
      toast.success('Section regenerated!')
    } catch {
      toast.error('Failed to regenerate section.')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleExportWord = async () => {
    if (!appData.content) return
    try {
      const blob = await generateWordDocument(
        appData.customerName,
        appData.customerLogo,
        appData.submitterName || '',
        appData.submittedDate || '',
        appData.content,
        appData.outputFormat
      )
      downloadBlob(blob, `${appData.customerName}-${appData.outputFormat}.docx`)
      toast.success('Word document downloaded!')
    } catch (error) {
      console.error('Export failed:', error)
      toast.error('Failed to export to Word')
    }
  }

  const handleExportPowerPoint = async () => {
    if (!appData.content) return
    try {
      const blob = await generatePowerPointPresentation(
        appData.customerName,
        appData.customerLogo,
        appData.submitterName || '',
        appData.submittedDate || '',
        appData.content,
        appData.outputFormat
      )
      downloadBlob(blob, `${appData.customerName}-${appData.outputFormat}.pptx`)
      toast.success('PowerPoint presentation downloaded!')
    } catch (error) {
      console.error('Export failed:', error)
      toast.error('Failed to export to PowerPoint')
    }
  }

  // ─── Content Generator screens ──────────────────────────
  if (mainView === 'story-detail' && selectedStory) {
    return (
      <>
        <StoryDetailPage
          story={selectedStory}
          onBack={() => setMainView('library')}
          onGenerate={(format, tone) => handleOpenGenerateContent(selectedStory, format, tone)}
        />
        <Toaster />
      </>
    )
  }

  if (mainView === 'output-generation') {
    const backFromOutput = () => {
      if (selectedStory) {
        setMainView('story-detail')
      } else {
        setMainView('library')
      }
      setOutputScreen('intake')
    }

    if (!appData.content) {
      return (
        <>
          <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
            <svg className="animate-spin h-10 w-10 text-accent" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            <p className="text-muted-foreground text-sm">Generating content…</p>
          </div>
          <Toaster />
        </>
      )
    }

    if (appData.outputFormat === 's500-nomination') {
      return (
        <>
          <S500OutputScreen
            customerName={appData.customerName}
            customerLogo={appData.customerLogo}
            submittedBy={appData.bvaName}
            submitterName={appData.submitterName || ''}
            submittedDate={appData.submittedDate || ''}
            industry={appData.industry || ''}
            content={appData.content as S500Content}
            tone={appData.tone}
            isGenerating={isGenerating}
            onContentChange={(content) => setAppData((c = DEFAULT_APP_DATA) => ({ ...c, content }))}
            onToneChange={(tone: Tone) => setAppData((c = DEFAULT_APP_DATA) => ({ ...c, tone }))}
            onRegenerateAll={handleRegenerateAllFormat}
            onRegenerateSection={handleRegenerateS500Section}
            onExportWord={handleExportWord}
            onExportPowerPoint={handleExportPowerPoint}
            onBack={backFromOutput}
          />
        </>
      )
    }

    if (appData.outputFormat === 'emea-advocacy') {
      return (
        <>
          <EMEAOutputScreen
            customerName={appData.customerName}
            customerLogo={appData.customerLogo}
            submittedBy={appData.bvaName}
            submitterName={appData.submitterName || ''}
            submittedDate={appData.submittedDate || ''}
            industry={appData.industry || ''}
            content={appData.content as EMEAContent}
            tone={appData.tone}
            isGenerating={isGenerating}
            onContentChange={(content) => setAppData((c = DEFAULT_APP_DATA) => ({ ...c, content }))}
            onToneChange={(tone: Tone) => setAppData((c = DEFAULT_APP_DATA) => ({ ...c, tone }))}
            onRegenerateAll={handleRegenerateAllFormat}
            onRegenerateSection={handleRegenerateEMEASection}
            onExportWord={handleExportWord}
            onExportPowerPoint={handleExportPowerPoint}
            onBack={backFromOutput}
          />
          <Toaster />
        </>
      )
    }

    return (
      <>
        <OutputScreen
          customerName={appData.customerName}
          customerLogo={appData.customerLogo}
          submittedBy={appData.bvaName}
          submitterName={appData.submitterName || ''}
          submittedDate={appData.submittedDate || ''}
          industry={appData.industry || ''}
          content={appData.content as MarketingContent}
          tone={appData.tone}
          summaryLength={appData.summaryLength}
          locks={appData.locks}
          isGenerating={isGenerating}
          onContentChange={(content) => setAppData((c = DEFAULT_APP_DATA) => ({ ...c, content }))}
          onToneChange={(tone: Tone) => setAppData((c = DEFAULT_APP_DATA) => ({ ...c, tone }))}
          onSummaryLengthChange={(summaryLength: SummaryLength) => setAppData((c = DEFAULT_APP_DATA) => ({ ...c, summaryLength }))}
          onLockToggle={(section) =>
            setAppData((c = DEFAULT_APP_DATA) => ({ ...c, locks: { ...c.locks, [section]: !c.locks[section] } }))
          }
          onRegenerateSection={handleRegenerateSection}
          onRegenerateAll={handleRegenerateAll}
          onExportWord={handleExportWord}
          onExportPowerPoint={handleExportPowerPoint}
          onBack={backFromOutput}
        />
        <Toaster />
      </>
    )
  }

  // ─── Story Bank (library) ────────────────────────────────
  const filteredAndSortedStories = (() => {
    let filtered = (stories || []).filter((story) => {
      const matchesSearch =
        searchQuery === '' ||
        story.submission.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        story.submission.customer?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        story.submission.businessProblem.toLowerCase().includes(searchQuery.toLowerCase()) ||
        story.submission.impact.toLowerCase().includes(searchQuery.toLowerCase()) ||
        story.generated.pitch30sec.toLowerCase().includes(searchQuery.toLowerCase()) ||
        story.generated.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()))

      const matchesIndustry =
        !filterIndustry || story.submission.industry?.toLowerCase().includes(filterIndustry.toLowerCase())
      const matchesCustomer =
        !filterCustomer || story.submission.customer?.toLowerCase().includes(filterCustomer.toLowerCase())
      const matchesOwningTeam = !filterOwningTeam || story.submission.owningTeam === filterOwningTeam

      return matchesSearch && matchesIndustry && matchesCustomer && matchesOwningTeam
    })

    if (sortBy === 'newest') {
      filtered.sort((a, b) => b.createdAt - a.createdAt)
    } else {
      filtered.sort((a, b) => b.viewCount - a.viewCount)
    }
    return filtered
  })()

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
          Internal Use Only — Storytelling Success for the Copilot Growth Team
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
              Storytelling Success
            </h1>
          </div>
          <p className="text-lg text-muted-foreground">
            Capture customer anecdotes, generate pitch stories, and transform transcripts into board-ready documents
          </p>
        </header>

        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <MagnifyingGlass
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              size={20}
            />
            <Input
              placeholder="Search stories by title, customer, tags, or keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => { setVoiceNoteInputMethod('voice'); setVoiceNoteOpen(true) }}
              size="lg"
              className="gap-2 bg-violet-600 hover:bg-violet-700 text-white border-0"
            >
              <Microphone weight="bold" />
              +Story with Audio
            </Button>
            <Button
              onClick={() => { setVoiceNoteInputMethod('textbox'); setVoiceNoteOpen(true) }}
              size="lg"
              className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white border-0"
            >
              <TextT weight="bold" />
              +Story with Text
            </Button>
            <Button
              onClick={() => { setVoiceNoteInputMethod('document'); setVoiceNoteOpen(true) }}
              size="lg"
              className="gap-2 bg-amber-500 hover:bg-amber-600 text-white border-0"
            >
              <Upload weight="bold" />
              +Story with Upload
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
                <p className="text-muted-foreground">Add the first Copilot customer anecdote.</p>
                <Button onClick={() => { setVoiceNoteInputMethod('none'); setVoiceNoteOpen(true) }} size="lg" className="gap-2 mt-4">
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
              {filteredAndSortedStories.length}{' '}
              {filteredAndSortedStories.length === 1 ? 'story' : 'stories'} found
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAndSortedStories.map((story) => (
                <StoryCard key={story.id} story={story} onClick={() => handleViewStory(story)} />
              ))}
            </div>
          </>
        )}
      </div>

      <VoiceNoteDialog
        open={voiceNoteOpen}
        onOpenChange={setVoiceNoteOpen}
        onSubmit={handlePendingSubmission}
        defaultInputMethod={voiceNoteInputMethod}
      />

      <StoryApprovalDialog
        open={approvalOpen}
        onOpenChange={setApprovalOpen}
        submission={pendingSubmission}
        onPublish={handlePublishStory}
      />

      <StoryDetailDialog
        story={selectedStory}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onViewExecutiveSummary={handleViewExecutiveSummary}
      />
    </div>
  )
}

export default App
