import { Document, Paragraph, TextRun, AlignmentType, HeadingLevel, convertInchesToTwip, ImageRun } from 'docx'
import PptxGenJS from 'pptxgenjs'
import type { MarketingContent, S500Content, EMEAContent, OutputFormat, ContentOutput } from './types'

export async function generateWordDocument(
  customerName: string,
  customerLogo: string | null,
  bvaName: string,
  content: ContentOutput,
  format: OutputFormat
): Promise<Blob> {
  if (format === 'marketing-slide') {
    return generateMarketingWordDocument(customerName, customerLogo, bvaName, content as MarketingContent)
  } else if (format === 's500-nomination') {
    return generateS500WordDocument(customerName, customerLogo, bvaName, content as S500Content)
  } else {
    return generateEMEAWordDocument(customerName, customerLogo, bvaName, content as EMEAContent)
  }
}

async function generateMarketingWordDocument(
  customerName: string,
  customerLogo: string | null,
  bvaName: string,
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
        children: [new TextRun({ text: `BVA: ${bvaName}`, size: 22 })],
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
  content: S500Content
): Promise<Blob> {
  const children: Paragraph[] = []

  children.push(
    new Paragraph({
      children: [new TextRun({ text: customerName, bold: true, size: 32 })],
      heading: HeadingLevel.HEADING_1,
      spacing: { after: bvaName ? 200 : 400 },
    })
  )

  if (bvaName) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: `BVA: ${bvaName}`, size: 22 })],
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
  content: EMEAContent
): Promise<Blob> {
  const children: Paragraph[] = []

  children.push(
    new Paragraph({
      children: [new TextRun({ text: customerName, bold: true, size: 32 })],
      heading: HeadingLevel.HEADING_1,
      spacing: { after: bvaName ? 200 : 400 },
    })
  )

  if (bvaName) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: `BVA: ${bvaName}`, size: 22 })],
        spacing: { after: 400 },
      })
    )
  }

  children.push(
    new Paragraph({
      children: [new TextRun({ text: 'EMEA ADVOCACY NOMINATION FORM', bold: true, size: 28 })],
      heading: HeadingLevel.HEADING_2,
      spacing: { after: 300 },
    })
  )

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
  content: ContentOutput,
  format: OutputFormat
): Promise<Blob> {
  if (format === 'marketing-slide') {
    return generateMarketingPowerPoint(customerName, customerLogo, bvaName, content as MarketingContent)
  } else if (format === 's500-nomination') {
    return generateS500PowerPoint(customerName, customerLogo, bvaName, content as S500Content)
  } else {
    return generateEMEAPowerPoint(customerName, customerLogo, bvaName, content as EMEAContent)
  }
}

async function generateMarketingPowerPoint(
  customerName: string,
  customerLogo: string | null,
  bvaName: string,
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
    slide.addText(`BVA: ${bvaName}`, {
      x: 0.5,
      y: 0.7,
      w: 9,
      fontSize: 12,
      color: '666666',
    })
  }

  const titleY = bvaName ? 1.1 : 1.0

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

  const bulletY = bvaName ? 2.4 : 2.3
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
  content: S500Content
): Promise<Blob> {
  const pptx = new PptxGenJS()
  const slide = pptx.addSlide()

  if (customerLogo) {
    slide.addImage({
      data: customerLogo,
      x: 0.5,
      y: 0.3,
      w: 1.5,
      h: 0.5,
    })
  }

  slide.addText(customerName, {
    x: customerLogo ? 2.2 : 0.5,
    y: 0.3,
    fontSize: 18,
    bold: true,
    color: '1a1a1a',
  })

  if (bvaName) {
    slide.addText(`BVA: ${bvaName}`, {
      x: customerLogo ? 2.2 : 0.5,
      y: 0.6,
      fontSize: 12,
      color: '666666',
    })
  }

  slide.addText('S500 NOMINATION FORM', {
    x: 0.5,
    y: bvaName ? 1.1 : 1.0,
    w: 9,
    fontSize: 24,
    bold: true,
    color: '0066cc',
  })

  let yPos = bvaName ? 1.8 : 1.7
  const sections = [
    { title: 'Business Challenge with Copilot', text: content.businessChallenge },
    { title: 'Main Message & Goals', text: content.mainMessage },
    { title: 'Impact Highlight', text: content.impactHighlight },
    { title: 'Alternative Solutions', text: content.alternatives },
  ]

  sections.forEach((section) => {
    slide.addText(section.title, {
      x: 0.5,
      y: yPos,
      w: 9,
      fontSize: 12,
      bold: true,
      color: '1a1a1a',
    })

    slide.addText(section.text, {
      x: 0.5,
      y: yPos + 0.25,
      w: 9,
      h: 0.7,
      fontSize: 10,
      color: '4a4a4a',
      valign: 'top',
    })

    yPos += 1.1
  })

  const blob = (await pptx.write({ outputType: 'blob' })) as Blob
  return blob
}

async function generateEMEAPowerPoint(
  customerName: string,
  customerLogo: string | null,
  bvaName: string,
  content: EMEAContent
): Promise<Blob> {
  const pptx = new PptxGenJS()
  const slide = pptx.addSlide()

  if (customerLogo) {
    slide.addImage({
      data: customerLogo,
      x: 0.5,
      y: 0.3,
      w: 1.5,
      h: 0.5,
    })
  }

  slide.addText(customerName, {
    x: customerLogo ? 2.2 : 0.5,
    y: 0.3,
    fontSize: 18,
    bold: true,
    color: '1a1a1a',
  })

  if (bvaName) {
    slide.addText(`BVA: ${bvaName}`, {
      x: customerLogo ? 2.2 : 0.5,
      y: 0.6,
      fontSize: 12,
      color: '666666',
    })
  }

  slide.addText('EMEA ADVOCACY NOMINATION', {
    x: 0.5,
    y: bvaName ? 1.1 : 1.0,
    w: 9,
    fontSize: 24,
    bold: true,
    color: '0066cc',
  })

  let yPos = bvaName ? 1.8 : 1.7
  const sections = [
    { title: 'Challenge', text: content.challenge },
    { title: 'Solution', text: content.solution },
    { title: 'Benefits & Impact', text: content.benefits },
    { title: 'Timeline', text: content.timeline },
    { title: 'Deal Size', text: content.dealSize },
  ]

  sections.forEach((section) => {
    slide.addText(section.title, {
      x: 0.5,
      y: yPos,
      w: 9,
      fontSize: 12,
      bold: true,
      color: '1a1a1a',
    })

    slide.addText(section.text, {
      x: 0.5,
      y: yPos + 0.25,
      w: 9,
      h: 0.6,
      fontSize: 10,
      color: '4a4a4a',
      valign: 'top',
    })

    yPos += 0.95
  })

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
