/** Minimal GitHub REST client; pass GITHUB_TOKEN in CI for higher rate limits. */
export function createGitHub({ token = process.env.GITHUB_TOKEN, fetcher = globalThis.fetch } = {}) {
  const headers = { accept: 'application/vnd.github+json', 'user-agent': 'pwa-app-store' };
  if (token) headers.authorization = `Bearer ${token}`;
  const get = async (path, accept) => {
    const response = await fetcher(`https://api.github.com${path}`, { headers: accept ? { ...headers, accept } : headers });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`GitHub ${response.status} for ${path}`);
    return accept ? response.text() : response.json();
  };
  return {
    /** Every public repo of the owner, page by page. */
    async listRepos(owner) {
      const all = [];
      for (let page = 1; ; page += 1) {
        const batch = (await get(`/users/${owner}/repos?per_page=100&page=${page}`)) ?? [];
        all.push(...batch);
        if (batch.length < 100) return all;
      }
    },
    /** A file's text from the default branch, or null when it does not exist. */
    getFile: (owner, repo, path) => get(`/repos/${owner}/${repo}/contents/${path}`, 'application/vnd.github.raw'),
    getRepo: (owner, repo) => get(`/repos/${owner}/${repo}`),
  };
}
