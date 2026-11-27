import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import DemoGatePage from './DemoGatePage';

vi.mock('../../../../components/Banner', () => ({
  default: () => <div data-testid="banner" />,
}));

function renderPage(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <DemoGatePage />
    </MemoryRouter>
  );
}

describe('DemoGatePage', () => {
  it('posts credentials and the validated return path to the gate endpoint', () => {
    renderPage('/demo-gate?returnTo=%2Fwaiting-room%2Fabc');

    const form = screen.getByRole('button', { name: 'Sign in' }).closest('form');

    expect(form).toHaveAttribute('action', '/demo-gate/login');
    expect(form).toHaveAttribute('method', 'post');
    expect(screen.getByDisplayValue('/waiting-room/abc')).toHaveAttribute('type', 'hidden');
    expect(screen.getByLabelText(/User Name/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Password/)).toBeInTheDocument();
  });

  it('shows an error when credentials were rejected', () => {
    renderPage('/demo-gate?returnTo=%2F&error=invalid');

    expect(screen.getByRole('alert')).toHaveTextContent('The user name or password is incorrect.');
  });
});
