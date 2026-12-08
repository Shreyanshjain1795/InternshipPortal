import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import ProtectedRoute from './ProtectedRoute';

const Secret = () => <div>SECRET PAGE</div>;
const Home = () => <div>HOME</div>;
const Login = () => <div>LOGIN PAGE</div>;

const setup = (user) => {
  if (user) {
    localStorage.setItem('token', 't');
    localStorage.setItem('user', JSON.stringify(user));
  }
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/secret']}>
        <Routes>
          <Route path="/secret" element={<ProtectedRoute allowedRoles={['recruiter']}><Secret /></ProtectedRoute>} />
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );
};

describe('ProtectedRoute', () => {
  beforeEach(() => localStorage.clear());

  test('redirects to /login when not logged in', () => {
    setup(null);
    expect(screen.getByText('LOGIN PAGE')).toBeInTheDocument();
    expect(screen.queryByText('SECRET PAGE')).not.toBeInTheDocument();
  });

  test('redirects wrong role to home page', () => {
    setup({ id: '1', name: 'Stu', role: 'student' });
    expect(screen.getByText('HOME')).toBeInTheDocument();
    expect(screen.queryByText('SECRET PAGE')).not.toBeInTheDocument();
  });

  test('renders protected content for allowed role', () => {
    setup({ id: '2', name: 'Rec', role: 'recruiter' });
    expect(screen.getByText('SECRET PAGE')).toBeInTheDocument();
  });
});
