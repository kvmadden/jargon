import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { IdentifierDecode } from './IdentifierDecode';

it('shows a real convention for PDSA and a missing decode for ISO 23894', () => {
  const { rerender } = render(<IdentifierDecode query="PDSA" />);
  expect(screen.getByText(/real naming convention/)).toBeTruthy();
  expect(screen.getAllByText(/Plan, Do, Study, Act/).length).toBeGreaterThan(0);
  rerender(<IdentifierDecode query="ISO 23894" />);
  expect(screen.getAllByText(/no natural decode/i).length).toBeGreaterThan(0);
  expect(screen.queryByText(/artificial study aid/i)).toBeNull();
  rerender(<IdentifierDecode query="unknown opaque id" />);
  expect(screen.getByText(/no catalog decode on file/i)).toBeTruthy();
});
