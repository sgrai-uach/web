import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { usePuedeEditarEventoAtp } from '../usePuedeEditarEventoAtp';

vi.mock('@/context/AuthContext', () => ({
  AuthContext: React.createContext(null),
}));

vi.mock('@/context/SimulatedSessionContext', () => ({
  SimulatedSessionContext: React.createContext(null),
}));

function Probe() {
  const puede = usePuedeEditarEventoAtp();
  return <span>{puede ? 'SI' : 'NO'}</span>;
}

describe('usePuedeEditarEventoAtp (H64)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('aplica fail-closed sin contexto de sesión', () => {
    render(<Probe />);
    expect(screen.getByText('NO')).toBeInTheDocument();
  });
});
