#!/bin/sh
# Bygger julekane.js i roden ud fra kilde.js (three.js pakkes med ind)
cd "$(dirname "$0")" && ./node_modules/.bin/esbuild kilde.js --bundle --minify --format=iife --target=es2020 --legal-comments=inline --banner:js="// Julekanen i forsidens luftfoto. Dannet fil: ret i forside-top/julekane/kilde.js og byg igen (se HANDOVER.md)." --outfile=../../julekane.js
