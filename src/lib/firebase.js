import { initializeApp } from 'firebase/app';
import {
  getAuth, GoogleAuthProvider,
  signInWithPopup, signInWithEmailAndPassword,
  createUserWithEmailAndPassword, signOut,
  onAuthStateChanged, updateProfile,
} from 'firebase/auth';
import {
  getFirestore, collection, doc,
  getDoc, getDocs, addDoc, setDoc,
  updateDoc, deleteDoc, query, where,
  orderBy, limit, onSnapshot,
  serverTimestamp, increment,
  arrayUnion, arrayRemove,
  startAfter, getCountFromServer,
} from 'firebase/firestore';
import {
  getStorage, ref,
  uploadBytes, getDownloadURL, deleteObject,
} from 'firebase/storage';

// ─── Config ───────────────────────────────────────────────────
// .env.local fayliga o'z kalitlaringizni kiriting
const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY            || 'demo-key',
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN        || 'demo.firebaseapp.com',
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID         || 'demo-project',
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET     || 'demo.appspot.com',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '000000000000',
  appId:             import.meta.env.VITE_FIREBASE_APP_ID             || '1:000:web:000',
};

const app = initializeApp(firebaseConfig);
export const auth    = getAuth(app);
export const db      = getFirestore(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();

// ═══════════════════════════════════════════════════════════════
// AUTH SERVICE
// ═══════════════════════════════════════════════════════════════
export const authService = {
  async registerWithEmail(email, password, displayName, role = 'user') {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName });
    await userService.createProfile(cred.user.uid, {
      displayName, email, role,
      photoURL: '',
    });
    return cred;
  },

  loginWithEmail: (email, password) =>
    signInWithEmailAndPassword(auth, email, password),

  loginWithGoogle: () => signInWithPopup(auth, googleProvider),

  logout: () => signOut(auth),

  onAuthChange: (cb) => onAuthStateChanged(auth, cb),
};

