import { describe, expect, it } from 'vitest';
import { resolveBuildSha, stampBuildSha } from '../../build-sha';

const SHA = '08b40ddbeff8d90a7a2c2eab79efeabfbb34ea48';
const noGit = () => {
  throw new Error('not a git repository');
};

describe('build marker', () => {
  it('uses the full commit Vercel builds from', () => {
    expect(resolveBuildSha({ VERCEL_GIT_COMMIT_SHA: SHA }, noGit)).toBe(SHA);
  });
  it('asks git for the full commit when Vercel gives none', () => {
    expect(resolveBuildSha({}, () => `${SHA}\n`)).toBe(SHA);
  });
  it('never stamps a short SHA', () => {
    expect(resolveBuildSha({ VERCEL_GIT_COMMIT_SHA: '08b40dd' }, () => '08b40dd')).toBe('dev');
  });
  it('falls back to dev with no git', () => {
    expect(resolveBuildSha({}, noGit)).toBe('dev');
  });
  it('stamps exactly the full SHA on the html element', () => {
    const html = stampBuildSha('<!doctype html><html lang="en"><head></head></html>', resolveBuildSha({}, () => SHA));
    expect(html).toContain(`<html data-build-sha="${SHA}" lang="en">`);
  });
});
