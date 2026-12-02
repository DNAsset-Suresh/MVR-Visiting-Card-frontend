import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LoginPage } from '../pages/LoginPage';
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage';
import { ResetPasswordPage } from '../pages/ResetPasswordPage';
import { ToastProvider } from '../context/ToastContext';
import { authApi } from '../api/endpoints';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    login: vi.fn(),
  }),
}));

vi.mock('../api/endpoints', () => ({
  authApi: {
    forgotPassword: vi.fn(),
    resetPassword: vi.fn(),
  },
}));

describe('Login Password Toggle & Forgot Password Flow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('toggles password visibility with the view icon and renders forgot password link on LoginPage', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ToastProvider>
          <LoginPage />
        </ToastProvider>
      </MemoryRouter>
    );

    const passwordInput = screen.getByLabelText(/^password$/i);
    expect(passwordInput).toHaveAttribute('type', 'password');

    const toggleBtn = screen.getByRole('button', { name: /show password/i });
    await user.click(toggleBtn);
    expect(passwordInput).toHaveAttribute('type', 'text');

    await user.click(screen.getByRole('button', { name: /hide password/i }));
    expect(passwordInput).toHaveAttribute('type', 'password');

    const forgotLink = screen.getByRole('link', { name: /forgot password\?/i });
    expect(forgotLink).toHaveAttribute('href', '/forgot-password');
  });

  it('submits forgot password request and resets password via token', async () => {
    const user = userEvent.setup();
    authApi.forgotPassword.mockResolvedValue({
      data: {
        sent: true,
        deliveryMode: 'local-preview',
        resetToken: 'sample-reset-token-123456',
        resetPath: '/reset-password?token=sample-reset-token-123456',
        message: 'Use the generated reset link below.',
      },
    });
    authApi.resetPassword.mockResolvedValue({ data: { reset: true } });

    render(
      <MemoryRouter initialEntries={['/forgot-password']}>
        <ToastProvider>
          <Routes>
            <Route path="/login" element={<div>Sign In Screen</div>} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
          </Routes>
        </ToastProvider>
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText(/administrator email address/i), 'admin@example.com');
    await user.click(screen.getByRole('button', { name: /send reset link/i }));

    await waitFor(() => {
      expect(authApi.forgotPassword).toHaveBeenCalledWith({ email: 'admin@example.com' });
    });

    const resetLinkBtn = await screen.findByRole('link', { name: /open reset password page/i });
    await user.click(resetLinkBtn);

    const newPwdInput = screen.getByLabelText(/new password \(min 8 characters\)/i);
    const confirmPwdInput = screen.getByLabelText(/confirm new password/i);
    await user.type(newPwdInput, 'StrongPass123!');
    await user.type(confirmPwdInput, 'StrongPass123!');
    await user.click(screen.getByRole('button', { name: /update password/i }));

    await waitFor(() => {
      expect(authApi.resetPassword).toHaveBeenCalledWith({
        token: 'sample-reset-token-123456',
        newPassword: 'StrongPass123!',
      });
    });

    expect(await screen.findByText('Sign In Screen')).toBeInTheDocument();
  });
});
