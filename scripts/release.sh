#!/usr/bin/env bash
# Usage: scripts/release.sh X.Y.Z
#
# Prepares a release from develop and opens its pull request into main.
# Merging that pull request is the decision to release: release.yml then tags
# vX.Y.Z on main, publishes the GitHub Release from the CHANGELOG section and
# merges main back into develop.
#
# What it needs: develop clean and equal to origin/develop, and either a
# non-empty `## [Unreleased]` section in CHANGELOG.md (it becomes X.Y.Z) or an
# undated `## [X.Y.Z]` section written by hand (the first release). It dates
# the section, bumps package.json, regenerates src/data/changelog.json, runs
# the CI gates, commits on release/X.Y.Z, pushes and opens the pull request.
#
# DRY_RUN=1 makes the same edits and runs the same gates, prints the diff,
# then restores the files. Nothing is committed, pushed or opened.
set -euo pipefail
cd "$(dirname "$0")/.."

die() { echo "release: $*" >&2; exit 1; }
ver=${1:?usage: scripts/release.sh X.Y.Z}
[[ $ver =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || die "version must look like 1.2.3"
dry=${DRY_RUN:-0}
[[ $dry =~ ^[01]$ ]] || die "DRY_RUN must be 0 or 1"
tag="v$ver"
branch="release/$ver"
today=$(date +%F)
managed=(CHANGELOG.md CHANGELOG.en.md package.json src/data/changelog.json src/data/changelog.en.json)

[ "$(git branch --show-current)" = develop ] || die "not on develop"
git diff --quiet && git diff --cached --quiet || die "uncommitted changes"
if [ "$dry" = 0 ]; then
    git fetch -q origin develop main --tags
    [ "$(git rev-parse HEAD)" = "$(git rev-parse origin/develop)" ] || die "develop differs from origin/develop"
    ! git rev-parse -q --verify "refs/remotes/origin/$branch" >/dev/null || die "$branch already exists on origin"
fi
! git rev-parse -q --verify "refs/tags/$tag" >/dev/null || die "tag $tag already exists"

# The version may equal package.json only while it was never tagged (1.0.0).
current=$(jq -r .version package.json)
[ "$(printf '%s\n%s\n' "$current" "$ver" | sort -V | tail -1)" = "$ver" ] \
    || die "$ver is below the current version $current"

# The tree was clean on entry, so putting the managed files back is exact.
restore() { git checkout -q -- "${managed[@]}"; }
trap 'code=$?; [ $code = 0 ] || restore; exit $code' EXIT

if grep -q "^## \[$ver\]" CHANGELOG.md; then
    grep -q "^## \[$ver\] - [0-9]\{4\}-" CHANGELOG.md && die "## [$ver] is already dated"
    sed -i "s/^## \[$ver\].*/## [$ver] - $today/" CHANGELOG.md
else
    unreleased=$(awk '/^## \[Unreleased\]/ { on = 1; next } on && /^## \[/ { exit } on' CHANGELOG.md)
    grep -q '^- ' <<<"$unreleased" || die "## [Unreleased] in CHANGELOG.md has no entry"
    # `## [Unreleased]` stays, empty, above the new section.
    sed -i "0,/^## \[Unreleased\]\$/s//## [Unreleased]\n\n## [$ver] - $today/" CHANGELOG.md
fi
# CHANGELOG.en.md mirrors CHANGELOG.md: same section, same date.
grep -q '^## \[Unreleased\]' CHANGELOG.en.md || die "CHANGELOG.en.md has no ## [Unreleased]"
if grep -q "^## \[$ver\]" CHANGELOG.en.md; then
    sed -i "s/^## \[$ver\].*/## [$ver] - $today/" CHANGELOG.en.md
else
    sed -i "0,/^## \[Unreleased\]\$/s//## [Unreleased]\n\n## [$ver] - $today/" CHANGELOG.en.md
fi
sed -i "0,/\"version\": \".*\"/s//\"version\": \"$ver\"/" package.json
grep -q "^## \[$ver\] - $today\$" CHANGELOG.md || die "could not date the CHANGELOG section"
[ "$(jq -r .version package.json)" = "$ver" ] || die "could not bump package.json"
node scripts/changelog.ts

# The gates CI runs on every pull request (build and e2e run there too).
pnpm typecheck
pnpm lint
pnpm check:i18n
pnpm check:icons
pnpm check:changelog
pnpm test 2>&1 | tail -4

git diff --stat -- "${managed[@]}"
if [ "$dry" = 1 ]; then
    restore
    echo "dry run complete: files restored, nothing committed"
    exit 0
fi

notes=$(awk -v v="$ver" 'index($0, "## [" v "]") == 1 { on = 1; next } on && /^## \[/ { exit } on' CHANGELOG.md)
git switch -q -c "$branch"
git commit -q -m "chore(release): $ver" -- "${managed[@]}"
trap - EXIT
git push -q -u origin "$branch"
gh pr create --base main --head "$branch" --title "Release $ver" \
    --body "$(printf 'Merging this publishes %s: release.yml tags main, creates the GitHub Release from the notes below and merges main back into develop.\n\n%s\n' "$tag" "$notes")"
git switch -q develop
