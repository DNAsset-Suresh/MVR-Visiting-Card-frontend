import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LandingPage } from '../pages/LandingPage';
import { ThemeProvider } from '../context/ThemeContext';
import { publicApi } from '../api/endpoints';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: null, loading: false }),
}));

vi.mock('../api/endpoints', () => ({
  publicApi: {
    getStats: vi.fn(),
  },
}));

describe('LandingPage 3D SaaS Experience & Fallback', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    publicApi.getStats.mockResolvedValue({
      data: {
        totalCompanies: 12,
        totalCardsProcessed: 28,
        totalContacts: 25,
        extractionSuccessRate: 96.4,
      },
    });
  });

  it('renders hero, features, workflow, live statistics, and interactive FAQ/demo', async () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <LandingPage />
        </ThemeProvider>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /smart visiting card manager/i })).toBeInTheDocument();
    expect(screen.getByText(/scan • digitize • organize • connect/i)).toBeInTheDocument();
    expect(screen.getByText('Powered by Gemini AI')).toBeInTheDocument();
    expect(screen.getByText('AI Card Scanning')).toBeInTheDocument();
    expect(screen.getByText('Smart Contact Hub')).toBeInTheDocument();
    expect(screen.getByText('Cross-Device Sync')).toBeInTheDocument();
    expect(screen.getByText('Secure & Private')).toBeInTheDocument();
    expect(screen.getByText('Upload Card')).toBeInTheDocument();
    expect(screen.getByText('Let AI Work')).toBeInTheDocument();
    expect(screen.getByText('Manage & Share')).toBeInTheDocument();

    // Live MongoDB statistics rendered
    await waitFor(() => {
      expect(screen.getByText('28')).toBeInTheDocument();
      expect(screen.getByText('25')).toBeInTheDocument();
      expect(screen.getByText('96.4%')).toBeInTheDocument();
    });

    // Interactive Watch Demo modal
    await userEvent.click(screen.getByRole('button', { name: /watch demo/i }));
    expect(screen.getByText(/CardVault AI Interactive Pipeline Preview/i)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /close demo/i }));

    // Interactive FAQ accordion
    const secondQuestion = screen.getByRole('button', {
      name: /can i upload both front and back sides/i,
    });
    await userEvent.click(secondQuestion);
    expect(screen.getByText(/paired mode/i)).toBeInTheDocument();
  });
});
