import MarkdownIt from 'markdown-it';
import hljs from 'highlight.js';
import { full as markdownItEmoji } from 'markdown-it-emoji';
import markdownItFootnote from 'markdown-it-footnote';
import markdownItTaskLists from 'markdown-it-task-lists';
import markdownItAnchor from 'markdown-it-anchor';

/**
 * Custom markdown-it plugin for GitHub-style alerts.
 * Converts blockquotes starting with [!NOTE], [!TIP], [!IMPORTANT], [!WARNING], [!CAUTION]
 * into styled alert containers.
 */
function markdownItAlerts(md: MarkdownIt): void {
  const alertTypes: Record<string, { icon: string; label: string }> = {
    NOTE: {
      icon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8Zm8-6.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM6.5 7.75A.75.75 0 0 1 7.25 7h1a.75.75 0 0 1 .75.75v2.75h.25a.75.75 0 0 1 0 1.5h-2a.75.75 0 0 1 0-1.5h.25v-2h-.25a.75.75 0 0 1-.75-.75ZM8 6a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z"/></svg>',
      label: 'Note',
    },
    TIP: {
      icon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M8 1.5c-2.363 0-4 1.69-4 3.75 0 .984.424 1.625.984 2.304l.214.253c.223.264.47.556.673.848.284.411.537.896.621 1.49a.75.75 0 0 1-1.484.211c-.04-.282-.163-.547-.37-.847a8.456 8.456 0 0 0-.542-.68c-.084-.1-.173-.205-.268-.32C3.201 7.75 2.5 6.766 2.5 5.25 2.5 2.31 4.863 0 8 0s5.5 2.31 5.5 5.25c0 1.516-.701 2.5-1.328 3.259-.095.115-.184.22-.268.319-.207.245-.383.453-.541.681-.208.3-.33.565-.37.847a.751.751 0 0 1-1.485-.212c.084-.593.337-1.078.621-1.489.203-.292.45-.584.673-.848.075-.088.147-.173.213-.253.561-.679.985-1.32.985-2.304 0-2.06-1.637-3.75-4-3.75ZM5.75 12h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1 0-1.5ZM6 15.25a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 0 1.5h-2.5a.75.75 0 0 1-.75-.75Z"/></svg>',
      label: 'Tip',
    },
    IMPORTANT: {
      icon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M0 1.75C0 .784.784 0 1.75 0h12.5C15.216 0 16 .784 16 1.75v9.5A1.75 1.75 0 0 1 14.25 13H8.06l-2.573 2.573A1.458 1.458 0 0 1 3 14.543V13H1.75A1.75 1.75 0 0 1 0 11.25Zm1.75-.25a.25.25 0 0 0-.25.25v9.5c0 .138.112.25.25.25h2a.75.75 0 0 1 .75.75v2.19l2.72-2.72a.749.749 0 0 1 .53-.22h6.5a.25.25 0 0 0 .25-.25v-9.5a.25.25 0 0 0-.25-.25Zm7 2.25v2.5a.75.75 0 0 1-1.5 0v-2.5a.75.75 0 0 1 1.5 0ZM9 9a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z"/></svg>',
      label: 'Important',
    },
    WARNING: {
      icon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M6.457 1.047c.659-1.234 2.427-1.234 3.086 0l6.082 11.378A1.75 1.75 0 0 1 14.082 15H1.918a1.75 1.75 0 0 1-1.543-2.575Zm1.763.707a.25.25 0 0 0-.44 0L1.698 13.132a.25.25 0 0 0 .22.368h12.164a.25.25 0 0 0 .22-.368Zm.53 3.996v2.5a.75.75 0 0 1-1.5 0v-2.5a.75.75 0 0 1 1.5 0ZM9 11a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z"/></svg>',
      label: 'Warning',
    },
    CAUTION: {
      icon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M4.47.22A.749.749 0 0 1 5 0h6c.199 0 .389.079.53.22l4.25 4.25c.141.14.22.331.22.53v6a.749.749 0 0 1-.22.53l-4.25 4.25A.749.749 0 0 1 11 16H5a.749.749 0 0 1-.53-.22L.22 11.53A.749.749 0 0 1 0 11V5c0-.199.079-.389.22-.53Zm.84 1.28L1.5 5.31v5.38l3.81 3.81h5.38l3.81-3.81V5.31L10.69 1.5ZM8 4a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 8 4Zm0 8a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z"/></svg>',
      label: 'Caution',
    },
  };

  const defaultBlockquoteOpen = md.renderer.rules.blockquote_open;
  const defaultBlockquoteClose = md.renderer.rules.blockquote_close;

  md.renderer.rules.blockquote_open = function (tokens, idx, options, env, self) {
    // Look ahead to find the first inline content in this blockquote
    let level = 0;
    for (let i = idx; i < tokens.length; i++) {
      if (tokens[i].type === 'blockquote_open') {
        level++;
      }
      if (tokens[i].type === 'blockquote_close') {
        level--;
        if (level === 0) { break; }
      }
      if (tokens[i].type === 'inline' && level === 1) {
        const content = tokens[i].content;
        const match = content.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/);
        if (match) {
          const type = match[1];
          const alertInfo = alertTypes[type];
          // Remove the alert marker from the content
          tokens[i].content = content.replace(match[0], '');
          // Remove leading <br> or newline
          tokens[i].content = tokens[i].content.replace(/^\n/, '');
          // Also patch children
          if (tokens[i].children) {
            const firstChild = tokens[i].children![0];
            if (firstChild && firstChild.type === 'text') {
              firstChild.content = firstChild.content.replace(match[0], '').replace(/^\n/, '');
            }
          }
          return `<div class="markdown-alert markdown-alert-${type.toLowerCase()}">\n<p class="markdown-alert-title">${alertInfo.icon} ${alertInfo.label}</p>\n`;
        }
        break;
      }
    }
    if (defaultBlockquoteOpen) {
      return defaultBlockquoteOpen(tokens, idx, options, env, self);
    }
    return self.renderToken(tokens, idx, options);
  };

  md.renderer.rules.blockquote_close = function (tokens, idx, options, env, self) {
    // Check if this blockquote was converted to an alert
    let level = 0;
    for (let i = idx; i >= 0; i--) {
      if (tokens[i].type === 'blockquote_close') {
        level++;
      }
      if (tokens[i].type === 'blockquote_open') {
        level--;
        if (level === 0) {
          // Check if the corresponding open was an alert
          for (let j = i; j < tokens.length; j++) {
            if (tokens[j].type === 'inline') {
              // We already modified it, check if content was an alert pattern
              // Use a marker approach: check if the rendered open was a div.markdown-alert
              break;
            }
          }
          break;
        }
      }
    }
    // We need a simpler approach: track alerts via env
    if (defaultBlockquoteClose) {
      return defaultBlockquoteClose(tokens, idx, options, env, self);
    }
    return self.renderToken(tokens, idx, options);
  };
}

