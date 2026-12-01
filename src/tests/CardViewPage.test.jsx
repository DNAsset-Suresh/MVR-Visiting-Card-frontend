import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CardViewPage } from '../pages/CardViewPage';
import { ToastProvider } from '../context/ToastContext';
import { cardsApi, exportApi } from '../api/endpoints';

vi.mock('../api/endpoints', () => ({
  cardsApi: {
    list: vi.fn(),
    reprocess: vi.fn(),
    remove: vi.fn(),
    getImageUrl: (id, side) => `/api/cards/${id}/image/${side}`,
  },
  exportApi: {
    downloadVcf: vi.fn(),
  },
}));

describe('CardViewPage Gallery', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders card gallery tiles, flips front/back, filters by status, and exports VCF', async () => {
    cardsApi.list.mockResolvedValue({
      data: {
        items: [
          {
            _id: 'card-101',
            frontImage: { originalName: 'elena-front.png', mimeType: 'image/png' },
            backImage: { originalName: 'elena-back.png', mimeType: 'image/png' },
            processingStatus: 'Approved',
            contactId: {
              _id: 'contact-101',
              fullName: 'Elena Vance',
              designation: 'Head of Sales',
              companyName: 'Vanguard Cloud',
              phoneNumbers: [{ number: '+1 415 890 3321', type: 'mobile' }],
              emails: ['elena@vanguardcloud.io'],
              address: { city: 'San Francisco' },
            },
            updatedAt: new Date().toISOString(),
          },
        ],
        pagination: { page: 1, limit: 12, total: 1, totalPages: 1 },
      },
    });

    render(
      <MemoryRouter>
        <ToastProvider>
          <CardViewPage />
        </ToastProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Elena Vance')).toBeInTheDocument();
      expect(screen.getByText('Head of Sales • Vanguard Cloud')).toBeInTheDocument();
      expect(screen.getByText('+1 415 890 3321')).toBeInTheDocument();
      expect(screen.getByText('San Francisco')).toBeInTheDocument();
    });

    // Flip front -> back
    const flipBtn = screen.getByRole('button', { name: /flip card elena vance/i });
    await userEvent.click(flipBtn);
    expect(screen.getByAltText('Elena Vance (back)')).toHaveAttribute(
      'src',
      expect.stringContaining('/api/cards/card-101/image/back')
    );

    // Filter by status
    await userEvent.selectOptions(screen.getByLabelText(/filter cards by status/i), 'Approved');
    await waitFor(() => {
      expect(cardsApi.list).toHaveBeenLastCalledWith(
        expect.objectContaining({ status: 'Approved', page: 1 })
      );
    });

    // Export VCF
    exportApi.downloadVcf.mockResolvedValue({ data: new Blob(['BEGIN:VCARD']) });
    await userEvent.click(screen.getByRole('button', { name: /export vcf for elena vance/i }));
    await waitFor(() => {
      expect(exportApi.downloadVcf).toHaveBeenCalledWith('contact-101');
    });
  });
});
