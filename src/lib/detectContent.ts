export type ContentKind = 'markdown' | 'code' | 'text'
export type DetectedContent = { kind: ContentKind; language: string; confidence: number }

const extensionLanguage: Record<string, string> = {
  c: 'C', h: 'C/C++', cc: 'C++', cpp: 'C++', cxx: 'C++', hpp: 'C++', hh: 'C++',
  java: 'Java', go: 'Go', rs: 'Rust', py: 'Python', pyw: 'Python', dart: 'Dart', kt: 'Kotlin', kts: 'Kotlin',
  tf: 'Terraform', tfvars: 'Terraform', hcl: 'HCL', js: 'JavaScript', mjs: 'JavaScript', cjs: 'JavaScript',
  jsx: 'JavaScript JSX', ts: 'TypeScript', tsx: 'TypeScript JSX', html: 'HTML', htm: 'HTML', css: 'CSS',
  scss: 'SCSS', json: 'JSON', yml: 'YAML', yaml: 'YAML', md: 'Markdown', mdx: 'Markdown', markdown: 'Markdown',
  sh: 'Shell', bash: 'Shell', zsh: 'Shell', sql: 'SQL', xml: 'XML', svg: 'XML', php: 'PHP', rb: 'Ruby',
  swift: 'Swift', cs: 'C#', fs: 'F#', toml: 'TOML', lua: 'Lua', r: 'R', ipynb: 'JSON',
}

function extensionHint(title: string): DetectedContent | undefined {
  const cleanTitle = title.trim().toLowerCase().split(/[\\/]/).pop() || ''
  const match = cleanTitle.match(/\.([a-z0-9]+)$/)
  if (!match) return undefined
  const ext = match[1]
  if (ext === 'txt' || ext === 'log' || ext === 'text') return { kind: 'text', language: 'Plain text', confidence: 1 }
  const language = extensionLanguage[ext]
  if (!language) return undefined
  return { kind: language === 'Markdown' ? 'markdown' : 'code', language, confidence: 1 }
}

