import { describe, expect, it } from 'vitest';
import { rankCommands } from './command-palette';
import { searchPlaces } from './search-places';

describe('translation entry points', () => {
  it.each(['translate','translator','translation','plain english','acronym','scan','paste'])('finds the scanner for %s', input => {
    expect(rankCommands(input, searchPlaces())[0].target).toBe('/spotted');
  });
  it('keeps translator preferences in settings', () => {
    expect(rankCommands('translator settings', searchPlaces())[0].target).toBe('/settings');
  });
});
