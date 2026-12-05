import { lazy, Suspense, useEffect, useState } from 'react'
import { BrowserRouter, Link, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowDown, ArrowLeft, ArrowRight, Check, ChevronDown, CircleHelp, Code2,
  Copy, Eye, FileCode2, FileText, Globe2, KeyRound, Link2,
  LockKeyhole, Moon, MoreHorizontal, Plus, Search, Settings2,
  ShieldCheck, Sun, X,
} from 'lucide-react'
import './App.css'
import './markdown.css'
import { detectContent } from './lib/detectContent'

const CodeEditor = lazy(() => import('./CodeEditor'))
const MarkdownSurface = lazy(() => import('./MarkdownSurface'))

type Visibility = 'link' | 'password' | 'approval' | 'private'
type Snippet = { id: string; title: string; language: string; updated: string; visibility: Visibility; source: string }

const initialSnippets: Snippet[] = [
  { id: 'welcome', title: 'A tiny hello', language: 'JavaScript', updated: 'Just now', visibility: 'link', source: 'const greeting = (name) => {\n  return `Hello, ${name}.`;\n};\n\nconsole.log(greeting("world"));' },
  { id: 'layout-notes', title: 'Layout notes', language: 'Markdown', updated: 'Yesterday', visibility: 'private', source: '# Layout notes\n\nA few ideas for the next iteration.\n\n- Keep the hierarchy clear\n- Make the useful action obvious' },
  { id: 'card-styles', title: 'Soft card styles', language: 'CSS', updated: 'Nov 28', visibility: 'approval', source: '.card {\n  border: 1px solid var(--border);\n  border-radius: 16px;\n  background: var(--surface);\n}' },
]

const modes: { id: Visibility; title: string; note: string; icon: typeof Link2 }[] = [
  { id: 'link', title: 'Anyone with the link', note: 'Anyone who has the link can view it.', icon: Link2 },
  { id: 'password', title: 'Link and password', note: 'Visitors need the link and your password.', icon: KeyRound },
  { id: 'approval', title: 'After I approve', note: 'Signed-in visitors request access first.', icon: ShieldCheck },
  { id: 'private', title: 'Only me', note: 'Only you can open this snippet.', icon: LockKeyhole },
]

function filenameFor(title: string, kind: 'markdown' | 'code' | 'text', language: string) {
  if (/\.[a-z\d]+$/i.test(title.trim())) return title.trim().toLowerCase().replaceAll(' ', '-')
  const extensions: Record<string, string> = { 'C': 'c', 'C/C++': 'cpp', 'C++': 'cpp', Java: 'java', Go: 'go', Rust: 'rs', Python: 'py', Dart: 'dart', Kotlin: 'kt', Terraform: 'tf', HCL: 'hcl', JavaScript: 'js', TypeScript: 'ts', 'JavaScript JSX': 'jsx', 'TypeScript JSX': 'tsx', HTML: 'html', CSS: 'css', JSON: 'json', YAML: 'yaml', Shell: 'sh', SQL: 'sql', XML: 'xml', PHP: 'php', 'Plain text': 'txt' }
  const ext = kind === 'markdown' ? 'md' : extensions[language] || 'txt'
  return `${title.trim().toLowerCase().replaceAll(' ', '-') || 'untitled'}.${ext}`
}
function markdownHasTitle(source: string, title: string) { const firstHeading = source.match(/^\s*#\s+(.+?)\s*#*\s*$/m)?.[1]; return Boolean(firstHeading && firstHeading.trim().toLowerCase() === title.trim().toLowerCase()) }

function AppShell() {
  const [dark, setDark] = useState(() => localStorage.getItem('sharecode-theme') === 'dark')
  const [signedIn, setSignedIn] = useState(() => localStorage.getItem('sharecode-signed-in') === 'true')
  const [snippets, setSnippets] = useState<Snippet[]>(() => {
    try { return JSON.parse(localStorage.getItem('sharecode-snippets') || 'null') || initialSnippets }
    catch { return initialSnippets }
  })
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; localStorage.setItem('sharecode-theme', dark ? 'dark' : 'light') }, [dark])
  useEffect(() => { localStorage.setItem('sharecode-snippets', JSON.stringify(snippets)) }, [snippets])
  const login = () => { setSignedIn(true); localStorage.setItem('sharecode-signed-in', 'true') }
  const saveSnippet = (snippet: Snippet) => setSnippets(current => [snippet, ...current.filter(item => item.id !== snippet.id)])
  return <BrowserRouter basename={import.meta.env.BASE_URL}><div className="app-shell"><Header dark={dark} toggleTheme={() => setDark(v => !v)} signedIn={signedIn} />
    <Routes>
      <Route path="/" element={<Home onStart={login} signedIn={signedIn} />} />
      <Route path="/signin" element={<SignIn onSignIn={login} />} />
      <Route path="/dashboard" element={<Dashboard snippets={snippets} onStart={login} signedIn={signedIn} />} />
      <Route path="/new" element={<EditorPage onSave={saveSnippet} />} />
      <Route path="/edit/:id" element={<EditorPage snippets={snippets} onSave={saveSnippet} />} />
      <Route path="/s/:id" element={<Viewer snippets={snippets} signedIn={signedIn} />} />
      <Route path="/password/:id" element={<PasswordGate />} />
      <Route path="/request/:id" element={<AccessRequest />} />
      <Route path="*" element={<Unavailable />} />
    </Routes><Footer /></div></BrowserRouter>
}