/**
 * Improved alerts plugin using core rules to properly track alert state.
 */
function markdownItAlertsV2(md: MarkdownIt): void {
  const alertTypes: Record<string, { icon: string; label: string }> = {
    NOTE: {
      icon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8Zm8-6.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM6.5 7.75A.75.75 0 0 1 7.25 7h1a.75.75 0 0 1 .75.75v2.75h.25a.75.75 0 0 1 0 1.5h-2a.75.75 0 0 1 0-1.5h.25v-2h-.25a.75.75 0 0 1-.75-.75ZM8 6a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z"/></svg>',
      label: 'Note',
    },
    TIP: {
      icon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M8 1.5c-2.363 0-4 1.69-4 3.75 0 .984.424 1.625.984 2.304l.214.253c.223.264.47.556.673.848.284.411.537.896.621 1.49a.75.75 0 0 1-1.484.211c-.04-.282-.163-.547-.37-.847a8.456 8.456 0 0 0-.542-.68c-.084-.1-.173-.205-.268-.32C3.201 7.75 2.5 6.766 2.5 5.25 2.5 2.31 4.863 0 8 0s5.5 2.31 5.5 5.25c0 1.516-.701 2.5-1.328 3.259-.095.115-.184.22-.268.319-.207.245-.383.453-.541.681-.208.3-.33.565-.37.847a.751.751 0 0 1-1.485-.212c.084-.593.337-1.078.621-1.489.203-.292.45-.584.673-.848.075-.088.147-.173.213-.253.561-.679.985-1.32.985-2.304 0-2.06-1.637-3.75-4-3.75ZM5.75 12h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1 0-1.5ZM6 15.25a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 0 1.5h-2.5a.75.75 0 0 1-.75-.75Z"/></svg>',
      label: 'Tip',
    },
    IMPORTANT: {
      icon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M0 1.75C0 .784.784 0 1.75 0h12.5C15.216 0 16 .784 16 1.75v9.5A1.75 1.75 0 0 1 14.25 13H8.06l-2.573 2.573A1.458 1.458 0 0 1 3 14.543V13H1.75A1.75 1.75 0 0 1 0 11.25Zm1.75-.25a.25.25 0 0 0-.25.25v9.5c0 .138.112.25.25.25h2a.75.75 0 0 1 .75.75v2.19l2.72-2.72a.749.749 0 0 1 .53-.22h6.5a.25.25 0 0 0 .25-.25v-9.5a.25.25 0 0 0-.25-.25Zm7 2.25v2.5a.75.75 0 0 1-1.5 0v-2.5a.75.75 0 0 1 1.5 0ZM9 9a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z"/></svg>',
      label: 'Important',
    },
    WARNING: {
      icon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M6.457 1.047c.659-1.234 2.427-1.234 3.086 0l6.082 11.378A1.75 1.75 0 0 1 14.082 15H1.918a1.75 1.75 0 0 1-1.543-2.575Zm1.763.707a.25.25 0 0 0-.44 0L1.698 13.132a.25.25 0 0 0 .22.368h12.164a.25.25 0 0 0 .22-.368Zm.53 3.996v2.5a.75.75 0 0 1-1.5 0v-2.5a.75.75 0 0 1 1.5 0ZM9 11a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z"/></svg>',
      label: 'Warning',
    },
    CAUTION: {
      icon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M4.47.22A.749.749 0 0 1 5 0h6c.199 0 .389.079.53.22l4.25 4.25c.141.14.22.331.22.53v6a.749.749 0 0 1-.22.53l-4.25 4.25A.749.749 0 0 1 11 16H5a.749.749 0 0 1-.53-.22L.22 11.53A.749.749 0 0 1 0 11V5c0-.199.079-.389.22-.53Zm.84 1.28L1.5 5.31v5.38l3.81 3.81h5.38l3.81-3.81V5.31L10.69 1.5ZM8 4a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 8 4Zm0 8a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z"/></svg>',
      label: 'Caution',
    },
  };

  // Use core rule to mark alert blockquotes
  md.core.ruler.after('block', 'github-alerts', (state) => {
    const tokens = state.tokens;
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i].type !== 'blockquote_open') { continue; }

      // Find the first inline token inside this blockquote
      let inlineIdx = -1;
      let depth = 0;
      for (let j = i; j < tokens.length; j++) {
        if (tokens[j].type === 'blockquote_open') { depth++; }
        if (tokens[j].type === 'blockquote_close') { depth--; }
        if (depth === 0) { break; }
        if (tokens[j].type === 'inline' && depth === 1) {
          inlineIdx = j;
          break;
        }
      }

      if (inlineIdx === -1) { continue; }

      const inlineToken = tokens[inlineIdx];
      const match = inlineToken.content.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*\n?/);
      if (!match) { continue; }

      const type = match[1];
      const alertInfo = alertTypes[type];

      // Mark the blockquote_open token
      tokens[i].type = 'alert_open';
      tokens[i].tag = 'div';
      tokens[i].attrSet('class', `markdown-alert markdown-alert-${type.toLowerCase()}`);
      tokens[i].meta = { alertType: type };

      // Find matching blockquote_close
      depth = 0;
      for (let j = i; j < tokens.length; j++) {
        if (tokens[j].type === 'blockquote_open' || tokens[j].type === 'alert_open') { depth++; }
        if (tokens[j].type === 'blockquote_close') {
          depth--;
          if (depth === 0) {
            tokens[j].type = 'alert_close';
            tokens[j].tag = 'div';
            break;
          }
        }
      }

      // Clean the inline content - remove the alert marker
      inlineToken.content = inlineToken.content.replace(match[0], '');
      if (inlineToken.children) {
        let removed = false;
        for (const child of inlineToken.children) {
          if (!removed && child.type === 'text') {
            child.content = child.content.replace(match[0], '');
            removed = true;
          }
          // Also remove softbreak right after the marker
          if (removed && child.type === 'softbreak') {
            child.type = 'text';
            child.content = '';
            break;
          }
        }
      }

      // Insert the alert title as HTML
      const titleToken = new state.Token('html_block', '', 0);
      titleToken.content = `<p class="markdown-alert-title">${alertInfo.icon} ${alertInfo.label}</p>\n`;

      // Insert after the paragraph_open that follows alert_open
      for (let j = i + 1; j < tokens.length; j++) {
        if (tokens[j].type === 'paragraph_open') {
          tokens.splice(j, 0, titleToken);
          break;
        }
      }
    }
  });

  // Render alert_open/alert_close tokens
  md.renderer.rules.alert_open = function (tokens, idx) {
    const classAttr = tokens[idx].attrGet('class') || '';
    return `<div class="${classAttr}">\n`;
  };

  md.renderer.rules.alert_close = function () {
    return '</div>\n';
  };
}

