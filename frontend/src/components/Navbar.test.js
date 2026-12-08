import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import Navbar from './Navbar';

const setup = (user) => {
  if (user) {
    localStorage.setItem('token', 't');
    localStorage.setItem('user', JSON.stringify(user));
  }
  return render(
    <AuthProvider>
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    </AuthProvider>
  );
};

describe('Navbar', () => {
  beforeEach(() => localStorage.clear());

  test('shows Login/Register for guests, not Logout', () => {
    setup(null);
    expect(screen.getByText('Login')).toBeInTheDocument();
    expect(screen.getByText('Register')).toBeInTheDocument();
    expect(screen.queryByText('Logout')).not.toBeInTheDocument();
  });

  test('shows student menu and name when student is logged in', () => {
    setup({ id: '1', name: 'Alice', role: 'student' });
    expect(screen.getByText('My Applications')).toBeInTheDocument();
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.queryByText('Post Job')).not.toBeInTheDocument();
  });

  test('shows recruiter menu when recruiter is logged in', () => {
    setup({ id: '2', name: 'Rita', role: 'recruiter' });
    expect(screen.getByText('My Jobs')).toBeInTheDocument();
    expect(screen.getByText('Post Job')).toBeInTheDocument();
  });

  test('logout button clears session', () => {
    setup({ id: '1', name: 'Alice', role: 'student' });
    fireEvent.click(screen.getByText('Logout'));
    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
  });
});
