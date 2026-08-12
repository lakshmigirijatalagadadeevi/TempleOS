import AssistantClient from './AssistantClient'

interface Props { params: { slug: string } }

export default function AssistantPage({ params }: Props) {
  return (
    <div className="h-screen flex flex-col">
      <div className="px-6 py-5 border-b border-stone-100">
        <h1 className="text-xl font-semibold text-stone-900">Assistant</h1>
        <p className="text-sm text-stone-400 mt-0.5">
          Ask me to add sevas, create events, update announcements, or generate flyers.
        </p>
      </div>
      <AssistantClient slug={params.slug} />
    </div>
  )
}
