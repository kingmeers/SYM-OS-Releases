# SYM-OS Releases

Public distribution repository for SYM's Windows, Linux and macOS desktop installers.

**This repository does not contain application source code.** Installer binaries belong in [GitHub Releases](https://github.com/kingmeers/SYM-OS-Releases/releases), not Git history or Git LFS. Version metadata, checksums and release notes may be tracked here.

## Platforms

- Windows x64
- Linux x64
- macOS Apple Silicon (arm64)
- macOS Intel (x64)

Each platform has its own tested and recommended version. A release for one platform must not imply availability or acceptance on the others.

## Release contents

Each published release should include:

- Versioned, architecture-labelled installers.
- `SHA256SUMS.txt` covering the exact uploaded files.
- Release notes describing changes, supported platforms and known limitations.
- Explicit preview/stable status and macOS signing/notarization status.

Keep published versions and asset bytes immutable. Publish corrections under a new version. Mark unverified or unsigned builds clearly; building an installer is not proof of on-device acceptance or Apple notarization.

## Download policy

Serve reviewed installers through the first-party download service backed by R2; GitHub Releases remains the immutable source archive. Installer traffic must not pass through the application server or a metered VPS.

Do not store credentials, signing keys, customer data, diagnostic reports or private source in this repository. Build automation and its billing are separate from release-download hosting.

## Automatic first-party delivery

Published, reviewed preview releases are delivered to **https://downloads.sym.so/** by `.github/workflows/publish-downloads.yml`. Catalog/approval pushes and release publication trigger it; manual dispatch and periodic reconciliation cover missed events (including GitHub-token-created releases).

For each selected version, commit its finalized `release-approvals/<version>.json`, alias map and exact-byte native evidence under `release-evidence/` alongside the catalog update. The workflow checks out an immutable reviewed publisher, verifies source inventory and full hashes, copies only approved assets to R2, verifies first-party GET/HEAD/range/resume bytes, then atomically changes the preview pointer. Missing approval, draft releases, changed bytes and incomplete platforms fail closed. Repeat runs are no-ops. A Windows-only promotion preserves other platform selections.

The workflow uses a read-only publisher deploy key and bucket-scoped R2 credentials in the main/tag-restricted `sym-publisher-preview` environment. It does not promote stable releases, enable unfinished Computer Control, change DNS, or change installed updater feeds. Original GitHub assets and historical download URLs are retained.

## Preview releases

Current desktop preview: [beta.86](https://github.com/kingmeers/SYM-OS-Releases/releases/tag/v0.5.0-beta.86), for Windows x64, Linux x64 (Debian and AppImage), Intel Mac and Apple Silicon. This coordinated update reports the actual privileged-helper runtime and corrects Linux package permissions. All four owned helpers report matching beta.86 through Doghouse108, with configuration and journals preserved and God mode restored off. Five installed package UI suites passed 50 fixture states each; all four owned installations passed version/readiness checks. Both Macs are signed and notarized, with native Apple Silicon runtime verified. Windows remains unsigned preview software.

Linux, Windows and Intel Quick-window harnesses passed. Apple Silicon beta.86 native focus/blur was not repeated on the locked desktop. Six unchanged Quick modules and older beta.84 evidence are recorded separately, not as a fresh full pass. Physical global shortcuts, native notification-click/password acceptance, customer acceptance and other open 16.1 tasks remain separate. The independently versioned Chrome extension0.1.41 is not included in these Companion packages.

All 23 GitHub assets were independently downloaded and hash-verified before publication, with immutable IDs and hashes checked again against the published release. See the [verification report](https://github.com/kingmeers/SYM-OS-Releases/releases/download/v0.5.0-beta.86/RELEASE-VERIFICATION.md) and [checksums](https://github.com/kingmeers/SYM-OS-Releases/releases/download/v0.5.0-beta.86/SHA256SUMS-FIRST-PARTY.txt). Catalogue selection does not establish automatic-feed availability; the publisher verifies exact bytes before atomic promotion. AI chat remains hidden.

[v0.5.0-beta.34](https://github.com/kingmeers/SYM-OS-Releases/releases/tag/v0.5.0-beta.34) adds task-linked handoffs and guarded chat-title updates through the Sym Collaboration API. That release included Linux x64 (AppImage and Debian), Windows x64 (unsigned), and signed, notarized installers for Intel and Apple Silicon Macs.

The packaged app was exercised on each platform with synthetic sessions. Checks covered handoff permission, the 250-character limit, and preserving a title someone edited after preview. See the [verification notes](https://downloads.sym.so/releases/0.5.0-beta.34/RELEASE-VERIFICATION.md) and [package checksums](https://downloads.sym.so/releases/0.5.0-beta.34/SHA256SUMS-FIRST-PARTY.txt).

The [previous beta.33 release](https://github.com/kingmeers/SYM-OS-Releases/releases/tag/v0.5.0-beta.33) addressed plugin enablement and detection of Codex bundled with ChatGPT on macOS.

### Historical v0.5.0-beta.11 release

**[v0.5.0-beta.11 — v17 browser bookmarks](https://github.com/kingmeers/SYM-OS-Releases/releases/tag/v0.5.0-beta.11)** was released for Linux, both Mac architectures and Windows. This supplies the companion transport required by Chrome extension v0.1.17 and preserves the shipped embedded-networking fixes. No second networking installation/login is needed.

| Platform | Download |
| --- | --- |
| Windows x64 — unsigned preview | [Download](https://github.com/kingmeers/SYM-OS-Releases/releases/download/v0.5.0-beta.11/Sym-Setup-0.5.0-beta.11-windows-x64.exe) |
| macOS Intel — signed/notarized | [Download](https://github.com/kingmeers/SYM-OS-Releases/releases/download/v0.5.0-beta.11/Sym-0.5.0-beta.11-mac-x64.dmg) |
| macOS Apple Silicon — signed/notarized | [Download](https://github.com/kingmeers/SYM-OS-Releases/releases/download/v0.5.0-beta.11/Sym-0.5.0-beta.11-mac-arm64.dmg) |
| Linux x64 AppImage | [Download](https://github.com/kingmeers/SYM-OS-Releases/releases/download/v0.5.0-beta.11/Sym-0.5.0-beta.11-linux-x64.AppImage) |
| Linux x64 Debian package | [Download](https://github.com/kingmeers/SYM-OS-Releases/releases/download/v0.5.0-beta.11/Sym-0.5.0-beta.11-linux-x64.deb) |

Final native package checks passed, including installed/mounted bookmark checks across all four platform/architecture targets. Both Mac apps are Developer ID signed, notarized and stapled; their exact final DMGs passed architecture-matched native acceptance. Windows remains an unsigned preview: normal SmartScreen/OS prompts may occur. Linux acceptance was Ubuntu/X11, not every desktop/distribution.

All public installers and supporting assets were independently downloaded anonymously and SHA-256 verified. [Checksums](https://github.com/kingmeers/SYM-OS-Releases/releases/download/v0.5.0-beta.11/SHA256SUMS.txt) · [Verification report](https://github.com/kingmeers/SYM-OS-Releases/releases/download/v0.5.0-beta.11/RELEASE-VERIFICATION.md).

Fully quit the existing app, including its tray/menu-bar process, before installing the matching update over it. Keep the v17 Chrome extension and existing Passes; do not reset application data. Ordinary OS/Keychain consent may still be required. Publishing these downloads does not upgrade or qualify an existing recipient machine. Unfinished native Computer Pass Control and automatic-update feeds are not promoted.

See `releases.json` for machine-readable platform status and checksums. Older releases remain available for rollback.

Current releases use the reviewed automatic delivery workflow described above. Historical release notes may describe older manual rollout contracts; they do not override the current catalog and verified channel pointer.

## Beta88 immutable asset bootstrap

`publish-immutable-assets.yml` is a manual, protected operation that publishes only the reviewed beta88 immutable assets. It uses the existing self-hosted queue and publisher deploy key, pins publisher `8b1d1d2dfed0ffedecab74daacf86feaafd708ca`, and requires an exact approval commit in main's history. Dry-run defaults on.

The fixed `release-approvals/0.5.0-beta.88-immutable-assets.json` and its hash-bound scope record authorize native GUI-qualified installer bytes. The native evidence explicitly records the four installed beta87 helper baselines and unchanged helper source; it does not claim beta88 helper acceptance. Beta88 must remain absent from `releases.json` for this operation. The workflow has no promotion or catalogue-write operation.

After canonical immutable assets exist, the supported typed helper update can fetch them. All four actual beta88 helper reports, applied revisions, God mode OFF, and exact asset provenance must pass the separate final promotion gate before a reviewed catalogue update or channel promotion. Immutable bootstrap evidence is preserved unchanged; final acceptance is recorded separately. Existing publish-only and normal promotion workflows retain their original requirements.
