import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Settings from './settings';
import { useUserStore } from '../stores/user-store';
import { useSettingsStore } from '../stores/settings-store';
import { fetchUserProfile } from '../lib/data';
import { isJargonOwner } from '../features/feedback/data';

vi.mock('../features/feedback/data', () => ({
  isJargonOwner: vi.fn(),
}));

// Mock useNavigate
const mockNavigate = vi.fn();
const mockEnsureSettings = vi.fn();
const mockUpdateSettings = vi.fn();
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Mock data-fetching module
vi.mock('../lib/data', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/data')>();
  return {
    ...actual,
    fetchUserProfile: vi.fn(),
    upsertUserProfile: vi.fn(),
    pickLivedIcons: vi.fn(),
    generateLivedIconImage: vi.fn(),
    generateLivedIconImageFromPrompt: vi.fn(),
  };
});

describe('Settings route', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(isJargonOwner).mockResolvedValue(false);
    const settings = {
      user_id: 'curator',
      personalization_enabled: true,
      ingestion_cadence: 'weekly',
      streak_freezes_available: 2,
    } as any;
    mockEnsureSettings.mockResolvedValue(settings);
    mockUpdateSettings.mockResolvedValue(undefined);
    useUserStore.setState({
      user: { id: 'curator' } as any,
      session: null,
      loading: false,
    });
    useSettingsStore.setState({
      settings,
      ensureExists: mockEnsureSettings,
      update: mockUpdateSettings,
    });
    vi.mocked(fetchUserProfile).mockResolvedValue({
      id: 'curator',
      display_name: 'Ada Example',
      active_domain: 'coding',
      profile_version: 1,
      interests: [],
    } as any);
  });

  it('renders settings title and options when loaded', async () => {
    render(
      <MemoryRouter>
        <Settings />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'settings' })).toBeInTheDocument();
      expect(screen.getByText('personalize my translator')).toBeInTheDocument();
      expect(screen.getByText('how often new terms arrive')).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'streak freezes' })).toBeInTheDocument();
      expect(screen.getByText(/2 freezes available/i)).toBeInTheDocument();
      expect(screen.getByText(/refills monthly \(up to 2\)/i)).toBeInTheDocument();
    });
  });

  it('opens a gift with the guided Agentic Era course preselected', async () => {
    render(
      <MemoryRouter>
        <Settings />
      </MemoryRouter>,
    );

    const button = await screen.findByRole('button', {
      name: /gift the Agentic Era operator course/i,
    });
    fireEvent.click(button);

    expect(mockNavigate).toHaveBeenCalledWith(
      '/gift/send?program=agentic-era-operator',
    );
  });

  it('hides the diagnostic section from a learner in a production build', async () => {
    vi.stubEnv('DEV', false);
    render(
      <MemoryRouter>
        <Settings />
      </MemoryRouter>,
    );
    await screen.findByRole('heading', { name: 'settings' });
    await waitFor(() => expect(isJargonOwner).toHaveBeenCalled());
    expect(screen.queryByRole('heading', { name: 'diagnostic' })).not.toBeInTheDocument();
    expect(screen.queryByText(/ping the edge function/i)).not.toBeInTheDocument();
  });

  it('shows the diagnostic section to the owner in a production build', async () => {
    vi.stubEnv('DEV', false);
    vi.mocked(isJargonOwner).mockResolvedValue(true);
    render(
      <MemoryRouter>
        <Settings />
      </MemoryRouter>,
    );
    expect(await screen.findByRole('heading', { name: 'diagnostic' })).toBeInTheDocument();
  });

  it('shows the diagnostic section in a development build', async () => {
    vi.stubEnv('DEV', true);
    render(
      <MemoryRouter>
        <Settings />
      </MemoryRouter>,
    );
    expect(await screen.findByRole('heading', { name: 'diagnostic' })).toBeInTheDocument();
  });
});