function Header({ dark, toggleTheme, signedIn }: { dark: boolean; toggleTheme: () => void; signedIn: boolean }) {
  return <header className="topbar"><Link to="/" className="brand"><span className="brand-mark"><Code2 size={19} strokeWidth={2.2} /></span><span>sharecode<span className="brand-period">.</span></span></Link>
    <nav><Link to="/dashboard">My snippets</Link><a href="#how">How it works</a></nav><div className="top-actions">
      <button className="icon-button" aria-label={`Switch to ${dark ? 'light' : 'dark'} mode`} onClick={toggleTheme}>{dark ? <Sun size={18}/> : <Moon size={18}/>}</button>
      {signedIn ? <Link className="avatar" to="/dashboard" aria-label="Your account">HM</Link> : <Link className="button button-quiet signin-link" to="/signin">Sign in</Link>}
    </div></header>
}

function Home({ onStart, signedIn }: { onStart: () => void; signedIn: boolean }) {
  return <main className="home-page"><section className="hero-grid"><div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line"/>A quieter place for your code</div><h1>Share the work.<br/><em>Keep it simple.</em></h1><p className="hero-lede">A clear, thoughtful home for snippets, notes, and small ideas worth passing along.</p><div className="hero-actions"><Link to={signedIn ? '/dashboard' : '/new'} onClick={onStart} className="button button-primary">Create a snippet <ArrowRight size={17}/></Link><a className="text-link" href="#how">See how it works <ArrowDown size={15}/></a></div><div className="trust-note"><ShieldCheck size={16}/> You choose who gets to see each share.</div></div>
    <div className="hero-preview"><div className="preview-glow"/><div className="mini-window"><div className="window-chrome"><span/><span/><span/><small>hello.js</small><button aria-label="More options"><MoreHorizontal size={17}/></button></div><div className="mini-code"><div className="code-line"><i>1</i><span><b>const</b> greeting <strong>=</strong> (name) <strong>=&gt;</strong> {'{'}</span></div><div className="code-line"><i>2</i><span>&nbsp;&nbsp;<b>return</b> <q>`Hello, ${'{'}name{'}'}.`</q></span></div><div className="code-line"><i>3</i><span>{'}'};</span></div><div className="code-line blank"><i>4</i><span/></div><div className="code-line"><i>5</i><span>console.<u>log</u>(greeting(<q>"world"</q>));</span></div></div><div className="mini-footer"><span><i className="dot-live"/> Saved just now</span><span className="mini-private"><Globe2 size={13}/> Anyone with link</span></div></div><div className="float-note"><span className="float-icon"><Check size={15}/></span><span><b>Ready to share</b><small>Your link is copied</small></span></div></div></section>
    <section id="how" className="how-section"><div className="section-top"><div><div className="eyebrow">01 / A simple workflow</div><h2>From first line to shared link.</h2></div><p>No setup to explain. Just write, choose who can see it, and share.</p></div><div className="steps-grid"><Step number="01" icon={<FileCode2 size={19}/>} title="Write it down" text="Code, notes, or Markdown. Start with a blank page and make it yours."/><Step number="02" icon={<Settings2 size={19}/>} title="Set the boundary" text="Pick a link, a password, approval, or keep the snippet private."/><Step number="03" icon={<ArrowRight size={19}/>} title="Send it along" text="Your viewer gets a clean, readable page that opens anywhere."/></div></section>
    <section className="cta-band"><div><span className="eyebrow">Your next idea can start here</span><h2>Make room for the good stuff.</h2></div><Link to="/new" onClick={onStart} className="button button-primary">Create a snippet <ArrowRight size={17}/></Link></section>
  </main>
}
function Step({ number, icon, title, text }: { number: string; icon: React.ReactNode; title: string; text: string }) { return <article className="step-card"><div className="step-head"><span>{icon}</span><small>{number}</small></div><h3>{title}</h3><p>{text}</p></article> }

