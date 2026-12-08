import { render, screen, fireEvent } from '@testing-library/react';
import { AuthProvider, useAuth } from './AuthContext';

const Probe = ({ onLogin, onLogout }) => {
  const { user, login, logout } = useAuth();
  return (
    <div>
      <span data-testid="user">{user ? user.name : 'guest'}</span>
      <button onClick={() => login('token123', { id: '1', name: 'Alice', role: 'student' })}>login</button>
      <button onClick={() => logout()}>logout</button>
    </div>
  );
};

describe('AuthContext', () => {
  beforeEach(() => localStorage.clear());

  test('starts as guest when localStorage is empty', () => {
    render(<AuthProvider><Probe /></AuthProvider>);
    expect(screen.getByTestId('user')).toHaveTextContent('guest');
  });

  test('restores user from localStorage on mount', () => {
    localStorage.setItem('token', 'abc');
    localStorage.setItem('user', JSON.stringify({ id: '9', name: 'Bob', role: 'recruiter' }));
    render(<AuthProvider><Probe /></AuthProvider>);
    expect(screen.getByTestId('user')).toHaveTextContent('Bob');
  });

  test('login stores token + user and updates UI', () => {
    render(<AuthProvider><Probe /></AuthProvider>);
    fireEvent.click(screen.getByText('login'));
    expect(screen.getByTestId('user')).toHaveTextContent('Alice');
    expect(localStorage.getItem('token')).toBe('token123');
    expect(JSON.parse(localStorage.getItem('user')).name).toBe('Alice');
  });

  test('logout clears storage and UI', () => {
    render(<AuthProvider><Probe /></AuthProvider>);
    fireEvent.click(screen.getByText('login'));
    fireEvent.click(screen.getByText('logout'));
    expect(screen.getByTestId('user')).toHaveTextContent('guest');
    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
  });
});
