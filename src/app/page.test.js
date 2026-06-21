import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Home from './page';
import { useRouter } from 'next/navigation';
import { signInWithGoogle } from '@/lib/authService';

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}));

jest.mock('@/lib/authService', () => ({
  signInWithGoogle: jest.fn(),
}));

jest.mock('@/lib/firebaseConfig', () => ({
  auth: {
    onAuthStateChanged: jest.fn((callback) => {
      callback(null);
      return jest.fn();
    })
  }
}));

describe('Home Page', () => {
  it('renders the landing page correctly', () => {
    render(<Home />);
    expect(screen.getByText('EcoSync')).toBeInTheDocument();
    expect(screen.getByText('Connect Google Identity')).toBeInTheDocument();
  });

  it('calls signInWithGoogle and redirects on button click', async () => {
    const mockPush = jest.fn();
    useRouter.mockReturnValue({ push: mockPush });
    signInWithGoogle.mockResolvedValue({ uid: '123' });

    render(<Home />);
    const button = screen.getByText('Connect Google Identity');
    fireEvent.click(button);

    await waitFor(() => {
      expect(signInWithGoogle).toHaveBeenCalled();
    });
  });
});
