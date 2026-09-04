/**
 * Webview Main Entry Point
 * Handles rendering, Mermaid/KaTeX initialization, copy buttons,
 * scroll sync, and theme toolbar.
 */

// @ts-ignore — CSS loaded as text by esbuild
import mainCSS from './styles/main.css';
import { generatePalette, applyPalette, resolveMode, PRESET_COLORS, hexToHSL } from './themeEngine';
import mermaid from 'mermaid';

// Declare the VS Code API
declare function acquireVsCodeApi(): {
  postMessage(message: any): void;
  getState(): any;
  setState(state: any): void;
};

const vscode = acquireVsCodeApi();

// ============================================================
// State
// ============================================================
interface AppState {
  seedColor: string;
  mode: string;
  scrollTop: number;
  zoomLevel?: number;
}

let state: AppState = vscode.getState() || {
  seedColor: '#4A90D9',
  mode: 'auto',
  scrollTop: 0,
  zoomLevel: 1,
};

// ============================================================
// Init
// ============================================================
function init(): void {
  // Inject CSS
  const style = document.createElement('style');
  style.textContent = mainCSS;
  document.head.appendChild(style);

  // Load KaTeX CSS from CDN
  const katexCSS = document.createElement('link');
  katexCSS.rel = 'stylesheet';
  katexCSS.href = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css';
  document.head.appendChild(katexCSS);

  // Apply initial theme
  applyTheme(state.seedColor, state.mode);

  // Build toolbar
  buildToolbar();

  // Apply initial zoom
  applyZoom(state.zoomLevel || 1);

  // Initialize Lightbox
  initLightbox();

  // Initialize Custom Tooltips
  initCustomTooltips();

  // Listen for messages from extension host
  window.addEventListener('message', handleMessage);

  // Restore scroll position
  if (state.scrollTop) {
    window.scrollTo(0, state.scrollTop);
  }

  // Save scroll position on scroll
  window.addEventListener('scroll', () => {
    state.scrollTop = window.scrollY;
    vscode.setState(state);
  }, { passive: true });

  // Watch for VSCode theme changes (class changes on body)
  const observer = new MutationObserver(() => {
    if (state.mode === 'auto') {
      applyTheme(state.seedColor, 'auto');
    }
  });
  observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
}

// ============================================================
// Theme
// ============================================================
function applyTheme(seedColor: string, mode: string): void {
  const resolvedMode = resolveMode(mode);
  const palette = generatePalette(seedColor, resolvedMode);
  applyPalette(palette);

  // Update Mermaid theme if initialized
  updateMermaidTheme(resolvedMode);
}

function updateMermaidTheme(mode: 'light' | 'dark'): void {
  mermaid.initialize({
    startOnLoad: false,
    theme: mode === 'dark' ? 'dark' : 'default',
    securityLevel: 'loose',
  });
  renderMermaid(true);
}

