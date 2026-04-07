#!/usr/bin/env node

/**
 * Claude Agent Workflow - Install Script (Node.js)
 * Usage: node install.mjs /path/to/target/project
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SCRIPT_DIR = __dirname;
const SOURCE_ROOT = path.resolve(SCRIPT_DIR, '..');
const TEMPLATE_ROOT = path.resolve(SOURCE_ROOT, '..');

async function copyRecursive(src, dest) {
  const stats = await fs.stat(src);

  if (stats.isDirectory()) {
    await fs.mkdir(dest, { recursive: true });
    const entries = await fs.readdir(src);

    for (const entry of entries) {
      await copyRecursive(
        path.join(src, entry),
        path.join(dest, entry)
      );
    }
  } else {
    await fs.copyFile(src, dest);
  }
}

async function install(targetPath) {
  if (!targetPath) {
    console.error('Error: Target path required');
    console.error('Usage: node install.mjs /path/to/target/project');
    process.exit(1);
  }

  // Resolve absolute paths
  const targetAbsolute = path.resolve(targetPath);

  // Validate we're not installing into ourselves
  if (TEMPLATE_ROOT === targetAbsolute) {
    console.error('Error: Cannot install into the template repository itself');
    console.error('Run this script from the template repo pointing to a different project');
    process.exit(1);
  }

  console.log('');
  console.log('Installing Claude Agent Workflow...');
  console.log('Source:', SOURCE_ROOT);
  console.log('Target:', targetAbsolute);
  console.log('');

  // Create target directory if it doesn't exist
  await fs.mkdir(targetAbsolute, { recursive: true });

  // Create .claude-workflow directory in target
  const targetWorkflow = path.join(targetAbsolute, '.claude-workflow');
  await fs.mkdir(targetWorkflow, { recursive: true });

  // Copy all contents from source .claude-workflow
  console.log('Copying workflow files...');
  const sourceEntries = await fs.readdir(SOURCE_ROOT);

  for (const entry of sourceEntries) {
    const srcPath = path.join(SOURCE_ROOT, entry);
    const destPath = path.join(targetWorkflow, entry);
    await copyRecursive(srcPath, destPath);
  }

  // Ensure .vscode/tasks.json exists in target root
  const targetVscode = path.join(targetAbsolute, '.vscode');
  await fs.mkdir(targetVscode, { recursive: true });

  const targetTasks = path.join(targetVscode, 'tasks.json');
  const templateTasks = path.join(TEMPLATE_ROOT, '.vscode', 'tasks.json');

  try {
    await fs.access(templateTasks);
    console.log('Copying VS Code tasks...');
    await fs.copyFile(templateTasks, targetTasks);
  } catch (err) {
    // tasks.json doesn't exist, skip
  }

  // Copy README as documentation inside .claude-workflow
  const templateReadme = path.join(TEMPLATE_ROOT, 'README.md');

  try {
    await fs.access(templateReadme);
    console.log('Copying documentation...');
    await fs.copyFile(
      templateReadme,
      path.join(targetWorkflow, 'CLAUDE_AGENT_WORKFLOW.md')
    );
  } catch (err) {
    // README doesn't exist, skip
  }

  // Copy claude-skills if exists
  const templateSkills = path.join(TEMPLATE_ROOT, 'claude-skills');

  try {
    await fs.access(templateSkills);
    console.log('Copying Claude Code skills...');
    const targetSkills = path.join(targetAbsolute, 'claude-skills');
    await copyRecursive(templateSkills, targetSkills);
  } catch (err) {
    // claude-skills doesn't exist, skip
  }

  // Clean up any accidental nesting
  // Fix .claude-workflow/.claude-workflow
  const nestedWorkflow = path.join(targetWorkflow, '.claude-workflow');

  try {
    await fs.access(nestedWorkflow);
    console.log('Fixing nested .claude-workflow directory...');
    const nestedEntries = await fs.readdir(nestedWorkflow);

    for (const entry of nestedEntries) {
      await fs.rename(
        path.join(nestedWorkflow, entry),
        path.join(targetWorkflow, entry)
      );
    }

    await fs.rmdir(nestedWorkflow);
  } catch (err) {
    // Nested directory doesn't exist, skip
  }

  // Fix .claude-workflow/agents/agents
  const nestedAgents = path.join(targetWorkflow, 'agents', 'agents');

  try {
    await fs.access(nestedAgents);
    console.log('Fixing nested agents directory...');
    const nestedAgentFiles = await fs.readdir(nestedAgents);

    for (const file of nestedAgentFiles) {
      await fs.rename(
        path.join(nestedAgents, file),
        path.join(targetWorkflow, 'agents', file)
      );
    }

    await fs.rmdir(nestedAgents);
  } catch (err) {
    // Nested agents doesn't exist, skip
  }

  console.log('');
  console.log('✅ Claude Agent Workflow installed successfully!');
  console.log('');
  console.log('📂 Location:', targetAbsolute);
  console.log('');
  console.log('🚀 Next steps:');
  console.log('');
  console.log('  If using Claude Code:');
  console.log('    1. Open the project in VS Code');
  console.log('    2. Run task: \'Claude Agent Flow: Start Architect Session\'');
  console.log('    3. Or use: /skill multi-agent-architect-workflow');
  console.log('');
  console.log('  If using Claude API:');
  console.log('    1. See examples in .claude-workflow/examples/claude-api.md');
  console.log('    2. Set ANTHROPIC_API_KEY environment variable');
  console.log('    3. Run your implementation');
  console.log('');
  console.log('📚 Documentation: .claude-workflow/CLAUDE_AGENT_WORKFLOW.md');
  console.log('');
}

// Run install
const targetPath = process.argv[2];
install(targetPath).catch(err => {
  console.error('Installation failed:', err);
  process.exit(1);
});
