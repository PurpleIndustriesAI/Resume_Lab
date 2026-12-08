# Git Rules

This repository follows the Git Rules of its owner. The full rules are in the private Git_Rules repository. If this summary and the Git_Rules repository differ, follow the Git_Rules repository.

## Summary

1. Do not push personal data or secrets. Scan each change before each push.
2. Use generic placeholders and generic paths. Do not write the make, the model or the firmware version of security relevant hardware or software.
3. Each commit has one contributor: the owner. Do not add co-author lines. Do not rewrite history or force push without approval from the owner.
4. Start each commit subject with an imperative verb. Keep the subject to 72 characters or less. In the body, say what changed and why.
5. Start each word in a name with a capital letter. Use an underscore only where a space is not permitted. Do not use hyphens in new names.
6. Use semantic versions (MAJOR.MINOR.PATCH). Tag each release. Name each fix branch for what it fixes. Keep a change log.
7. Write in ASD-STE100 Simplified Technical English. Do not use em dashes or emojis.
8. Keep the repository private. Do not make it public without approval from the owner.

## Before Each Push

1. Check that the author and the committer are the owner.
2. Scan the diff for personal data, secrets, real paths and hardware models.
3. Check the names, the version and the change log.
4. Check the commit message against rules 4 and 7.
5. Do not change visibility or force push without approval from the owner.