function SignIn({ onSignIn }: { onSignIn: () => void }) { const nav = useNavigate(); return <main className="narrow-page"><Link className="back-link" to="/"><ArrowLeft size={15}/> Back home</Link><section className="auth-card"><div className="brand-mark auth-mark"><Code2 size={21}/></div><span className="eyebrow">Welcome to ShareCode</span><h1>Pick up where<br/>your ideas begin.</h1><p>Your snippets live in one calm, organized space. Sign in to create and manage your shares.</p><button className="button google-button" onClick={() => { onSignIn(); nav('/dashboard') }}><span className="google-g">G</span> Continue with Google</button><div className="auth-rule"><span/>Identity only<span/></div><small>ShareCode uses your Google account to identify you. It does not access your Drive.</small></section></main> }

function Dashboard({ snippets, onStart, signedIn }: { snippets: Snippet[]; onStart: () => void; signedIn: boolean }) {
  const [query, setQuery] = useState('')
  const filtered = snippets.filter(s => s.title.toLowerCase().includes(query.toLowerCase()) || s.language.toLowerCase().includes(query.toLowerCase()))
  return <main className="dashboard-page"><div className="page-head"><div><div className="eyebrow">Your workspace</div><h1>Your snippets</h1><p>Small pieces of work, easy to find and share.</p></div><Link to="/new" onClick={onStart} className="button button-primary"><Plus size={17}/> New snippet</Link></div>
    {!signedIn && <div className="prototype-notice"><CircleHelp size={16}/> Sign-in is a local prototype for now; no account data leaves this browser.</div>}
    <div className="list-tools"><label className="searchbox"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a snippet" aria-label="Search snippets"/><kbd>⌘ K</kbd></label><button className="button button-quiet"><span className="sort-indicator"/> Recently edited <ChevronDown size={15}/></button></div>
    <div className="snippet-list">{filtered.map(item => <Link key={item.id} to={`/edit/${item.id}`} className="snippet-row"><span className="file-icon">{item.language === 'Markdown' ? <FileText size={19}/> : <Code2 size={19}/>}</span><span className="snippet-main"><b>{item.title}</b><small><span className="lang-dot"/>{item.language}<span className="meta-divider">·</span>{item.updated}</small></span><VisibilityBadge mode={item.visibility}/><span className="row-arrow"><ArrowRight size={17}/></span></Link>)}{filtered.length === 0 && <div className="empty-state"><Search size={22}/><h3>No snippets found</h3><p>Try another title or language.</p></div>}</div>
    <div className="dashboard-foot"><span>{filtered.length} snippets</span><span>Private by default. Shared on your terms.</span></div>
  </main>
}
function VisibilityBadge({ mode }: { mode: Visibility }) { const Icon = modes.find(m => m.id === mode)?.icon || LockKeyhole; return <span className={`visibility-badge mode-${mode}`}><Icon size={13}/>{modes.find(m => m.id === mode)?.title}</span> }

