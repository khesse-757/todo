import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AuthForm from '../AuthForm';
import { useAuth } from '../AuthContext';

// Mock useAuth hook
jest.mock('../AuthContext', () => ({
  useAuth: jest.fn()
}));

// Suppress expected console output
const originalError = console.error;
beforeAll(() => {
  console.error = jest.fn();
});
afterAll(() => {
  console.error = originalError;
});

describe('AuthForm', () => {
  const mockLogin = jest.fn();
  const mockRegister = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    useAuth.mockReturnValue({
      login: mockLogin,
      register: mockRegister
    });
  });

  it('renders login form by default', () => {
    render(<AuthForm />);
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /\[login\]/i })).toBeInTheDocument();
  });

  it('switches to register form when clicking Register link', () => {
    render(<AuthForm />);
    
    const registerLink = screen.getByRole('button', { name: /^register$/i });
    fireEvent.click(registerLink);
    
    expect(screen.getByRole('button', { name: /\[register\]/i })).toBeInTheDocument();
  });

  it('switches back to login form when clicking Login link', () => {
    render(<AuthForm />);
    
    fireEvent.click(screen.getByRole('button', { name: /^register$/i }));
    fireEvent.click(screen.getByRole('button', { name: /^login$/i }));
    
    expect(screen.getByRole('button', { name: /\[login\]/i })).toBeInTheDocument();
  });

  it('calls login with email and password on submit', async () => {
    mockLogin.mockResolvedValueOnce({});
    render(<AuthForm />);

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /\[login\]/i });

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith('test@example.com', 'password123');
    });
  });

  it('calls register with email, password, and null captchaToken when in register mode', async () => {
    mockRegister.mockResolvedValueOnce({});
    render(<AuthForm />);

    fireEvent.click(screen.getByRole('button', { name: /^register$/i }));

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /\[register\]/i });

    fireEvent.change(emailInput, { target: { value: 'new@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith('new@example.com', 'password123', null);
    });
  });

  it('displays error message on login failure', async () => {
    mockLogin.mockRejectedValueOnce(new Error('Invalid credentials'));
    render(<AuthForm />);

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /\[login\]/i });

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'wrongpassword' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/Invalid credentials/i)).toBeInTheDocument();
    });
  });

  it('shows success message after registration', async () => {
    mockRegister.mockResolvedValueOnce({});
    render(<AuthForm />);

    fireEvent.click(screen.getByRole('button', { name: /^register$/i }));

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /\[register\]/i });

    fireEvent.change(emailInput, { target: { value: 'new@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/Account created/i)).toBeInTheDocument();
    });
  });
});