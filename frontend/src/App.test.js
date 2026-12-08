import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

// Smoke test: the app renders its home page without crashing.
// Individual pages/components have their own focused tests.
test('renders the home page hero on the root route', async () => {
  window.fetch = () => Promise.resolve({ json: () => Promise.resolve([]) });
  render(
    <MemoryRouter initialEntries={['/']}>
      <App />
    </MemoryRouter>
  );
  expect(await screen.findByText(/Find Your Dream Internship/i)).toBeInTheDocument();
});
