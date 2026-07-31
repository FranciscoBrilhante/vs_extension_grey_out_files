import * as vscode from 'vscode';
import globToRegExp from 'glob-to-regexp';

class GreyDecorationProvider implements vscode.FileDecorationProvider {
    private emitter = new vscode.EventEmitter<vscode.Uri | vscode.Uri[] | undefined>();

    readonly onDidChangeFileDecorations = this.emitter.event;

    refresh() {
        this.emitter.fire(undefined);
    }

    provideFileDecoration(uri: vscode.Uri): vscode.ProviderResult<vscode.FileDecoration> {
        const config = vscode.workspace.getConfiguration('greyFiles');

        const patterns = config.get<string[]>('patterns', []);

        const path = uri.fsPath.replace(/\\/g, '/');

        for (const pattern of patterns) {
            const regex = globToRegExp(pattern, {
                extended: true,
                globstar: true,
            });

            if (regex.test(path)) {
                return {
                    color: new vscode.ThemeColor('disabledForeground'),
                };
            }
        }

        return;
    }
}

export function activate(context: vscode.ExtensionContext) {
    const provider = new GreyDecorationProvider();

    context.subscriptions.push(vscode.window.registerFileDecorationProvider(provider));

    context.subscriptions.push(
        vscode.workspace.onDidChangeConfiguration((e) => {
            if (e.affectsConfiguration('greyFiles.patterns')) {
                provider.refresh();
            }
        })
    );
}

export function deactivate() {}
