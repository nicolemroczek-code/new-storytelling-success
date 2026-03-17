import { Document, Paragraph, TextRun, AlignmentType, HeadingLevel, convertInchesToTwip, ImageRun } from 'docx'
import PptxGenJS from 'pptxgenjs'
import type { MarketingContent, S500Content, EMEAContent, OutputFormat, ContentOutput } from './types'

export async function generateWordDocument(
  customerName: string,
  customerLogo: string | null,
  bvaName: string,
  submittedDate: string,
  content: ContentOutput,
  format: OutputFormat
): Promise<Blob> {
  if (format === 'marketing-slide') {
    return generateMarketingWordDocument(customerName, customerLogo, bvaName, submittedDate, content as MarketingContent)
  } else if (format === 's500-nomination') {
    return generateS500WordDocument(customerName, customerLogo, bvaName, submittedDate, content as S500Content)
  } else {
    return generateEMEAWordDocument(customerName, customerLogo, bvaName, submittedDate, content as EMEAContent)
  }
}

async function generateMarketingWordDocument(
  customerName: string,
  customerLogo: string | null,
  bvaName: string,
  submittedDate: string,
  content: MarketingContent
): Promise<Blob> {
  const children: Paragraph[] = []

  children.push(
    new Paragraph({
      children: [new TextRun({ text: customerName, bold: true, size: 32 })],
      heading: HeadingLevel.HEADING_1,
      spacing: { after: 200 },
    })
  )

  if (customerLogo) {
    const base64Data = customerLogo.split(',')[1] || customerLogo
    children.push(
      new Paragraph({
        children: [
          new ImageRun({
            data: base64Data,
            transformation: {
              width: 150,
              height: 50,
            },
          }),
        ],
        spacing: { after: 200 },
      })
    )
  }

  if (bvaName) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: `Submitted by: ${bvaName}`, size: 22 })],
        spacing: { after: submittedDate ? 100 : 400 },
      })
    )
  }

  if (submittedDate) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: `Date: ${submittedDate}`, size: 22 })],
        spacing: { after: 400 },
      })
    )
  }

  children.push(
    new Paragraph({
      children: [new TextRun({ text: content.title, bold: true, size: 28 })],
      heading: HeadingLevel.HEADING_2,
      spacing: { after: 200 },
    })
  )

  children.push(
    new Paragraph({
      children: [new TextRun({ text: content.summary })],
      spacing: { after: 300 },
    })
  )

  const sections = [
    { title: 'Challenge', items: content.challenge },
    { title: 'Solution', items: content.solution },
    { title: 'Impact', items: content.impact },
    { title: "What's Next", items: content.nextSteps },
  ]

  sections.forEach((section) => {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: section.title, bold: true, size: 24 })],
        heading: HeadingLevel.HEADING_3,
        spacing: { before: 200, after: 100 },
      })
    )

    section.items.forEach((item) => {
      if (item) {
        children.push(
          new Paragraph({
            children: [new TextRun({ text: item })],
            bullet: { level: 0 },
            spacing: { after: 100 },
          })
        )
      }
    })
  })

  const doc = new Document({
    sections: [
      {
        properties: {},
        children,
      },
    ],
  })

  const { Packer } = await import('docx')
  const blob = await Packer.toBlob(doc)
  return blob
}

async function generateS500WordDocument(
  customerName: string,
  customerLogo: string | null,
  bvaName: string,
  submittedDate: string,
  content: S500Content
): Promise<Blob> {
  const children: Paragraph[] = []

  children.push(
    new Paragraph({
      children: [new TextRun({ text: customerName, bold: true, size: 32 })],
      heading: HeadingLevel.HEADING_1,
      spacing: { after: (bvaName || submittedDate) ? 200 : 400 },
    })
  )

  if (bvaName) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: `Submitted by: ${bvaName}`, size: 22 })],
        spacing: { after: submittedDate ? 100 : 400 },
      })
    )
  }

  if (submittedDate) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: `Date: ${submittedDate}`, size: 22 })],
        spacing: { after: 400 },
      })
    )
  }

  const sections = [
    { 
      title: 'What specific business challenge was the customer aiming to address with Copilot?', 
      text: content.businessChallenge 
    },
    { 
      title: 'Include the main message, target audience, and any specific goals', 
      text: content.mainMessage 
    },
    { 
      title: 'Highlight a specific business area where Copilot has made a significant impact', 
      text: content.impactHighlight 
    },
    { 
      title: 'Did the customer consider alternative solutions?', 
      text: content.alternatives 
    },
  ]

  sections.forEach((section) => {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: section.title, bold: true, size: 22 })],
        heading: HeadingLevel.HEADING_3,
        spacing: { before: 200, after: 100 },
      })
    )

    children.push(
      new Paragraph({
        children: [new TextRun({ text: section.text })],
        spacing: { after: 200 },
      })
    )
  })

  const doc = new Document({
    sections: [
      {
        properties: {},
        children,
      },
    ],
  })

  const { Packer } = await import('docx')
  const blob = await Packer.toBlob(doc)
  return blob
}

