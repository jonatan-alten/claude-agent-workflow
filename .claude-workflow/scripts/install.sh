#!/usr/bin/env bash
set -e

# Claude Agent Workflow - Install Script
# Usage: ./install.sh /path/to/target/project

if [ -z "$1" ]; then
  echo "Error: Target path required"
  echo "Usage: $0 /path/to/target/project"
  exit 1
fi

TARGET_PATH="$1"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SOURCE_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
TEMPLATE_ROOT="$(cd "$SOURCE_ROOT/.." && pwd)"

# Validate we're not installing into ourselves
if [ "$TEMPLATE_ROOT" = "$TARGET_PATH" ]; then
  echo "Error: Cannot install into the template repository itself"
  echo "Run this script from the template repo pointing to a different project"
  exit 1
fi

# Create target directory if it doesn't exist
mkdir -p "$TARGET_PATH"
TARGET_PATH="$(cd "$TARGET_PATH" && pwd)"

echo ""
echo "Installing Claude Agent Workflow..."
echo "Source: $SOURCE_ROOT"
echo "Target: $TARGET_PATH"
echo ""

# Create .claude-workflow directory in target
TARGET_WORKFLOW="$TARGET_PATH/.claude-workflow"
mkdir -p "$TARGET_WORKFLOW"

# Copy all contents from source .claude-workflow
echo "Copying workflow files..."
cp -R "$SOURCE_ROOT"/* "$TARGET_WORKFLOW/"

# Ensure .vscode/tasks.json exists in target root
TARGET_VSCODE="$TARGET_PATH/.vscode"
mkdir -p "$TARGET_VSCODE"

TARGET_TASKS="$TARGET_VSCODE/tasks.json"
TEMPLATE_TASKS="$SOURCE_ROOT/../.vscode/tasks.json"

if [ -f "$TEMPLATE_TASKS" ]; then
  echo "Copying VS Code tasks..."
  cp "$TEMPLATE_TASKS" "$TARGET_TASKS"
fi

# Copy README as documentation inside .claude-workflow
TEMPLATE_README="$TEMPLATE_ROOT/README.md"
if [ -f "$TEMPLATE_README" ]; then
  echo "Copying documentation..."
  cp "$TEMPLATE_README" "$TARGET_WORKFLOW/CLAUDE_AGENT_WORKFLOW.md"
fi

# Copy claude-skills if exists
if [ -d "$TEMPLATE_ROOT/claude-skills" ]; then
  echo "Copying Claude Code skills..."
  TARGET_SKILLS="$TARGET_PATH/claude-skills"
  mkdir -p "$TARGET_SKILLS"
  cp -R "$TEMPLATE_ROOT/claude-skills"/* "$TARGET_SKILLS/"
fi

# Clean up any accidental nesting
# Fix .claude-workflow/.claude-workflow
NESTED_WORKFLOW="$TARGET_WORKFLOW/.claude-workflow"
if [ -d "$NESTED_WORKFLOW" ]; then
  echo "Fixing nested .claude-workflow directory..."
  mv "$NESTED_WORKFLOW"/* "$TARGET_WORKFLOW/" 2>/dev/null || true
  rmdir "$NESTED_WORKFLOW"
fi

# Fix .claude-workflow/agents/agents
NESTED_AGENTS="$TARGET_WORKFLOW/agents/agents"
if [ -d "$NESTED_AGENTS" ]; then
  echo "Fixing nested agents directory..."
  mv "$NESTED_AGENTS"/* "$TARGET_WORKFLOW/agents/" 2>/dev/null || true
  rmdir "$NESTED_AGENTS"
fi

echo ""
echo "✅ Claude Agent Workflow installed successfully!"
echo ""
echo "📂 Location: $TARGET_PATH"
echo ""
echo "🚀 Next steps:"
echo ""
echo "  If using Claude Code:"
echo "    1. Open the project in VS Code"
echo "    2. Run task: 'Claude Agent Flow: Start Architect Session'"
echo "    3. Or use: /skill multi-agent-architect-workflow"
echo ""
echo "  If using Claude API:"
echo "    1. See examples in .claude-workflow/examples/claude-api.md"
echo "    2. Set ANTHROPIC_API_KEY environment variable"
echo "    3. Run your implementation"
echo ""
echo "📚 Documentation: .claude-workflow/CLAUDE_AGENT_WORKFLOW.md"
echo ""
