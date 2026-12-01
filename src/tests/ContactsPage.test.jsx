import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ContactsPage } from '../pages/ContactsPage';
import { ToastProvider } from '../context/ToastContext';
import { contactsApi, exportApi } from '../api/endpoints';

vi.mock('../api/endpoints', () => ({
  contactsApi: {
    list: vi.fn(),
    getFilters: vi.fn(),
    remove: vi.fn(),
  },
  exportApi: {
    downloadExcel: vi.fn(),
    downloadCsv: vi.fn(),
    downloadSelected: vi.fn(),
  },
}));

describe('ContactsPage Search, Filters & Export', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    contactsApi.getFilters.mockResolvedValue({
      data: {
        cities: ['Bengaluru', 'Pune'],
        companies: ['NovaSoft'],
        industries: ['Software'],
      },
    });
  });

  it('loads contacts, filters by city, and searches via backend API', async () => {
    contactsApi.list.mockResolvedValue({
      data: {
        items: [
          {
            _id: 'c1',
            fullName: 'Ritu Sen',
            designation: 'CTO',
            companyName: 'NovaSoft',
            phoneNumbers: [{ number: '+91 99887 76655', type: 'mobile' }],
            emails: ['ritu@novasoft.in'],
            address: { city: 'Bengaluru' },
            verificationStatus: 'approved',
            createdAt: new Date().toISOString(),
          },
        ],
        pagination: { page: 1, limit: 15, total: 1, totalPages: 1 },
      },
    });

    render(
      <MemoryRouter>
        <ToastProvider>
          <ContactsPage />
        </ToastProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      const table = within(screen.getByRole('table'));
      expect(table.getByText('Ritu Sen')).toBeInTheDocument();
      expect(table.getByText('NovaSoft')).toBeInTheDocument();
    });

    await userEvent.selectOptions(screen.getByLabelText(/filter by city/i), 'Bengaluru');

    await waitFor(() => {
      expect(contactsApi.list).toHaveBeenLastCalledWith(
        expect.objectContaining({ city: 'Bengaluru', page: 1 })
      );
    });

    exportApi.downloadCsv.mockResolvedValue({ data: new Blob(['Name\nRitu Sen']) });
    await userEvent.click(screen.getByRole('button', { name: /export csv/i }));

    await waitFor(() => {
      expect(exportApi.downloadCsv).toHaveBeenCalledTimes(1);
    });
  });

  it('displays error toast/state gracefully if contacts fail to load', async () => {
    contactsApi.list.mockRejectedValue(new Error('Database timeout'));

    render(
      <MemoryRouter>
        <ToastProvider>
          <ContactsPage />
        </ToastProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('No contacts match your criteria')).toBeInTheDocument();
    });
  });
});
