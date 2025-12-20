import React from 'react';
import { render, screen } from '@testing-library/react';
import App from '../App';

// Mock the AuthContext
jest.mock('../AuthContext', () => ({
  AuthProvider: ({ children }) => <div>{children}</div>,
  useAuth: () => ({
    isAuthenticated: false,
    loading: false,
    user: null,
    token: null,
    login: jest.fn(),
    register: jest.fn(),
    logout: jest.fn(),
    authFetch: jest.fn()
  })
}));

describe('App', () => {
  it('renders the app header', () => {
    render(<App />);
    expect(screen.getByText(/TODO.KAHDEV.ME/i)).toBeInTheDocument();
  });

  it('renders the version number', () => {
    render(<App />);
    expect(screen.getByText(/Terminal Todo List/i)).toBeInTheDocument();
  });

  it('shows auth form when not authenticated', () => {
    render(<App />);
    expect(screen.getByText(/Login/i)).toBeInTheDocument();
  });
});