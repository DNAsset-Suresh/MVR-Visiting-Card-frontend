import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { UploadPage } from '../pages/UploadPage';
import { ToastProvider } from '../context/ToastContext';
import { cardsApi } from '../api/endpoints';

vi.mock('../api/endpoints', () => ({
  cardsApi: {
    list: vi.fn(),
    upload: vi.fn(),
    reprocess: vi.fn(),
    remove: vi.fn(),
    getImageUrl: (id, side) => `/api/cards/${id}/image/${side}`,
  },
}));

describe('UploadPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders uploaded card statuses and allows uploading a file', async () => {
    cardsApi.list.mockResolvedValue({
      data: {
        items: [
          {
            _id: 'card-1',
            frontImage: { originalName: 'ceo-card.jpg', mimeType: 'image/jpeg' },
            processingStatus: 'Needs Review',
            extractionResult: { fullName: 'Arjun Verma' },
            createdAt: new Date().toISOString(),
          },
          {
            _id: 'card-2',
            frontImage: { originalName: 'blurry.png', mimeType: 'image/png' },
            processingStatus: 'Failed',
            errorMessage: 'Image too blurry',
            createdAt: new Date().toISOString(),
          },
        ],
        summary: {
          total: 2,
          pending: 0,
          processing: 0,
          completed: 0,
          needsReview: 1,
          approved: 0,
          failed: 1,
        },
      },
    });
    cardsApi.upload.mockResolvedValue({ message: 'Uploaded 1 card', data: { cards: [] } });

    render(
      <MemoryRouter>
        <ToastProvider>
          <UploadPage />
        </ToastProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      const table = within(screen.getByRole('table'));
      expect(table.getByText('ceo-card.jpg')).toBeInTheDocument();
      expect(table.getByText('Needs Review')).toBeInTheDocument();
      expect(table.getByText('Failed')).toBeInTheDocument();
      expect(table.getByText('Image too blurry')).toBeInTheDocument();
    });

    const fileInput = document.querySelector('input[type="file"][accept=".jpg,.jpeg,.png,.webp,.pdf"]');
    const file = new File(['png-bytes'], 'new-card.png', { type: 'image/png' });
    await userEvent.upload(fileInput, file);

    expect(screen.getByText('1 file(s) ready to upload')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /upload & extract with gemini/i }));

    await waitFor(() => {
      expect(cardsApi.upload).toHaveBeenCalledTimes(1);
    });
  });

  it('renders empty state when no cards exist', async () => {
    cardsApi.list.mockResolvedValue({
      data: {
        items: [],
        summary: { total: 0, pending: 0, processing: 0, completed: 0, needsReview: 0, approved: 0, failed: 0 },
      },
    });

    render(
      <MemoryRouter>
        <ToastProvider>
          <UploadPage />
        </ToastProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('No visiting cards found')).toBeInTheDocument();
    });
  });
});
