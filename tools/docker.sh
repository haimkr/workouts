#!/bin/sh
# Everything that runs, runs in Docker, with images that are already here (nothing is downloaded but NuGet packages).
#   tools/docker.sh test     all the tests, C# and JavaScript at the same time (or one side: test-cs, test-js)
#   tools/docker.sh page     builds the page into dist/
#   tools/docker.sh serve    shows dist/ on http://localhost:5090 (Ctrl+C stops)
# Other images: DOTNET_IMAGE (a .NET 10 SDK) and NODE_IMAGE (Node 24).
set -eu
cd "$(dirname "$0")/.."
root=$(pwd -W 2>/dev/null || pwd)
export MSYS_NO_PATHCONV=1
dotnet_image="${DOTNET_IMAGE:-mcr.microsoft.com/dotnet/sdk:10.0}"
node_image="${NODE_IMAGE:-node:24}"
copy='mkdir /work && tar -C /src --exclude=bin --exclude=obj --exclude=.git --exclude=dist --exclude=dist-music -cf - . | tar -C /work -xf - && cd /work'

in_dotnet() { docker run --rm --pull=never -v "$root:/src:ro" -v workouts-nuget:/root/.nuget/packages "$@"; }

case "${1:-}" in
  test)
    sh tools/docker.sh test-js & js=$!
    sh tools/docker.sh test-cs
    wait "$js"
    ;;
  test-cs)
    in_dotnet "$dotnet_image" sh -c "$copy && dotnet test tests/Workouts.Tests -warnaserror"
    ;;
  test-js)
    docker run --rm --pull=never -v "$root:/src:ro" -w /src --entrypoint node "$node_image" --test --test-reporter=dot 'tests/js/*.test.mjs'
    ;;
  page)
    mkdir -p dist
    in_dotnet -v "$root/dist:/out" "$dotnet_image" sh -c "$copy && dotnet run --project src/Workouts.PageBuilder -- page /out"
    ;;
  serve)
    docker run --rm --init --pull=never --name workouts-page -p 127.0.0.1:5090:5090 -v "$root:/src:ro" -w /src --entrypoint node "$node_image" tools/serve.mjs
    ;;
  *) echo "usage: $0 test|test-cs|test-js|page|serve" >&2; exit 2 ;;
esac
