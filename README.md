# 🤖 Agentic Code Review

Automated code review system powered by [agentic-flow](https://github.com/ruvnet/agentic-flow) multi-agent orchestration.

## Features

- **Parallel Multi-Agent Review**: Four specialized agents review code simultaneously
  - 🛡️ **Security Auditor**: Detects vulnerabilities and security issues
  - ⚡ **Performance Analyzer**: Identifies optimization opportunities
  - 🎨 **Style Checker**: Enforces code standards and best practices
  - 🧪 **Test Engineer**: Validates test coverage and quality

- **GitHub Integration**: Native PR review posting with inline comments
- **Configurable**: Fine-tune agents, file filters, and review behavior
- **Production-Ready**: Built on agentic-flow's SONA self-learning system

## Prerequisites

- Node.js >= 18.0.0
- GitHub Personal Access Token with `repo` scope
- Anthropic API Key (for Claude)

## Quick Start

### 1. Installation

```bash
cd /Volumes/dock/src/agentic-code-review
npm install
```

### 2. Configuration

```bash
# Create .env file from template
npm run setup

# Edit .env with your credentials
nano .env
```

Required environment variables:
```env
GITHUB_TOKEN=ghp_your_github_token_here
ANTHROPIC_API_KEY=sk-ant-your_anthropic_key_here
GITHUB_OWNER=jasonyuezhang
GITHUB_REPO=prflow
```

### 3. Review a Pull Request

```bash
# Review PR #123
npm start review 123

# Or using the binary
./index.js review 123
```

## Configuration

### Agent Control

Enable or disable specific review agents:

```env
ENABLE_SECURITY_REVIEW=true
ENABLE_PERFORMANCE_REVIEW=true
ENABLE_STYLE_REVIEW=true
ENABLE_TEST_REVIEW=true
```

### Review Behavior

```env
# Minimum confidence level to post comments (0-100)
MIN_CONFIDENCE=70

# Maximum inline comments per PR
MAX_COMMENTS_PER_PR=20

# Post as single consolidated comment instead of inline
CONSOLIDATED_REVIEW=false

# Automatically approve PRs that pass all checks
AUTO_APPROVE=false
```

### File Filtering

```env
# File extensions to review
FILE_EXTENSIONS=.js,.ts,.jsx,.tsx,.py,.java,.go

# Paths to exclude
EXCLUDE_PATHS=node_modules,dist,build,.next,coverage

# Maximum file size in KB
MAX_FILE_SIZE_KB=500
```

## Architecture

```
agentic-code-review/
├── index.js                    # CLI entry point
├── src/
│   ├── config.js              # Configuration management
│   ├── reviewOrchestrator.js  # Parallel agent coordination
│   └── services/
│       └── githubService.js   # GitHub API integration
├── .env                       # Environment configuration
└── package.json
```

### Review Flow

1. **Fetch PR Data**: Retrieves PR metadata and changed files
2. **Filter Files**: Applies extension, path, and size filters
3. **Parallel Review**: Spawns 4 agents concurrently using agentic-flow
4. **Aggregate Results**: Collects findings from all agents
5. **Post Review**: Creates GitHub review with inline comments

## Usage Examples

### Basic Review

```bash
npm start review 456
```

### Review with Custom Configuration

```bash
# Temporarily override settings
CONSOLIDATED_REVIEW=true npm start review 789
```

### Multiple Repository Support

```bash
# Review propel-gtm repo
GITHUB_OWNER=propel-gtm GITHUB_REPO=propel-gtm npm start review 123
```

## Agentic-Flow Integration

This project uses [agentic-flow](https://github.com/ruvnet/agentic-flow) for AI agent orchestration:

```javascript
// Conceptual example (simplified)
await Promise.all([
  Task('Security Auditor', 'Review for vulnerabilities', 'reviewer'),
  Task('Performance Analyzer', 'Check optimization', 'perf-analyzer'),
  Task('Style Checker', 'Verify standards', 'code-analyzer'),
  Task('Test Engineer', 'Validate coverage', 'tester'),
]);
```

### Key Capabilities

- **66 Specialized Agents**: Access to pre-trained domain-specific agents
- **213 MCP Tools**: Extended functionality via Model Context Protocol
- **SONA Learning**: Agents improve automatically through usage
- **Flash Attention**: 2-7x faster processing with memory optimization

## Extending the System

### Add Custom Agents

Edit `src/config.js`:

```javascript
agents: {
  // Existing agents...
  accessibility: {
    name: 'Accessibility Checker',
    task: 'Review for WCAG compliance and accessibility issues',
    type: 'accessibility-analyzer',
    enabled: process.env.ENABLE_ACCESSIBILITY_REVIEW !== 'false',
  },
}
```

### Custom Review Logic

Modify `src/reviewOrchestrator.js` to implement custom analysis:

```javascript
async runAgentReview(agentKey, agentConfig, pr, files) {
  // Custom preprocessing
  const context = this.buildReviewContext(pr, files);

  // Call agentic-flow Task
  await Task(agentConfig.name, prompt, agentConfig.type);

  // Custom postprocessing
  return findings;
}
```

## Troubleshooting

### Common Issues

**Authentication Errors**
```bash
# Verify GitHub token has repo scope
gh auth status

# Verify Anthropic API key is valid
curl https://api.anthropic.com/v1/messages \
  -H "x-api-key: $ANTHROPIC_API_KEY" \
  -H "anthropic-version: 2023-06-01"
```

**No Files Reviewed**
- Check file extension filters in `.env`
- Verify files aren't in excluded paths
- Check file size limits

**Agent Failures**
- Ensure Anthropic API key is valid
- Check API rate limits
- Review agent configuration in `src/config.js`

## Performance

- **Parallel Execution**: All agents run concurrently
- **Flash Attention**: 2.49x-7.47x speedup on large diffs
- **Smart Caching**: Avoids redundant API calls
- **Rate Limiting**: Respects GitHub and Anthropic limits

## Security

- ✅ Environment variables for secrets
- ✅ No credentials in code
- ✅ Minimal GitHub permissions (repo scope)
- ✅ Read-only by default (review only, no merge)

## Contributing

Contributions welcome! This project integrates:
- [agentic-flow](https://github.com/ruvnet/agentic-flow) for agent orchestration
- [@octokit/rest](https://github.com/octokit/rest.js) for GitHub API
- [Anthropic Claude](https://www.anthropic.com/) for AI capabilities

## License

MIT

## Related Projects

- **prflow**: PR workflow automation - https://github.com/jasonyuezhang/prflow
- **agentic-flow**: Multi-agent AI orchestration - https://github.com/ruvnet/agentic-flow

---

Built with ❤️ using agentic-flow
