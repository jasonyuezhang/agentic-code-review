/**
 * GitHub Integration Service
 * Handles fetching PR data and posting review comments
 */

const { Octokit } = require('@octokit/rest');
const { config } = require('../config');

class GitHubService {
  constructor() {
    this.octokit = new Octokit({
      auth: config.github.token,
    });
    this.owner = config.github.owner;
    this.repo = config.github.repo;
  }

  /**
   * Get PR details
   */
  async getPullRequest(prNumber) {
    try {
      const { data } = await this.octokit.pulls.get({
        owner: this.owner,
        repo: this.repo,
        pull_number: prNumber,
      });
      return data;
    } catch (error) {
      console.error(`Failed to fetch PR #${prNumber}:`, error.message);
      throw error;
    }
  }

  /**
   * Get files changed in PR
   */
  async getPRFiles(prNumber) {
    try {
      const files = await this.octokit.paginate(this.octokit.pulls.listFiles, {
        owner: this.owner,
        repo: this.repo,
        pull_number: prNumber,
        per_page: 100,
      });

      return files;
    } catch (error) {
      console.error(`Failed to fetch PR files for #${prNumber}:`, error.message);
      throw error;
    }
  }

  /**
   * Get diff for a specific file in PR
   */
  async getFileDiff(prNumber, filename) {
    try {
      const files = await this.getPRFiles(prNumber);
      const file = files.find(f => f.filename === filename);
      return file?.patch || '';
    } catch (error) {
      console.error(`Failed to fetch diff for ${filename}:`, error.message);
      return '';
    }
  }

  /**
   * Filter files based on configuration
   */
  filterFiles(files) {
    const { include, exclude, maxFileSize } = config.fileFilters;

    return files.filter(file => {
      // Check extension
      const hasValidExtension = include.some(ext => file.filename.endsWith(ext));
      if (!hasValidExtension) return false;

      // Check excluded paths
      const isExcluded = exclude.some(path => file.filename.includes(path));
      if (isExcluded) return false;

      // Check file size (GitHub returns changes in bytes)
      const fileSizeKB = (file.changes || 0) * 0.1; // Rough estimate
      if (fileSizeKB > maxFileSize) return false;

      // Only review modified or added files
      if (file.status !== 'modified' && file.status !== 'added') return false;

      return true;
    });
  }

  /**
   * Post review comment on PR
   */
  async postReviewComment(prNumber, comments) {
    try {
      // Get PR info to get the head SHA
      const pr = await this.getPullRequest(prNumber);

      // Create review with comments
      const { data } = await this.octokit.pulls.createReview({
        owner: this.owner,
        repo: this.repo,
        pull_number: prNumber,
        commit_id: pr.head.sha,
        body: this.formatReviewBody(comments),
        event: config.review.autoApprove ? 'APPROVE' : 'COMMENT',
        comments: comments.inline || [],
      });

      console.log(`Posted review on PR #${prNumber}`);
      return data;
    } catch (error) {
      console.error(`Failed to post review on PR #${prNumber}:`, error.message);
      throw error;
    }
  }

  /**
   * Format review body
   */
  formatReviewBody(comments) {
    const { general, stats } = comments;

    let body = '## 🤖 Automated Code Review\n\n';

    if (stats) {
      body += '### Summary\n';
      body += `- Files reviewed: ${stats.filesReviewed}\n`;
      body += `- Issues found: ${stats.issuesFound}\n`;
      body += `- Severity breakdown: `;
      body += `🔴 ${stats.critical || 0} critical, `;
      body += `🟡 ${stats.warning || 0} warnings, `;
      body += `🔵 ${stats.info || 0} info\n\n`;
    }

    if (general && general.length > 0) {
      body += '### General Findings\n\n';
      general.forEach(comment => {
        body += `#### ${comment.agent}\n`;
        body += `${comment.message}\n\n`;
      });
    }

    body += '\n---\n';
    body += '*Generated with [agentic-flow](https://github.com/ruvnet/agentic-flow)*';

    return body;
  }

  /**
   * Create inline comment
   */
  createInlineComment(filename, line, message, severity = 'warning') {
    const emoji = {
      critical: '🔴',
      warning: '🟡',
      info: '🔵',
    };

    return {
      path: filename,
      line: line,
      body: `${emoji[severity] || '🔵'} ${message}`,
    };
  }
}

module.exports = GitHubService;
