export interface NodePackage {
  name: string;
  version: string;
}

export enum PkgJson {
  Path = '/package.json',
}

export enum NodeDependencyType {
  Default = 'dependencies',
  Dev = 'devDependencies',
  Peer = 'peerDependencies',
  Optional = 'optionalDependencies',
}

// Preserve the original fallback so callers can still add dependencies offline.
export async function getLatestNodeVersion(name: string): Promise<NodePackage> {
  const fallback = { name, version: 'latest' };
  try {
    const response = await fetch(`https://registry.npmjs.org/${encodeURIComponent(name)}/latest`, {
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return fallback;
    const data = (await response.json()) as { version?: unknown };
    return typeof data.version === 'string' && data.version
      ? { name, version: data.version }
      : fallback;
  } catch {
    return fallback;
  }
}
