# Customer Story Pitch Bank - Product Requirements Document

An internal tool for the Copilot Growth team to capture customer anecdotes and automatically generate reusable pitch-style stories that can be searched, browsed, and shared across the team.

**Experience Qualities**:
1. **Efficient** - Story submission takes under 2 minutes; finding stories is instant with smart filtering
2. **Generative** - AI transforms raw anecdotes into polished, ready-to-use pitch formats automatically
3. **Organized** - Stories are tagged, categorized, and searchable so team members always find relevant examples

**Complexity Level**: Light Application (multiple features with basic state)
This is a focused data collection and retrieval tool with AI generation. It has form submission, list/detail views, search/filter capabilities, and persistent storage, but doesn't require complex user management or multi-step workflows.

## Essential Features

### Feature 1: Story Submission Form
- **Functionality**: Multi-field form that captures customer story details with structured dropdowns and free-text fields
- **Purpose**: Standardizes story collection so all anecdotes contain the key information needed for pitch generation
- **Trigger**: User clicks "Submit New Story" button from library view
- **Progression**: Click submit button → Form dialog opens → Fill required fields (problem, what they built, outcome, safety checkbox) → Optionally add metadata (title, customer, industry, scenario, persona, proof point, attachments/transcript) → Click "Generate Story" → AI processes submission → Generated story appears in detail view → User can edit or publish
- **Success criteria**: Form validates required fields, displays clear error states, submits successfully, and triggers AI generation within 5 seconds

