#!/bin/sh
# Privacy scan: this repository is meant to be public.
#   tools/privacy-scan.sh --staged    what is about to be committed (run by .githooks/pre-commit)
#   tools/privacy-scan.sh --history   every commit on every branch, with authors and messages (before any push)
# Blocks: data files, email addresses, local user folders, and terms from a private list outside the repository.
# GitHub's own support address is allowed: Dependabot signs its commits with it.
# The list, one term per line: git config privacy.terms <file>, or $PRIVACY_TERMS.
set -u
cd "$(git rev-parse --show-toplevel)" || exit 2
terms="${PRIVACY_TERMS:-$(git config privacy.terms || true)}"
fail=0
# Without this, git writes a name that isn't in English as "\327\251.db", and no rule below knows it. Names with a quote mark or a tab stay in quotes.
git() { command git -c core.quotePath=false "$@"; }

case "${1:---staged}" in
  --staged)
    files=$(git diff --cached --name-only --diff-filter=ACMR)
    text=$(git diff --cached -U0 --no-color | grep '^+' | grep -v '^+++')
    ;;
  --history)
    files=$(git log --all --name-only --format= | sort -u)
    # The messages apart from the changes: a line that begins with a dash is a deleted one only in a change.
    text=$(git log --all --no-color --format='%an %ae %cn %ce%n%B'; git log -p --all --no-color --format= | grep -vE '^(-|\+\+\+)')
    ;;
  *) echo "usage: $0 [--staged|--history]" >&2; exit 2 ;;
esac

bad=$(printf '%s\n' "$files" | grep -iE '\.(db|db-wal|db-shm|sqlite|fit|gpx|tcx|zip|log|env)"?$|(^|/|")\.env')
if [ -n "$bad" ]; then echo "privacy-scan: data files:"; printf '%s\n' "$bad" | sed 's/^/  /'; fail=1; fi

mail=$(printf '%s\n' "$text" | grep -oiE '[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}' \
       | grep -viE '@users\.noreply\.github\.com$|^noreply@(anthropic|github)\.com$|^support@github\.com$|@example\.(com|org)$' | sort -u)
if [ -n "$mail" ]; then echo "privacy-scan: email addresses:"; printf '%s\n' "$mail" | sed 's/^/  /'; fail=1; fi

if printf '%s\n' "$text" | grep -qiE '[a-z]:[\\/]+(users|proj)[\\/]+[a-z]|/(home|Users)/[a-z]'; then
  echo "privacy-scan: a path of someone's own computer"; fail=1
fi

if [ -n "$terms" ] && [ -f "$terms" ]; then
  hits=$(printf '%s\n' "$files" "$text" | grep -o -i -F -f "$terms" | sort -u)
  if [ -n "$hits" ]; then echo "privacy-scan: terms from the private list:"; printf '%s\n' "$hits" | sed 's/^/  /'; fail=1; fi
else
  echo "privacy-scan: note: no private list here, only the general rules ran" >&2
fi

if [ "$fail" -ne 0 ]; then echo "privacy-scan: blocked. Fix the content." >&2; exit 1; fi
exit 0
