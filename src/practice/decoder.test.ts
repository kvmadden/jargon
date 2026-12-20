import { describe, expect, it } from 'vitest';
import { associationLabel, decodeIdentifier, identifierDecodes } from './decoder';

describe('identifier decoder data', () => {
  it('covers the opaque identifiers named for AIGP and CPHQ prep', () => {
    for (const id of [
      'ISO 42001',
      'ISO 42005',
      'ISO 22989',
      'ISO 23894',
      'GDPR Article 22',
      'NIST AI RMF',
      'FMEA',
      'OECD',
      'PDSA',
      'AUC',
      'Korea AI Basic Act',
      'FTC',
      'EEOC',
      'FDA',
      'Lean',
      'Six Sigma',
      'SDOH',
      'HRO',
      'CAHPS',
      'Joint Commission',
      'NIST AI RMF Playbook',
    ]) {
      expect(decodeIdentifier(id), id).toBeTruthy();
    }
  });

  it('labels real conventions, missing decodes, and never marks a fake official meaning as real', () => {
    expect(decodeIdentifier('PDSA')?.numberAssociation.kind).toBe('real');
    expect(decodeIdentifier('p-chart')?.numberAssociation.kind).toBe('real');
    expect(decodeIdentifier('ISO 42001')?.numberAssociation.kind).toBe('real');
    expect(decodeIdentifier('ISO 23894')?.numberAssociation.kind).toBe('none');
    expect(decodeIdentifier('ISO 22989')?.numberAssociation.kind).toBe('none');
    expect(decodeIdentifier('GDPR Article 22')?.numberAssociation.kind).toBe('none');
    expect(decodeIdentifier('ISO 23894')?.numberAssociation.text).toMatch(/no natural decode/i);
    expect(decodeIdentifier('ISO 23894')?.numberAssociation.text).not.toMatch(/2 \+ 3|risky ladder|2 × 3/i);
    for (const entry of identifierDecodes) {
      expect(['real', 'artificial', 'none']).toContain(entry.numberAssociation.kind);
      if (entry.numberAssociation.kind === 'artificial') {
        expect(associationLabel(entry.numberAssociation.kind)).toBe('artificial association');
      }
      if (entry.numberAssociation.kind === 'real') {
        expect(entry.numberAssociation.text.toLowerCase()).not.toMatch(
          /artificial (association|study aid|mnemonic)/,
        );
      }
    }
  });

  it('keeps reverse reconstruction pointed at the same identifier', () => {
    const iso = decodeIdentifier('42001');
    expect(iso?.reverseReconstruction).toMatch(/42001/);
    expect(decodeIdentifier('FMEA')?.literalExpansion).toMatch(/Failure Modes and Effects Analysis/);
    expect(decodeIdentifier('OECD')?.literalExpansion).toMatch(
      /Organisation for Economic Co-operation and Development/,
    );
  });
});

it('gives every search term one owner, including the names of organizations and their publications', () => {
  const collisions: string[] = [];
  for (const entry of identifierDecodes) {
    for (const key of [entry.id, entry.identifier, ...entry.aliases]) {
      const result = decodeIdentifier(key);
      if (result?.id !== entry.id) collisions.push(key + ' points to ' + result?.id + ' instead of ' + entry.id);
    }
  }
  expect(collisions).toEqual([]);
});
