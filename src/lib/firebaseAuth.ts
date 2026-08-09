import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  signOut,
  GoogleAuthProvider,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { InvoiceExtraction } from '../types';

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
export const auth = getAuth(app);

const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/spreadsheets');
provider.addScope('https://www.googleapis.com/auth/drive.file');

let isSigningIn = false;
let cachedAccessToken: string | null = typeof window !== 'undefined' ? localStorage.getItem('google_access_token') : null;
let activeSignInPromise: Promise<{ user: User; accessToken: string }> | null = null;

export const initAuthListener = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken && onAuthSuccess) {
        onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn && onAuthFailure) {
        // If there is a session but no cached token, try to read from storage again
        const storedToken = typeof window !== 'undefined' ? localStorage.getItem('google_access_token') : null;
        if (storedToken) {
          cachedAccessToken = storedToken;
          if (onAuthSuccess) onAuthSuccess(user, storedToken);
        } else {
          onAuthFailure();
        }
      }
    } else {
      cachedAccessToken = null;
      if (typeof window !== 'undefined') localStorage.removeItem('google_access_token');
      if (onAuthFailure) onAuthFailure();
    }
  });
};

export const googleSignIn = async (): Promise<{ user: User; accessToken: string }> => {
  if (activeSignInPromise) {
    return activeSignInPromise;
  }

  activeSignInPromise = (async () => {
    try {
      isSigningIn = true;
      const result = await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (!credential?.accessToken) {
        throw new Error('Failed to retrieve access token from Google authentication.');
      }
      cachedAccessToken = credential.accessToken;
      if (typeof window !== 'undefined') {
        localStorage.setItem('google_access_token', cachedAccessToken);
      }
      return { user: result.user, accessToken: cachedAccessToken };
    } catch (error: any) {
      console.error('Google Sign-In error:', error);
      
      let customMessage = error.message || String(error);
      
      if (error.code === 'auth/cancelled-popup-request') {
        customMessage = "The login popup was cancelled because another sign-in attempt was already in progress or the browser interrupted the connection.";
      } else if (error.code === 'auth/popup-closed-by-user') {
        customMessage = "The login popup was closed before completing authentication. Please try again and complete the Google login form in the popup window.";
      } else if (error.code === 'auth/popup-blocked') {
        customMessage = "The login popup was blocked by your browser. Please allow popups for this site, or open the app in a new tab to complete login.";
      }
      
      // Since the app runs in an iframe, provide a highly actionable tip
      customMessage += " (Tip: Since the application runs in a preview frame, browsers may block popups. To bypass this, please click 'Open in New Tab' at the very top right of your screen and log in there!)";
      
      const enhancedError = new Error(customMessage);
      (enhancedError as any).code = error.code || 'auth/popup-error';
      (enhancedError as any).originalError = error;
      throw enhancedError;
    } finally {
      isSigningIn = false;
      activeSignInPromise = null;
    }
  })();

  return activeSignInPromise;
};

export const googleSignOut = async (): Promise<void> => {
  cachedAccessToken = null;
  if (typeof window !== 'undefined') {
    localStorage.removeItem('google_access_token');
  }
  await signOut(auth);
};

export const getCachedAccessToken = (): string | null => {
  return cachedAccessToken;
};
