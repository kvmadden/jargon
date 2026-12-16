import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LessonSummary from './lesson-summary';
import { useUserStore } from '../stores/user-store';
import { useStudyData } from '../lib/use-study-data';

vi.mock('../lib/use-study-data', () => ({
  useStudyData: vi.fn(() => ({ status: 'loading', picture: null })),
}));

describe('LessonSummary study data', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useUserStore.setState({ user: { id: 'curator' } as never, session: null, loading: false });
  });

  it('shares the dictionary already held instead of asking for it again', () => {
    render(
      <MemoryRouter>
        <LessonSummary />
      </MemoryRouter>,
    );
    expect(useStudyData).toHaveBeenCalledWith({ reuseTerms: true });
  });
});
