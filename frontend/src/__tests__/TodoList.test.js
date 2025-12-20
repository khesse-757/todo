import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import TodoList from '../TodoList';
import { useAuth } from '../AuthContext';

// Mock useAuth hook
jest.mock('../AuthContext', () => ({
  useAuth: jest.fn()
}));

// Mock fetch
global.fetch = jest.fn();

// Suppress expected console errors
const originalError = console.error;
beforeAll(() => {
  console.error = jest.fn();
});
afterAll(() => {
  console.error = originalError;
});

describe('TodoList', () => {
  const mockLogout = jest.fn();
  const mockAuthFetch = jest.fn();
  const mockUser = { email: 'test@example.com' };

  beforeEach(() => {
    jest.clearAllMocks();
    useAuth.mockReturnValue({
      user: mockUser,
      logout: mockLogout,
      authFetch: mockAuthFetch
    });
  });

  it('renders user email', async () => {
    mockAuthFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve([])
    });

    render(<TodoList />);

    await waitFor(() => {
      expect(screen.getByText('test@example.com')).toBeInTheDocument();
    });
  });

  it('renders logout button', async () => {
    mockAuthFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve([])
    });

    render(<TodoList />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /logout/i })).toBeInTheDocument();
    });
  });

  it('calls logout when logout button is clicked', async () => {
    mockAuthFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve([])
    });

    render(<TodoList />);

    await waitFor(() => {
      const logoutButton = screen.getByRole('button', { name: /logout/i });
      fireEvent.click(logoutButton);
    });

    expect(mockLogout).toHaveBeenCalled();
  });

  it('displays loading state initially', () => {
    mockAuthFetch.mockImplementation(() => new Promise(() => {}));

    render(<TodoList />);

    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it('displays empty state when no todos', async () => {
    mockAuthFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve([])
    });

    render(<TodoList />);

    await waitFor(() => {
      expect(screen.getByText(/no todos yet/i)).toBeInTheDocument();
    });
  });

  it('displays todos when loaded', async () => {
    const mockTodos = [
      { id: '1', title: 'Test todo 1', completed: false },
      { id: '2', title: 'Test todo 2', completed: true }
    ];

    mockAuthFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockTodos)
    });

    render(<TodoList />);

    await waitFor(() => {
      expect(screen.getByText('Test todo 1')).toBeInTheDocument();
      expect(screen.getByText('Test todo 2')).toBeInTheDocument();
    });
  });

  it('displays correct stats', async () => {
    const mockTodos = [
      { id: '1', title: 'Todo 1', completed: false },
      { id: '2', title: 'Todo 2', completed: true },
      { id: '3', title: 'Todo 3', completed: false }
    ];

    mockAuthFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockTodos)
    });

    render(<TodoList />);

    await waitFor(() => {
      expect(screen.getByText(/total: 3/i)).toBeInTheDocument();
      expect(screen.getByText(/completed: 1/i)).toBeInTheDocument();
      expect(screen.getByText(/pending: 2/i)).toBeInTheDocument();
    });
  });

  it('adds a new todo', async () => {
    mockAuthFetch
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve([])
      })
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ id: 'new-id', title: 'New todo', completed: false })
      });

    render(<TodoList />);

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/add a new todo/i)).toBeInTheDocument();
    });

    const input = screen.getByPlaceholderText(/add a new todo/i);
    const addButton = screen.getByRole('button', { name: /add/i });

    fireEvent.change(input, { target: { value: 'New todo' } });
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(screen.getByText('New todo')).toBeInTheDocument();
    });
  });

  it('displays error when fetch fails', async () => {
    mockAuthFetch.mockResolvedValueOnce({
      ok: false
    });

    render(<TodoList />);

    await waitFor(() => {
      expect(screen.getByText(/error/i)).toBeInTheDocument();
    });
  });
});