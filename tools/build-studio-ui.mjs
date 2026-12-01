#!/usr/bin/env node
// Thin wrapper: delegates to the canonical scripts/build-studio-ui.mjs so that every
// packaging entry point (package.json, scripts/, tools/) emits a byte-identical
// src/studio-ui/dist/index.html with zero drift.
import { buildStudioUi } from '../scripts/build-studio-ui.mjs';

const res = buildStudioUi();
console.log(`Built Studio UI single-file bundle: ${res.distFile} (${res.bytes} bytes)`);