### Feature 2: AI Story Generation with Smart Tagging
- **Functionality**: Takes raw form inputs and generates structured pitch content in multiple formats, plus intelligent tag suggestions
- **Purpose**: Removes the burden of crafting polished pitches from raw notes; ensures consistency across team communications; provides smart categorization
- **Trigger**: User submits completed story form
- **Progression**: Form submitted → Sensitivity check runs (warns if potential secrets detected) → Loading state shown → LLM called with structured prompt containing all form fields → Response parsed into sections (headline, The What, The So What, What's Next bullets, 30-sec pitch, 2-min pitch, suggested tags) → Tag review screen shown → User can accept, edit, add, or remove tags → User confirms → Story object created with original + generated content + final tags → Story saved to KV store → Detail view displays generated story
- **Success criteria**: Generation completes in <10 seconds, output follows expected structure with consistent length limits, all sections are populated with relevant content, tags include 1-2 value themes (productivity, risk, quality, cost, customer experience), user can modify tags before final save

### Feature 3: Story Library & Search
- **Functionality**: Grid of story cards with real-time search and multi-faceted filtering
- **Purpose**: Enables quick discovery of relevant customer stories for specific use cases, industries, or personas
- **Trigger**: App loads on default library view, or user navigates back from detail view
- **Progression**: Library loads → All stories displayed as cards → User types in search bar (filters by title, customer, problem, outcome, tags in real-time) → User selects industry/scenario/persona filter dropdown (narrows results) → User clicks sort toggle (newest/most viewed) → User clicks card → Detail view opens
- **Success criteria**: Search returns results instantly (<100ms), filters work in combination, empty states show helpful messages, cards display key info (title, industry, scenario, tags, preview text)

### Feature 4: Story Detail View & Copy Actions
- **Functionality**: Full story display with one-click copy buttons for different pitch lengths
- **Purpose**: Makes it trivial to grab the exact pitch format needed for any situation
- **Trigger**: User clicks story card from library
- **Progression**: Card clicked → Detail view opens (dialog or new page) → User reads generated story sections → User clicks "Copy 30-sec pitch" or "Copy 2-min pitch" → Content copied to clipboard → Toast confirmation shown → User can close and return to library
- **Success criteria**: All generated sections are visible and readable, copy buttons work reliably, toast confirms successful copy, view count increments on each visit

## Edge Case Handling

- **Empty Library State**: Show welcome message with prominent "Submit Your First Story" button and example of what a story looks like
- **Failed AI Generation**: Display error message with option to retry or save as draft; don't lose user's form input
- **No Search Results**: Show friendly "No stories match your filters" with button to clear all filters
- **Missing Optional Fields**: Generate story using only provided fields; don't break or show "undefined" in output
- **Long Text Input**: Truncate preview text in cards with ellipsis; show full content in detail view with proper scrolling
- **File Upload Limit**: Display file size/type restrictions; show error if limits exceeded
- **Unsafe Content Flag**: If "safe to share" checkbox is unchecked, prevent submission with warning message
- **Sensitivity Detection**: Warn users if text appears to contain passwords, API keys, private URLs, or PII; keep advisory and non-blocking
- **No Tags Selected**: Allow story submission even if user removes all suggested tags; system will use metadata-based tags as fallback

## Design Direction

The design should feel **professional, trustworthy, and energizing**. This is a tool for a growth team, so it should communicate velocity and impact while maintaining the polish expected of internal Microsoft tooling. The interface should feel like a modern content library—clean cards, smooth interactions, smart organization. Colors should suggest innovation and growth without being overwhelming. Typography should be clear and professional with good hierarchy for scanning.

## Color Selection

A vibrant, energetic palette inspired by growth and innovation, anchored by deep purples and bright accent colors.

- **Primary Color**: Deep Purple `oklch(0.45 0.18 290)` - Communicates innovation, premium quality, and the Copilot brand connection; used for primary actions and navigation
- **Secondary Colors**: 
  - Soft Lavender `oklch(0.92 0.04 290)` - Light backgrounds for cards and sections
  - Charcoal `oklch(0.25 0.01 280)` - Strong text and borders for readability
- **Accent Color**: Electric Blue `oklch(0.65 0.20 250)` - High-energy color for interactive elements, hover states, and key CTAs
- **Foreground/Background Pairings**:
  - Primary (Deep Purple): White text `oklch(1 0 0)` - Ratio 7.2:1 ✓
  - Accent (Electric Blue): White text `oklch(1 0 0)` - Ratio 5.8:1 ✓
  - Background (White): Charcoal text `oklch(0.25 0.01 280)` - Ratio 12.1:1 ✓
  - Card (Soft Lavender): Charcoal text `oklch(0.25 0.01 280)` - Ratio 10.8:1 ✓

## Font Selection

Typography should feel modern, professional, and highly readable for both quick scanning and detailed reading.

- **Display Font**: "Space Grotesk" - A geometric sans-serif with technical character that suggests innovation and precision; used for headings and the app title
- **Body Font**: "Inter" - Exceptional readability at all sizes with clear distinction between similar characters; used for all body text, forms, and UI elements

**Typographic Hierarchy**:
- H1 (App Title): Space Grotesk Bold / 32px / -0.02em letter-spacing
- H2 (Section Headings): Space Grotesk SemiBold / 24px / -0.01em letter-spacing
- H3 (Card Titles): Space Grotesk Medium / 18px / normal letter-spacing
- Body Large (Story Content): Inter Regular / 16px / 1.6 line-height
- Body (UI Text): Inter Regular / 14px / 1.5 line-height
- Small (Tags, Metadata): Inter Medium / 12px / 0.01em letter-spacing / uppercase

## Animations

Animations should reinforce the feeling of intelligence and responsiveness—the app is actively helping you. Use subtle motion to guide attention during AI generation (pulsing loader), provide satisfying feedback on interactions (button press, copy confirmation), and create smooth transitions between views (card → detail). Keep timing snappy (200-300ms) to maintain the sense of velocity. Avoid gratuitous motion; every animation should serve a functional purpose like indicating loading, confirming actions, or establishing spatial relationships.

## Component Selection

- **Components**:
  - Dialog: Story submission form (large, scrollable) and story detail view
  - Card: Story list items with hover effects and consistent structure
  - Button: Primary (submit, generate), Secondary (cancel, back), Ghost (copy actions)
  - Input: Text fields with floating labels and validation states
  - Textarea: Multi-line fields for problem/solution/outcome
  - Select: Dropdowns for industry, scenario, persona with search capability
  - Checkbox: Safety confirmation with prominent styling
  - Badge: Tags and category labels with color-coding by type
  - Separator: Visual breaks between form sections and story content sections
  - Scroll-area: Story detail content and form overflow
  - Sonner (toast): Copy confirmations and error notifications

- **Customizations**:
  - Custom file upload component with drag-and-drop zone, file list, and remove actions
  - Custom transcript paste area with character count and expand/collapse
  - Custom story card layout with tag clouds and truncated previews
  - Custom copy button with clipboard icon that animates on click

- **States**:
  - Buttons: Distinct hover (scale 1.02, shadow), active (scale 0.98), disabled (opacity 0.5, cursor not-allowed), loading (spinner)
  - Inputs: Focus (ring color accent, border thickens), error (red border, helper text), success (green border for safety checkbox when checked)
  - Cards: Hover (lift with shadow, border color shifts to accent), active/selected (border becomes solid accent)
  - Form: Pristine, validating, error, submitting, success states with appropriate visual feedback

- **Icon Selection**:
  - Plus (story submission CTA)
  - MagnifyingGlass (search)
  - Funnel (filters)
  - Copy (pitch copy actions)
  - Check (success confirmations, safety checkbox)
  - Upload (file attachment)
  - Tag (story tags)
  - Clock (newest sort)
  - Eye (most viewed sort)
  - PaperClip (attachments)
  - Sparkle (AI generation indicator)

- **Spacing**:
  - Container padding: p-6 (24px) on desktop, p-4 (16px) on mobile
  - Card gap: gap-6 (24px) in grid
  - Form field gap: gap-4 (16px) vertical, gap-3 (12px) for related fields
  - Section spacing: space-y-8 (32px) between major sections
  - Inline elements: gap-2 (8px) for tags, buttons in groups

- **Mobile**:
  - Grid: 3-column on desktop (lg:grid-cols-3), 2-column on tablet (md:grid-cols-2), single-column on mobile
  - Form: Full-screen dialog on mobile with sticky header and footer for actions
  - Search/filters: Stack vertically on mobile, horizontal on desktop
  - Detail view: Full-screen on mobile, large dialog on desktop
  - Touch targets: Minimum 44px for all interactive elements
  - Typography: Scale down by ~10% on mobile (H1: 28px, Body: 14px → 13px)

## Data Model

### Story
```typescript
{
  id: string (ULID)
  createdAt: number (timestamp)
  updatedAt: number (timestamp)
  viewCount: number
  
  // Original submission
  submission: {
    title?: string
    customer?: string
    industry?: string
    scenario?: string
    persona?: string
    problem: string (required)
    whatTheyBuilt: string (required)
    outcome: string (required)
    proofPoint?: string
    safeToShare: boolean (required)
    attachments?: Array<{name: string, url: string}>
    transcript?: string
  }
  
  // Generated content
  generated: {
    headline: string
    theWhat: string (2-3 lines)
    theSoWhat: string (2-3 lines)
    whatsNext: string[] (3 bullets)
    pitch30sec: string
    pitch2min: string
    tags: string[] (5-10 tags)
  }
}
```

### Dropdown Options
- **Industries**: Technology, Financial Services, Healthcare, Retail, Manufacturing, Education, Government, Media & Entertainment, Other
- **Scenarios**: Code Completion, Code Review, Testing & Debugging, Documentation, Learning New Codebase, Refactoring, Security Analysis, API Integration, Other
- **Personas**: Software Engineer, Senior/Lead Engineer, Engineering Manager, Product Manager, Designer, Data Scientist, DevOps Engineer, QA/Test Engineer, Technical Writer, Other

## User Stories

**As a team member submitting a story**, I want to:
- Quickly enter raw details from a customer conversation without worrying about formatting
- Have the system generate professional pitch versions automatically
- Know that my submission is safe to share internally before it's published
- Optionally attach supporting materials or paste transcripts for context

**As a team member searching for stories**, I want to:
- Find relevant customer examples for my specific use case or industry
- Filter by multiple criteria simultaneously (industry + scenario + persona)
- See the most recent stories or the most popular ones
- Copy ready-to-use pitches in different lengths (30-sec for quick convos, 2-min for meetings)

**As the team**, we want to:
- Build a searchable repository of customer stories over time
- Ensure consistent pitch formatting across all stories
- Surface the most valuable/viewed stories to the team
- Maintain an internal-only, safe-to-share content library
