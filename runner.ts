#!/usr/bin/env bun

import { mkdir, writeFile, readFile } from "fs/promises";
import { existsSync } from "fs";
import { join } from "path";
import Replicate from "replicate";

// Colors for terminal output
const colors = {
	reset: "\x1b[0m",
	bright: "\x1b[1m",
	green: "\x1b[32m",
	yellow: "\x1b[33m",
	blue: "\x1b[34m",
	red: "\x1b[31m",
	cyan: "\x1b[36m",
	magenta: "\x1b[35m",
};

interface BatchConfig {
	prompt: string;
	batches: string[][];
	outputDir?: string;
}

async function loadConfig(configPath: string): Promise<BatchConfig> {
	try {
		const configContent = await readFile(configPath, "utf-8");
		const config = JSON.parse(configContent) as BatchConfig;

		if (!config.prompt || !config.batches || config.batches.length === 0) {
			throw new Error("Config must include 'prompt' and 'batches' array");
		}

		return config;
	} catch (error) {
		if (error instanceof Error && error.message.includes("ENOENT")) {
			console.error(
				`${colors.red}❌ Config file not found: ${configPath}${colors.reset}`,
			);
			console.log(
				`${colors.yellow}💡 Tip: Copy config.example.json to config.json and edit it${colors.reset}`,
			);
		} else {
			console.error(
				`${colors.red}❌ Error loading config: ${error}${colors.reset}`,
			);
		}
		process.exit(1);
	}
}

async function processBatch(
	replicate: Replicate,
	prompt: string,
	imageUrls: string[],
	outputPath: string,
): Promise<{ success: boolean; error?: string }> {
	try {
		console.log(`  📸 Processing batch with ${imageUrls.length} images...`);

		const input = {
			prompt: prompt,
			image_input: imageUrls,
		};

		const output = await replicate.run("google/nano-banana", { input });

		// Write the output to file
		await writeFile(outputPath, output as Buffer);

		console.log(`  ${colors.green}✅ Saved to: ${outputPath}${colors.reset}`);
		return { success: true };
	} catch (error) {
		const errorMsg = error instanceof Error ? error.message : String(error);
		console.log(`  ${colors.red}❌ Failed: ${errorMsg}${colors.reset}`);
		return { success: false, error: errorMsg };
	}
}

async function main() {
	console.log(
		`${colors.bright}${colors.blue}🍌 Nano-Banana Multi-Batch Runner${colors.reset}\n`,
	);

	// Check for API key
	if (!process.env.REPLICATE_API_TOKEN) {
		console.error(
			`${colors.red}❌ Missing REPLICATE_API_TOKEN environment variable${colors.reset}`,
		);
		console.log(`${colors.yellow}💡 Set it up:`);
		console.log(`   1. Get your API token from https://replicate.com/account`);
		console.log(
			`   2. Create a .env file with: REPLICATE_API_TOKEN=your_token_here`,
		);
		console.log(
			`   3. Or run: export REPLICATE_API_TOKEN=your_token_here${colors.reset}`,
		);
		process.exit(1);
	}

	// Get config file path from args or use default
	const configPath = process.argv[2] || "config.json";
	console.log(
		`${colors.blue}📋 Loading config from: ${configPath}${colors.reset}`,
	);

	const config = await loadConfig(configPath);
	const replicate = new Replicate();

	// Display batch info
	console.log(`\n${colors.bright}Configuration:${colors.reset}`);
	console.log(`📝 Prompt: "${config.prompt}"`);
	console.log(`📦 Number of batches: ${config.batches.length}`);

	// Count total images
	const totalImages = config.batches.reduce(
		(sum, batch) => sum + batch.length,
		0,
	);
	console.log(`🖼  Total images across all batches: ${totalImages}\n`);

	console.log(
		`${colors.bright}Starting multi-batch processing...${colors.reset}\n`,
	);

	// Process each batch
	const allResults = [];
	let totalSuccessCount = 0;
	let totalBatchCount = config.batches.length;

	for (let batchIndex = 0; batchIndex < config.batches.length; batchIndex++) {
		const batch = config.batches[batchIndex];
		const batchNum = batchIndex + 1;

		// Create output directory for this batch
		const timestamp = new Date()
			.toISOString()
			.replace(/[:.]/g, "-")
			.substring(0, 19);
		let batchOutputDir: string;

		if (config.outputDir) {
			// Use the base outputDir with batch number appended
			batchOutputDir = `${config.outputDir}-${batchNum}`;
		} else {
			batchOutputDir = join("outputs", `batch-${batchNum}-${timestamp}`);
		}

		if (!existsSync(batchOutputDir)) {
			await mkdir(batchOutputDir, { recursive: true });
		}

		console.log(
			`${colors.magenta}${colors.bright}[Batch ${batchNum}/${totalBatchCount}]${colors.reset}`,
		);
		console.log(`📁 Output directory: ${batchOutputDir}`);
		console.log(`🖼  Images in this batch: ${batch.length}`);

		const outputFileName = `output.jpg`;
		const outputPath = join(batchOutputDir, outputFileName);

		const result = await processBatch(
			replicate,
			config.prompt,
			batch,
			outputPath,
		);

		const batchResult = {
			batchNumber: batchNum,
			inputImages: batch,
			outputDir: batchOutputDir,
			outputFile: result.success ? outputFileName : null,
			success: result.success,
			error: result.error,
		};

		allResults.push(batchResult);

		if (result.success) totalSuccessCount++;

		// Save batch info for this specific batch
		const batchInfo = {
			timestamp,
			batchNumber: batchNum,
			prompt: config.prompt,
			inputImages: batch,
			success: result.success,
			outputFile: result.success ? outputFileName : null,
			error: result.error,
		};

		const batchInfoPath = join(batchOutputDir, "batch-info.json");
		await writeFile(batchInfoPath, JSON.stringify(batchInfo, null, 2));

		// Small delay between batches to be nice to the API
		if (batchIndex < config.batches.length - 1) {
			console.log(
				`${colors.cyan}⏳ Waiting before next batch...${colors.reset}\n`,
			);
			await new Promise((resolve) => setTimeout(resolve, 2000));
		} else {
			console.log("");
		}
	}

	// Save overall summary
	const summaryInfo = {
		timestamp: new Date().toISOString(),
		prompt: config.prompt,
		totalBatches: totalBatchCount,
		successfulBatches: totalSuccessCount,
		failedBatches: totalBatchCount - totalSuccessCount,
		results: allResults,
	};

	const summaryPath = "batch-summary.json";
	await writeFile(summaryPath, JSON.stringify(summaryInfo, null, 2));

	// Final summary
	console.log(
		`${colors.bright}${colors.green}✨ All Batches Complete!${colors.reset}`,
	);
	console.log(
		`${colors.green}✅ Successful batches: ${totalSuccessCount}/${totalBatchCount}${colors.reset}`,
	);
	if (totalSuccessCount < totalBatchCount) {
		console.log(
			`${colors.yellow}!  Failed batches: ${totalBatchCount - totalSuccessCount}${colors.reset}`,
		);
	}
	console.log(
		`${colors.cyan}📊 Overall summary saved: ${summaryPath}${colors.reset}`,
	);
	console.log(
		`${colors.blue}💡 Check individual batch directories for results${colors.reset}`,
	);
}

// Run the main function
main().catch((error) => {
	console.error(`${colors.red}❌ Unexpected error: ${error}${colors.reset}`);
	process.exit(1);
});

