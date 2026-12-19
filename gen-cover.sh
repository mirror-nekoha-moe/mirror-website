#!/bin/bash

DIR="$(dirname "$0")/src/img/covers"

rm -f $DIR/*.webp

ids=$(curl -s "https://mirror.nekoha.moe/api/beatmapsets/search?sort=plays&order=desc" \
    | jq -r ".beatmapsets[] | select(.nsfw | not) | .id" | head -n 80)

for id in $ids; do
    curl -sf "https://assets.ppy.sh/beatmaps/$id/covers/card.jpg" | gm convert jpg:- $DIR/$id.webp; echo "Generated cover ${id}" || echo "No cover for $id"
done

echo "Saved $(ls $DIR/*.webp | wc -l) covers"