// ============================================================
// Toolbar
// ============================================================
function buildToolbar(): void {
  const toolbar = document.getElementById('toolbar');
  if (!toolbar) { return; }

  toolbar.innerHTML = '';

  // Title
  const title = document.createElement('span');
  title.className = 'toolbar-title';
  title.textContent = 'Markdown Preview Pro Max';
  title.id = 'toolbar-title';
  toolbar.appendChild(title);

  // Separator
  toolbar.appendChild(createSeparator());

  // Preset colors
  PRESET_COLORS.forEach((preset) => {
    const btn = document.createElement('button');
    btn.className = 'toolbar-color-preset';
    btn.style.background = preset.color;
    btn.setAttribute('data-tooltip', preset.name);
    if (state.seedColor.toLowerCase() === preset.color.toLowerCase()) {
      btn.classList.add('active');
    }
    btn.addEventListener('click', () => {
      state.seedColor = preset.color;
      vscode.setState(state);
      applyTheme(state.seedColor, state.mode);
      updatePresetActiveState();
      vscode.postMessage({ type: 'themeChange', seedColor: preset.color });
    });
    toolbar.appendChild(btn);
  });

  // Custom color picker
  const picker = document.createElement('input');
  picker.type = 'color';
  picker.className = 'toolbar-color-picker';
  picker.value = state.seedColor;
  picker.setAttribute('data-tooltip', 'Custom Color');
  picker.addEventListener('input', (e) => {
    const color = (e.target as HTMLInputElement).value;
    state.seedColor = color;
    vscode.setState(state);
    applyTheme(color, state.mode);
    updatePresetActiveState();
    vscode.postMessage({ type: 'themeChange', seedColor: color });
  });
  toolbar.appendChild(picker);

  // Separator
  toolbar.appendChild(createSeparator());

  // Light/Dark toggle
  const modeBtn = document.createElement('button');
  modeBtn.className = 'toolbar-btn';
  modeBtn.id = 'mode-toggle';
  modeBtn.setAttribute('data-tooltip', 'Toggle Light/Dark');
  updateModeIcon(modeBtn);
  modeBtn.addEventListener('click', () => {
    const currentResolved = resolveMode(state.mode);
    state.mode = currentResolved === 'dark' ? 'light' : 'dark';
    vscode.setState(state);
    applyTheme(state.seedColor, state.mode);
    updateModeIcon(modeBtn);
    vscode.postMessage({ type: 'themeChange', mode: state.mode });
  });
  toolbar.appendChild(modeBtn);

  // Separator
  toolbar.appendChild(createSeparator());

  // Zoom Out button
  const zoomOutBtn = document.createElement('button');
  zoomOutBtn.className = 'toolbar-btn';
  zoomOutBtn.setAttribute('data-tooltip', 'Zoom Out');
  zoomOutBtn.innerHTML = '➖';
  zoomOutBtn.addEventListener('click', () => {
    const currentZoom = state.zoomLevel || 1;
    state.zoomLevel = Math.max(0.5, currentZoom - 0.1);
    vscode.setState(state);
    applyZoom(state.zoomLevel);
  });
  toolbar.appendChild(zoomOutBtn);

  // Zoom In button
  const zoomInBtn = document.createElement('button');
  zoomInBtn.className = 'toolbar-btn';
  zoomInBtn.setAttribute('data-tooltip', 'Zoom In');
  zoomInBtn.innerHTML = '➕';
  zoomInBtn.addEventListener('click', () => {
    const currentZoom = state.zoomLevel || 1;
    state.zoomLevel = Math.min(2.5, currentZoom + 0.1);
    vscode.setState(state);
    applyZoom(state.zoomLevel);
  });
  toolbar.appendChild(zoomInBtn);

  // Zoom Reset button
  const zoomResetBtn = document.createElement('button');
  zoomResetBtn.className = 'toolbar-btn';
  zoomResetBtn.setAttribute('data-tooltip', 'Reset Zoom');
  zoomResetBtn.innerHTML = '🔄';
  zoomResetBtn.addEventListener('click', () => {
    state.zoomLevel = 1;
    vscode.setState(state);
    applyZoom(state.zoomLevel);
  });
  toolbar.appendChild(zoomResetBtn);
}

function applyZoom(zoomLevel: number): void {
  const content = document.getElementById('content');
  if (content) {
    content.style.setProperty('--preview-zoom', String(zoomLevel));
  }
}

function createSeparator(): HTMLElement {
  const sep = document.createElement('div');
  sep.className = 'toolbar-separator';
  return sep;
}

function updateModeIcon(btn: HTMLElement): void {
  const resolved = resolveMode(state.mode);
  btn.innerHTML = resolved === 'dark' ? '🌙' : '☀️';
}

function updatePresetActiveState(): void {
  const presets = document.querySelectorAll('.toolbar-color-preset');
  presets.forEach((el) => {
    const btn = el as HTMLElement;
    const isActive = btn.style.background &&
      colorsMatch(btn.style.backgroundColor, state.seedColor);
    btn.classList.toggle('active', isActive);
  });
}

function colorsMatch(cssColor: string, hexColor: string): boolean {
  // Create a temporary element to normalize colors
  const temp = document.createElement('div');
  temp.style.color = hexColor;
  document.body.appendChild(temp);
  const normalized = getComputedStyle(temp).color;
  document.body.removeChild(temp);
  return cssColor === normalized;
}

// ============================================================
// Message Handler
// ============================================================
function handleMessage(event: MessageEvent): void {
  const message = event.data;

  switch (message.type) {
    case 'update':
      renderContent(message.html);
      if (message.fileName) {
        const title = document.getElementById('toolbar-title');
        if (title) {
          title.textContent = message.fileName.split('/').pop() || 'Preview';
        }
      }
      if (message.theme) {
        state.seedColor = message.theme.seedColor || state.seedColor;
        state.mode = message.theme.mode || state.mode;
        vscode.setState(state);
        applyTheme(state.seedColor, state.mode);
      }
      break;

    case 'themeUpdate':
      if (message.theme) {
        state.seedColor = message.theme.seedColor || state.seedColor;
        state.mode = message.theme.mode || state.mode;
        vscode.setState(state);
        applyTheme(state.seedColor, state.mode);
        updatePresetActiveState();
        const modeBtn = document.getElementById('mode-toggle');
        if (modeBtn) { updateModeIcon(modeBtn); }
      }
      break;
  }
}

