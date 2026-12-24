# KGL

KGL turns plain text into diagrams. You write short sentences in a `.kgl` file, and the diagram appears next to them.

This repository holds the KGL tools you can download and use: the VS Code extension, the command line, examples and the Claude Code plugin. The KGL compiler itself is not open source.

```
Customer uses Web App.
Web App reads from Orders Database.
```

![KGL in VS Code](https://voyaxs.com/kgl/demo-poster.jpg)

## See it

Each example in [examples](examples/) has its drawing next to it, so you can look before you install anything.

[![C4 containers of an online shop](images/c4-shop.png)](examples/c4/shop.kgl)

[![UML sequence of a checkout](images/uml-sequence-checkout.png)](examples/uml/sequence-checkout.kgl)

[![ArchiMate capability map of an insurance company](images/archimate-insurance-overview.png)](examples/archimate-insurance/views/capability-map.kgl)

C4, UML sequence and ArchiMate, drawn from `shop.kgl`, `sequence-checkout.kgl` and `capability-map.kgl`. See the [gallery](examples/README.md#gallery) for the rest.

**KGL is free**: no account, no key, no end date, and you may use it at work. It makes no network call, and your files never leave your computer.

KGL draws C4, UML (class, sequence, activity, state, use case, component, package, deployment), ArchiMate and EventStorming diagrams, and feature specs with Given/When/Then scenarios.

## Install

**VS Code, VSCodium or Cursor**

- From the [Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=voyaxs-lab.kgl-vscode) or [Open VSX](https://open-vsx.org/extension/voyaxs-lab/kgl-vscode): search for **KGL** in the Extensions view.
- Or download `kgl-vscode-<version>.vsix` from [Releases](https://github.com/voyaxs-lab/kgl-tools/releases) or [voyaxs.com/kgl/download](https://voyaxs.com/kgl/download/), then in the Extensions view choose `...` > **Install from VSIX…**, or run:

  ```bash
  code --install-extension kgl-vscode-0.2.4.vsix
  ```

The extension carries everything it needs; there is nothing else to install.

**Coming from an earlier KGL?** Versions up to 0.2.0 were published as `naur.kgl-vscode`. When both are installed, the new one asks to remove the earlier one, with one click. If you have 0.2.1 or later, install the new file or take the Marketplace update: it replaces the old one in place.

**The `kgl` command line**, for the terminal, CI and AI agents: download the archive for your platform from [Releases](https://github.com/voyaxs-lab/kgl-tools/releases) (Linux x64 and ARM64, macOS Intel and Apple Silicon, Windows x64), unpack it and put `kgl` on your `PATH`. The archive holds `kgl`, `kgl-lsp` and `kgl-codemap`; `kgl codemap` runs `kgl-codemap`, so keep them together.

```bash
kgl check model.kgl     # report errors and warnings
kgl say model.kgl       # read back what KGL understood
kgl --help              # every command
```

Check a download against `SHA256SUMS` in the same release: `sha256sum -c --ignore-missing SHA256SUMS` (on macOS `shasum -a 256 -c --ignore-missing SHA256SUMS`).

**macOS says it cannot verify the developer.** The programs are not signed with an Apple developer certificate yet. After a download with a browser, check the archive as above, unpack it, then remove the "downloaded" mark from the unpacked folder:

```bash
xattr -dr com.apple.quarantine kgl-<version>-darwin-<arm64 or x64>
```

The command changes no file. A matching checksum shows that the file is byte for byte the one listed in the release; it does not show more than that. The `kgl` that the Claude Code plugin downloads has no mark.

## Use KGL with Claude Code

The KGL plugin lets Claude Code turn a description of your system into checked KGL and diagrams.

```
/plugin marketplace add voyaxs-lab/kgl-tools
/plugin install kgl@voyaxs
```

On first use the plugin downloads the `kgl` program from this repository's releases, checks it with `SHA256SUMS`, and shows its licence. See [claude-plugin/README.md](claude-plugin/README.md).

## Getting started

1. Open a folder and create a file that ends in `.kgl`.
2. Write a few sentences, like the ones at the top of this page.
3. Press the preview button in the editor title bar (or `Ctrl+K V`, `Cmd+K V` on macOS).

The [examples](examples/) folder has models to open and change: C4, UML, ArchiMate (a whole insurance company), EventStorming, a feature spec and more.

## Report a problem

Open an [issue](https://github.com/voyaxs-lab/kgl-tools/issues) with your KGL and editor versions and a small `.kgl` file that shows the problem. For a security problem, write to contact@voyaxs.com instead (see [SECURITY.md](SECURITY.md)). To suggest a change or send code, read [CONTRIBUTING.md](CONTRIBUTING.md) first.

## Licence and privacy

KGL is shared as built files under the [KGL Freeware License](LICENSE.md): free for personal and commercial use. Each program archive carries its own `THIRD-PARTY-NOTICES.txt` for the open-source parts it contains; [THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt) here is for the VS Code extension. KGL collects nothing; see the [privacy page](https://voyaxs.com/kgl/privacy).

This repository holds releases, examples and issues. It has no source code.

## Licences

| What | Licence |
|---|---|
| The programs in the release downloads: the VS Code extension (`.vsix`), `kgl`, `kgl-lsp` and `kgl-codemap` | [KGL Freeware License 1.0](LICENSE.md), licensor VO MINH TAM, trading as Voyaxs |
| Third-party parts inside those programs | Their own licences, listed in the `THIRD-PARTY-NOTICES.txt` of each program archive; for the VS Code extension, in [THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt) |
| [`examples/`](examples/) | [MIT No Attribution (MIT-0)](examples/LICENSE) |
| [claude-plugin/](claude-plugin/) | [Apache License 2.0](claude-plugin/LICENSE), licensor VO MINH TAM, trading as Voyaxs. The `kgl` program it downloads stays under the KGL Freeware License |

Each folder that has its own licence will carry its own `LICENSE` file, and this table names them.

More at [voyaxs.com/kgl](https://voyaxs.com/kgl/).
