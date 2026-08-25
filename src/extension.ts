import * as vscode from "vscode";
import { MarkdownPreviewProvider } from "./previewProvider";

/**
 * Extension activation - registers commands, event listeners.
 */
export function activate(context: vscode.ExtensionContext) {
  const provider = new MarkdownPreviewProvider(context.extensionUri);

  // Register the view provider
  const viewDisposable = vscode.window.registerWebviewViewProvider(
    MarkdownPreviewProvider.viewType,
    provider,
    {
      webviewOptions: {
        retainContextWhenHidden: true,
      },
    },
  );

  // Register the Open Preview command
  const openPreviewCommand = vscode.commands.registerCommand(
    "markdownPreviewProMax.openPreview",
    () => {
      vscode.commands.executeCommand("markdownPreviewProMax.previewView.focus");
    },
  );

  // Auto-open the preview view container on first activation (right after install)
  const hasOpenedBeforeKey = "hasOpenedBefore";
  const hasOpenedBefore = context.globalState.get<boolean>(
    hasOpenedBeforeKey,
    false,
  );
  if (!hasOpenedBefore) {
    vscode.commands.executeCommand("markdownPreviewProMax.previewView.focus");
    context.globalState.update(hasOpenedBeforeKey, true);
  }

  // Auto-open preview when a markdown file is opened or becomes active
  const editorChangeDisposable = vscode.window.onDidChangeActiveTextEditor(
    (editor) => {
      if (editor && editor.document.languageId === "markdown") {
        if (MarkdownPreviewProvider.currentProvider) {
          MarkdownPreviewProvider.currentProvider.updateContent();
        }
      }
    },
  );

  // Listen for document content changes (live preview)
  const documentChangeDisposable = vscode.workspace.onDidChangeTextDocument(
    (event) => {
      if (
        event.document.languageId === "markdown" &&
        MarkdownPreviewProvider.currentProvider
      ) {
        MarkdownPreviewProvider.currentProvider.updateContent();
      }
    },
  );

  // Listen for configuration changes (theme settings)
  const configChangeDisposable = vscode.workspace.onDidChangeConfiguration(
    (event) => {
      if (
        event.affectsConfiguration("markdownPreviewProMax.theme") &&
        MarkdownPreviewProvider.currentProvider
      ) {
        MarkdownPreviewProvider.currentProvider.updateTheme();
      }
    },
  );

  context.subscriptions.push(
    viewDisposable,
    openPreviewCommand,
    editorChangeDisposable,
    documentChangeDisposable,
    configChangeDisposable,
  );

  // Trigger update if current active editor is a markdown file
  const activeEditor = vscode.window.activeTextEditor;
  if (activeEditor && activeEditor.document.languageId === "markdown") {
    if (MarkdownPreviewProvider.currentProvider) {
      MarkdownPreviewProvider.currentProvider.updateContent();
    }
  }
}

export function deactivate() {
  // Cleanup if needed
}