// ============================================================
// Rendering
// ============================================================
function renderContent(html: string): void {
  const content = document.getElementById('content');
  if (!content) { return; }

  // Preserve scroll position
  const prevScroll = window.scrollY;

  content.innerHTML = html;

  // Post-process
  enhanceCodeBlocks();
  renderKaTeX();
  renderMermaid();
  setupImageLightbox();

  // Restore scroll
  window.scrollTo(0, prevScroll);
}

// ============================================================
// Code & JSON Enhancements
// ============================================================
function enhanceCodeBlocks(): void {
  const codeBlocks = document.querySelectorAll('.code-block');
  codeBlocks.forEach((block) => {
    const preEl = block as HTMLPreElement;
    // Skip if already processed
    if (preEl.parentElement?.classList.contains('code-container')) { return; }

    const lang = preEl.getAttribute('data-lang') || 'text';
    const codeEl = preEl.querySelector('code');
    if (!codeEl) { return; }

    const codeText = codeEl.textContent || '';

    // Check if it's a valid JSON block for Tree view
    if (lang === 'json') {
      try {
        const parsed = JSON.parse(codeText);
        createJsonViewer(preEl, parsed, codeText);
        return;
      } catch (e) {
        // Fallback to regular code block
      }
    }

    createStandardCodeBlock(preEl, lang, codeText);
  });
}

function createStandardCodeBlock(preEl: HTMLPreElement, lang: string, codeText: string): void {
  const wrapper = document.createElement('div');
  wrapper.className = 'code-block-wrapper';

  // Create Header
  const header = document.createElement('div');
  header.className = 'code-block-header';

  const langLabel = document.createElement('span');
  langLabel.className = 'code-block-lang';
  langLabel.textContent = lang === 'text' ? 'code' : lang;
  header.appendChild(langLabel);

  const actions = document.createElement('div');
  actions.className = 'code-block-actions';

  // Toggle Line Numbers
  const lineNumBtn = document.createElement('button');
  lineNumBtn.className = 'code-action-btn';
  lineNumBtn.setAttribute('data-tooltip', 'Toggle Line Numbers');
  lineNumBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="10" y1="6" x2="21" y2="6"></line><line x1="10" y1="12" x2="21" y2="12"></line><line x1="10" y1="18" x2="21" y2="18"></line><path d="M4 6h1v4"></path><path d="M4 10h2"></path><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"></path></svg>';
  lineNumBtn.addEventListener('click', () => {
    lineNumBtn.classList.toggle('active');
    gutter.classList.toggle('active');
  });
  actions.appendChild(lineNumBtn);

  // Toggle Wrap
  const wrapBtn = document.createElement('button');
  wrapBtn.className = 'code-action-btn';
  wrapBtn.setAttribute('data-tooltip', 'Toggle Wrap');
  wrapBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 8 7 12 3 16"></polyline><path d="M21 12H7"></path><path d="M21 12c0 4-3 7-7 7H7"></path></svg>';
  wrapBtn.addEventListener('click', () => {
    wrapBtn.classList.toggle('active');
    codeContainer.classList.toggle('wrap-enabled');
  });
  actions.appendChild(wrapBtn);

  // Copy Button
  const copyBtn = document.createElement('button');
  copyBtn.className = 'code-action-btn';
  copyBtn.setAttribute('data-tooltip', 'Copy');
  copyBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>';
  copyBtn.addEventListener('click', async () => {
    await copyTextToClipboard(codeText, copyBtn);
  });
  actions.appendChild(copyBtn);
  header.appendChild(actions);
  wrapper.appendChild(header);

  // Gutter & Code container
  const codeContainer = document.createElement('div');
  codeContainer.className = 'code-container';

  // Line Numbers Gutter
  const lines = codeText.split('\n');
  if (lines.length > 0 && lines[lines.length - 1] === '') {
    lines.pop();
  }
  const gutter = document.createElement('div');
  gutter.className = 'line-numbers-gutter';
  for (let i = 1; i <= lines.length; i++) {
    const lineNum = document.createElement('div');
    lineNum.textContent = String(i);
    gutter.appendChild(lineNum);
  }
  codeContainer.appendChild(gutter);

  // Insert wrapper before preEl, move preEl inside codeContainer
  preEl.parentNode?.insertBefore(wrapper, preEl);
  codeContainer.appendChild(preEl);
  wrapper.appendChild(codeContainer);
}

