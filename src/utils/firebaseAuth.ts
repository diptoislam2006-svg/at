import { initializeApp, getApp, getApps } from "firebase/app";
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, User, signOut } from "firebase/auth";
import firebaseConfig from "../../firebase-applet-config.json";

// Initialize Firebase safely to protect against local/offline runtime crashes
let app: any = null;
export let auth: any = null;
let provider: any = null;
let isInitialized = false;

try {
  if (firebaseConfig && firebaseConfig.apiKey) {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    provider = new GoogleAuthProvider();
    // Request Google Keep scopes
    provider.addScope("https://www.googleapis.com/auth/keep");
    provider.addScope("https://www.googleapis.com/auth/keep.readonly");
    // Request Google Calendar scopes
    provider.addScope("https://www.googleapis.com/auth/calendar");
    provider.addScope("https://www.googleapis.com/auth/calendar.events");
    isInitialized = true;
  } else {
    console.warn("Firebase configuration apiKey is missing. Dual Google Keep & Calendar sync fallback is operational locally in offline sandbox.");
  }
} catch (error) {
  console.error("Failed to initialize Firebase services safely. Operating fully offline without cloud auth sync.", error);
}

let isSigningIn = false;
let cachedAccessToken: string | null = null;

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  if (!isInitialized || !auth) {
    // Graceful offline fallback auth state notification
    if (onAuthFailure) {
      onAuthFailure();
    }
    return () => {}; // return clean empty unsubscribe function
  }

  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  if (!isInitialized || !auth || !provider) {
    throw new Error(
      "Google Workspace cloud authentication is currently inactive. Please configure and verify your firebase-applet-config.json locally, or proceed offline."
    );
  }

  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error("Failed to retrieve Google Access Token in auth flow");
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.error("Firebase Google Sign-in failed.", error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const logout = async () => {
  if (!isInitialized || !auth) {
    cachedAccessToken = null;
    return;
  }
  try {
    await signOut(auth);
  } catch (err) {
    console.error("Firebase logout command failed:", err);
  } finally {
    cachedAccessToken = null;
  }
};