async function generateEMEAWordDocument(
  customerName: string,
  customerLogo: string | null,
  bvaName: string,
  submittedDate: string,
  content: EMEAContent
): Promise<Blob> {
  const children: Paragraph[] = []

  children.push(
    new Paragraph({
      children: [new TextRun({ text: customerName, bold: true, size: 32 })],
      heading: HeadingLevel.HEADING_1,
      spacing: { after: (bvaName || submittedDate) ? 200 : 400 },
    })
  )

  if (bvaName) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: `Submitted by: ${bvaName}`, size: 22 })],
        spacing: { after: submittedDate ? 100 : 400 },
      })
    )
  }

  if (submittedDate) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: `Date: ${submittedDate}`, size: 22 })],
        spacing: { after: 400 },
      })
    )
  }

  const sections = [
    { 
      title: 'Story Summary: The Challenge', 
      text: content.challenge 
    },
    { 
      title: 'Story Summary: The Solution', 
      text: content.solution 
    },
    { 
      title: 'Customer Benefits and Measurable Impact', 
      text: content.benefits 
    },
    { 
      title: 'Deployment Timeline', 
      text: content.timeline 
    },
    { 
      title: 'Deal Size', 
      text: content.dealSize 
    },
  ]

  sections.forEach((section) => {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: section.title, bold: true, size: 22 })],
        heading: HeadingLevel.HEADING_3,
        spacing: { before: 200, after: 100 },
      })
    )

    children.push(
      new Paragraph({
        children: [new TextRun({ text: section.text })],
        spacing: { after: 200 },
      })
    )
  })

  const doc = new Document({
    sections: [
      {
        properties: {},
        children,
      },
    ],
  })

  const { Packer } = await import('docx')
  const blob = await Packer.toBlob(doc)
  return blob
}

export async function generatePowerPointPresentation(
  customerName: string,
  customerLogo: string | null,
  bvaName: string,
  submittedDate: string,
  content: ContentOutput,
  format: OutputFormat
): Promise<Blob> {
  if (format === 'marketing-slide') {
    return generateMarketingPowerPoint(customerName, customerLogo, bvaName, submittedDate, content as MarketingContent)
  } else if (format === 's500-nomination') {
    return generateS500PowerPoint(customerName, customerLogo, bvaName, submittedDate, content as S500Content)
  } else {
    return generateEMEAPowerPoint(customerName, customerLogo, bvaName, submittedDate, content as EMEAContent)
  }
}

