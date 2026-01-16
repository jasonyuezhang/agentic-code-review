#!/usr/bin/env node

/**
 * Agentic Code Review
 * Automated code review using agentic-flow multi-agent system
 */

const { validateConfig } = require('./src/config');
const ReviewOrchestrator = require('./src/reviewOrchestrator');

// Parse command line arguments
const args = process.argv.slice(2);
const command = args[0];
const prNumber = parseInt(args[1], 10);

async function main() {
  try {
    // Validate configuration
    validateConfig();

    const orchestrator = new ReviewOrchestrator();

    switch (command) {
      case 'review':
        if (!prNumber || isNaN(prNumber)) {
          console.error('Usage: npm start review <PR_NUMBER>');
          process.exit(1);
        }
        await orchestrator.reviewPR(prNumber);
        break;

      case 'help':
      default:
        printHelp();
        break;
    }
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
}

function printHelp() {
  console.log(`
🤖 Agentic Code Review
Automated code review using agentic-flow multi-agent system

Usage:
  npm start review <PR_NUMBER>    Review a specific pull request
  npm start help                  Show this help message

Examples:
  npm start review 123            Review PR #123
  npm start review 456            Review PR #456

Environment Variables:
  GITHUB_TOKEN          GitHub personal access token (required)
  ANTHROPIC_API_KEY     Anthropic API key for Claude (required)
  GITHUB_OWNER          Repository owner (default: jasonyuezhang)
  GITHUB_REPO           Repository name (default: prflow)

Agent Configuration:
  ENABLE_SECURITY_REVIEW      Enable security auditor (default: true)
  ENABLE_PERFORMANCE_REVIEW   Enable performance analyzer (default: true)
  ENABLE_STYLE_REVIEW         Enable style checker (default: true)
  ENABLE_TEST_REVIEW          Enable test engineer (default: true)

Review Settings:
  MIN_CONFIDENCE              Minimum confidence level 0-100 (default: 70)
  MAX_COMMENTS_PER_PR         Maximum inline comments (default: 20)
  CONSOLIDATED_REVIEW         Post as single comment (default: false)
  AUTO_APPROVE                Auto-approve passing PRs (default: false)

File Filters:
  FILE_EXTENSIONS            Extensions to review (default: .js,.ts,.jsx,.tsx)
  EXCLUDE_PATHS              Paths to exclude (default: node_modules,dist,build)
  MAX_FILE_SIZE_KB           Max file size in KB (default: 500)
  `);
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = { ReviewOrchestrator };
