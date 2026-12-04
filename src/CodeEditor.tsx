import { useEffect, useRef } from 'react'
import { EditorView, basicSetup } from 'codemirror'
import { EditorState } from '@codemirror/state'

export default function CodeEditor({ value, onChange, language }: { value: string; onChange: (value: string) => void; language: string }) {
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<EditorView | null>(null)
  const initialValue = useRef(value)

  useEffect(() => {
    let cancelled = false
    const mountEditor = async () => {
      const lang = language === 'HTML' ? (await import('@codemirror/lang-html')).html()
        : language === 'CSS' ? (await import('@codemirror/lang-css')).css()
        : language === 'Markdown' ? (await import('@codemirror/lang-markdown')).markdown()
        : (await import('@codemirror/lang-javascript')).javascript({ typescript: language === 'TypeScript' })
      const extensions = [
        basicSetup,
        lang,
        EditorView.lineWrapping,
        EditorView.updateListener.of(update => { if (update.docChanged) onChange(update.state.doc.toString()) }),
        EditorView.theme({
          '&': { height: '100%', fontSize: '13px' },
          '.cm-scroller': { fontFamily: 'var(--font-code)', lineHeight: '1.8' },
          '.cm-gutters': { border: 'none', backgroundColor: 'transparent', color: 'var(--faint)' },
          '.cm-activeLineGutter': { color: 'var(--accent)' },
          '.cm-activeLine': { backgroundColor: 'var(--editor-active)' },
          '&.cm-focused': { outline: 'none' },
          '.cm-cursor': { borderLeftColor: 'var(--accent)' },
          '.cm-selectionBackground, ::selection': { backgroundColor: 'var(--accent-selection) !important' },
        }),
      ]
      if (document.documentElement.dataset.theme === 'dark') extensions.push((await import('@codemirror/theme-one-dark')).oneDark)
      if (!cancelled && host.current) view.current = new EditorView({ state: EditorState.create({ doc: initialValue.current, extensions }), parent: host.current })
    }
    void mountEditor()
    return () => { cancelled = true; view.current?.destroy(); view.current = null }
  }, [language, onChange])

  return <div ref={host} className="code-editor" aria-label="Code editor" />
}
