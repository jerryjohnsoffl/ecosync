import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Dashboard from './page';
import { useRouter } from 'next/navigation';

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}));

jest.mock('@/lib/authService', () => ({
  logout: jest.fn(),
}));

jest.mock('@/lib/sheetsService', () => ({
  findOrCreateLedger: jest.fn().mockResolvedValue('mock-sheet-id'),
  logAction: jest.fn().mockResolvedValue({}),
  getRecentLogs: jest.fn().mockResolvedValue([])
}));

jest.mock('@/lib/aiService', () => ({
  generateWeeklyInsights: jest.fn().mockResolvedValue(null)
}));

jest.mock('@/lib/firebaseConfig', () => ({
  auth: {
    onAuthStateChanged: jest.fn((callback) => {
      callback({ uid: '123' }); 
      return jest.fn();
    })
  }
}));

describe('Dashboard Page', () => {
  it('renders the dashboard with forms', async () => {
    useRouter.mockReturnValue({ push: jest.fn() });

    render(<Dashboard />);
    
    await waitFor(() => {
      expect(screen.getByText('Log Activity')).toBeInTheDocument();
      expect(screen.getByText('Gemini Insights')).toBeInTheDocument();
    });
  });

  it('allows user to input an action', async () => {
    useRouter.mockReturnValue({ push: jest.fn() });

    render(<Dashboard />);
    
    await waitFor(() => {
      expect(screen.getByPlaceholderText('e.g., Commuted 15km by metro')).toBeInTheDocument();
    });

    const input = screen.getByPlaceholderText('e.g., Commuted 15km by metro');
    fireEvent.change(input, { target: { value: 'Ate vegan' } });
    expect(input.value).toBe('Ate vegan');
  });
});
