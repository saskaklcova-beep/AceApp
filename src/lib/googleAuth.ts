import {getApp, getApps, initializeApp} from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import {doc, getDocFromServer, getFirestore} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

export const SCOPES = ['https://www.googleapis.com/auth/drive.file'] as const;

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

const provider = new GoogleAuthProvider();
for (const scope of SCOPES) {
  provider.addScope(scope);
}

// Validate Firestore connectivity once at startup without throwing offline UI errors.
let connectionChecked = false;
export function testConnection(): void {
  if (connectionChecked) return;
  connectionChecked = true;
  void getDocFromServer(doc(db, 'test', 'connection')).catch((error: unknown) => {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  });
}

// Access token for Google Drive is cached strictly in memory (never localStorage/sessionStorage).
let cachedAccessToken: string | null = null;

export function initAuth(
  onAuthChanged: (user: User | null, driveToken: string | null) => void
) {
  testConnection();
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      onAuthChanged(user, cachedAccessToken);
    } else {
      cachedAccessToken = null;
      onAuthChanged(null, null);
    }
  });
}

export async function googleSignIn(): Promise<{
  user: User;
  accessToken: string | null;
}> {
  const result = await signInWithPopup(auth, provider);
  const credential = GoogleAuthProvider.credentialFromResult(result);
  cachedAccessToken = credential?.accessToken ?? null;
  return {user: result.user, accessToken: cachedAccessToken};
}

export async function getAccessToken(): Promise<string | null> {
  return cachedAccessToken;
}

export function clearAccessToken(): void {
  cachedAccessToken = null;
}

export async function logout(): Promise<void> {
  cachedAccessToken = null;
  await auth.signOut();
}