function EditorPage({ snippets = initialSnippets, onSave }: { snippets?: Snippet[]; onSave: (snippet: Snippet) => void }) {
  const { id } = useParams(); const existing = snippets.find(item => item.id === id)
  return <EditorWorkspace key={existing?.id || 'new'} existing={existing} onSave={onSave} />
}

function EditorWorkspace({ existing, onSave }: { existing?: Snippet; onSave: (snippet: Snippet) => void }) {
  const [title, setTitle] = useState(existing?.title || 'Untitled snippet')
  const [source, setSource] = useState(existing?.source || '')
  const [visibility, setVisibility] = useState<Visibility>(existing?.visibility || 'private')
  const [showShare, setShowShare] = useState(false); const [copied, setCopied] = useState(false); const [preview, setPreview] = useState(false); const [markdownSource, setMarkdownSource] = useState(false)
  const { kind, language } = detectContent(source, title, existing?.language)
  const canRunPreview = kind === 'code' && ['HTML', 'CSS', 'JavaScript'].includes(language)
  const nav = useNavigate()
  const save = () => { const item = { id: existing?.id || crypto.randomUUID().slice(0, 8), title: title.trim() || 'Untitled snippet', language, source, visibility, updated: 'Just now' }; onSave(item); return item }
  const share = () => { const item = save(); setShowShare(false); nav(`/s/${item.id}`) }
  const copy = async () => { const item = save(); try { await navigator.clipboard.writeText(`${location.origin}/s/${item.id}`) } catch { /* preview fallback */ } setCopied(true); window.setTimeout(() => setCopied(false), 1800) }
  if (kind === 'markdown') return <main className="editor-page markdown-editor-page"><div className="editor-crumb"><Link to="/dashboard"><ArrowLeft size={15}/> Snippets</Link><span>/</span><span>{existing ? 'Edit snippet' : 'New snippet'}</span><span className="saved-indicator"><i/> Saved locally</span></div><div className="editor-title-row"><input className="title-input" value={title} onChange={e => setTitle(e.target.value)} aria-label="Snippet title"/><div className="editor-actions"><button className="markdown-toggle" onClick={() => setMarkdownSource(v => !v)} aria-label={markdownSource ? 'Show Markdown preview' : 'Edit Markdown source'} title={markdownSource ? 'Preview' : 'Edit source'}>{markdownSource ? <Eye size={17}/> : <Code2 size={17}/>}</button><button className="button button-quiet" onClick={() => { save(); setShowShare(true) }}><Settings2 size={16}/> Share settings</button><button className="button button-primary" onClick={share}>Save & share <ArrowRight size={16}/></button></div></div>{markdownSource ? <section className="markdown-source-pane"><EditorToolbar title={title} kind="markdown" language="Markdown"/><Suspense fallback={<div className="editor-loading">Loading editor…</div>}><CodeEditor key={`${existing?.id || 'new'}-markdown`} value={source} onChange={setSource} language="Markdown"/></Suspense></section> : <article className="markdown-document editor-markdown-document">{!markdownHasTitle(source, title) && <h1>{title.trim() || 'Untitled snippet'}</h1>}<Suspense fallback={<div className="markdown-loading">Rendering Markdown…</div>}><MarkdownSurface source={source}/></Suspense></article>}{showShare && <ShareSettingsDialog visibility={visibility} setVisibility={setVisibility} onClose={() => setShowShare(false)} onCopy={copy} copied={copied}/>}</main>
  return <main className="editor-page"><div className="editor-crumb"><Link to="/dashboard"><ArrowLeft size={15}/> Snippets</Link><span>/</span><span>{existing ? 'Edit snippet' : 'New snippet'}</span><span className="saved-indicator"><i/> Saved locally</span></div><div className="editor-title-row"><input className="title-input" value={title} onChange={e => setTitle(e.target.value)} aria-label="Snippet title"/><div className="editor-actions">{canRunPreview && <button className="button button-quiet" onClick={() => setPreview(!preview)}><Eye size={16}/>{preview ? 'Editor' : 'Run preview'}</button>}<button className="button button-quiet" onClick={() => { save(); setShowShare(true) }}><Settings2 size={16}/> Share settings</button><button className="button button-primary" onClick={share}>Save & share <ArrowRight size={16}/></button></div></div>
    <div className={'editor-layout ' + (preview && canRunPreview ? 'with-preview' : '')}><EditorPane key={`${existing?.id || 'new'}-${language}`} title={title} source={source} onChange={setSource} language={language} kind={kind}/>{preview && canRunPreview && <Preview source={source} language={language}/>}<aside className="editor-sidebar"><div className="sidebar-card"><div className="sidebar-head"><span className="sidebar-icon"><LockKeyhole size={16}/></span><div><b>Who can see this?</b><small>Private by default</small></div></div><div className="sidebar-mode"><VisibilityBadge mode={visibility}/><button onClick={() => setShowShare(true)} aria-label="Change sharing"><Settings2 size={15}/></button></div><p>{modes.find(m => m.id === visibility)?.note}</p><button className="text-button" onClick={() => setShowShare(true)}>Change access <ArrowRight size={14}/></button></div><div className="sidebar-tip"><span><CircleHelp size={15}/></span><div><b>A note on sharing</b><p>Anyone with the link can pass it along. Choose approval for more control.</p></div></div>{canRunPreview && <div className="sidebar-card preview-card"><div className="sidebar-head"><span className="sidebar-icon"><Eye size={16}/></span><div><b>Preview</b><small>Runs in your browser</small></div></div><p>Run this small web snippet in an isolated frame.</p><button className="button button-quiet full-button" onClick={() => setPreview(!preview)}>{preview ? 'Close preview' : 'Open preview'} <ArrowRight size={14}/></button></div>}</aside></div>
    {showShare && <div className="modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setShowShare(false) }}><section className="share-modal" role="dialog" aria-modal="true" aria-labelledby="share-heading"><div className="modal-top"><span className="eyebrow">Share settings</span><button className="icon-button" onClick={() => setShowShare(false)} aria-label="Close"><X size={19}/></button></div><h2 id="share-heading">Choose who can see it.</h2><p className="modal-intro">You can change this any time.</p><div className="mode-options">{modes.map(({ id: mode, title: modeTitle, note, icon: Icon }) => <button key={mode} className={`mode-option ${visibility === mode ? 'selected' : ''}`} onClick={() => setVisibility(mode)}><span className="mode-icon"><Icon size={17}/></span><span className="mode-copy"><b>{modeTitle}</b><small>{note}</small></span><span className="radio-dot"/></button>)}</div>{visibility === 'password' && <label className="password-field">Set a password<input type="password" placeholder="At least 8 characters"/></label>}{visibility === 'approval' && <div className="approval-hint"><ShieldCheck size={16}/> Viewers will sign in and ask you for access.</div>}<div className="modal-actions"><button className="button button-quiet" onClick={() => setShowShare(false)}>Cancel</button><button className="button button-primary" onClick={copy}>{copied ? <Check size={16}/> : <Copy size={16}/>} {copied ? 'Link copied' : visibility === 'private' ? 'Save as private' : 'Save & copy link'}</button></div></section></div>}
  </main>
}

function EditorToolbar({ title, kind, language }: { title: string; kind: 'markdown' | 'code' | 'text'; language: string }) {
  return <div className="editor-toolbar"><div className="file-tab"><span className="file-tab-icon">{kind === 'text' ? <FileText size={14}/> : <Code2 size={14}/>}</span><input value={filenameFor(title, kind, language)} readOnly aria-label="Filename"/></div><div className="toolbar-right">{kind === 'code' && <span className="detected-language"><span className="detection-spark"/> Auto · {language}</span>}</div></div>
}

function EditorPane({ title, source, onChange, language, kind }: { title: string; source: string; onChange: (value: string) => void; language: string; kind: 'markdown' | 'code' | 'text' }) {
  return <section className="editor-panel"><EditorToolbar title={title} kind={kind} language={language}/><Suspense fallback={<div className="editor-loading">Loading editor…</div>}><CodeEditor key={`${kind}-${language}`} value={source} onChange={onChange} language={language}/></Suspense><div className="editor-status"><span><i/> Ready</span><span>{source.split('\n').length} lines <b>·</b> {source.length} chars</span><span>UTF-8</span></div></section>
}

function ShareSettingsDialog({ visibility, setVisibility, onClose, onCopy, copied }: { visibility: Visibility; setVisibility: (mode: Visibility) => void; onClose: () => void; onCopy: () => void; copied: boolean }) {
  return <div className="modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}><section className="share-modal" role="dialog" aria-modal="true" aria-labelledby="share-heading"><div className="modal-top"><span className="eyebrow">Share settings</span><button className="icon-button" onClick={onClose} aria-label="Close"><X size={19}/></button></div><h2 id="share-heading">Choose who can see it.</h2><p className="modal-intro">You can change this any time.</p><div className="mode-options">{modes.map(({ id, title, note, icon: Icon }) => <button key={id} className={`mode-option ${visibility === id ? 'selected' : ''}`} onClick={() => setVisibility(id)}><span className="mode-icon"><Icon size={17}/></span><span className="mode-copy"><b>{title}</b><small>{note}</small></span><span className="radio-dot"/></button>)}</div>{visibility === 'password' && <label className="password-field">Set a password<input type="password" placeholder="At least 8 characters"/></label>}{visibility === 'approval' && <div className="approval-hint"><ShieldCheck size={16}/> Viewers will sign in and ask you for access.</div>}<div className="modal-actions"><button className="button button-quiet" onClick={onClose}>Cancel</button><button className="button button-primary" onClick={onCopy}>{copied ? <Check size={16}/> : <Copy size={16}/>} {copied ? 'Link copied' : visibility === 'private' ? 'Save as private' : 'Save & copy link'}</button></div></section></div>
}

function Preview({ source, language }: { source: string; language: string }) {
  const [running, setRunning] = useState(true)
  const [resetVersion, setResetVersion] = useState(0)
  const policy = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src 'none'; media-src data: blob:; form-action 'none'; base-uri 'none'; frame-src 'none'; object-src 'none'">`
  const escapeHtml = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  const safeScript = source.replace(/<\/script/gi, '<\\/script')
  const isHtml = language === 'HTML'; const isCss = language === 'CSS'; const isJs = language === 'JavaScript'
  const markdownHtml = source.split('\n').map(line => line.startsWith('# ') ? `<h1>${escapeHtml(line.slice(2))}</h1>` : line.startsWith('## ') ? `<h2>${escapeHtml(line.slice(3))}</h2>` : line.startsWith('- ') ? `<p>• ${escapeHtml(line.slice(2))}</p>` : line ? `<p>${escapeHtml(line)}</p>` : '<br>').join('')
  const body = isHtml ? source : isCss ? `<style>${source}</style><main style="font:16px system-ui;padding:24px"><h1>Preview</h1><p>Your styles are applied here.</p><button>Example action</button></main>` : isJs ? `<main style="font:16px system-ui;padding:24px;color:#17202a"><h1>JavaScript preview</h1><pre id="output" style="white-space:pre-wrap"></pre></main><script>const output=document.getElementById('output');const log=console.log;console.log=(...args)=>{output.textContent += args.join(' ')+'\\n';log(...args)};try{new Function(${JSON.stringify(safeScript)})()}catch(error){output.textContent='Preview error: '+error.message}</script>` : language === 'Markdown' ? `<main style="font:16px/1.7 system-ui;padding:24px;color:#17202a">${markdownHtml}</main>` : `<main style="font:14px system-ui;padding:24px;color:#17202a"><h2>Preview unavailable</h2><p>Run preview supports HTML, CSS, JavaScript, and Markdown.</p></main>`
  const srcDoc = `<!doctype html><html><head>${policy}<meta name="viewport" content="width=device-width,initial-scale=1"></head><body>${body}</body></html>`
  return <section className="preview-panel"><div className="preview-toolbar"><div><Eye size={15}/> {language === 'Markdown' ? 'Markdown preview' : 'Browser preview'}</div><div><button onClick={() => setRunning(false)}>Stop</button><button onClick={() => { setResetVersion(v => v + 1); setRunning(true) }}>Reset</button><button onClick={() => setRunning(true)}>Run <ArrowRight size={13}/></button></div></div>{running ? <iframe key={resetVersion} title="Untrusted code preview" sandbox="allow-scripts" srcDoc={srcDoc} referrerPolicy="no-referrer" /> : <div className="preview-stopped"><span><Code2 size={20}/></span><b>Preview paused</b><small>Your code stays in this browser.</small></div>}<div className="preview-foot"><ShieldCheck size={13}/> Isolated preview · No server execution</div></section>
}

function Viewer({ snippets, signedIn }: { snippets: Snippet[]; signedIn: boolean }) {
  const { id = '' } = useParams()
  const item = snippets.find(snippet => snippet.id === id)
  if (!item) return <Unavailable />
  if (item.visibility === 'password' && !new URLSearchParams(window.location.search).has('password')) return <PasswordGate />
  if (item.visibility === 'approval' && !new URLSearchParams(window.location.search).has('approved')) return <AccessRequest />
  if (item.visibility === 'private' && !signedIn) return <SignIn onSignIn={() => { localStorage.setItem('sharecode-signed-in', 'true'); window.location.reload() }} />
  const detected = detectContent(item.source, item.title, item.language)
  if (detected.kind === 'markdown') return <MarkdownSharedPage item={item} />
  return <main className="viewer-page"><Link className="back-link" to="/dashboard"><ArrowLeft size={15}/> ShareCode</Link><div className="viewer-heading"><div><div className="eyebrow">{detected.kind === 'code' ? `Shared code · ${detected.language}` : 'Shared text'} <span className="live-dot"/></div><h1>{item.title}</h1><div className="viewer-meta"><span className="file-icon small"><Code2 size={15}/></span>{detected.language}<span>·</span>Updated {item.updated}</div></div>{detected.kind === 'code' && <button className="button button-quiet" onClick={() => navigator.clipboard.writeText(item.source).catch(() => {})}><Copy size={15}/> Copy code</button>}</div><section className="viewer-code"><div className="viewer-codebar"><span><i className="file-tab-icon"><Code2 size={13}/></i>{filenameFor(item.title, detected.kind, detected.language)}</span>{detected.kind === 'code' && <span className="detected-language"><span className="detection-spark"/> {detected.language}</span>}</div>{detected.kind === 'code' ? <Suspense fallback={<div className="editor-loading">Loading syntax colors…</div>}><CodeEditor value={item.source} language={detected.language} readOnly/></Suspense> : <pre className="plain-text-viewer">{item.source}</pre>}</section><div className="viewer-caption"><ShieldCheck size={15}/> Shared with care using <Link to="/">ShareCode</Link></div></main>
}

function MarkdownSharedPage({ item }: { item: Snippet }) {
  const [sourceView, setSourceView] = useState(false)
  return <main className="markdown-shared-page"><header className="markdown-shared-header"><Link className="back-link" to="/"><span className="brand-mark"><Code2 size={16}/></span> ShareCode</Link><div className="markdown-shared-actions"><span className="eyebrow">Shared Markdown</span><button className="markdown-toggle" onClick={() => setSourceView(value => !value)} aria-label={sourceView ? 'Show rendered Markdown' : 'Show Markdown source'} title={sourceView ? 'Rendered view' : 'Source'}>{sourceView ? <Eye size={17}/> : <Code2 size={17}/>}</button></div></header><article className="markdown-document shared-markdown-document">{!markdownHasTitle(item.source, item.title) && <h1>{item.title}</h1>}<div className="markdown-byline">Updated {item.updated} <span>·</span> Shared with care using <Link to="/">ShareCode</Link></div>{sourceView ? <pre className="markdown-source-view">{item.source}</pre> : <Suspense fallback={<div className="markdown-loading">Rendering Markdown…</div>}><MarkdownSurface source={item.source}/></Suspense>}</article><div className="markdown-shared-footer">ShareCode <span>·</span> A small space for things worth sharing.</div></main>
}function PasswordGate() { const [unlocked, setUnlocked] = useState(false); const { id = '' } = useParams(); const nav = useNavigate(); return <main className="narrow-page"><section className="gate-card"><span className="gate-icon"><LockKeyhole size={22}/></span><span className="eyebrow">Password-protected share</span><h1>A little check<br/>before you come in.</h1><p>The owner added a password to this snippet. Enter it to continue.</p>{!unlocked ? <form onSubmit={e => {e.preventDefault(); setUnlocked(true); nav(`/s/${id}?password=demo`)}}><label className="password-field">Password<input type="password" autoFocus placeholder="Enter password" required/></label><button className="button button-primary full-button">Unlock snippet <ArrowRight size={16}/></button></form> : <div className="success-box"><Check size={17}/> Access granted in this prototype.</div>}</section></main> }
function AccessRequest() { const [requested, setRequested] = useState(false); const { id = '' } = useParams(); const nav = useNavigate(); return <main className="narrow-page"><section className="gate-card"><span className="gate-icon"><ShieldCheck size={22}/></span><span className="eyebrow">Approval required</span><h1>Ask the owner<br/>to let you in.</h1><p>This snippet is shared with approved viewers. Sign in, then send a request to the owner.</p><button className="button button-primary full-button" onClick={() => { setRequested(true); window.setTimeout(() => nav(`/s/${id}?approved=demo`), 800) }}>{requested ? <Check size={16}/> : <ShieldCheck size={16}/>} {requested ? 'Request sent' : 'Sign in & request access'}</button>{requested && <small className="request-note">Approval is simulated in this local prototype.</small>}</section></main> }
function Unavailable() { return <main className="narrow-page"><section className="gate-card"><span className="gate-icon"><FileCode2 size={22}/></span><span className="eyebrow">Nothing to see here</span><h1>This link is<br/>unavailable.</h1><p>It may have expired, been removed, or you may need permission to open it.</p><Link className="button button-primary full-button" to="/">Back to ShareCode <ArrowRight size={16}/></Link></section></main> }
function Footer() { return <footer className="site-footer"><Link to="/" className="footer-brand">sharecode<span>.</span></Link><span>A small space for things worth sharing.</span><div><a href="mailto:hello@harsh-mishra.me">Help</a><Link to="/privacy">Privacy</Link></div></footer> }

export default function App() { return <AppShell/> }
