import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ContactForm } from '../components/contacts/ContactForm';

describe('ContactForm & Review Highlighting', () => {
  it('highlights uncertain fields, allows editing/adding phones, and validates at least one identifier', async () => {
    const onApprove = vi.fn();
    const onSaveDraft = vi.fn();
    const onReprocess = vi.fn();

    render(
      <ContactForm
        initialData={{
          fullName: 'Deepak Joshi',
          companyName: 'Joshi Infra',
          phoneNumbers: [{ number: '+91 98000 11111', type: 'mobile' }],
          emails: ['deepak@joshiinfra.com'],
        }}
        uncertainFields={['fullName']}
        onApprove={onApprove}
        onSaveDraft={onSaveDraft}
        onReprocess={onReprocess}
      />
    );

    expect(screen.getByText(/review recommended/i)).toBeInTheDocument();
    const fullNameInput = screen.getByLabelText(/full name/i);
    expect(fullNameInput).toHaveClass('input-uncertain');

    // Add a second phone number
    await userEvent.click(screen.getByRole('button', { name: /add phone/i }));
    const phoneInputs = screen.getAllByPlaceholderText('+91 98765 43210');
    expect(phoneInputs).toHaveLength(2);
    await userEvent.type(phoneInputs[1], '+91 20 2500 9000');

    // Approve and Save
    await userEvent.click(screen.getByRole('button', { name: /approve and save/i }));

    await waitFor(() => {
      expect(onApprove).toHaveBeenCalledTimes(1);
    });
    const submitted = onApprove.mock.calls[0][0];
    expect(submitted.fullName).toBe('Deepak Joshi');
    expect(submitted.phoneNumbers).toHaveLength(2);
    expect(submitted.phoneNumbers[1].number).toBe('+91 20 2500 9000');
  });

  it('prevents saving completely empty contact records', async () => {
    const onApprove = vi.fn();
    render(<ContactForm initialData={{}} onApprove={onApprove} />);

    await userEvent.click(screen.getByRole('button', { name: /approve and save/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/please provide at least one identifier/i)
      ).toBeInTheDocument();
    });
    expect(onApprove).not.toHaveBeenCalled();
  });
});
