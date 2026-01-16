/**
 * Configuration for Agentic Code Review
 */

require('dotenv').config();

const config = {
  // GitHub Configuration
  github: {
    token: process.env.GITHUB_TOKEN,
    owner: process.env.GITHUB_OWNER || 'jasonyuezhang',
    repo: process.env.GITHUB_REPO || 'prflow',
  },

  // Anthropic/Claude Configuration
  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY,
    model: process.env.CLAUDE_MODEL || 'claude-sonnet-4-5-20250929',
  },

  // Review Agent Configuration
  agents: {
    security: {
      name: 'Security Auditor',
      task: 'Review code for security vulnerabilities, authentication issues, data exposure, and OWASP top 10 risks',
      type: 'reviewer',
      enabled: process.env.ENABLE_SECURITY_REVIEW !== 'false',
    },
    performance: {
      name: 'Performance Analyzer',
      task: 'Analyze code for performance issues, optimization opportunities, inefficient algorithms, and resource usage',
      type: 'perf-analyzer',
      enabled: process.env.ENABLE_PERFORMANCE_REVIEW !== 'false',
    },
    style: {
      name: 'Style Checker',
      task: 'Verify code follows style guidelines, naming conventions, documentation standards, and best practices',
      type: 'code-analyzer',
      enabled: process.env.ENABLE_STYLE_REVIEW !== 'false',
    },
    testing: {
      name: 'Test Engineer',
      task: 'Validate test coverage, test quality, edge cases, and identify untested code paths',
      type: 'tester',
      enabled: process.env.ENABLE_TEST_REVIEW !== 'false',
    },
  },

  // Review Settings
  review: {
    // Minimum confidence level to post comments (0-100)
    minConfidence: parseInt(process.env.MIN_CONFIDENCE || '70', 10),

    // Maximum comments per PR to avoid overwhelming
    maxCommentsPerPR: parseInt(process.env.MAX_COMMENTS_PER_PR || '20', 10),

    // Post review as single comment vs inline comments
    consolidatedReview: process.env.CONSOLIDATED_REVIEW === 'true',

    // Auto-approve PRs that pass all checks
    autoApprove: process.env.AUTO_APPROVE === 'true',
  },

  // File filters
  fileFilters: {
    // File extensions to review
    include: (process.env.FILE_EXTENSIONS || '.js,.ts,.jsx,.tsx,.py,.java,.go').split(','),

    // Paths to exclude from review
    exclude: (process.env.EXCLUDE_PATHS || 'node_modules,dist,build,.next,coverage').split(','),

    // Maximum file size in KB to review
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE_KB || '500', 10),
  },
};

// Validation
function validateConfig() {
  const errors = [];

  if (!config.github.token) {
    errors.push('GITHUB_TOKEN is required');
  }

  if (!config.anthropic.apiKey) {
    errors.push('ANTHROPIC_API_KEY is required');
  }

  if (errors.length > 0) {
    throw new Error(`Configuration errors:\n${errors.join('\n')}`);
  }
}

module.exports = { config, validateConfig };
