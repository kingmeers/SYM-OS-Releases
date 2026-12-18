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

[Beta.97](https://github.com/kingmeers/SYM-OS-Releases/releases/tag/v0.5.0-beta.97) fixes actual native recording Pass mapping, the packaged history dependency, and first-sign-in readiness. It includes the Sym16.3 features shipped in beta95. All four platform packages passed native qualification; both Macs are signed/notarized, and Windows remains unsigned preview software. Installed Windows97 verified automatically captured history after tab closure. The coordinated production raw6MiB Outlook round trip passed; broader provider and customer acceptance remain separate. See the [verification report](https://downloads.sym.so/releases/0.5.0-beta.97/RELEASE-VERIFICATION.md).

[Beta.95](https://github.com/kingmeers/SYM-OS-Releases/releases/tag/v0.5.0-beta.95) contains the Companion portion of Sym16.3: raw file transport, scoped download references, fair recording scheduling and recording-history access, plugin lifecycle, approval assets, setup diagnostics and browser-input fixes. It requires the coordinated backend raw-file routes before promotion. All three platform policy checks and the separate Linux package workflow passed; the merged tree matches the corrected source. Both final Mac DMGs passed signed/notarized native acceptance, Windows passed packaged UI qualification, and both Linux packages passed isolated native fixtures. These checks do not establish customer installations or provider acceptance. Mac binaries declare a minimum of macOS 13; Computer Capture and Control require macOS 14 or later. Windows remains unsigned preview software.

The exact 30-asset inventory, updater feeds and signed helper manifests are recorded in the beta95 approval and evidence files. Archive publication and first-party channel promotion require separate verified receipts; no customer permission change is implied. See the [verification report](https://downloads.sym.so/releases/0.5.0-beta.95/RELEASE-VERIFICATION.md) and [checksums](https://downloads.sym.so/releases/0.5.0-beta.95/SHA256SUMS-FIRST-PARTY.txt).

Previous desktop preview: [beta.93](https://github.com/kingmeers/SYM-OS-Releases/releases/tag/v0.5.0-beta.93), for Windows x64, Linux x64 (Debian and AppImage), Intel Mac and Apple Silicon. It reduces idle presentation traffic while retaining silent Pass revocation reconciliation, including hidden windows and account switches. Native device inventory avoids probing historical computers; selected-device settings still load fresh.

All four platform packages passed their native nine-stage desktop suites, lifecycle/security regressions and exact installer payload checks. Both Mac architectures are signed and notarized. Windows remains unsigned preview software. Own Mac installation preserved the account and passed read-only Chrome, approvals and plugin acceptance. Other platform suites use isolated synthetic state; these checks do not claim real-account installation or acceptance on every customer machine.

All 30 release assets were independently downloaded and SHA-256 verified. See the [verification report](https://downloads.sym.so/releases/0.5.0-beta.93/RELEASE-VERIFICATION.md), [checksums](https://downloads.sym.so/releases/0.5.0-beta.93/SHA256SUMS-FIRST-PARTY.txt) and [scoped native evidence](release-evidence/0.5.0-beta.93-final-platforms.json). Installed privileged helpers remain unchanged. Cached off baselines and 325 unchanged helper/Chrome dependency files are explicit; packaged beta93 helper payloads have native policy checks and signed manifests. Candidate-helper installation and customer-wide acceptance are not claimed. Final promotion preserves frozen asset and approval bytes, verifies every published evidence digest, and uses the existing atomic preview-pointer controls.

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