// ============================================================
// Interactive JSON Viewer
// ============================================================
function createJsonViewer(preEl: HTMLPreElement, parsedJson: any, rawText: string): void {
  const container = document.createElement('div');
  container.className = 'json-viewer-container';

  // Header
  const header = document.createElement('div');
  header.className = 'json-viewer-header';

  // Tabs
  const tabs = document.createElement('div');
  tabs.className = 'json-tabs';

  const codeTab = document.createElement('button');
  codeTab.className = 'json-tab active';
  codeTab.textContent = 'Code';

  const treeTab = document.createElement('button');
  treeTab.className = 'json-tab';
  treeTab.textContent = 'Tree Explorer';

  tabs.appendChild(codeTab);
  tabs.appendChild(treeTab);
  header.appendChild(tabs);

  // Controls for Tree View
  const controls = document.createElement('div');
  controls.className = 'json-search-container';
  controls.style.display = 'none';

  const searchInput = document.createElement('input');
  searchInput.type = 'text';
  searchInput.className = 'json-search-input';
  searchInput.placeholder = 'Search key/value...';

  const expandAllBtn = document.createElement('button');
  expandAllBtn.className = 'code-action-btn';
  expandAllBtn.setAttribute('data-tooltip', 'Expand All');
  expandAllBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="7 13 12 18 17 13"></polyline><polyline points="7 6 12 11 17 6"></polyline></svg>';

  const collapseAllBtn = document.createElement('button');
  collapseAllBtn.className = 'code-action-btn';
  collapseAllBtn.setAttribute('data-tooltip', 'Collapse All');
  collapseAllBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 11 12 6 7 11"></polyline><polyline points="17 18 12 13 7 18"></polyline></svg>';

  controls.appendChild(searchInput);
  controls.appendChild(expandAllBtn);
  controls.appendChild(collapseAllBtn);
  header.appendChild(controls);

  container.appendChild(header);

  // Panels
  const codePanel = document.createElement('div');
  codePanel.className = 'json-content-panel active';

  const treePanel = document.createElement('div');
  treePanel.className = 'json-content-panel';

  const treeView = document.createElement('div');
  treeView.className = 'json-tree-view';
  treePanel.appendChild(treeView);

  container.appendChild(codePanel);
  container.appendChild(treePanel);

  // Setup raw code view inside codePanel
  preEl.parentNode?.insertBefore(container, preEl);
  createStandardCodeBlock(preEl, 'json', rawText);
  // Move standard code block inside codePanel
  const standardBlock = container.nextSibling;
  if (standardBlock) {
    codePanel.appendChild(standardBlock);
  }

  // Render tree initially
  const updateTree = (search = '') => {
    treeView.innerHTML = '';
    treeView.appendChild(renderJsonNode(null, parsedJson, true, search));
  };
  updateTree();

  // Tab Events
  codeTab.addEventListener('click', () => {
    codeTab.classList.add('active');
    treeTab.classList.remove('active');
    codePanel.classList.add('active');
    treePanel.classList.remove('active');
    controls.style.display = 'none';
  });

  treeTab.addEventListener('click', () => {
    treeTab.classList.add('active');
    codeTab.classList.remove('active');
    treePanel.classList.add('active');
    codePanel.classList.remove('active');
    controls.style.display = 'flex';
  });

  // Search Event
  searchInput.addEventListener('input', () => {
    updateTree(searchInput.value.trim());
    if (searchInput.value.trim()) {
      // Auto expand matches
      const nodes = treeView.querySelectorAll('.json-tree-node');
      nodes.forEach((node) => {
        if (node.querySelector('.json-node-highlight')) {
          node.classList.remove('collapsed');
          // Expand parent chain
          let parent = node.parentElement;
          while (parent && parent !== treeView) {
            if (parent.classList.contains('json-tree-node')) {
              parent.classList.remove('collapsed');
            }
            parent = parent.parentElement;
          }
        }
      });
    }
  });

  // Expand/Collapse Events
  expandAllBtn.addEventListener('click', () => {
    treeView.querySelectorAll('.json-tree-node').forEach((node) => {
      node.classList.remove('collapsed');
    });
  });

  collapseAllBtn.addEventListener('click', () => {
    treeView.querySelectorAll('.json-tree-node').forEach((node) => {
      // Don't collapse root
      if (node !== treeView.firstChild) {
        node.classList.add('collapsed');
      }
    });
  });
}

