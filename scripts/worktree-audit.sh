#!/usr/bin/env bash
# Read-only. Never deletes; deletion is a gated step in skills/astack-mode/playbooks/land.md.
# Usage: worktree-audit.sh [repo-path]
set -u

repo="${1:-$(git rev-parse --show-toplevel 2>/dev/null)}"
[ -z "$repo" ] && { echo "not in a git repo; pass a repo path" >&2; exit 1; }
cd "$repo" || exit 1

now=$(date +%s)
stale_days=30
projects="$HOME/.claude/projects"

days_since() { [ "${1:-0}" -gt 0 ] 2>/dev/null && echo $(( (now - $1) / 86400 )) || echo "?"; }
mtime() { stat -f %m "$1" 2>/dev/null || stat -c %Y "$1" 2>/dev/null || echo 0; }
size() { du -sh "$1" 2>/dev/null | awk '{print $1}'; }
slug() { printf '%s' "$1" | sed 's#[^A-Za-z0-9]#-#g'; }
by_size() { sort -t$'\t' -k1,1 -rh; }

main_wt=$(git worktree list --porcelain | awk '/^worktree /{print $2; exit}')
trunk=$(git symbolic-ref --quiet --short refs/remotes/origin/HEAD 2>/dev/null || echo origin/main)
git fetch origin "${trunk#origin/}" --quiet 2>/dev/null || echo "warn: could not fetch $trunk; MERGED may be stale" >&2

prs=$(mktemp)
trap 'rm -f "$prs"' EXIT
gh pr list --author "@me" --state all --limit 1000 --json number,state,headRefName > "$prs" 2>/dev/null || echo "[]" > "$prs"

last_chat() {
	local wt=$1 newest=0 f t
	for f in "$projects/$(slug "$wt")"/*.jsonl; do
		[ -e "$f" ] || continue
		t=$(mtime "$f"); [ "$t" -gt "$newest" ] && newest=$t
	done
	if [ -d "$projects/$(slug "$main_wt")" ]; then
		while IFS= read -r f; do
			t=$(mtime "$f"); [ "$t" -gt "$newest" ] && newest=$t
		done < <(grep -rlF -e "${wt}/" -e "${wt}\"" "$projects/$(slug "$main_wt")" 2>/dev/null)
	fi
	echo "$newest"
}

echo "## worktrees"
printf "SIZE\tAGE\tMERGED\tDIRTY\tREMOTE\tPR\tLAST_CHAT\tBUCKET\tPATH\n"
git worktree list --porcelain | awk '/^worktree /{print $2}' | while read -r wt; do
	[ "$wt" = "$main_wt" ] && continue
	head=$(git -C "$wt" rev-parse HEAD 2>/dev/null)
	age="$(days_since "$(git -C "$wt" log -1 --format=%ct HEAD 2>/dev/null)")d"
	# Squash merges are not ancestors of trunk, so PR state below is the stronger signal.
	git merge-base --is-ancestor "$head" "$trunk" 2>/dev/null && merged=yes || merged=no

	porcelain=$(git -C "$wt" status --porcelain 2>/dev/null)
	if [ -z "$porcelain" ]; then dirty=clean
	elif printf '%s\n' "$porcelain" | grep -qv '^??'; then dirty="wip:$(printf '%s\n' "$porcelain" | grep -cv '^??')"
	else dirty="scratch:$(printf '%s\n' "$porcelain" | grep -c '^??')"; fi

	branch=$(git -C "$wt" symbolic-ref --quiet --short HEAD 2>/dev/null || echo "")
	if [ -z "$branch" ]; then remote=detached
	elif git -C "$wt" show-ref --verify --quiet "refs/remotes/origin/$branch"; then
		[ "$(git -C "$wt" rev-parse "origin/$branch")" = "$head" ] && remote=pushed \
			|| remote="ahead$(git -C "$wt" rev-list --count "origin/$branch..HEAD" 2>/dev/null)"
	else remote=no-remote; fi

	pr="-"
	[ -n "$branch" ] && pr=$(jq -r --arg b "$branch" '[.[] | select(.headRefName==$b)][0] | if . then "#\(.number)/\(.state)" else "-" end' "$prs" 2>/dev/null || echo "-")

	chat_ts=$(last_chat "$wt")
	chat_days=$(days_since "$chat_ts")
	last="-"; [ "$chat_ts" -gt 0 ] && last=$(date -r "$chat_ts" +%F 2>/dev/null || date -d "@$chat_ts" +%F)

	case "$dirty" in wip:*) bucket=hold-wip ;; *)
		case "$pr" in *OPEN*) bucket=hold-open-pr ;; *)
			if [ "$chat_days" != "?" ] && [ "$chat_days" -le 4 ]; then bucket=verify-recent-chat
			elif [ "$merged" = yes ] || [ "$pr" != "-" ]; then bucket=safe
			else bucket=review; fi ;;
		esac ;;
	esac
	printf "%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\n" "$(size "$wt")" "$age" "$merged" "$dirty" "$remote" "$pr" "$last" "$bucket" "$wt"
done | by_size

if command -v xcrun >/dev/null 2>&1; then
	echo; echo "## simulators (stale after ${stale_days}d unbooted; booted always held)"
	printf "SIZE\tSTATE\tLAST_BOOT\tBUCKET\tUDID\tNAME\n"
	sims="$HOME/Library/Developer/CoreSimulator/Devices"
	xcrun simctl list devices -j 2>/dev/null | jq -r '.devices | to_entries[] | .value[] |
		[.udid, .state, (.isAvailable|tostring), (.lastBootedAt // "never"), .name] | @tsv' |
	while IFS=$'\t' read -r udid state available booted name; do
		b=${booted%%.*}; b=${b%Z}; ts=0
		[ "$booted" != never ] && ts=$(date -j -u -f "%Y-%m-%dT%H:%M:%S" "$b" +%s 2>/dev/null || date -d "$booted" +%s 2>/dev/null || echo 0)
		days=$(days_since "$ts")
		if [ "$state" = Booted ]; then bucket=hold-booted
		elif [ "$available" = false ]; then bucket=safe-unavailable
		elif [ "$days" = "?" ] || [ "$days" -gt "$stale_days" ]; then bucket=safe-stale
		else bucket=keep; fi
		printf "%s\t%s\t%s\t%s\t%s\t%s\n" "$(size "$sims/$udid")" "$state" "${booted%%T*}" "$bucket" "$udid" "$name"
	done | by_size
	testing="$HOME/Library/Developer/XCTestDevices"
	[ -d "$testing" ] && printf "%s\ttesting-set\t-\tsafe\t-\t%s\n" "$(size "$testing")" "$testing"
fi

echo; echo "## caches (stale after ${stale_days}d untouched)"
printf "SIZE\tAGE\tBUCKET\tPATH\n"
{
	for d in "$HOME/Library/Developer/Xcode/DerivedData"/*/ "$HOME/.android/avd"/*.avd/snapshots \
		"$HOME/.gradle/caches" "$HOME/.gradle/wrapper/dists" "$HOME/.gradle/daemon"; do
		[ -d "$d" ] || continue
		days=$(days_since "$(mtime "$d")")
		bucket=review; [ "$days" != "?" ] && [ "$days" -gt "$stale_days" ] && bucket=safe-stale
		printf "%s\t%sd\t%s\t%s\n" "$(size "$d")" "$days" "$bucket" "${d%/}"
	done
} | by_size
