import { describe, expect, it } from 'vitest';
import { demoLinks } from './demo-links';
import { studyDestination } from '../practice/study-path';

describe('guest lesson links', () => {
  it.each(['cphq', 'cphq-test', 'resume-test', 'managed-care', 'interview', 'mc-variation', 'ai-review', 'resume-mix'])(
    'preserves only the original %s destination when a guest chooses to sign in', key => {
      const { href, signIn, home, quality } = demoLinks('?study=' + key + '&notes=discard&next=https://example.org');
      expect(href).toBe('/demo?study=' + key);
      expect(home).toBe('/?study=' + key);
      expect(signIn).toBe('/?study=' + key + '&signin=1');
      expect(studyDestination(signIn.slice(1))).toBe(studyDestination('?study=' + key));
      expect(quality).toBe(key.startsWith('cphq'));
    },
  );

  it('drops an unrecognized study key and arbitrary return URLs', () => {
    expect(demoLinks('?study=//example.org&next=discard')).toMatchObject({
      href: '/demo', home: '/', signIn: '/?signin=1', quality: false,
    });
  });
});