function renderJsonNode(key: string | null, value: any, isLast: boolean, searchTerm = ''): HTMLElement {
  const node = document.createElement('div');
  node.className = 'json-tree-node';

  const isCollapsible = value !== null && typeof value === 'object';
  if (isCollapsible) {
    const toggle = document.createElement('span');
    toggle.className = 'json-node-toggle';
    toggle.textContent = '▼';
    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      node.classList.toggle('collapsed');
    });
    node.appendChild(toggle);
  }

  if (key !== null) {
    const keySpan = document.createElement('span');
    keySpan.className = 'json-node-key';
    const keyStr = JSON.stringify(key);
    if (searchTerm && key.toLowerCase().includes(searchTerm.toLowerCase())) {
      keySpan.innerHTML = highlightMatch(keyStr, searchTerm);
    } else {
      keySpan.textContent = keyStr;
    }
    node.appendChild(keySpan);

    const colon = document.createElement('span');
    colon.className = 'json-node-colon';
    colon.textContent = ': ';
    node.appendChild(colon);
  }

  if (value === null) {
    const valSpan = document.createElement('span');
    valSpan.className = 'json-node-value json-null';
    valSpan.textContent = 'null';
    node.appendChild(valSpan);
  } else if (typeof value === 'object') {
    const isArray = Array.isArray(value);
    const openBracket = isArray ? '[' : '{';
    const closeBracket = isArray ? ']' : '}';

    const openSpan = document.createElement('span');
    openSpan.className = 'json-node-bracket';
    openSpan.textContent = openBracket;
    node.appendChild(openSpan);

    const childrenContainer = document.createElement('div');
    childrenContainer.className = 'json-node-children';

    const keys = Object.keys(value);
    keys.forEach((k, idx) => {
      const childNode = renderJsonNode(isArray ? null : k, value[k], idx === keys.length - 1, searchTerm);
      childrenContainer.appendChild(childNode);
    });
    node.appendChild(childrenContainer);

    // Collapsed Preview
    const previewSpan = document.createElement('span');
    previewSpan.className = 'json-node-collapse-preview';
    if (isArray) {
      previewSpan.textContent = ` ... Array(${keys.length}) ... `;
    } else {
      previewSpan.textContent = ` ... Object(${keys.length} keys) ... `;
    }
    node.appendChild(previewSpan);

    const closeSpan = document.createElement('span');
    closeSpan.className = 'json-node-bracket';
    closeSpan.textContent = closeBracket;
    node.appendChild(closeSpan);
  } else {
    const valSpan = document.createElement('span');
    valSpan.className = `json-node-value json-${typeof value}`;
    const valStr = JSON.stringify(value);
    if (searchTerm && valStr.toLowerCase().includes(searchTerm.toLowerCase())) {
      valSpan.innerHTML = highlightMatch(valStr, searchTerm);
    } else {
      valSpan.textContent = valStr;
    }
    node.appendChild(valSpan);
  }

  if (!isLast) {
    const comma = document.createElement('span');
    comma.className = 'json-node-comma';
    comma.textContent = ',';
    node.appendChild(comma);
  }

  return node;
}

function highlightMatch(text: string, term: string): string {
  const idx = text.toLowerCase().indexOf(term.toLowerCase());
  if (idx === -1) { return text; }
  return text.substring(0, idx) +
    `<span class="json-node-highlight">${text.substring(idx, idx + term.length)}</span>` +
    text.substring(idx + term.length);
}

async function copyTextToClipboard(text: string, btn: HTMLButtonElement): Promise<void> {
  const oldHTML = btn.innerHTML;
  const checkSVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
  try {
    await navigator.clipboard.writeText(text);
    btn.classList.add('copied');
    btn.innerHTML = checkSVG;
    setTimeout(() => {
      btn.classList.remove('copied');
      btn.innerHTML = oldHTML;
    }, 2000);
  } catch (err) {
    // Fallback
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    btn.classList.add('copied');
    btn.innerHTML = checkSVG;
    setTimeout(() => {
      btn.classList.remove('copied');
      btn.innerHTML = oldHTML;
    }, 2000);
  }
}

// ============================================================
// KaTeX Rendering & Tools
// ============================================================
let katexLoaded = false;
let katexLoadPromise: Promise<void> | null = null;

function loadKaTeX(): Promise<void> {
  if (katexLoaded) { return Promise.resolve(); }
  if (katexLoadPromise) { return katexLoadPromise; }

  katexLoadPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js';
    script.onload = () => {
      katexLoaded = true;
      resolve();
    };
    script.onerror = reject;
    document.head.appendChild(script);
  });

  return katexLoadPromise;
}

