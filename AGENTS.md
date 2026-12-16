# Engineering standards

## Project naming and verification

Use readable product names with spaces, correct capitalization and established acronyms in titles, descriptions, documentation and interfaces. GitHub repository identifiers use capitalized words separated by underscores, such as PC_Optimizer and Core_GPU_Lab. Display titles use spaces. Preserve exact package names, commands, paths, URLs, protocol fields and other technical identifiers. Do not rename dependencies, archives or public interfaces without checking consumers.

Never use GitHub Actions. Run builds, tests, security checks and packaging directly on authorized development hosts. Target Windows, macOS, Linux, Android and iOS/iPadOS where technically feasible, and report native platform and signing limitations. Review dependencies, licenses, security and privacy. Commit scoped changes with meaningful rationale and verification notes; verify the remote revision after pushing. Distinguish tests executed, compilation only, estimates and pending hardware validation. Never invent evidence.

For bounty work, first verify the official scope, eligibility, deadline, submission rules and acceptance criteria. Review upstream issues and existing solutions. Reproduce the problem, implement the smallest complete fix, run relevant positive and negative tests, review security, and prepare reproducible evidence and documentation. Do not claim acceptance, submit externally, or publish private information without appropriate authorization. If the bounty is closed, stop submission work and record the outcome.

## Repository identifier convention

Use underscores as word separators in GitHub repository identifiers. Use strict title capitalization and preserve standard acronyms such as GPU, AI, AWS, API and iOS. The intended identifier for this project is `Resume_Lab`. Do not change package identifiers, imports, configuration keys or existing consumers blindly. Actual repository renames require an authorized administrative interface and verification of downstream references. Preserve factual privacy and network behavior while avoiding architectural marketing language that implies unnecessary deployment restrictions. Use the Expedient Employment design system as the visual reference for Resume Lab; verify UI, integration, and native packages before release.
