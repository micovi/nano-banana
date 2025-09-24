# Nano-Banana Multi-Batch Runner

A batch processing tool for running Google's nano-banana AI model via Replicate API to generate stylized images.

## Prerequisites

### Install Bun

Bun is a fast JavaScript runtime and package manager. Choose one of the following installation methods:

**macOS/Linux (using curl):**
```bash
curl -fsSL https://bun.sh/install | bash
```

**macOS (using Homebrew):**
```bash
brew install bun
```

**Windows (using PowerShell):**
```powershell
powershell -c "irm bun.sh/install.ps1 | iex"
```

**Using npm:**
```bash
npm install -g bun
```

Verify installation:
```bash
bun --version
```

## Setup

1. Clone the repository and install dependencies:
```bash
git clone <your-repo-url>
cd nano-banana
bun install
```

2. Get your Replicate API token from [https://replicate.com/account](https://replicate.com/account)

3. Create a `.env` file with your API token:
```bash
echo "REPLICATE_API_TOKEN=your_token_here" > .env
```

## Usage

### Running the Batch Processor

The `runner.ts` script processes multiple batches of images with a single prompt.

```bash
# Using default config.json
bun runner.ts

# Using a custom config file
bun runner.ts my-config.json
```

### Configuration

Create a `config.json` file based on `config.example.json`:

```json
{
  "prompt": "Make the sheets in the style of the logo. Make the scene natural.",
  "batches": [
    [
      "https://example.com/image1.png",
      "https://example.com/image2.png"
    ],
    [
      "https://example.com/image3.png",
      "https://example.com/image4.png"
    ]
  ],
  "outputDir": "outputs/my-batch"
}
```

**Configuration fields:**

- `prompt` (required): The text prompt that describes how to transform the images
- `batches` (required): An array of arrays, where each inner array contains image URLs for one batch
  - Each batch processes all its images together to create a single output image
  - You can have multiple batches, and each will be processed separately
- `outputDir` (optional): Base directory for outputs. If specified, each batch will create a subdirectory like `outputs/my-batch-1`, `outputs/my-batch-2`, etc. If not specified, outputs will be saved to `outputs/batch-{number}-{timestamp}`

### Example Workflow

1. Copy the example config:
```bash
cp config.example.json config.json
```

2. Edit `config.json` with your image URLs and prompt

3. Run the batch processor:
```bash
bun runner.ts
```

The script will:
- Process each batch sequentially
- Create separate output directories for each batch
- Save the generated image as `output.jpg` in each batch directory
- Save batch metadata as `batch-info.json`
- Generate an overall `batch-summary.json` with results from all batches

### Output Structure

```
outputs/
├── batch-1-2025-09-24T10-30-00/
│   ├── output.jpg
│   └── batch-info.json
├── batch-2-2025-09-24T10-30-02/
│   ├── output.jpg
│   └── batch-info.json
└── batch-summary.json
```

## Running the Single Image Generator

For processing a single set of images:

```bash
bun index.ts
```

## Building as Standalone Binary

You can compile the runner into a standalone executable that doesn't require Bun to be installed:

### Build the binary:
```bash
# For the current platform
bun build --compile --target=bun runner.ts --outfile nano-banana-runner

# For specific platforms
bun build --compile --target=bun-darwin-x64 runner.ts --outfile nano-banana-runner-mac-x64
bun build --compile --target=bun-darwin-arm64 runner.ts --outfile nano-banana-runner-mac-arm64
bun build --compile --target=bun-linux-x64 runner.ts --outfile nano-banana-runner-linux
bun build --compile --target=bun-windows-x64 runner.ts --outfile nano-banana-runner.exe
```

### Share with friends:

1. Build the binary for their platform
2. Send them the executable along with:
   - `config.example.json` as a template
   - Instructions to create their `.env` file with `REPLICATE_API_TOKEN`

3. They can run it directly:
```bash
# Mac/Linux
./nano-banana-runner
./nano-banana-runner my-config.json

# Windows
nano-banana-runner.exe
nano-banana-runner.exe my-config.json
```

**Note:** The binary will be around 50-60MB as it includes the Bun runtime.

## Troubleshooting

If you see "Missing REPLICATE_API_TOKEN", make sure you've:
1. Created a `.env` file in the project root
2. Added your API token: `REPLICATE_API_TOKEN=r8_...`
3. Saved the file before running the script

For other issues, check that:
- All image URLs in your config are accessible
- Your Replicate API token is valid
- You have sufficient API credits on Replicate