async function renderKaTeX(): Promise<void> {
  const mathElements = document.querySelectorAll('.katex-block, .katex-inline');
  if (mathElements.length === 0) { return; }

  await loadKaTeX();

  const katex = (window as any).katex;
  if (!katex) { return; }

  mathElements.forEach((el) => {
    const tex = el.getAttribute('data-katex');
    if (!tex) { return; }

    try {
      const isBlock = el.classList.contains('katex-block');
      
      // If block math, wrap it and add a copy LaTeX button
      if (isBlock && !el.parentElement?.classList.contains('katex-block-wrapper')) {
        const wrapper = document.createElement('div');
        wrapper.className = 'katex-block-wrapper';
        
        const copyBtn = document.createElement('button');
        copyBtn.className = 'katex-copy-btn';
        copyBtn.setAttribute('data-tooltip', 'Copy LaTeX');
        copyBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>';
        copyBtn.addEventListener('click', async () => {
          await copyTextToClipboard(tex, copyBtn);
        });

        el.parentNode?.insertBefore(wrapper, el);
        wrapper.appendChild(el);
        wrapper.appendChild(copyBtn);
      }

      katex.render(tex, el, {
        displayMode: isBlock,
        throwOnError: false,
        output: 'html',
      });
    } catch (e) {
      el.textContent = `Error rendering: ${tex}`;
      (el as HTMLElement).style.color = 'red';
    }
  });
}

// ============================================================
// Mermaid Rendering & Tools
// ============================================================
function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function downloadSvgAsPng(svgElement: SVGElement, filename: string): void {
  const svgString = new XMLSerializer().serializeToString(svgElement);
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);
  const img = new Image();

  const bbox = svgElement.getBoundingClientRect();
  const width = Math.max((bbox.width || 800) * 2, 800);
  const height = Math.max((bbox.height || 600) * 2, 600);

  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const mode = resolveMode(state.mode);
      ctx.fillStyle = mode === 'dark' ? '#1e1e1e' : '#ffffff';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      const pngUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = pngUrl;
      link.download = filename;
      link.click();
    }
    URL.revokeObjectURL(url);
  };
  img.src = url;
}

let mermaidInitialized = false;

function initMermaid(): void {
  if (mermaidInitialized) { return; }
  const mode = resolveMode(state.mode);
  mermaid.initialize({
    startOnLoad: false,
    theme: mode === 'dark' ? 'dark' : 'default',
    securityLevel: 'loose',
  });
  mermaidInitialized = true;
}

let mermaidCounter = 0;
let zoomModal: HTMLDivElement | null = null;
let zoomSvgContainer: HTMLDivElement | null = null;
let currentZoomEl: SVGElement | null = null;

// Zoom & Pan state
let scale = 1;
let panX = 0;
let panY = 0;
let isDragging = false;
let startX = 0;
let startY = 0;

function initZoomModal(): void {
  if (document.getElementById('mermaid-zoom-modal')) { return; }

  zoomModal = document.createElement('div');
  zoomModal.id = 'mermaid-zoom-modal';
  zoomModal.className = 'mermaid-zoom-modal';

  const header = document.createElement('div');
  header.className = 'mermaid-modal-header';

  const title = document.createElement('span');
  title.className = 'mermaid-modal-title';
  title.textContent = 'Diagram Viewer (Pan & Zoom)';
  header.appendChild(title);

  const controls = document.createElement('div');
  controls.className = 'mermaid-modal-controls';

  const zoomIn = document.createElement('button');
  zoomIn.className = 'mermaid-modal-btn';
  zoomIn.setAttribute('data-tooltip', 'Zoom In');
  zoomIn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>';
  zoomIn.addEventListener('click', () => adjustZoom(1.2));

  const zoomOut = document.createElement('button');
  zoomOut.className = 'mermaid-modal-btn';
  zoomOut.setAttribute('data-tooltip', 'Zoom Out');
  zoomOut.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line></svg>';
  zoomOut.addEventListener('click', () => adjustZoom(0.8));

  const reset = document.createElement('button');
  reset.className = 'mermaid-modal-btn';
  reset.setAttribute('data-tooltip', 'Reset Zoom');
  reset.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path></svg>';
  reset.addEventListener('click', resetZoom);

  const close = document.createElement('button');
  close.className = 'mermaid-modal-btn close-btn';
  close.setAttribute('data-tooltip', 'Close');
  close.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
  close.addEventListener('click', closeZoomModal);

  controls.appendChild(zoomIn);
  controls.appendChild(zoomOut);
  controls.appendChild(reset);
  controls.appendChild(close);
  header.appendChild(controls);
  zoomModal.appendChild(header);

  const body = document.createElement('div');
  body.className = 'mermaid-zoom-body';

  zoomSvgContainer = document.createElement('div');
  zoomSvgContainer.className = 'mermaid-zoom-svg-container';
  body.appendChild(zoomSvgContainer);
  zoomModal.appendChild(body);

  document.body.appendChild(zoomModal);

  // Setup pan events
  body.addEventListener('mousedown', (e) => {
    isDragging = true;
    startX = e.clientX - panX;
    startY = e.clientY - panY;
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) { return; }
    panX = e.clientX - startX;
    panY = e.clientY - startY;
    updateZoomTransform();
  });

  window.addEventListener('mouseup', () => {
    isDragging = false;
  });

  body.addEventListener('wheel', (e) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.1 : 0.9;
    adjustZoom(factor);
  }, { passive: false });

  // Escape key to close modal
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && zoomModal?.classList.contains('active')) {
      closeZoomModal();
    }
  });
}

