/* ==========================================================================
   BCJJ.com — Firebase Firestore, Live Stats & Owner Google Auth Integration
   Project: BCJJ (bcjj-portal) | Web App: BCJJ.com
   ========================================================================== */

import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js';
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  setDoc,
  getDoc,
  getDocs,
  query,
  orderBy,
  limit,
  increment,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js';

const firebaseConfig = {
  apiKey: 'AIzaSyAI2V8dncN6ew_oXAh9wLqo0xfKY7gAMTI',
  authDomain: 'bcjj-portal.firebaseapp.com',
  projectId: 'bcjj-portal',
  storageBucket: 'bcjj-portal.firebasestorage.app',
  messagingSenderId: '54997503577',
  appId: '1:54997503577:web:e57e9aa4909c11229cab48',
  measurementId: 'G-MTY1YGSY4Y'
};

const OWNER_EMAIL = 'joebeyer3@gmail.com';

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

function isOwnerUser(user) {
  return Boolean(
    user &&
      user.emailVerified &&
      typeof user.email === 'string' &&
      user.email.toLowerCase() === OWNER_EMAIL
  );
}

function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

async function recordStat(summaryPatch, dailyPatch) {
  const today = getTodayKey();
  const summaryRef = doc(db, 'bcjj_stats', 'summary');
  const dailyRef = doc(db, 'bcjj_stats_daily', today);

  await Promise.all([
    setDoc(summaryRef, Object.assign({}, summaryPatch, { updated_at: serverTimestamp() }), { merge: true }),
    setDoc(dailyRef, Object.assign({ date: today }, dailyPatch, { updated_at: serverTimestamp() }), { merge: true })
  ]);
}

window.BCJJFirebase = {
  projectId: firebaseConfig.projectId,
  measurementId: firebaseConfig.measurementId,

  onOwnerAuthChanged(callback) {
    return onAuthStateChanged(auth, async (user) => {
      if (!user) {
        callback({ signedIn: false, isOwner: false, email: null });
        return;
      }
      if (isOwnerUser(user)) {
        callback({ signedIn: true, isOwner: true, email: user.email });
      } else {
        // Non-owner Google account: sign back out immediately
        await signOut(auth).catch(() => {});
        callback({ signedIn: false, isOwner: false, email: null, denied: true });
      }
    });
  },

  async signInOwner() {
    const result = await signInWithPopup(auth, googleProvider);
    if (!isOwnerUser(result.user)) {
      await signOut(auth).catch(() => {});
      throw new Error('NOT_OWNER');
    }
    return result.user.email;
  },

  async signOutOwner() {
    await signOut(auth);
  },

  async submitContactMessage({ email, subject, tracedSubject, comments, pageUrl }) {
    const docRef = await addDoc(collection(db, 'bcjj_contact_messages'), {
      app: 'BCJJ.com',
      source: 'BCJJ.com Contact Form',
      email,
      subject,
      traced_subject: tracedSubject,
      comments,
      page_url: pageUrl,
      created_at: serverTimestamp()
    });

    recordStat(
      { total_contacts: increment(1) },
      { contacts: increment(1) }
    ).catch(() => {});

    return docRef.id;
  },

  recordPageView() {
    const key = 'bcjj_pv_' + getTodayKey();
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');

    recordStat(
      { total_views: increment(1) },
      { views: increment(1) }
    ).catch(() => {});
  },

  recordAppClick(appId) {
    if (!appId) return;
    recordStat(
      {
        total_app_clicks: increment(1),
        app_clicks: { [appId]: increment(1) }
      },
      {
        app_clicks: increment(1),
        by_app: { [appId]: increment(1) }
      }
    ).catch(() => {});
  },

  recordFilterClick(category) {
    if (!category) return;
    setDoc(
      doc(db, 'bcjj_stats', 'summary'),
      {
        filter_clicks: { [category]: increment(1) },
        updated_at: serverTimestamp()
      },
      { merge: true }
    ).catch(() => {});
  },

  async fetchStats() {
    const summarySnap = await getDoc(doc(db, 'bcjj_stats', 'summary'));
    const dailyQuery = query(
      collection(db, 'bcjj_stats_daily'),
      orderBy('date', 'desc'),
      limit(14)
    );
    const dailySnap = await getDocs(dailyQuery);

    const summary = summarySnap.exists() ? summarySnap.data() : {};
    const daily = [];
    dailySnap.forEach((docSnap) => {
      daily.push(docSnap.data());
    });
    daily.sort((a, b) => (a.date || '').localeCompare(b.date || ''));

    return { summary, daily };
  }
};

window.dispatchEvent(new CustomEvent('bcjj-firebase-ready'));
