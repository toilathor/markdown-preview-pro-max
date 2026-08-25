# Changelog

All notable changes to the **Markdown Preview Pro Max** extension will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-08-25

### Added
- Initial release of **Markdown Preview Pro Max**.
- **Dynamic Theme System**: Automatically generate cohesive light/dark UI palettes from a single seed color.
- Toolbar theme presets (Blue, Green, Purple, Orange, Rose) and a custom Color Picker in the preview panel.
- VS Code settings configuration (`markdownPreviewProMax.theme.seedColor` and `markdownPreviewProMax.theme.mode`).
- VS Code keybindings for opening preview (`Ctrl+Shift+V`, `Cmd+Shift+V`, `Ctrl+Alt+P`, `Cmd+Alt+P`, `Ctrl+K V`, `Cmd+K V`).
- **Interactive JSON Viewer**: Auto-detect JSON code blocks and provide a Tree Explorer tab to search, highlight, and expand/collapse JSON keys and values.
- **Mermaid Diagrams Toolbar & Fullscreen Zoom**: Hover action overlays for Mermaid diagrams (Copy Source, Download SVG, Fullscreen Zoom modal with mouse wheel and drag-and-drop panning).
- **KaTeX Math Support**: Inline (`$...$`) and block (`$$...$$`) LaTeX equation rendering with a copy equation button.
- **GitHub-style Alerts**: Visual boxes for `[!NOTE]`, `[!TIP]`, `[!WARNING]`, `[!IMPORTANT]`, and `[!CAUTION]`.
- **Image Lightbox**: Click preview images to open them in a beautiful fullscreen modal viewer.
- **Preview Zoom Controls**: Scale preview pane text and assets using `➕`, `➖`, and `🔄` (Reset) toolbar buttons.
- **Custom Tooltips**: Styled, animated, dark-themed tooltips for all toolbar buttons.
- **Local Image Path Auto-Resolution**: Fixed local image loading issues by dynamically resolving relative paths and registering local resource roots.
- Copy code block utility button to copy code blocks with one click.
- Additional Markdown parser enhancements: Task Lists, Emoji shortcuts (`:smile:`), Footnotes, and heading Anchor links.
- Syntax highlighting for 190+ programming languages via `highlight.js`.
- Responsive layout with standard Markdown styling.