async function generateMarketingPowerPoint(
  customerName: string,
  customerLogo: string | null,
  bvaName: string,
  submittedDate: string,
  content: MarketingContent
): Promise<Blob> {
  const pptx = new PptxGenJS()
  const slide = pptx.addSlide()

  slide.addText(customerName, {
    x: 0.5,
    y: 0.3,
    w: 4,
    fontSize: 28,
    bold: true,
    color: '1a1a1a',
    align: 'left',
  })

  if (customerLogo) {
    slide.addImage({
      data: customerLogo,
      x: 8.5,
      y: 0.3,
      w: 1.5,
      h: 0.5,
    })
  }

  if (bvaName) {
    slide.addText(`Submitted by: ${bvaName}`, {
      x: 0.5,
      y: 0.7,
      w: 9,
      fontSize: 12,
      color: '666666',
    })
  }

  if (submittedDate) {
    slide.addText(`Date: ${submittedDate}`, {
      x: 0.5,
      y: bvaName ? 0.95 : 0.7,
      w: 9,
      fontSize: 12,
      color: '666666',
    })
  }

  const metaLines = [bvaName, submittedDate].filter(Boolean).length
  const titleY = metaLines === 2 ? 1.3 : metaLines === 1 ? 1.1 : 1.0

  slide.addText(content.title, {
    x: 0.5,
    y: titleY,
    w: 9,
    fontSize: 18,
    bold: true,
    color: '0066cc',
  })

  slide.addText(content.summary, {
    x: 0.5,
    y: titleY + 0.5,
    w: 9,
    fontSize: 12,
    color: '333333',
  })

  const bulletY = metaLines === 2 ? 2.6 : metaLines === 1 ? 2.4 : 2.3
  const columnWidth = 2.25
  const columnGap = 0.2

  const columns = [
    { title: 'Challenge', items: content.challenge },
    { title: 'Solution', items: content.solution },
    { title: 'Impact', items: content.impact },
    { title: "What's Next", items: content.nextSteps },
  ]

  columns.forEach((section, idx) => {
    const xOffset = 0.5 + idx * (columnWidth + columnGap)
    
    slide.addText(section.title, {
      x: xOffset,
      y: bulletY,
      w: columnWidth,
      fontSize: 14,
      bold: true,
      color: '1a1a1a',
    })

    const bullets = section.items
      .filter((item) => item && item.trim() !== '')
      .map((item) => ({ text: item, options: { bullet: true } }))
    
    if (bullets.length > 0) {
      slide.addText(bullets, {
        x: xOffset,
        y: bulletY + 0.3,
        w: columnWidth,
        fontSize: 10,
        bullet: true,
        color: '4a4a4a',
      })
    }
  })

  const blob = (await pptx.write({ outputType: 'blob' })) as Blob
  return blob
}

async function generateS500PowerPoint(
  customerName: string,
  customerLogo: string | null,
  bvaName: string,
  submittedDate: string,
  content: S500Content
): Promise<Blob> {
  const pptx = new PptxGenJS()

  const SLIDE_W = 10
  const HEADER_H = 1.0
  const CONTENT_TOP = HEADER_H + 0.1
  const CONTENT_H = 2.2
  const LOGO_W = 1.6
  const LOGO_H = 0.5
  const LOGO_X = SLIDE_W - LOGO_W - 0.35
  const LOGO_Y = 0.25
  const TEXT_X = 0.4
  const TEXT_W = SLIDE_W - LOGO_W - 0.9

  const addHeader = (slide: ReturnType<typeof pptx.addSlide>) => {
    if (customerLogo) {
      slide.addImage({ data: customerLogo, x: LOGO_X, y: LOGO_Y, w: LOGO_W, h: LOGO_H })
    }
    slide.addText(customerName, {
      x: TEXT_X, y: 0.2, w: TEXT_W,
      fontSize: 16, bold: true, color: '1a1a1a',
    })
    let metaY = 0.48
    if (bvaName) {
      slide.addText(`Submitted by: ${bvaName}`, {
        x: TEXT_X, y: metaY, w: TEXT_W,
        fontSize: 10, color: '666666',
      })
      metaY += 0.22
    }
    if (submittedDate) {
      slide.addText(`Date: ${submittedDate}`, {
        x: TEXT_X, y: metaY, w: TEXT_W,
        fontSize: 10, color: '666666',
      })
    }
    slide.addShape(pptx.ShapeType.rect, {
      x: TEXT_X, y: HEADER_H, w: SLIDE_W - TEXT_X * 2, h: 0.02,
      fill: { color: 'dddddd' }, line: { color: 'dddddd' },
    })
  }

  const addSection = (
    slide: ReturnType<typeof pptx.addSlide>,
    title: string,
    text: string,
    yPos: number
  ) => {
    slide.addText(title, {
      x: TEXT_X, y: yPos, w: SLIDE_W - TEXT_X * 2,
      fontSize: 12, bold: true, color: '0066cc',
    })
    slide.addText(text, {
      x: TEXT_X, y: yPos + 0.26, w: SLIDE_W - TEXT_X * 2, h: CONTENT_H,
      fontSize: 10, color: '4a4a4a', valign: 'top', wrap: true,
    })
  }

  const sections = [
    { title: 'What specific business challenge was the customer aiming to address with Copilot?', text: content.businessChallenge },
    { title: 'Include the main message, target audience, and any specific goals', text: content.mainMessage },
    { title: 'Highlight a specific business area where Copilot has made a significant impact', text: content.impactHighlight },
    { title: 'Did the customer consider alternative solutions?', text: content.alternatives },
  ]

  const SECTION_H = 2.55
  for (let i = 0; i < sections.length; i += 2) {
    const slide = pptx.addSlide()
    addHeader(slide)
    addSection(slide, sections[i].title, sections[i].text, CONTENT_TOP)
    if (sections[i + 1]) {
      addSection(slide, sections[i + 1].title, sections[i + 1].text, CONTENT_TOP + SECTION_H)
    }
  }

  const blob = (await pptx.write({ outputType: 'blob' })) as Blob
  return blob
}

