#!/usr/bin/env bash
set -euo pipefail

if [ "$#" -ne 6 ]; then
	printf 'usage: log.sh <logfile> <phase> <decision> <why> <evidence> <result>\n' >&2
	exit 1
fi

logfile="$1"
shift
mkdir -p "$(dirname "$logfile")"

# Append the header with >>, never >. A network mount can misreport an existing log as empty; the cost is then one stray header, not lost rows.
if [ ! -s "$logfile" ]; then
	printf 'ts\tphase\tdecision\twhy\tevidence\tresult\n' >>"$logfile"
fi

# Cells may hold untrusted text and the log opens in spreadsheets, so a leading = + - @ is quoted to block formula execution.
clean() {
	local v
	v=$(printf '%s' "$1" | tr '\t\n\r' '   ')
	case "$v" in
	=* | +* | -* | @*) printf "'%s" "$v" ;;
	*) printf '%s' "$v" ;;
	esac
}

printf '%s\t%s\t%s\t%s\t%s\t%s\n' \
	"$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$(clean "$1")" "$(clean "$2")" "$(clean "$3")" "$(clean "$4")" "$(clean "$5")" \
	>>"$logfile"
