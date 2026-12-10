// The commit a build came from, stamped on <html data-build-sha="..."> so a
// live check (vqa live) can match the deployed page to an exact commit.
//
// Always the full 40 character SHA, never the short form: a short prefix can
// match more than one commit, so strict checks refuse it. Vercel provides the
// commit as VERCEL_GIT_COMMIT_SHA. Elsewhere git is asked. Anything that is
// not a full SHA (no git, a shallow oddity) falls back to "dev".

const FULL_SHA = /^[0-9a-f]{40}$/;

export function resolveBuildSha(env: Record<string, string | undefined>, readGitHead: () => string): string {
  const fromEnv = env.VERCEL_GIT_COMMIT_SHA?.trim().toLowerCase();
  if (fromEnv && FULL_SHA.test(fromEnv)) return fromEnv;
  try {
    const fromGit = readGitHead().trim().toLowerCase();
    if (FULL_SHA.test(fromGit)) return fromGit;
  } catch {
    // No git here. Fall through to the development marker.
  }
  return 'dev';
}

export function stampBuildSha(html: string, sha: string): string {
  return html.replace('<html', `<html data-build-sha="${sha}"`);
}
