# Windows preview preflight

Before promoting a Windows preview after beta.100, qualify signed plugin bundles against the candidate host and publish reviewed compatibility mappings through the existing private publisher. Preserve the previous Windows preview in the newest-first catalogue.

Run the following on a trusted operator host with the candidate catalogue and approval. Pipe a fresh JSON array of all plugin release documents from the private registry into the script. Never commit or log that input.

    node scripts/check-plugin-continuity.mjs

Commit only its JSON output as `release-evidence/<version>-plugin-continuity.json` with the release review. Regenerate after any approval or mapping change. Reviewers should compare the digest with a fresh run before promotion. The public workflow validates the reviewed evidence and approval binding offline. It cannot query the private registry. The check does not update devices, approve new hosts or replace package verification.