function markdownScore(source: string): number {
  const lines = source.split('\n')
  let score = 0
  if (/^\s{0,3}#{1,6}\s+\S/m.test(source)) score += 2
  if (/^\s{0,3}(```|~~~)/m.test(source)) score += 3
  if (/^\s{0,3}>\s?/m.test(source)) score += 1
  const listLines = lines.filter(line => /^\s*[-*+]\s+\S/.test(line) || /^\s*\d+[.)]\s+\S/.test(line)).length
  if (listLines >= 2) score += 2
  else if (listLines === 1) score += 1
  if (/\[[^\]]+\]\([^)]+\)/.test(source)) score += 2
  if (/^\|.+\|\s*$/m.test(source) && /^\|?\s*:?-{3,}/m.test(source)) score += 2
  if (/^\s*(\*\*|__)[^\n]+?(\*\*|__)\s*$/m.test(source)) score += 1
  if (lines.length > 2 && score >= 2) return score + 1
  return score
}

function detectCodeLanguage(source: string): DetectedContent | undefined {
  const s = source.trim()
  if (!s) return undefined
  const candidates: Array<[string, RegExp, number]> = [
    ['Terraform', /\b(resource|data)\s+"[\w_-]+"\s+"[\w_-]+"\s*\{|\b(terraform|provider|variable|output|locals)\s*\{/i, 12],
    ['Rust', /\bfn\s+main\s*\(|\b(use|mod|impl|trait|pub|crate)::?\s|\blet\s+(mut\s+)?\w+\s*=|\bprintln!\s*\(/, 10],
    ['Kotlin', /\bfun\s+main\s*\(|\b(data\s+class|sealed\s+class|object\s+\w+|val\s+\w+\s*=|var\s+\w+\s*=)\b|\bprintln\s*\(/, 9],
    ['Dart', /\bvoid\s+main\s*\(|\bimport\s+['"]dart:|\bWidget\s+build\s*\(|\bStatelessWidget\b|\bStatefulWidget\b/, 10],
    ['Go', /^\s*package\s+\w+\s*$|\bfunc\s+(main|\w+)\s*\(|\bfmt\.(Print|Sprintf|Errorf)/m, 9],
    ['Python', /^\s*(def\s+\w+\s*\(|class\s+\w+\s*(\(|:)|from\s+\S+\s+import\s+|import\s+\w+)|\bprint\s*\(/m, 8],
    ['C#', /\busing\s+System(?:\.[\w.]+)?\s*;|\bConsole\.Write(Line)?\s*\(|\bnamespace\s+[\w.]+\s*\{/i, 10],
    ['Java', /\b(public|private|protected)\s+(static\s+)?(void|class|interface|enum)\b|\bSystem\.out\.(print|println)\s*\(|\bpackage\s+[\w.]+\s*;/, 8],
    ['C++', /#include\s*<[^>]+>|\bstd::(cout|cin|string|vector)|\btemplate\s*</, 8],
    ['C', /#include\s*[<"](?:stdio|stdlib|string|stdint)\.h[>"]|\bint\s+main\s*\([^)]*\)\s*\{/, 7],
    ['Swift', /\bimport\s+(Foundation|UIKit|SwiftUI)\b|\bfunc\s+\w+\s*\([^)]*\)\s*->|\bstruct\s+\w+\s*:\s*(View|Codable)/, 8],
    ['PHP', /<\?php|\$[a-z_][\w]*\s*=|\becho\s+\$[a-z_]/i, 8],
    ['Ruby', /^\s*def\s+\w+|\bputs\s+['"]|\bend\s*$/m, 7],
    ['TypeScript', /\b(interface|type)\s+\w+\s*(=|\{)|:\s*(string|number|boolean|unknown|void)(\W|$)|\bimport\s+type\b/, 7],
    ['JavaScript', /\b(const|let|var)\s+\w+\s*=|\bfunction\s+\w+\s*\(|\bconsole\.(log|error)\s*\(|\bexport\s+(default|const|function|class)\b/, 6],
    ['HTML', /<!doctype\s+html|<html(?:\s|>)|<(head|body|div|main|section|article)(?:\s|>)/i, 7],
    ['CSS', /(^|[}\n])\s*[.#]?[\w-]+(?:\s*,\s*[.#]?[\w-]+)*\s*\{[^{}]*:[^{};]+;/m, 6],
    ['SQL', /\b(select\s+.+\s+from|insert\s+into|create\s+table|update\s+\w+\s+set)\b/i, 7],
    ['Shell', /^\s*#!\s*\/.*\b(bash|sh|zsh)\b|\b(echo|grep|awk|sed|chmod|curl)\s+[^\n]+/m, 5],
    ['YAML', /^(?:---\s*\n)?(?:[\w.-]+:\s*(?:[^\n]+)?\n){2,}/m, 6],
  ]
  const hits = candidates.map(([language, pattern, score]) => ({ language, score: pattern.test(s) ? score : 0 })).filter(x => x.score > 0).sort((a, b) => b.score - a.score)
  if (hits.length) return { kind: 'code', language: hits[0].language, confidence: Math.min(.98, .55 + hits[0].score * .04) }

  try {
    const parsed: unknown = JSON.parse(s)
    if (Array.isArray(parsed) || (typeof parsed === 'object' && parsed !== null)) return { kind: 'code', language: 'JSON', confidence: .95 }
  } catch { /* not JSON */ }

  const codeSignals = [/[{};]\s*$/m.test(s), /=>|\breturn\b|\bnew\s+\w+\s*\(/.test(s), /\b(if|else|for|while|try|catch)\s*\(/.test(s), /\b(true|false|null|undefined)\b/.test(s)].filter(Boolean).length
  if (codeSignals >= 3) return { kind: 'code', language: 'Code', confidence: .6 }
  if (/^\s*[\w$.[\]]+\s*=\s*[^=]/m.test(s)) return { kind: 'code', language: 'Code', confidence: .58 }
  if (/^\s*[\w$.]+\s*\([^\n]*\)\s*;?\s*$/m.test(s) && /[();]/.test(s)) return { kind: 'code', language: 'Code', confidence: .55 }
  return undefined
}

export function detectContent(source: string, title = '', savedLanguage = ''): DetectedContent {
  const fileHint = extensionHint(title)
  if (fileHint) return fileHint
  const md = markdownScore(source)
  const code = detectCodeLanguage(source)
  if (md >= 5) return { kind: 'markdown', language: 'Markdown', confidence: Math.min(.98, .62 + md * .05) }
  if (code) return code
  if (savedLanguage.toLowerCase() === 'markdown') return { kind: 'markdown', language: 'Markdown', confidence: .85 }
  if (md >= 2) return { kind: 'markdown', language: 'Markdown', confidence: .7 }
  const normalizedSaved = savedLanguage.toLowerCase().replace(/[^a-z0-9+#]/g, '')
  const savedAliases: Record<string, string> = { javascript: 'JavaScript', typescript: 'TypeScript', cpp: 'C++', cplusplus: 'C++', 'c++': 'C++', c: 'C', java: 'Java', go: 'Go', rust: 'Rust', python: 'Python', dart: 'Dart', kotlin: 'Kotlin', terraform: 'Terraform', hcl: 'HCL', php: 'PHP', ruby: 'Ruby', swift: 'Swift', csharp: 'C#', sql: 'SQL', yaml: 'YAML', json: 'JSON', shell: 'Shell', html: 'HTML', css: 'CSS', xml: 'XML' }
  const saved = savedAliases[normalizedSaved]
  if (saved && /[{}();=<>]|\b(fn|fun|def|func|class|import|return|resource|provider|print)\b/.test(source)) return { kind: 'code', language: saved, confidence: .65 }
  return { kind: 'text', language: 'Plain text', confidence: 1 }
}
