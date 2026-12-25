# Workouts

A library of exercises and a static page for the phone where a workout is one short link.

- **Design:** [DESIGN.md](DESIGN.md) is the source of truth. Update it when a decision changes.
- **Status:** [PROGRESS.md](PROGRESS.md). Read it first, update it at the end of a session.

## Working rules
- **Don't start building until I say so.** A request for design or planning means documents only.
- .NET 10 and C# for the library, the page builder and the tests (xUnit). The page is plain HTML, CSS and JavaScript, with nothing loaded from other sites.
- The library depends on nothing but .NET: no database, no Blazor.
- **An exercise's public number never changes and is never used again.** Old workout links must keep working; the list of example codes tests both the C# and the JavaScript side.
- A link is input from a stranger: check every limit, and show names as plain text only.
- Hebrew and English together: a text in one language only is not finished.
- Claims about health need a source; say what isn't known. No personal advice.

## This repository will be public
- It is private now. **Never make it public, and never turn on GitHub Pages, without my explicit approval.**
- Assume that everything in it, the history too, will be read by anyone: no names, email addresses, local paths, health data, keys, or details of anyone's own training. The same for commit messages.
- Commits use `haimkr` and `78929282+haimkr@users.noreply.github.com`. Check `git config user.name` and `user.email` before the first commit.
- Every commit runs `.githooks/pre-commit` (once in each clone: `git config core.hooksPath .githooks`). Never use `--no-verify`; fix the content.
- Before every push: `sh tools/privacy-scan.sh --history` and `gitleaks git`. A finding means stop and tell me.
- The list of my private terms is not in the repository. A clone without it checks only the general rules, so the full scan on my PC is needed before the repository becomes public.
- Force-push, rewriting history and deleting repositories: ask first.

## Running and testing
- On my Windows PC: tests and programs run in Docker, not natively, because Smart App Control blocks freshly built files. A native `dotnet build` is fine. Ask before downloading a new image.
- In a cloud session: `dotnet test` directly.