/**
 * Custom markdown-it plugin for KaTeX math rendering.
 * Supports inline math with $...$ and block math with $$...$$.
 * The actual KaTeX rendering happens in the webview since it needs DOM access.
 */
function markdownItKatex(md: MarkdownIt): void {
  // Block math: $$...$$
  md.block.ruler.after('blockquote', 'math_block', (state, startLine, endLine, silent) => {
    const startPos = state.bMarks[startLine] + state.tShift[startLine];
    const maxPos = state.eMarks[startLine];

    if (startPos + 2 > maxPos) { return false; }
    if (state.src.slice(startPos, startPos + 2) !== '$$') { return false; }

    // Check if it's a single-line block: $$...$$ on one line
    const restOfLine = state.src.slice(startPos + 2, maxPos).trim();
    if (restOfLine.endsWith('$$') && restOfLine.length > 2) {
      if (silent) { return true; }
      const content = restOfLine.slice(0, -2).trim();
      const token = state.push('math_block', 'div', 0);
      token.content = content;
      token.markup = '$$';
      token.map = [startLine, startLine + 1];
      state.line = startLine + 1;
      return true;
    }

    // Multi-line block
    let nextLine = startLine;
    let found = false;

    for (nextLine = startLine + 1; nextLine < endLine; nextLine++) {
      const lineStart = state.bMarks[nextLine] + state.tShift[nextLine];
      const lineEnd = state.eMarks[nextLine];
      const line = state.src.slice(lineStart, lineEnd).trim();

      if (line === '$$') {
        found = true;
        break;
      }
    }

    if (!found) { return false; }
    if (silent) { return true; }

    const content = state.getLines(startLine + 1, nextLine, state.tShift[startLine], false).trim();
    const token = state.push('math_block', 'div', 0);
    token.content = content;
    token.markup = '$$';
    token.map = [startLine, nextLine + 1];
    state.line = nextLine + 1;
    return true;
  });

  // Inline math: $...$
  md.inline.ruler.after('escape', 'math_inline', (state, silent) => {
    if (state.src[state.pos] !== '$') { return false; }
    // Don't match $$ (that's block)
    if (state.src[state.pos + 1] === '$') { return false; }

    const start = state.pos + 1;
    let end = start;
    while (end < state.posMax) {
      if (state.src[end] === '$' && state.src[end - 1] !== '\\') {
        break;
      }
      end++;
    }

    if (end >= state.posMax) { return false; }
    if (start === end) { return false; }

    if (!silent) {
      const token = state.push('math_inline', 'span', 0);
      token.content = state.src.slice(start, end);
      token.markup = '$';
    }

    state.pos = end + 1;
    return true;
  });

  md.renderer.rules.math_block = function (tokens, idx) {
    const content = tokens[idx].content;
    return `<div class="katex-block" data-katex="${escapeHtml(content)}">${escapeHtml(content)}</div>\n`;
  };

  md.renderer.rules.math_inline = function (tokens, idx) {
    const content = tokens[idx].content;
    return `<span class="katex-inline" data-katex="${escapeHtml(content)}">${escapeHtml(content)}</span>`;
  };
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * MarkdownEngine - Core markdown parsing engine with all plugins configured.
 */
export class MarkdownEngine {
  private md: MarkdownIt;

  constructor() {
    this.md = new MarkdownIt({
      html: true,
      linkify: true,
      typographer: true,
      breaks: true,
      highlight: (str: string, lang: string): string => {
        // Mermaid blocks are handled specially - don't syntax highlight them
        if (lang === 'mermaid') {
          return `<div class="mermaid-container"><pre class="mermaid">${escapeHtml(str)}</pre></div>`;
        }

        if (lang && hljs.getLanguage(lang)) {
          try {
            const highlighted = hljs.highlight(str, { language: lang, ignoreIllegals: true });
            return `<pre class="hljs code-block" data-lang="${escapeHtml(lang)}"><code>${highlighted.value}</code></pre>`;
          } catch { /* fallthrough */ }
        }

        // Auto-detect language
        try {
          const highlighted = hljs.highlightAuto(str);
          const detectedLang = highlighted.language || 'text';
          return `<pre class="hljs code-block" data-lang="${escapeHtml(detectedLang)}"><code>${highlighted.value}</code></pre>`;
        } catch { /* fallthrough */ }

        return `<pre class="hljs code-block" data-lang="text"><code>${escapeHtml(str)}</code></pre>`;
      },
    });

    // Apply plugins
    this.md.use(markdownItEmoji);
    this.md.use(markdownItFootnote);
    this.md.use(markdownItTaskLists, { enabled: true, label: true, labelAfter: true });
    this.md.use(markdownItAnchor, {
      permalink: markdownItAnchor.permalink.linkInsideHeader({
        symbol: '#',
        placement: 'before',
      }),
      slugify: (s: string) => encodeURIComponent(String(s).trim().toLowerCase().replace(/\s+/g, '-')),
    });
    this.md.use(markdownItKatex);
    this.md.use(markdownItAlertsV2);

    // Custom image rule to rewrite local image links
    const defaultImageRender = this.md.renderer.rules.image || function (tokens, idx, options, env, self) {
      return self.renderToken(tokens, idx, options);
    };

    this.md.renderer.rules.image = (tokens, idx, options, env, self) => {
      const token = tokens[idx];
      const srcIdx = token.attrIndex('src');
      if (srcIdx >= 0 && env && env.resolveLink) {
        const src = token.attrs![srcIdx][1];
        token.attrs![srcIdx][1] = env.resolveLink(src);
      }
      return defaultImageRender(tokens, idx, options, env, self);
    };
  }

  /**
   * Render markdown string to HTML.
   */
  render(markdown: string, env: any = {}): string {
    return this.md.render(markdown, env);
  }
}
