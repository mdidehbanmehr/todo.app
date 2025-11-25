import { initializeApp, getApps } from 'firebase/app';
import { getAuth, signInWithCustomToken } from 'firebase/auth';
import { env } from '../env';

const hasFirebaseConfig =
  env.firebaseApiKey &&
  env.firebaseAuthDomain &&
  env.firebaseProjectId &&
  env.firebaseAppId;

const app =
  hasFirebaseConfig && getApps().length === 0
    ? initializeApp({
        apiKey: env.firebaseApiKey,
        authDomain: env.firebaseAuthDomain,
        projectId: env.firebaseProjectId,
        appId: env.firebaseAppId,
      })
    : getApps()[0];

export const getFirebaseAuth = () => {
  if (!hasFirebaseConfig) {
    throw new Error('Firebase config missing');
  }
  return getAuth(app);
};

export const exchangeCustomToken = async (customToken: string) => {
  const auth = getFirebaseAuth();
  const credential = await signInWithCustomToken(auth, customToken);
  const idToken = await credential.user.getIdToken(true);
  const refreshToken = credential.user.refreshToken;
  return { idToken, refreshToken };
};
