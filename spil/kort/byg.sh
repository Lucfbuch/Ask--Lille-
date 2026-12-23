#!/bin/sh
# Bygger universkort.js i roden ud fra kilde.js (three.js og data.json pakkes med ind)
cd "$(dirname "$0")" && ./node_modules/.bin/esbuild kilde.js --bundle --minify --format=iife --target=es2020 --legal-comments=inline --banner:js="// 3D-kortet i Askør og Lilleørs univers. Dannet fil: ret i spil/kort/kilde.js og byg igen (se HANDOVER.md)." --outfile=../../universkort.js
