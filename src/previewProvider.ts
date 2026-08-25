import * as vscode from "vscode";
import { MarkdownEngine } from "./markdownEngine";

/**
 * Manages the Markdown Preview Pro Max webview view.
 * Handles view lifecycle, message passing, and content updates.
 */
export class MarkdownPreviewProvider implements vscode.WebviewViewProvider {
  public static readonly viewType = "markdownPreviewProMax.previewView";
  public static currentProvider: MarkdownPreviewProvider | undefined;

  private view?: vscode.WebviewView;
  private readonly engine: MarkdownEngine;
  private updateTimeout: NodeJS.Timeout | undefined;

  constructor(private readonly extensionUri: vscode.Uri) {
    this.engine = new MarkdownEngine();
  }

  /**
   * Resolves the WebviewView and sets up initial HTML/listeners.
   */
  public resolveWebviewView(
    webviewView: vscode.WebviewView,
    _context: vscode.WebviewViewResolveContext,
    _token: vscode.CancellationToken,
  ): void | Thenable<void> {
    this.view = webviewView;
    MarkdownPreviewProvider.currentProvider = this;

    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [
        vscode.Uri.joinPath(this.extensionUri, "dist"),
        vscode.Uri.joinPath(this.extensionUri, "media"),
      ],
    };

    webviewView.webview.html = this.getHtmlForWebview(webviewView.webview);

    // Listen for messages from the webview
    webviewView.webview.onDidReceiveMessage((message) => {
      switch (message.type) {
        case "themeChange":
          // Persist theme settings
          const config = vscode.workspace.getConfiguration(
            "markdownPreviewProMax",
          );
          if (message.seedColor) {
            config.update(
              "theme.seedColor",
              message.seedColor,
              vscode.ConfigurationTarget.Global,
            );
          }
          if (message.mode) {
            config.update(
              "theme.mode",
              message.mode,
              vscode.ConfigurationTarget.Global,
            );
          }
          break;
      }
    });

    // Listen for visibility changes (view becomes visible/hidden)
    webviewView.onDidChangeVisibility(() => {
      if (webviewView.visible) {
        this.updateContent();
      }
    });

    // Handle view disposal
    webviewView.onDidDispose(() => {
      this.view = undefined;
      if (MarkdownPreviewProvider.currentProvider === this) {
        MarkdownPreviewProvider.currentProvider = undefined;
      }
    });

    // Initial content update
    this.updateContent();
  }

  /**
   * Update the preview content from the active editor.
   * Debounced to avoid excessive updates on rapid typing.
   */
  public updateContent(): void {
    if (!this.view) {
      return;
    }

    if (this.updateTimeout) {
      clearTimeout(this.updateTimeout);
    }

    this.updateTimeout = setTimeout(() => {
      const editor = vscode.window.activeTextEditor;
      if (!editor || editor.document.languageId !== "markdown") {
        return;
      }

      const markdown = editor.document.getText();
      const docUri = editor.document.uri;
      const docDir = vscode.Uri.joinPath(docUri, "..");

      const workspaceFolders = vscode.workspace.workspaceFolders;
      const roots = [
        vscode.Uri.joinPath(this.extensionUri, "dist"),
        vscode.Uri.joinPath(this.extensionUri, "media"),
        docDir,
      ];
      if (workspaceFolders) {
        workspaceFolders.forEach((folder) => {
          roots.push(folder.uri);
        });
      }

      // Dynamically add the markdown document's folder to localResourceRoots
      this.view!.webview.options = {
        enableScripts: true,
        localResourceRoots: roots,
      };

      const resolveLink = (link: string): string => {
        if (/^(https?|data):/i.test(link)) {
          return link;
        }
        try {
          // Resolve relative path against docDir
          const fileUri = vscode.Uri.joinPath(docDir, link);
          return this.view!.webview.asWebviewUri(fileUri).toString();
        } catch {
          return link;
        }
      };

      const html = this.engine.render(markdown, { resolveLink });
      const fileName = editor.document.fileName;

      // Get theme config
      const config = vscode.workspace.getConfiguration("markdownPreviewProMax");
      const seedColor = config.get<string>("theme.seedColor", "#4A90D9");
      const mode = config.get<string>("theme.mode", "auto");

      this.view?.webview.postMessage({
        type: "update",
        html,
        fileName,
        theme: { seedColor, mode },
      });

      // Update view title
      const baseName = fileName.split("/").pop() || "Preview";
      if (this.view) {
        this.view.title = `Preview: ${baseName}`;
      }
    }, 300);
  }

  /**
   * Send theme configuration to webview.
   */
  public updateTheme(): void {
    if (!this.view) {
      return;
    }

    const config = vscode.workspace.getConfiguration("markdownPreviewProMax");
    const seedColor = config.get<string>("theme.seedColor", "#4A90D9");
    const mode = config.get<string>("theme.mode", "auto");

    this.view.webview.postMessage({
      type: "themeUpdate",
      theme: { seedColor, mode },
    });
  }

  /**
   * Generate the webview HTML with CSP, scripts, and styles.
   */
  private getHtmlForWebview(webview: vscode.Webview): string {
    // URIs for bundled assets
    const scriptUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this.extensionUri, "dist", "webview.js"),
    );

    // Generate nonce for CSP
    const nonce = getNonce();

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="
    default-src 'none';
    img-src ${webview.cspSource} https: data:;
    script-src 'nonce-${nonce}' https://cdn.jsdelivr.net;
    style-src ${webview.cspSource} 'unsafe-inline' https://cdn.jsdelivr.net;
    font-src ${webview.cspSource} https://cdn.jsdelivr.net;
  ">
  <title>Markdown Preview Pro Max</title>
</head>
<body>
  <div id="toolbar"></div>
  <div id="content">
    <div class="loading">
      <p>Open a Markdown file to see the preview</p>
    </div>
  </div>
  <script nonce="${nonce}" src="${scriptUri}"></script>
</body>
</html>`;
  }
}

function getNonce(): string {
  let text = "";
  const possible =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  for (let i = 0; i < 32; i++) {
    text += possible.charAt(Math.floor(Math.random() * possible.length));
  }
  return text;
}
