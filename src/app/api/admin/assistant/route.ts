import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const tools: Anthropic.Tool[] = [
  {
    name: 'create_seva',
    description: 'Create a new seva or pooja service for the temple',
    input_schema: {
      type: 'object' as const,
      properties: {
        name:        { type: 'string', description: 'Name of the seva (e.g. Abhishekam, Archana)' },
        description: { type: 'string', description: 'Brief description for devotees' },
        price:       { type: 'number', description: 'Price in US dollars' },
        durationMin: { type: 'integer', description: 'Duration in minutes' },
      },
      required: ['name', 'price', 'durationMin'],
    },
  },
  {
    name: 'create_event',
    description: 'Create a new event, festival, or class for the temple',
    input_schema: {
      type: 'object' as const,
      properties: {
        title:       { type: 'string', description: 'Event title' },
        description: { type: 'string', description: 'Event description' },
        startDate:   { type: 'string', description: 'ISO date-time string e.g. 2026-04-15T10:00:00' },
        location:    { type: 'string', description: 'Location within the temple e.g. Main Hall' },
        isPaid:      { type: 'boolean', description: 'Whether the event requires payment' },
        price:       { type: 'number', description: 'Price in dollars if paid' },
      },
      required: ['title', 'startDate'],
    },
  },
  {
    name: 'update_announcement',
    description: 'Set or update the announcement banner on the temple website',
    input_schema: {
      type: 'object' as const,
      properties: {
        text:   { type: 'string', description: 'Announcement message (1-2 lines)' },
        active: { type: 'boolean', description: 'Whether to show the banner' },
      },
      required: ['text', 'active'],
    },
  },
  {
    name: 'generate_flyer',
    description: 'Generate a printable event flyer. Call this when the admin asks for a flyer or poster.',
    input_schema: {
      type: 'object' as const,
      properties: {
        eventTitle:  { type: 'string' },
        date:        { type: 'string', description: 'Human readable date e.g. April 13, 2026' },
        time:        { type: 'string', description: 'Human readable time e.g. 10:00 AM' },
        location:    { type: 'string' },
        description: { type: 'string', description: 'A few lines about the event for the flyer' },
        price:       { type: 'string', description: 'e.g. Free or $25 per family' },
      },
      required: ['eventTitle', 'date'],
    },
  },
]

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { messages, slug } = await req.json()

  const temple = await prisma.temple.findUnique({ where: { slug } })
  if (!temple || session.user?.templeSlug !== slug) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const systemPrompt = `You are a helpful assistant for ${temple.name}, a Hindu temple.
You help the admin manage temple operations through conversation — creating sevas, events, announcements, and flyers.
Be brief and confirm what you've done. Today is ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}.
When creating events, infer reasonable dates/times from context if not specified exactly.`

  let response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: systemPrompt,
    tools,
    messages,
  })

  let flyerData: Record<string, string> | null = null

  // Tool use loop
  while (response.stop_reason === 'tool_use') {
    const toolUseBlocks = response.content.filter((b): b is Anthropic.ToolUseBlock => b.type === 'tool_use')

    const toolResults: Anthropic.ToolResultBlockParam[] = await Promise.all(
      toolUseBlocks.map(async (toolUse) => {
        const input = toolUse.input as Record<string, any>
        let result = ''

        try {
          switch (toolUse.name) {
            case 'create_seva': {
              const seva = await prisma.seva.create({
                data: {
                  templeId:    temple.id,
                  name:        input.name,
                  description: input.description ?? null,
                  price:       Math.round(input.price * 100),
                  durationMin: input.durationMin,
                },
              })
              result = `Created seva "${seva.name}" ($${input.price}, ${input.durationMin} min)`
              break
            }
            case 'create_event': {
              const event = await prisma.event.create({
                data: {
                  templeId:    temple.id,
                  title:       input.title,
                  description: input.description ?? null,
                  startDate:   new Date(input.startDate),
                  location:    input.location ?? null,
                  isPaid:      input.isPaid ?? false,
                  price:       input.price ? Math.round(input.price * 100) : null,
                  isPublished: true,
                },
              })
              result = `Created event "${event.title}" on ${new Date(event.startDate).toLocaleDateString()}`
              break
            }
            case 'update_announcement': {
              await prisma.templeContent.upsert({
                where:  { templeId: temple.id },
                create: { templeId: temple.id, announcementText: input.text, announcementActive: input.active },
                update: { announcementText: input.text, announcementActive: input.active },
              })
              result = `Announcement ${input.active ? 'published' : 'hidden'}: "${input.text}"`
              break
            }
            case 'generate_flyer': {
              flyerData = input as Record<string, string>
              result = `Flyer prepared for "${input.eventTitle}"`
              break
            }
            default:
              result = 'Unknown tool'
          }
        } catch (err: any) {
          result = `Error: ${err.message}`
        }

        return { type: 'tool_result' as const, tool_use_id: toolUse.id, content: result }
      })
    )

    response = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: systemPrompt,
      tools,
      messages: [
        ...messages,
        { role: 'assistant' as const, content: response.content },
        { role: 'user' as const, content: toolResults },
      ],
    })
  }

  const text = response.content.find((b): b is Anthropic.TextBlock => b.type === 'text')?.text ?? ''
  return NextResponse.json({ message: text, flyerData })
}
