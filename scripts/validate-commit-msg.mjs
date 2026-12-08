import fs from "node:fs";

const commitMsgFile = process.argv[2];

if (!commitMsgFile) {
  console.error("Error: Commit message file is missing.");
  process.exit(1);
}

const commitMessage = fs.readFileSync(commitMsgFile, "utf8").trim();

const lines = commitMessage.split(/\r?\n/);
const subject = lines[0].trim();

// cc 1.0.0
const conventionalCommitRegex =
  /^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\([a-z0-9][a-z0-9._/-]*\))?(!)?: (.+)$/i;

// jira key
// const jiraIssueKeyRegex = /\b[A-Z][A-Z0-9_]*-\d+\b/;

// validate structure
const conventionalMatch = subject.match(conventionalCommitRegex);

if (!conventionalMatch) {
  console.error("\nInvalid commit message!");
  console.error("\nExpected format:");
  console.error("  <type>[optional scope][!]: <description>");

  console.error("\nAllowed types:");
  console.error(
    "  feat, fix, docs, style, refactor, perf, test, build, ci, chore, revert"
  );

  console.error("\nExamples:");
  console.error("  feat: BOOK-123 add login functionality");
  console.error("  feat(auth): BOOK-123 add login functionality");
  console.error("  fix(sidebar): BOOK-456 resolve navigation issue");
  console.error("  feat(api)!: BOOK-789 update API response");

  process.exit(1);
}

// validate jira key
// const description = conventionalMatch[4];

// if (!jiraIssueKeyRegex.test(description)) {
//   console.error("\nMissing Jira issue key in commit message!");
//   console.error("\nExpected format:");
//   console.error("  <type>(<scope>): <JIRA-KEY> <description>");

//   console.error("\nExamples:");
//   console.error("  feat: BOOK-123 add login functionality");
//   console.error("  fix(auth): BOOK-456 resolve login issue");

//   process.exit(1);
// }

// validate BREAKING CHANGE footer casing and format
const breakingChangeFooterRegex = /^BREAKING CHANGE: .+$/;

const breakingChangeFooters = lines.filter((line) =>
  /^BREAKING CHANGE:/i.test(line.trim())
);

for (const footer of breakingChangeFooters) {
  if (!breakingChangeFooterRegex.test(footer.trim())) {
    console.error("\nInvalid BREAKING CHANGE footer!");
    console.error(
      "The footer must use uppercase BREAKING CHANGE followed by ': ' and a description."
    );

    process.exit(1);
  }
}

// Breaking change -> ! or BREAKING CHANGE footer
const hasBreakingChangeMarker = Boolean(conventionalMatch[3]);
const hasBreakingChangeFooter = breakingChangeFooters.length > 0;

if (hasBreakingChangeMarker && hasBreakingChangeFooter) {
  console.log("Both ! and BREAKING CHANGE footer are present. This is valid.");
}

console.log("Commit message is valid.");
console.log("Conventional Commits: passed.");
// console.log("Jira issue key: passed.");
