// ---------------------------------------------------------------------------
// Momentum showcase file. Excerpt from the pre-interview readiness screen
// (frontend/interviewer/src/components/DeviceCheck.jsx in the private codebase),
// with the React state wiring removed so the helpers can be read on their own.
// Supporting code only: interview orchestration, prompts, repository analysis,
// challenge generation and evaluation live in the private repository.
// ---------------------------------------------------------------------------

/**
 * Normalise anything a candidate might paste ("https://github.com/a/b",
 * "github.com/a/b.git", "git@github.com:a/b.git") into "owner/repo".
 * Returns '' for anything that is not a plain two-part GitHub repository path.
 */
export function repositoryNameFromInput(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  let path = raw;
  try {
    if (/^https?:\/\//i.test(raw)) {
      const url = new URL(raw);
      if (url.hostname.toLowerCase() !== 'github.com') return '';
      path = url.pathname;
    } else {
      path = raw.replace(/^git@github\.com:/i, '');
    }
  } catch (_) {
    return '';
  }
  const parts = path.replace(/^\/+|\/+$/g, '').replace(/\.git$/i, '').split('/');
  if (parts.length !== 2 || !parts.every((part) => /^[A-Za-z0-9_.-]+$/.test(part))) return '';
  return `${parts[0]}/${parts[1]}`;
}

/**
 * Pick the repository to pre-select for the interview:
 *   1. the repository already selected in this GitHub session, otherwise
 *   2. the first repository the account can access that is linked in the resume.
 * Only repositories returned by the GitHub API for the connected account are
 * eligible; the backend re-checks the selection against the session as well.
 */
export function pickRepositoryForInterview(repositories, resumeText, previousFullName) {
  const repos = repositories || [];
  const previous = repos.find((repo) => repo.full_name === previousFullName);
  if (previous) return previous;

  const resumeLinks = [...String(resumeText || '').matchAll(/(?:https?:\/\/)?github\.com\/([^/\s)]+\/[^/\s?#)]+)/gi)]
    .map((match) => repositoryNameFromInput(`https://github.com/${match[1]}`));

  return repos.find((repo) => resumeLinks.some((name) => name.toLowerCase() === repo.full_name.toLowerCase())) || null;
}
