import ReactMarkdown from 'react-markdown'

export default function MarkdownSurface({ source }: { source: string }) {
  return <div className="markdown-content"><ReactMarkdown>{source}</ReactMarkdown></div>
}
