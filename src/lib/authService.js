import { signInWithPopup, signOut, GoogleAuthProvider } from "firebase/auth";
import { auth, googleProvider } from "./firebaseConfig";

// Helper to store the OAuth token temporarily in memory
let cachedOAuthToken = null;

export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    
    // This gives you a Google Access Token. You can use it to access the Google API.
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (credential && credential.accessToken) {
      cachedOAuthToken = credential.accessToken;
      // You could optionally store this in sessionStorage if you want it to persist across soft reloads,
      // but memory is safer. We'll use sessionStorage for convenience in this hackathon context.
      sessionStorage.setItem('googleOAuthToken', credential.accessToken);
    }
    
    return result.user;
  } catch (error) {
    console.error("Error signing in with Google", error.message);
    throw error;
  }
};

export const logout = async () => {
  try {
    await signOut(auth);
    cachedOAuthToken = null;
    sessionStorage.removeItem('googleOAuthToken');
  } catch (error) {
    console.error("Error signing out", error.message);
    throw error;
  }
};

export const getOAuthToken = () => {
  if (cachedOAuthToken) return cachedOAuthToken;
  if (typeof window !== 'undefined') {
    return sessionStorage.getItem('googleOAuthToken');
  }
  return null;
};