function openZoomModal(svgNode: SVGElement): void {
  initZoomModal();
  if (!zoomModal || !zoomSvgContainer) { return; }

  zoomSvgContainer.innerHTML = '';
  // Clone the SVG node so we don't disrupt the document flow
  currentZoomEl = svgNode.cloneNode(true) as SVGElement;
  currentZoomEl.style.width = '100%';
  currentZoomEl.style.height = '100%';
  currentZoomEl.style.maxWidth = 'none';
  currentZoomEl.style.maxHeight = 'none';
  zoomSvgContainer.appendChild(currentZoomEl);

  zoomModal.classList.add('active');
  resetZoom();
}

function closeZoomModal(): void {
  zoomModal?.classList.remove('active');
}

function adjustZoom(factor: number): void {
  scale *= factor;
  scale = Math.max(0.1, Math.min(scale, 10)); // bounds
  updateZoomTransform();
}

function resetZoom(): void {
  scale = 1;
  panX = 0;
  panY = 0;
  updateZoomTransform();
}

function updateZoomTransform(): void {
  if (zoomSvgContainer) {
    zoomSvgContainer.style.transform = `translate(${panX}px, ${panY}px) scale(${scale})`;
  }
}

async function renderMermaid(force = false): Promise<void> {
  const mermaidElements = document.querySelectorAll('pre.mermaid');
  if (mermaidElements.length === 0) { return; }

  initMermaid();

  for (const el of Array.from(mermaidElements)) {
    const rawCode = el.getAttribute('data-raw-code') || el.textContent?.trim();
    if (!rawCode) { continue; }

    // Skip already rendered unless forced
    if (!force && el.getAttribute('data-rendered') === 'true') { continue; }

    // Save raw code for re-renders or copying
    el.setAttribute('data-raw-code', rawCode);

    const id = `mermaid-${mermaidCounter++}`;

    try {
      const { svg } = await mermaid.render(id, rawCode);
      el.setAttribute('data-rendered', 'true');

      let container = el.parentElement as HTMLElement | null;
      if (container && container.classList.contains('mermaid-container')) {
        container.innerHTML = svg;
      } else {
        el.innerHTML = svg;
        container = el as HTMLElement;
      }

      // Wrap the container and add a toolbar on hover
      let wrapper = container.parentElement;
      if (!wrapper?.classList.contains('mermaid-wrapper')) {
        wrapper = document.createElement('div');
        wrapper.className = 'mermaid-wrapper';
        container.parentNode?.insertBefore(wrapper, container);
        wrapper.appendChild(container);
      } else {
        const oldToolbar = wrapper.querySelector('.mermaid-toolbar');
        if (oldToolbar) { oldToolbar.remove(); }
      }

      // Create toolbar
      const toolbar = document.createElement('div');
      toolbar.className = 'mermaid-toolbar';

      // Copy source button
      const copyBtn = document.createElement('button');
      copyBtn.className = 'mermaid-tool-btn';
      copyBtn.setAttribute('data-tooltip', 'Copy Mermaid Source');
      copyBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>';
      copyBtn.addEventListener('click', async () => {
        await copyTextToClipboard(rawCode, copyBtn);
      });
      toolbar.appendChild(copyBtn);

      // Pan & Zoom button
      const zoomBtn = document.createElement('button');
      zoomBtn.className = 'mermaid-tool-btn';
      zoomBtn.setAttribute('data-tooltip', 'Zoom / Fullscreen');
      zoomBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>';
      zoomBtn.addEventListener('click', () => {
        const renderedSvg = container?.querySelector('svg');
        if (renderedSvg) {
          openZoomModal(renderedSvg as SVGElement);
        }
      });
      toolbar.appendChild(zoomBtn);

      // Download SVG button
      const downloadBtn = document.createElement('button');
      downloadBtn.className = 'mermaid-tool-btn';
      downloadBtn.setAttribute('data-tooltip', 'Download SVG');
      downloadBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>';
      downloadBtn.addEventListener('click', () => {
        const renderedSvg = container?.querySelector('svg');
        if (renderedSvg) {
          const svgString = new XMLSerializer().serializeToString(renderedSvg);
          const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
          const url = URL.createObjectURL(svgBlob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `diagram-${id}.svg`;
          link.click();
          URL.revokeObjectURL(url);
        }
      });
      toolbar.appendChild(downloadBtn);

      // Download PNG button
      const downloadPngBtn = document.createElement('button');
      downloadPngBtn.className = 'mermaid-tool-btn';
      downloadPngBtn.setAttribute('data-tooltip', 'Download PNG');
      downloadPngBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>';
      downloadPngBtn.addEventListener('click', () => {
        const renderedSvg = container?.querySelector('svg');
        if (renderedSvg) {
          downloadSvgAsPng(renderedSvg as SVGElement, `diagram-${id}.png`);
        }
      });
      toolbar.appendChild(downloadPngBtn);

      wrapper.appendChild(toolbar);
    } catch (e: any) {
      console.warn('Mermaid render error:', e);
      el.setAttribute('data-rendered', 'error');
      const container = el.parentElement;
      if (container) {
        container.innerHTML = `<div class="mermaid-error-box"><span class="error-title">⚠️ Mermaid Syntax Error</span><pre class="error-detail">${escapeHtml(e?.message || String(e))}</pre></div>`;
      }
    }
  }
}

// ============================================================
// Image Lightbox
// ============================================================
let lightboxModal: HTMLElement | null = null;
let lightboxImg: HTMLImageElement | null = null;

function initLightbox(): void {
  if (document.querySelector('.lightbox-modal')) { return; }

  lightboxModal = document.createElement('div');
  lightboxModal.className = 'lightbox-modal';
  lightboxModal.id = 'lightbox-modal';

  lightboxImg = document.createElement('img');
  lightboxImg.className = 'lightbox-img';
  lightboxModal.appendChild(lightboxImg);

  document.body.appendChild(lightboxModal);

  lightboxModal.addEventListener('click', () => {
    lightboxModal?.classList.remove('active');
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightboxModal?.classList.contains('active')) {
      lightboxModal.classList.remove('active');
    }
  });
}

