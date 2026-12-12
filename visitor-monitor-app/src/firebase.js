import { initializeApp, getApps, getApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: 'AIzaSyCYW3AxavIoamXcve-CUoGB0tDlLwmSpRs',
  authDomain: 'collage-porject-final.firebaseapp.com',
  databaseURL: 'https://collage-porject-final-default-rtdb.firebaseio.com',
  projectId: 'collage-porject-final',
  storageBucket: 'collage-porject-final.firebasestorage.app',
  messagingSenderId: '220400167688',
  appId: '1:220400167688:web:a6474ac58691259e2c9abd',
  measurementId: 'G-9NJ6QQ4X8G',
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const database = getDatabase(app);
export default app;
