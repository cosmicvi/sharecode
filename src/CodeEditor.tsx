import { useEffect, useRef } from 'react'
import { EditorView, basicSetup } from 'codemirror'
import { StreamLanguage } from '@codemirror/language'
import { EditorState } from '@codemirror/state'

export default function CodeEditor({ value, onChange, language, readOnly = false }: { value: string; onChange?: (value: string) => void; language: string; readOnly?: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<EditorView | null>(null)
  const initialValue = useRef(value)

  useEffect(() => {
    let cancelled = false
    const mountEditor = async () => {
      const lang = language === 'HTML' ? (await import('@codemirror/lang-html')).html()
        : language === 'CSS' ? (await import('@codemirror/lang-css')).css()
        : language === 'Markdown' ? (await import('@codemirror/lang-markdown')).markdown()
        : language === 'JavaScript' ? (await import('@codemirror/lang-javascript')).javascript()
        : language === 'TypeScript' ? (await import('@codemirror/lang-javascript')).javascript({ typescript: true })
        : language === 'JavaScript JSX' ? (await import('@codemirror/lang-javascript')).javascript({ jsx: true })
        : language === 'TypeScript JSX' ? (await import('@codemirror/lang-javascript')).javascript({ jsx: true, typescript: true })
        : language === 'C' || language === 'C++' || language === 'C/C++' ? (await import('@codemirror/lang-cpp')).cpp()
        : language === 'Go' ? (await import('@codemirror/lang-go')).go()
        : language === 'Java' ? (await import('@codemirror/lang-java')).java()
        : language === 'Rust' ? (await import('@codemirror/lang-rust')).rust()
        : language === 'Python' ? (await import('@codemirror/lang-python')).python()
        : language === 'YAML' ? (await import('@codemirror/lang-yaml')).yaml()
        : language === 'JSON' ? (await import('@codemirror/lang-json')).json()
        : language === 'SQL' ? (await import('@codemirror/lang-sql')).sql()
        : language === 'XML' ? (await import('@codemirror/lang-xml')).xml()
        : language === 'PHP' ? (await import('@codemirror/lang-php')).php()
        : language === 'Kotlin' ? StreamLanguage.define((await import('@codemirror/legacy-modes/mode/clike')).kotlin)
        : language === 'Dart' ? StreamLanguage.define((await import('@codemirror/legacy-modes/mode/clike')).dart)
        : language === 'Shell' ? StreamLanguage.define((await import('@codemirror/legacy-modes/mode/shell')).shell)
        : language === 'Terraform' || language === 'HCL' ? StreamLanguage.define((await import('@codemirror/legacy-modes/mode/clike')).clike({ name: 'terraform', keywords: Object.fromEntries('resource data provider terraform variable output locals module required_providers required_version backend for_each count depends_on lifecycle provisioner connection true false null'.split(' ').map(word => [word, true])) }))
        : undefined
      const extensions = [
        basicSetup,
        ...(lang ? [lang] : []),
        EditorState.readOnly.of(readOnly),
        EditorView.editable.of(!readOnly),
        EditorView.lineWrapping,
        EditorView.updateListener.of(update => { if (update.docChanged) onChange?.(update.state.doc.toString()) }),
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
  }, [language, onChange, readOnly])

  return <div ref={host} className="code-editor" aria-label="Code editor" />
}