// ═══════════════════════════════════════════════════════════════
// USER SERVICE
// ═══════════════════════════════════════════════════════════════
export const userService = {
  async createProfile(uid, data) {
    await setDoc(doc(db, 'users', uid), {
      ...data,
      role: data.role || 'user',
      bio: '', phone: '',
      favoriteProducts: [],
      favoriteStores: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  },

  async getProfile(uid) {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  },

  async updateProfile(uid, data) {
    await updateDoc(doc(db, 'users', uid), {
      ...data, updatedAt: serverTimestamp(),
    });
  },

  async getAllUsers() {
    const snap = await getDocs(
      query(collection(db, 'users'), orderBy('createdAt', 'desc'))
    );
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  },

  async setRole(uid, role) {
    await updateDoc(doc(db, 'users', uid), { role });
  },

  // Favorites
  async addFavoriteProduct(uid, productId) {
    await updateDoc(doc(db, 'users', uid), {
      favoriteProducts: arrayUnion(productId),
    });
  },
  async removeFavoriteProduct(uid, productId) {
    await updateDoc(doc(db, 'users', uid), {
      favoriteProducts: arrayRemove(productId),
    });
  },
  async addFavoriteStore(uid, storeId) {
    await updateDoc(doc(db, 'users', uid), {
      favoriteStores: arrayUnion(storeId),
    });
  },
  async removeFavoriteStore(uid, storeId) {
    await updateDoc(doc(db, 'users', uid), {
      favoriteStores: arrayRemove(storeId),
    });
  },
};

// ═══════════════════════════════════════════════════════════════
// STORE SERVICE
// ═══════════════════════════════════════════════════════════════
export const storeService = {
  async create(data) {
    const docRef = await addDoc(collection(db, 'stores'), {
      ...data,
      status: 'pending',
      subscriptionPlan: 'free',
      rating: 0,
      reviewCount: 0,
      productCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef;
  },

  async get(id) {
    const snap = await getDoc(doc(db, 'stores', id));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  },

  async getBySlug(slug) {
    const q = query(collection(db, 'stores'), where('slug', '==', slug), limit(1));
    const snap = await getDocs(q);
    if (snap.empty) return null;
    return { id: snap.docs[0].id, ...snap.docs[0].data() };
  },

  async getByOwner(ownerId) {
    const q = query(collection(db, 'stores'), where('ownerId', '==', ownerId), limit(1));
    const snap = await getDocs(q);
    if (snap.empty) return null;
    return { id: snap.docs[0].id, ...snap.docs[0].data() };
  },

  async getAll({ city, hasDelivery, status = 'verified' } = {}) {
    let q = query(
      collection(db, 'stores'),
      where('status', '==', status),
      orderBy('rating', 'desc')
    );
    const snap = await getDocs(q);
    let stores = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    if (city) stores = stores.filter(s => s.city === city);
    if (hasDelivery) stores = stores.filter(s => s.hasDelivery);
    return stores;
  },

  async getAllAdmin() {
    const snap = await getDocs(
      query(collection(db, 'stores'), orderBy('createdAt', 'desc'))
    );
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  },

  async update(id, data) {
    await updateDoc(doc(db, 'stores', id), {
      ...data, updatedAt: serverTimestamp(),
    });
  },

  async updateStatus(id, status) {
    await updateDoc(doc(db, 'stores', id), { status });
  },

  async delete(id) {
    await deleteDoc(doc(db, 'stores', id));
  },

  // Real-time subscription
  subscribeToStore(id, cb) {
    return onSnapshot(doc(db, 'stores', id), snap => {
      if (snap.exists()) cb({ id: snap.id, ...snap.data() });
    });
  },
};

// ═══════════════════════════════════════════════════════════════
// PRODUCT SERVICE (catalog - global)
// ═══════════════════════════════════════════════════════════════
export const productService = {
  async create(data) {
    return addDoc(collection(db, 'products'), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  },

  async get(id) {
    const snap = await getDoc(doc(db, 'products', id));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  },

  async getAll({ category, brandId, ageMin, isOrganic, isHalal } = {}) {
    let q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
    if (category) q = query(collection(db, 'products'), where('category', '==', category), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    let products = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    if (brandId)   products = products.filter(p => p.brandId === brandId);
    if (ageMin)    products = products.filter(p => p.ageMinMonths >= ageMin);
    if (isOrganic) products = products.filter(p => p.isOrganic);
    if (isHalal)   products = products.filter(p => p.isHalal);
    return products;
  },

  async search(queryText) {
    // Firestore full-text search — use Algolia in production
    const snap = await getDocs(collection(db, 'products'));
    const lq = queryText.toLowerCase();
    return snap.docs
      .map(d => ({ id: d.id, ...d.data() }))
      .filter(p =>
        p.nameUz?.toLowerCase().includes(lq) ||
        p.nameRu?.toLowerCase().includes(lq) ||
        p.nameEn?.toLowerCase().includes(lq) ||
        p.brand?.toLowerCase().includes(lq)
      );
  },

  async update(id, data) {
    await updateDoc(doc(db, 'products', id), {
      ...data, updatedAt: serverTimestamp(),
    });
  },

  async delete(id) {
    await deleteDoc(doc(db, 'products', id));
  },
};

// ═══════════════════════════════════════════════════════════════
// STORE INVENTORY SERVICE (do'kondagi mahsulotlar + narx + stock)
// Collection: stores/{storeId}/inventory/{productId}
// ═══════════════════════════════════════════════════════════════
export const inventoryService = {
  async addProduct(storeId, productId, data) {
    await setDoc(doc(db, 'stores', storeId, 'inventory', productId), {
      ...data, productId,
      isAvailable: true,
      isOnPromotion: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'stores', storeId), {
      productCount: increment(1),
    });
  },

  async getAll(storeId) {
    const snap = await getDocs(
      collection(db, 'stores', storeId, 'inventory')
    );
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  },

  async update(storeId, productId, data) {
    await updateDoc(doc(db, 'stores', storeId, 'inventory', productId), {
      ...data, updatedAt: serverTimestamp(),
    });
  },

  async updateStock(storeId, productId, quantity) {
    await updateDoc(doc(db, 'stores', storeId, 'inventory', productId), {
      stockQuantity: quantity,
      isAvailable: quantity > 0,
      updatedAt: serverTimestamp(),
    });
  },

  async delete(storeId, productId) {
    await deleteDoc(doc(db, 'stores', storeId, 'inventory', productId));
    await updateDoc(doc(db, 'stores', storeId), {
      productCount: increment(-1),
    });
  },

  // Real-time
  subscribeToInventory(storeId, cb) {
    return onSnapshot(
      collection(db, 'stores', storeId, 'inventory'),
      snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    );
  },

  // Search across all store inventories — merge with product catalog
  async searchAcrossStores({ queryText, category, brandId, ageMin, hasDelivery, isAvailable } = {}) {
    // Get verified stores
    const storesSnap = await getDocs(
      query(collection(db, 'stores'), where('status', '==', 'verified'))
    );
    const stores = storesSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    const filteredStores = hasDelivery ? stores.filter(s => s.hasDelivery) : stores;

    // Get product catalog
    const productsSnap = await getDocs(collection(db, 'products'));
    const productMap = {};
    productsSnap.docs.forEach(d => { productMap[d.id] = { id: d.id, ...d.data() }; });

    const results = [];
    for (const store of filteredStores) {
      const invSnap = await getDocs(collection(db, 'stores', store.id, 'inventory'));
      for (const invDoc of invSnap.docs) {
        const inv = invDoc.data();
        const product = productMap[inv.productId];
        if (!product) continue;
        if (isAvailable && !inv.isAvailable) continue;
        if (category && product.category !== category) continue;
        if (brandId && product.brandId !== brandId) continue;
        if (ageMin && product.ageMinMonths < ageMin) continue;
        if (queryText) {
          const lq = queryText.toLowerCase();
          const match = product.nameUz?.toLowerCase().includes(lq) ||
            product.nameRu?.toLowerCase().includes(lq) ||
            product.brand?.toLowerCase().includes(lq);
          if (!match) continue;
        }
        results.push({ ...inv, id: invDoc.id, product, store });
      }
    }
    return results;
  },
};

// ═══════════════════════════════════════════════════════════════
// ORDER SERVICE
// ═══════════════════════════════════════════════════════════════
export const orderService = {
  async create(data) {
    const ref = await addDoc(collection(db, 'orders'), {
      ...data,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref;
  },

  async getByStore(storeId) {
    const snap = await getDocs(
      query(collection(db, 'orders'),
        where('storeId', '==', storeId),
        orderBy('createdAt', 'desc')
      )
    );
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  },

  async getByUser(userId) {
    const snap = await getDocs(
      query(collection(db, 'orders'),
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      )
    );
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  },

  async updateStatus(id, status) {
    await updateDoc(doc(db, 'orders', id), {
      status, updatedAt: serverTimestamp(),
    });
  },

  subscribeToOrders(storeId, cb) {
    return onSnapshot(
      query(collection(db, 'orders'),
        where('storeId', '==', storeId),
        where('status', 'in', ['pending', 'confirmed']),
        orderBy('createdAt', 'desc')
      ),
      snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    );
  },
};

// ═══════════════════════════════════════════════════════════════
// REVIEW SERVICE
// ═══════════════════════════════════════════════════════════════
export const reviewService = {
  async add(data) {
    const ref = await addDoc(collection(db, 'reviews'), {
      ...data, createdAt: serverTimestamp(),
    });
    // Update store rating
    if (data.storeId) {
      const reviews = await getDocs(
        query(collection(db, 'reviews'), where('storeId', '==', data.storeId))
      );
      const ratings = reviews.docs.map(d => d.data().rating);
      const avg = ratings.reduce((a, b) => a + b, 0) / ratings.length;
      await updateDoc(doc(db, 'stores', data.storeId), {
        rating: Math.round(avg * 10) / 10,
        reviewCount: ratings.length,
      });
    }
    return ref;
  },

  async getByStore(storeId) {
    const snap = await getDocs(
      query(collection(db, 'reviews'),
        where('storeId', '==', storeId),
        orderBy('createdAt', 'desc')
      )
    );
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  },
};

// ═══════════════════════════════════════════════════════════════
// STOCK ALERT SERVICE
// ═══════════════════════════════════════════════════════════════
export const stockAlertService = {
  async add(userId, storeId, productId) {
    const id = `${userId}_${storeId}_${productId}`;
    await setDoc(doc(db, 'stockAlerts', id), {
      userId, storeId, productId,
      isNotified: false,
      createdAt: serverTimestamp(),
    });
  },

  async remove(userId, storeId, productId) {
    await deleteDoc(doc(db, 'stockAlerts', `${userId}_${storeId}_${productId}`));
  },

  async getByUser(userId) {
    const snap = await getDocs(
      query(collection(db, 'stockAlerts'), where('userId', '==', userId))
    );
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  },
};

// ═══════════════════════════════════════════════════════════════
// NOTIFICATION SERVICE
// ═══════════════════════════════════════════════════════════════
export const notificationService = {
  async send(userId, data) {
    await addDoc(collection(db, 'notifications'), {
      userId, ...data,
      isRead: false,
      createdAt: serverTimestamp(),
    });
  },

  async getByUser(userId) {
    const snap = await getDocs(
      query(collection(db, 'notifications'),
        where('userId', '==', userId),
        orderBy('createdAt', 'desc'),
        limit(30)
      )
    );
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  },

  async markRead(id) {
    await updateDoc(doc(db, 'notifications', id), { isRead: true });
  },

  subscribeToNotifications(userId, cb) {
    return onSnapshot(
      query(collection(db, 'notifications'),
        where('userId', '==', userId),
        where('isRead', '==', false),
        orderBy('createdAt', 'desc'),
        limit(20)
      ),
      snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    );
  },
};

// ═══════════════════════════════════════════════════════════════
// ANNOUNCEMENT SERVICE
// ═══════════════════════════════════════════════════════════════
export const announcementService = {
  async create(data) {
    return addDoc(collection(db, 'announcements'), {
      ...data, createdAt: serverTimestamp(),
    });
  },
  async getAll() {
    const snap = await getDocs(
      query(collection(db, 'announcements'),
        where('isActive', '==', true),
        orderBy('createdAt', 'desc'),
        limit(10)
      )
    );
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  },
  async delete(id) {
    await deleteDoc(doc(db, 'announcements', id));
  },
};

// ═══════════════════════════════════════════════════════════════
// STORAGE SERVICE
// ═══════════════════════════════════════════════════════════════
export const storageService = {
  async upload(path, file) {
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, file);
    return getDownloadURL(storageRef);
  },

  async uploadAvatar(uid, file) {
    const url = await storageService.upload(`avatars/${uid}`, file);
    await userService.updateProfile(uid, { photoURL: url });
    return url;
  },

  async uploadStoreLogo(storeId, file) {
    return storageService.upload(`stores/${storeId}/logo`, file);
  },

  async uploadProductImage(productId, file) {
    return storageService.upload(`products/${productId}/${Date.now()}`, file);
  },

  async delete(path) {
    try {
      await deleteObject(ref(storage, path));
    } catch (e) {
      console.warn('Storage delete error:', e);
    }
  },
};

// ═══════════════════════════════════════════════════════════════
// ADMIN SERVICE
// ═══════════════════════════════════════════════════════════════
export const adminService = {
  async getStats() {
    const [usersSnap, storesSnap, ordersSnap] = await Promise.all([
      getCountFromServer(collection(db, 'users')),
      getCountFromServer(collection(db, 'stores')),
      getCountFromServer(collection(db, 'orders')),
    ]);
    const pendingSnap = await getCountFromServer(
      query(collection(db, 'stores'), where('status', '==', 'pending'))
    );
    return {
      totalUsers:   usersSnap.data().count,
      totalStores:  storesSnap.data().count,
      totalOrders:  ordersSnap.data().count,
      pendingStores: pendingSnap.data().count,
    };
  },

  approveStore: (id) => storeService.updateStatus(id, 'verified'),
  rejectStore:  (id) => storeService.updateStatus(id, 'rejected'),
  suspendStore: (id) => storeService.updateStatus(id, 'suspended'),
  setUserRole:  (uid, role) => userService.setRole(uid, role),

  async updateSubscription(storeId, plan, months = 1) {
    const expiresAt = new Date();
    expiresAt.setMonth(expiresAt.getMonth() + months);
    await updateDoc(doc(db, 'stores', storeId), {
      subscriptionPlan: plan,
      subscriptionExpiresAt: expiresAt,
    });
  },
};

// ═══════════════════════════════════════════════════════════════
// SEARCH LOG (analytics)
// ═══════════════════════════════════════════════════════════════
export const searchLogService = {
  async log(data) {
    await addDoc(collection(db, 'searchLogs'), {
      ...data, createdAt: serverTimestamp(),
    });
  },
};
