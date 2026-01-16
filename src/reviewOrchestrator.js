/**
 * Review Orchestrator
 * Coordinates parallel code review agents using agentic-flow
 */

const { config } = require('./config');
const GitHubService = require('./services/githubService');

class ReviewOrchestrator {
  constructor() {
    this.githubService = new GitHubService();
  }

  /**
   * Review a pull request
   */
  async reviewPR(prNumber) {
    console.log(`\n🔍 Starting code review for PR #${prNumber}...`);

    try {
      // Fetch PR details and files
      console.log('Fetching PR data...');
      const pr = await this.githubService.getPullRequest(prNumber);
      const allFiles = await this.githubService.getPRFiles(prNumber);
      const files = this.githubService.filterFiles(allFiles);

      console.log(`Found ${files.length} files to review (${allFiles.length} total)`);

      if (files.length === 0) {
        console.log('No files to review after filtering');
        return;
      }

      // Run parallel review agents
      const reviews = await this.runParallelReviews(pr, files);

      // Aggregate and post results
      await this.postReview(prNumber, reviews, files);

      console.log(`\n✅ Code review completed for PR #${prNumber}`);
    } catch (error) {
      console.error(`\n❌ Code review failed for PR #${prNumber}:`, error.message);
      throw error;
    }
  }

  /**
   * Run parallel review agents
   */
  async runParallelReviews(pr, files) {
    const { agents } = config;
    const enabledAgents = Object.entries(agents).filter(([_, agent]) => agent.enabled);

    console.log(`\nRunning ${enabledAgents.length} parallel review agents...`);

    // Create review promises for each agent
    const reviewPromises = enabledAgents.map(([key, agent]) => {
      return this.runAgentReview(key, agent, pr, files);
    });

    // Wait for all agents to complete
    const results = await Promise.allSettled(reviewPromises);

    // Process results
    const reviews = {};
    results.forEach((result, index) => {
      const [key] = enabledAgents[index];
      if (result.status === 'fulfilled') {
        reviews[key] = result.value;
        console.log(`✅ ${agents[key].name} completed`);
      } else {
        console.error(`❌ ${agents[key].name} failed:`, result.reason.message);
        reviews[key] = { error: result.reason.message };
      }
    });

    return reviews;
  }

  /**
   * Run individual agent review
   */
  async runAgentReview(agentKey, agentConfig, pr, files) {
    // Simulate agentic-flow Task execution
    // In real implementation, this would use agentic-flow's Task function
    // For now, we'll use a simplified version that mimics the behavior

    const context = this.buildReviewContext(pr, files);
    const prompt = this.buildReviewPrompt(agentConfig, context);

    // Note: Real implementation would use agentic-flow's Task:
    // await Task(agentConfig.name, prompt, agentConfig.type);

    // For now, simulate with a basic structure
    const findings = await this.simulateAgentReview(agentConfig, context, prompt);

    return {
      agent: agentConfig.name,
      findings: findings,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Build review context from PR and files
   */
  buildReviewContext(pr, files) {
    return {
      pr: {
        number: pr.number,
        title: pr.title,
        description: pr.body,
        author: pr.user.login,
        baseBranch: pr.base.ref,
        headBranch: pr.head.ref,
      },
      files: files.map(f => ({
        filename: f.filename,
        status: f.status,
        additions: f.additions,
        deletions: f.deletions,
        changes: f.changes,
        patch: f.patch,
      })),
      stats: {
        filesChanged: files.length,
        totalAdditions: files.reduce((sum, f) => sum + f.additions, 0),
        totalDeletions: files.reduce((sum, f) => sum + f.deletions, 0),
      },
    };
  }

  /**
   * Build review prompt for agent
   */
  buildReviewPrompt(agentConfig, context) {
    return `You are a ${agentConfig.name}. ${agentConfig.task}.

Review the following pull request:

**PR #${context.pr.number}**: ${context.pr.title}
**Author**: ${context.pr.author}
**Branch**: ${context.pr.headBranch} → ${context.pr.baseBranch}

**Files Changed** (${context.stats.filesChanged}):
${context.files.map(f => `- ${f.filename} (+${f.additions}/-${f.deletions})`).join('\n')}

For each file, analyze the diff and identify issues related to your role.

**Diff Content**:
${context.files.map(f => {
  return `\n### ${f.filename}\n\`\`\`diff\n${f.patch}\n\`\`\``;
}).join('\n')}

Provide your findings in JSON format:
{
  "issues": [
    {
      "file": "filename.js",
      "line": 42,
      "severity": "critical|warning|info",
      "message": "Description of the issue",
      "suggestion": "Optional suggestion for fix"
    }
  ],
  "summary": "Overall assessment"
}`;
  }

  /**
   * Simulate agent review (placeholder for agentic-flow integration)
   */
  async simulateAgentReview(agentConfig, context, prompt) {
    // This is a placeholder that returns mock findings
    // In real implementation, this would call agentic-flow's Task function
    // which would use Claude/Anthropic API to perform the actual review

    console.log(`  → ${agentConfig.name} analyzing ${context.files.length} files...`);

    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Return mock findings structure
    return {
      issues: [],
      summary: `${agentConfig.name} review completed. Connect Anthropic API for real analysis.`,
    };
  }

  /**
   * Post aggregated review to GitHub
   */
  async postReview(prNumber, reviews, files) {
    console.log('\nAggregating review results...');

    const comments = {
      general: [],
      inline: [],
      stats: {
        filesReviewed: files.length,
        issuesFound: 0,
        critical: 0,
        warning: 0,
        info: 0,
      },
    };

    // Process each agent's findings
    Object.entries(reviews).forEach(([key, review]) => {
      if (review.error) {
        comments.general.push({
          agent: review.agent || key,
          message: `Error during review: ${review.error}`,
        });
        return;
      }

      if (review.findings) {
        // Add general comment
        comments.general.push({
          agent: review.agent,
          message: review.findings.summary || 'No summary provided',
        });

        // Process issues
        if (review.findings.issues && review.findings.issues.length > 0) {
          review.findings.issues.forEach(issue => {
            comments.stats.issuesFound++;
            comments.stats[issue.severity] = (comments.stats[issue.severity] || 0) + 1;

            // Create inline comment if within limit
            if (comments.inline.length < config.review.maxCommentsPerPR) {
              comments.inline.push(
                this.githubService.createInlineComment(
                  issue.file,
                  issue.line,
                  `**${review.agent}**: ${issue.message}${issue.suggestion ? `\n\n💡 ${issue.suggestion}` : ''}`,
                  issue.severity
                )
              );
            }
          });
        }
      }
    });

    // Post review to GitHub
    if (config.review.consolidatedReview || comments.inline.length === 0) {
      // Post as single comment
      comments.inline = [];
    }

    console.log(`\nPosting review with ${comments.inline.length} inline comments...`);
    await this.githubService.postReviewComment(prNumber, comments);
  }
}

module.exports = ReviewOrchestrator;