function setupImageLightbox(): void {
  const images = document.querySelectorAll('#content img');
  images.forEach((img) => {
    // Avoid clicking inside the zoom modal SVG
    if (img.closest('.mermaid-zoom-modal')) { return; }
    img.addEventListener('click', () => {
      if (!lightboxImg || !lightboxModal) { return; }
      lightboxImg.src = (img as HTMLImageElement).src;
      lightboxImg.alt = (img as HTMLImageElement).alt || 'Image Preview';
      lightboxModal.classList.add('active');
    });
  });
}

// ============================================================
// Custom Styled Tooltips
// ============================================================
let tooltipEl: HTMLDivElement | null = null;

function initCustomTooltips(): void {
  if (tooltipEl) { return; }

  tooltipEl = document.createElement('div');
  tooltipEl.className = 'custom-tooltip';
  document.body.appendChild(tooltipEl);

  document.addEventListener('mouseover', (e) => {
    const target = (e.target as HTMLElement).closest('[data-tooltip]') as HTMLElement;
    if (!target || !tooltipEl) { return; }

    const text = target.getAttribute('data-tooltip');
    if (!text) { return; }

    tooltipEl.textContent = text;
    tooltipEl.classList.add('active');

    // Position tooltip
    const targetRect = target.getBoundingClientRect();
    const tooltipRect = tooltipEl.getBoundingClientRect();

    // Position centered above target
    let top = targetRect.top - tooltipRect.height - 8 + window.scrollY;
    let left = targetRect.left + (targetRect.width - tooltipRect.width) / 2 + window.scrollX;

    // Boundary checks
    if (top < window.scrollY) {
      // Show below target if not enough space above
      top = targetRect.bottom + 8 + window.scrollY;
    }
    if (left < window.scrollX) {
      left = window.scrollX + 4;
    } else if (left + tooltipRect.width > window.scrollX + window.innerWidth) {
      left = window.scrollX + window.innerWidth - tooltipRect.width - 4;
    }

    tooltipEl.style.top = `${top}px`;
    tooltipEl.style.left = `${left}px`;
  });

  document.addEventListener('mouseout', (e) => {
    const target = (e.target as HTMLElement).closest('[data-tooltip]');
    if (target && tooltipEl) {
      tooltipEl.classList.remove('active');
    }
  });
}

// ============================================================
// Start
// ============================================================
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}


