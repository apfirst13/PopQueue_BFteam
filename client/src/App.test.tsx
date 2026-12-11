import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App.js';

describe('App Component', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('renders the PopQueue header brand and initial login route', async () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /popqueue/i, level: 1 })).toBeInTheDocument();
    expect(
      screen.getByText(/Art Toy Live Unboxing Queue Management System/i),
    ).toBeInTheDocument();
  });

  it('renders the footer with default v1.0.0-final version and commit SHA badge (LIM-02/TD-04)', async () => {
    vi.stubEnv('VITE_APP_VERSION', '');
    render(<App />);
    expect(screen.getByText(/PopQueue v1\.0\.0-final/i)).toBeInTheDocument();
    const badge = screen.getByTestId('git-sha-badge');
    expect(badge).toBeInTheDocument();
    expect(badge.textContent).toBeTruthy();
  });

  it('renders dynamic VITE_APP_VERSION in the footer when set (LIM-02/TD-04)', async () => {
    vi.stubEnv('VITE_APP_VERSION', 'v1.2.3-test');
    render(<App />);
    expect(screen.getByText(/PopQueue v1\.2\.3-test/i)).toBeInTheDocument();
  });
});
