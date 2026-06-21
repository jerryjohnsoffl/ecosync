import { signInWithGoogle, logout, getOAuthToken } from './authService';
import { signInWithPopup, signOut } from 'firebase/auth';

jest.mock('firebase/auth', () => ({
  signInWithPopup: jest.fn(),
  signOut: jest.fn(),
  GoogleAuthProvider: {
    credentialFromResult: jest.fn()
  }
}));

jest.mock('./firebaseConfig', () => ({
  auth: {},
  googleProvider: {}
}));

describe('authService', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it('signInWithGoogle extracts token and saves it', async () => {
    const { GoogleAuthProvider } = require('firebase/auth');
    signInWithPopup.mockResolvedValue({ user: { uid: '123' } });
    GoogleAuthProvider.credentialFromResult.mockReturnValue({ accessToken: 'mock-token' });

    const user = await signInWithGoogle();
    expect(user.uid).toBe('123');
    expect(sessionStorage.getItem('googleOAuthToken')).toBe('mock-token');
    expect(getOAuthToken()).toBe('mock-token');
  });

  it('logout clears the token', async () => {
    sessionStorage.setItem('googleOAuthToken', 'mock-token');
    await logout();
    expect(sessionStorage.getItem('googleOAuthToken')).toBeNull();
  });
});
