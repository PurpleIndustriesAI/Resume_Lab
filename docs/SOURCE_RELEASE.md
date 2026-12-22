# Resume Lab 0.4.4 source distribution

Model attribution: Astra 6.2 source boundary and release handoff.

The supported shareable artifact is a source ZIP for the browser workspace and CLI. It includes only approved repository files, the MIT license and fictional fixtures. It is not an EXE, mobile app, browser extension, hosted service, or attestation that an installer was signed. The optional Rust crate stays source only and is not required.

## Run and verify

1. Extract the source ZIP to a new directory. Use a currently patched Node.js LTS version at least 22. No package install is required.
2. Run `npm test` and `npm run audit:pii`. For an independent audit use `node scripts/build-security-docs.mjs --check` and `node scripts/verify-source-loopback.mjs`.
3. Run `npm start` from the app root. In a browser open [Resume Lab on loopback](http://127.0.0.1:8787/). Load the fictional example first. Stop the process when finished. Do not bind it to a public interface.
4. See [current evidence](../VERIFICATION.md), the [public patch notes](RELEASE-NOTES.html) and the [Qwen 4 35B guide](SOURCE_SECURITY.md). For optional browser acceptance, set `CHROMIUM_PATH` to your approved installed Chromium based browser, use an interpreter with Playwright already installed, and run `python scripts/browser-test.py` with port 8787 free. The test does not record or use a desktop session or download a browser.

## Build from an exact source revision

With Python 3.11 or newer and Git available, check out the reviewed commit with no local changes and run:

```sh
python scripts/build-source-release.py <exact-review-sha> ../resume_lab_release_output
```

Use a new empty output directory. The builder performs two Git archives and compares bytes. It checks archive members, checksum manifest coverage, common secret and personal data patterns, and the diagram file type and metadata. Keep the exact commit and tree from `PROVENANCE.json`. `SHA256SUMS.txt` is an integrity check, not a software signature. On Windows, compare the zip SHA256 with `Get-FileHash -Algorithm SHA256`; on Linux or macOS use `sha256sum -c SHA256SUMS.txt` or `shasum -a 256 -c SHA256SUMS.txt`.

Before sharing, independently compare every archive path, ordinary file mode, size and digest against the reviewed tree. Run the [source release privacy gate](RELEASE_PRIVACY_GATE.md) on a clean extracted copy. After unpacking on the release host, independently scan all contents before sharing. Use no private files, applicant records, screenshots, exports, model outputs, cloud credentials or downloaded binaries. The browser source is shared; the exported résumé remains yours. This package includes no Node runtime or test tooling.

## Supported evidence and limits

The JavaScript browser/CLI source uses no npm dependencies. Optional Rust is a separate zero dependency crate. Node, Chromium and Playwright are operator supplied and outside the archive. See [Node security releases](https://nodejs.org/en/blog/vulnerability/december-2026-security-releases) and [supported Node versions](https://nodejs.org/en/about/previous-releases) before use. Do not treat an application unit test as a browser security scan.

| Target | Evidence for this source privacy review |
| --- | --- |
| Linux x64 | Local Node tests and archive integrity verified against the reviewed tree. |
| Windows x64 | Existing earlier fictional browser evidence is in the [verification log](../VERIFICATION.md#source-security-review); rerun the revised source before distribution. |
| macOS Intel and Apple Silicon, Windows ARM64 and Linux ARM64 | Portable source can be reviewed with supported Node; exact platform runs remain pending. |
| Android, iOS and iPadOS | Native packaging and acceptance remain separate work. |

Run the operator supplied browser on the intended architecture before claiming interactive acceptance. Use canonical owner release provenance and a separately verified signature for any signed distributable. No native installer, signing key, publisher signature, credential access, hosted application, employer ATS validation or job submission is included. Publication and deployment require their own receipts.