async function generateEMEAPowerPoint(
  customerName: string,
  customerLogo: string | null,
  bvaName: string,
  submittedDate: string,
  content: EMEAContent
): Promise<Blob> {
  const pptx = new PptxGenJS()

  // Slide dimensions (default 10 x 7.5 inches)
  const SLIDE_W = 10
  const HEADER_H = 1.0
  const CONTENT_TOP = HEADER_H + 0.1
  const CONTENT_H = 2.2
  const LOGO_W = 1.6
  const LOGO_H = 0.5
  const LOGO_X = SLIDE_W - LOGO_W - 0.35
  const LOGO_Y = 0.25
  const TEXT_X = 0.4
  const TEXT_W = SLIDE_W - LOGO_W - 0.9

  const addHeader = (slide: ReturnType<typeof pptx.addSlide>) => {
    // Logo — right side
    if (customerLogo) {
      slide.addImage({ data: customerLogo, x: LOGO_X, y: LOGO_Y, w: LOGO_W, h: LOGO_H })
    }

    // Company name
    slide.addText(customerName, {
      x: TEXT_X, y: 0.2, w: TEXT_W,
      fontSize: 16, bold: true, color: '1a1a1a',
    })

    let metaY = 0.48
    if (bvaName) {
      slide.addText(`Submitted by: ${bvaName}`, {
        x: TEXT_X, y: metaY, w: TEXT_W,
        fontSize: 10, color: '666666',
      })
      metaY += 0.22
    }
    if (submittedDate) {
      slide.addText(`Date: ${submittedDate}`, {
        x: TEXT_X, y: metaY, w: TEXT_W,
        fontSize: 10, color: '666666',
      })
    }

    // Divider line
    slide.addShape(pptx.ShapeType.rect, {
      x: TEXT_X, y: HEADER_H, w: SLIDE_W - TEXT_X * 2, h: 0.02,
      fill: { color: 'dddddd' }, line: { color: 'dddddd' },
    })
  }

  const addSection = (
    slide: ReturnType<typeof pptx.addSlide>,
    title: string,
    text: string,
    yPos: number
  ) => {
    slide.addText(title, {
      x: TEXT_X, y: yPos, w: SLIDE_W - TEXT_X * 2,
      fontSize: 12, bold: true, color: '0066cc',
    })
    slide.addText(text, {
      x: TEXT_X, y: yPos + 0.26, w: SLIDE_W - TEXT_X * 2, h: CONTENT_H,
      fontSize: 10, color: '4a4a4a', valign: 'top', wrap: true,
    })
  }

  const sections = [
    { title: 'Story Summary: The Challenge', text: content.challenge },
    { title: 'Story Summary: The Solution', text: content.solution },
    { title: 'Customer Benefits & Measurable Impact', text: content.benefits },
    { title: 'Deployment Timeline', text: content.timeline },
    { title: 'Deal Size', text: content.dealSize },
  ]

  // Two sections per slide
  const SECTION_H = 2.55
  for (let i = 0; i < sections.length; i += 2) {
    const slide = pptx.addSlide()
    addHeader(slide)

    addSection(slide, sections[i].title, sections[i].text, CONTENT_TOP)
    if (sections[i + 1]) {
      addSection(slide, sections[i + 1].title, sections[i + 1].text, CONTENT_TOP + SECTION_H)
    }
  }

  const blob = (await pptx.write({ outputType: 'blob' })) as Blob
  return blob
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

// ─────────────────────────────────────────────────────────────────────────────
// Story detail page exports (one slide per section, header on every slide)
// ─────────────────────────────────────────────────────────────────────────────

export interface StoryExportData {
  customerName: string
  submitterName?: string
  logoDataUrl?: string
  title: string
  highlight?: string
  sections: { label: string; content: string }[]
  pitch30sec?: string
  pitch2min?: string
}

const SLIDE_W = 10
const SLIDE_H = 7.5

function addSlideHeader(
  pptx: PptxGenJS,
  slide: ReturnType<typeof pptx.addSlide>,
  data: StoryExportData
) {
  // Company name — left
  slide.addText(data.customerName, {
    x: 0.4, y: 0.18, w: SLIDE_W * 0.6, h: 0.45,
    fontSize: 20, bold: true, color: '1a1a1a', align: 'left', valign: 'middle',
  })

  // Logo — right
  if (data.logoDataUrl) {
    slide.addImage({ data: data.logoDataUrl, x: SLIDE_W - 1.8, y: 0.18, w: 1.4, h: 0.45 })
  }

  // Submitter
  if (data.submitterName) {
    slide.addText(`Submitted by: ${data.submitterName}`, {
      x: 0.4, y: 0.65, w: SLIDE_W * 0.7, fontSize: 9, color: '888888',
    })
  }

  // Divider
  slide.addShape(pptx.ShapeType.line, {
    x: 0.4, y: 0.88, w: SLIDE_W - 0.8, h: 0,
    line: { color: 'dddddd', width: 1 },
  })
}

export async function generateStoryPowerPoint(data: StoryExportData): Promise<Blob> {
  const pptx = new PptxGenJS()
  pptx.layout = 'LAYOUT_WIDE'

  // Slide 1: Title + Highlight
  const titleSlide = pptx.addSlide()
  addSlideHeader(pptx, titleSlide, data)

  titleSlide.addText(data.title, {
    x: 0.4, y: 1.1, w: SLIDE_W - 0.8,
    fontSize: 28, bold: true, color: '0066cc', align: 'left',
  })

  if (data.highlight) {
    const sentences = data.highlight.split(/(?<=[.!?])\s+/).filter(Boolean)
    sentences.forEach((sentence, i) => {
      titleSlide.addText(sentence, {
        x: 0.4, y: 1.9 + i * 0.7, w: SLIDE_W - 0.8,
        fontSize: 15, color: '333333', italic: true,
      })
    })
  }

  // Two sections per slide
  const contentSections = data.sections.filter(s => s.content)
  const HEADER_BOT = 1.0       // top of content area
  const SEC1_TOP = HEADER_BOT  // first section title y
  const SEC_BODY_OFFSET = 0.3  // body below title
  const SEC_H = (SLIDE_H - HEADER_BOT - 0.3) / 2  // height per section half
  const BODY_H = SEC_H - SEC_BODY_OFFSET - 0.1

  const addSectionToSlide = (
    slide: ReturnType<typeof pptx.addSlide>,
    section: { label: string; content: string },
    yPos: number
  ) => {
    slide.addText(section.label, {
      x: 0.4, y: yPos, w: SLIDE_W - 0.8,
      fontSize: 14, bold: true, color: '0066cc',
    })
    const lines = section.content.split(/(?<=[.!?])\s+/).filter(Boolean)
    slide.addText(
      lines.map(line => ({ text: line, options: { breakLine: true } })),
      {
        x: 0.4, y: yPos + SEC_BODY_OFFSET, w: SLIDE_W - 0.8, h: BODY_H,
        fontSize: 12, color: '333333', valign: 'top', paraSpaceAfter: 6,
      }
    )
  }

  for (let i = 0; i < contentSections.length; i += 2) {
    const slide = pptx.addSlide()
    addSlideHeader(pptx, slide, data)
    addSectionToSlide(slide, contentSections[i], SEC1_TOP)
    if (contentSections[i + 1]) {
      // Divider between the two sections
      slide.addShape(pptx.ShapeType.line, {
        x: 0.4, y: SEC1_TOP + SEC_H, w: SLIDE_W - 0.8, h: 0,
        line: { color: 'eeeeee', width: 1 },
      })
      addSectionToSlide(slide, contentSections[i + 1], SEC1_TOP + SEC_H + 0.1)
    }
  }

  // Pitches slide
  if (data.pitch30sec || data.pitch2min) {
    const ps = pptx.addSlide()
    addSlideHeader(pptx, ps, data)
    ps.addText('Elevator Pitches', { x: 0.4, y: 1.0, w: SLIDE_W - 0.8, fontSize: 20, bold: true, color: '0066cc' })
    let y = 1.55
    if (data.pitch30sec) {
      ps.addText('30-Second Pitch', { x: 0.4, y, w: SLIDE_W - 0.8, fontSize: 12, bold: true, color: '1a1a1a' })
      ps.addText(data.pitch30sec, { x: 0.4, y: y + 0.3, w: SLIDE_W - 0.8, fontSize: 12, color: '333333' })
      y += 1.1
    }
    if (data.pitch2min) {
      ps.addText('2-Minute Pitch', { x: 0.4, y, w: SLIDE_W - 0.8, fontSize: 12, bold: true, color: '1a1a1a' })
      ps.addText(data.pitch2min, { x: 0.4, y: y + 0.3, w: SLIDE_W - 0.8, h: SLIDE_H - y - 0.5, fontSize: 11, color: '333333', valign: 'top' })
    }
  }

  return (await pptx.write({ outputType: 'blob' })) as Blob
}

export async function generateStoryWordDocument(data: StoryExportData): Promise<Blob> {
  const { Document, Paragraph, TextRun, HeadingLevel, ImageRun, Packer } = await import('docx')

  type Para = InstanceType<typeof Paragraph>
  const children: Para[] = []

  children.push(new Paragraph({
    children: [new TextRun({ text: data.customerName, bold: true, size: 36 })],
    heading: HeadingLevel.HEADING_1,
    spacing: { after: 100 },
  }))

  if (data.logoDataUrl) {
    const base64Data = data.logoDataUrl.split(',')[1] || data.logoDataUrl
    children.push(new Paragraph({
      children: [new ImageRun({ data: base64Data, transformation: { width: 150, height: 50 } })],
      spacing: { after: 100 },
    }))
  }

  if (data.submitterName) {
    children.push(new Paragraph({
      children: [new TextRun({ text: `Submitted by: ${data.submitterName}`, size: 20, color: '888888' })],
      spacing: { after: 200 },
    }))
  }

  children.push(new Paragraph({
    children: [new TextRun({ text: data.title, bold: true, size: 28 })],
    heading: HeadingLevel.HEADING_2,
    spacing: { after: 150 },
  }))

  if (data.highlight) {
    data.highlight.split(/(?<=[.!?])\s+/).filter(Boolean).forEach(sentence => {
      children.push(new Paragraph({
        children: [new TextRun({ text: sentence, italics: true, size: 22 })],
        spacing: { after: 80 },
      }))
    })
    children.push(new Paragraph({ children: [], spacing: { after: 200 } }))
  }

  data.sections.forEach(section => {
    if (!section.content) return
    children.push(new Paragraph({
      children: [new TextRun({ text: section.label, bold: true, size: 24 })],
      heading: HeadingLevel.HEADING_3,
      spacing: { before: 300, after: 100 },
    }))
    children.push(new Paragraph({
      children: [new TextRun({ text: section.content, size: 22 })],
      spacing: { after: 200 },
    }))
  })

  if (data.pitch30sec || data.pitch2min) {
    children.push(new Paragraph({
      children: [new TextRun({ text: 'Elevator Pitches', bold: true, size: 24 })],
      heading: HeadingLevel.HEADING_3,
      spacing: { before: 300, after: 100 },
    }))
    if (data.pitch30sec) {
      children.push(new Paragraph({ children: [new TextRun({ text: '30-Second Pitch', bold: true, size: 22 })], spacing: { after: 60 } }))
      children.push(new Paragraph({ children: [new TextRun({ text: data.pitch30sec, size: 22 })], spacing: { after: 200 } }))
    }
    if (data.pitch2min) {
      children.push(new Paragraph({ children: [new TextRun({ text: '2-Minute Pitch', bold: true, size: 22 })], spacing: { after: 60 } }))
      children.push(new Paragraph({ children: [new TextRun({ text: data.pitch2min, size: 22 })], spacing: { after: 200 } }))
    }
  }

  const doc = new Document({ sections: [{ properties: {}, children }] })
  return Packer.toBlob(doc)
}
