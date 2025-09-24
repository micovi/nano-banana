# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview
This is a simple AI image generation script using the Replicate API to run Google's nano-banana model. The project uses Bun as the runtime and package manager.

## Commands

**Install dependencies:**
```bash
bun install
```

**Run the image generation script:**
```bash
bun index.ts
```

**Run with TypeScript type checking:**
```bash
bun run index.ts
```

## Project Architecture
- Single-file application (`index.ts`) that calls the Replicate API
- Uses the "google/nano-banana" AI model for image generation
- Saves output images locally as `output.jpg`
- No web server or frontend components - pure CLI script

## Development with Bun
This project uses Bun exclusively. Key considerations:
- Use `bun` instead of `node` or `ts-node` for running TypeScript files
- Bun automatically loads `.env` files if present (for Replicate API keys)
- When working with file I/O, prefer `Bun.file` over Node.js fs methods for better performance
- TypeScript runs directly without compilation step

## Replicate API Integration
The application requires a Replicate API key, which should be set as the `REPLICATE_API_TOKEN` environment variable. The script processes image inputs and text prompts to generate modified images.
