import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import {
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  query,
  orderBy,
  where,
  writeBatch,
} from 'firebase/firestore';
import { HOSTEL_ASSETS, STANDARD_17_RULES, RuleVariant } from './data/hostelRules';

export interface Room {
  id: string;
  name: string;
  roomNumber: string;
  roomType: string;
  size?: string;
  maxGuests: number;
  price1?: number | null;
  price2?: number | null;
  price3?: number | null;
  price4?: number | null;
  extraPersonPrice?: number | null;
  facilities: string[];
  status: 'available' | 'occupied' | 'cleaning';
  description?: string;
  imageUrl?: string;
  sortOrder?: number;
}

export interface Facility {
  id: string;
  name: string;
  icon: string;
  description?: string;
  enabled: boolean;
  sortOrder?: number;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'lodge' | 'rooms' | 'bathroom' | 'parking' | 'rooftop' | 'surroundings' | 'owner';
  imageUrl: string;
  description?: string;
}

export interface LodgeRule {
  id: string;
  title: string;
  description?: string;
  englishLabel?: string;
  icon?: string;
  variant?: RuleVariant;
  category?: string;
  highlights?: string[];
  sortOrder: number;
  enabled: boolean;
}

export interface GeneralSettings {
  lodgeName: string;
  lodgeNameHindi: string;
  introGreeting: string;
  introSubtitle: string;
  welcomeBannerText: string;
  homeTagline: string;
  aboutLodge: string;
  heroImageUrl: string;
  startingPrice: number | null;
  priceNote: string;
  defaultPrice1: number | null;
  defaultPrice2: number | null;
  defaultPrice3: number | null;
  defaultPrice4: number | null;
  checkInTime: string;
  checkOutTime: string;
}

export interface ContactSettings {
  phone: string;
  whatsapp: string;
  email: string;
  otherInfo: string;
}

export interface LocationSettings {
  address: string;
  landmark: string;
  city: string;
  googleMapsUrl: string;
}

export interface ParkingSettings {
  available: boolean;
  headline: string;
  bikeParking: boolean;
  carParking: boolean;
  capacity: string;
  rules: string;
  extraCharge: string;
  imageUrl: string;
}

export interface RooftopSettings {
  available: boolean;
  headline: string;
  description: string;
  features: string[];
  imageUrl: string;
}

export interface OwnerProfile {
  name: string;
  role: string;
  photoUrl: string;
  about: string;
  phone: string;
  whatsapp: string;
  address: string;
}

export interface Booking {
  id: string;
  guestName: string;
  guestPhone: string;
  roomId?: string;
  roomName: string;
  guestsCount: number;
  checkInDate: string;
  checkOutDate: string;
  totalAmount: number | null;
  status: 'pending' | 'confirmed' | 'checked_in' | 'completed' | 'cancelled';
  notes?: string;
  userId: string;
  createdAt: unknown;
}

export interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info';
  text: string;
}

export type AppTab = 'home' | 'rules' | 'rooms' | 'rent' | 'facilities' | 'study' | 'contact' | 'profile' | 'admin';

interface AppContextType {
  user: User | null;
  isAdmin: boolean;
  authLoading: boolean;
  showIntro: boolean;
  setShowIntro: (val: boolean) => void;
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  rooms: Room[];
  facilities: Facility[];
  gallery: GalleryItem[];
  rules: LodgeRule[];
  hasFirestoreRules: boolean;
  generalSettings: GeneralSettings;
  contactSettings: ContactSettings;
  locationSettings: LocationSettings;
  parkingSettings: ParkingSettings;
  rooftopSettings: RooftopSettings;
  ownerProfile: OwnerProfile;
  bookings: Booking[];
  dataLoading: boolean;
  dataError: string | null;
  toast: ToastMessage | null;
  showToast: (text: string, type?: ToastMessage['type']) => void;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  seedInitialData: () => Promise<void>;
  seedStandardRules: () => Promise<void>;
  addRoom: (data: Omit<Room, 'id'>) => Promise<void>;
  updateRoom: (id: string, data: Partial<Room>) => Promise<void>;
  deleteRoom: (id: string) => Promise<void>;
  addFacility: (data: Omit<Facility, 'id'>) => Promise<void>;
  updateFacility: (id: string, data: Partial<Facility>) => Promise<void>;
  deleteFacility: (id: string) => Promise<void>;
  addGalleryItem: (data: Omit<GalleryItem, 'id'>) => Promise<void>;
  deleteGalleryItem: (id: string) => Promise<void>;
  addRule: (data: Omit<LodgeRule, 'id'>) => Promise<void>;
  updateRule: (id: string, data: Partial<LodgeRule>) => Promise<void>;
  deleteRule: (id: string) => Promise<void>;
  reorderRule: (id: string, direction: 'up' | 'down') => Promise<void>;
  updateGeneralSettings: (data: Partial<GeneralSettings>) => Promise<void>;
  updateContactSettings: (data: Partial<ContactSettings>) => Promise<void>;
  updateLocationSettings: (data: Partial<LocationSettings>) => Promise<void>;
  updateParkingSettings: (data: Partial<ParkingSettings>) => Promise<void>;
  updateRooftopSettings: (data: Partial<RooftopSettings>) => Promise<void>;
  updateOwnerProfile: (data: Partial<OwnerProfile>) => Promise<void>;
  createBooking: (data: Omit<Booking, 'id' | 'createdAt' | 'userId'>) => Promise<void>;
  updateBookingStatus: (id: string, status: Booking['status']) => Promise<void>;
}

const defaultGeneral: GeneralSettings = {
  lodgeName: 'Student Hostel',
  lodgeNameHindi: 'अमित भैया लॉज',
  introGreeting: 'Welcome to Student Hostel',
  introSubtitle: 'Aapka safe, simple aur comfortable stay.',
  welcomeBannerText: 'Aapka safe, simple aur comfortable stay.',
  homeTagline: 'Aapka focus padhai par, baaki comfort hum sambhalenge.',
  aboutLodge:
    'Amit Mishra dwara sanchalit Student Hostel (Amit Bhaiya Lawaj) me students ke liye clean, peaceful aur safe living environment uplabdh hai.',
  heroImageUrl: HOSTEL_ASSETS.welcomeIllustration,
  startingPrice: null,
  priceNote: 'Room ka rent room type aur sharing ke hisaab se alag ho sakta hai. 1 month advance rent lagta hai.',
  defaultPrice1: null,
  defaultPrice2: null,
  defaultPrice3: null,
  defaultPrice4: null,
  checkInTime: 'Flexible (With ID Proof)',
  checkOutTime: '1 Month Prior Notice',
};

const defaultContact: ContactSettings = {
  phone: '',
  whatsapp: '',
  email: '',
  otherInfo: 'Contact details Admin Panel se update ki ja sakti hain.',
};

const defaultLocation: LocationSettings = {
  address: '',
  landmark: '',
  city: '',
  googleMapsUrl: '',
};

const defaultParking: ParkingSettings = {
  available: true,
  headline: 'Cycle aur Motorcycle park karne ki suvidha uplabdh hai.',
  bikeParking: true,
  carParking: false,
  capacity: 'Students ke liye safe cycle & bike parking space',
  rules: 'Cycle, Motorcycle aur valuables ki suraksha student ki khud ki responsibility hogi.',
  extraCharge: 'Included for hostel students',
  imageUrl: HOSTEL_ASSETS.parkingArea,
};

const defaultRooftop: RooftopSettings = {
  available: true,
  headline: 'Open & Peaceful Rooftop',
  description: 'Shaam ki khuli hawa aur shant vatavaran ke liye clean rooftop space.',
  features: ['Open Fresh Air', 'Peaceful View', 'Morning Walk Space', 'Clean Environment'],
  imageUrl: HOSTEL_ASSETS.rooftopView,
};

const defaultOwner: OwnerProfile = {
  name: 'अमित मिश्रा',
  role: 'संचालक / Hostel Warden',
  photoUrl: '',
  about:
    'Students ko ek saaf-suthra, peaceful aur safe hostel environment dena hamara main aim hai, taaki aap bina chinta apni padhai par focus kar sakein.',
  phone: '',
  whatsapp: '',
  address: '',
};

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [showIntro, setShowIntro] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<AppTab>('home');

  const [rooms, setRooms] = useState<Room[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [firestoreRules, setFirestoreRules] = useState<LodgeRule[]>([]);
  const [generalSettings, setGeneralSettings] = useState<GeneralSettings>(defaultGeneral);
  const [contactSettings, setContactSettings] = useState<ContactSettings>(defaultContact);
  const [locationSettings, setLocationSettings] = useState<LocationSettings>(defaultLocation);
  const [parkingSettings, setParkingSettings] = useState<ParkingSettings>(defaultParking);
  const [rooftopSettings, setRooftopSettings] = useState<RooftopSettings>(defaultRooftop);
  const [ownerProfile, setOwnerProfile] = useState<OwnerProfile>(defaultOwner);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [dataLoading, setDataLoading] = useState<boolean>(true);
  const [dataError, setDataError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((text: string, type: ToastMessage['type'] = 'success') => {
    const id = Date.now();
    setToast({ id, type, text });
    window.setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3400);
  }, []);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const isBootstrapped =
          currentUser.email === 'mamtagiri111992@gmail.com' && currentUser.emailVerified;
        if (isBootstrapped) {
          setIsAdmin(true);
        } else {
          try {
            const adminDocRef = doc(db, 'admins', currentUser.uid);
            const adminSnap = await getDoc(adminDocRef);
            setIsAdmin(adminSnap.exists() && currentUser.emailVerified);
          } catch {
            setIsAdmin(false);
          }
        }
      } else {
        setIsAdmin(false);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Public real-time Firestore listeners (run once auth initializes)
  useEffect(() => {
    if (authLoading) return;

    let loadedCount = 0;
    const markLoaded = () => {
      loadedCount++;
      if (loadedCount >= 6) setDataLoading(false);
    };

    const onError = (op: OperationType, path: string) => (error: unknown) => {
      setDataError('जानकारी लोड नहीं हो पाई। कृपया दोबारा प्रयास करें।');
      setDataLoading(false);
      try {
        handleFirestoreError(error, op, path);
      } catch {
        // Structured error already logged by handleFirestoreError
      }
    };

    const unsubRooms = onSnapshot(
      query(collection(db, 'rooms'), orderBy('sortOrder', 'asc')),
      (snapshot) => {
        setRooms(snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Room)));
        markLoaded();
      },
      onError(OperationType.LIST, 'rooms')
    );

    const unsubFac = onSnapshot(
      query(collection(db, 'facilities'), orderBy('sortOrder', 'asc')),
      (snapshot) => {
        setFacilities(snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Facility)));
        markLoaded();
      },
      onError(OperationType.LIST, 'facilities')
    );

    const unsubGallery = onSnapshot(
      collection(db, 'gallery'),
      (snapshot) => {
        setGallery(snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as GalleryItem)));
        markLoaded();
      },
      onError(OperationType.LIST, 'gallery')
    );

    const unsubRules = onSnapshot(
      query(collection(db, 'rules'), orderBy('sortOrder', 'asc')),
      (snapshot) => {
        setFirestoreRules(snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as LodgeRule)));
        markLoaded();
      },
      onError(OperationType.LIST, 'rules')
    );

    const unsubGen = onSnapshot(
      doc(db, 'settings', 'general'),
      (docSnap) => {
        if (docSnap.exists()) {
          setGeneralSettings({ ...defaultGeneral, ...(docSnap.data() as Partial<GeneralSettings>) });
        }
        markLoaded();
      },
      onError(OperationType.GET, 'settings/general')
    );

    const unsubCont = onSnapshot(
      doc(db, 'settings', 'contact'),
      (docSnap) => {
        if (docSnap.exists()) {
          setContactSettings({ ...defaultContact, ...(docSnap.data() as Partial<ContactSettings>) });
        }
        markLoaded();
      },
      onError(OperationType.GET, 'settings/contact')
    );

    const unsubLoc = onSnapshot(
      doc(db, 'settings', 'location'),
      (docSnap) => {
        if (docSnap.exists()) {
          setLocationSettings({ ...defaultLocation, ...(docSnap.data() as Partial<LocationSettings>) });
        }
      },
      onError(OperationType.GET, 'settings/location')
    );

    const unsubPark = onSnapshot(
      doc(db, 'settings', 'parking'),
      (docSnap) => {
        if (docSnap.exists()) {
          setParkingSettings({ ...defaultParking, ...(docSnap.data() as Partial<ParkingSettings>) });
        }
      },
      onError(OperationType.GET, 'settings/parking')
    );

    const unsubRoof = onSnapshot(
      doc(db, 'settings', 'rooftop'),
      (docSnap) => {
        if (docSnap.exists()) {
          setRooftopSettings({ ...defaultRooftop, ...(docSnap.data() as Partial<RooftopSettings>) });
        }
      },
      onError(OperationType.GET, 'settings/rooftop')
    );

    const unsubOwner = onSnapshot(
      doc(db, 'owner', 'profile'),
      (docSnap) => {
        if (docSnap.exists()) {
          setOwnerProfile({ ...defaultOwner, ...(docSnap.data() as Partial<OwnerProfile>) });
        }
      },
      onError(OperationType.GET, 'owner/profile')
    );

    const safetyTimeout = window.setTimeout(() => setDataLoading(false), 3500);

    return () => {
      window.clearTimeout(safetyTimeout);
      unsubRooms();
      unsubFac();
      unsubGallery();
      unsubRules();
      unsubGen();
      unsubCont();
      unsubLoc();
      unsubPark();
      unsubRoof();
      unsubOwner();
    };
  }, [authLoading]);

  // Protected bookings listener (matches Firestore rules!)
  useEffect(() => {
    if (authLoading || !user) {
      setBookings([]);
      return;
    }

    const bookingsRef = isAdmin
      ? collection(db, 'bookings')
      : query(collection(db, 'bookings'), where('userId', '==', user.uid));

    const unsub = onSnapshot(
      bookingsRef,
      (snapshot) => {
        setBookings(snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Booking)));
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'bookings');
        } catch {
          // logged
        }
      }
    );

    return () => unsub();
  }, [authLoading, user, isAdmin]);

  // Display Firestore rules if admin has saved them, otherwise show the 17 exact standard rules
  const hasFirestoreRules = firestoreRules.length > 0;
  const rules: LodgeRule[] = hasFirestoreRules ? firestoreRules : STANDARD_17_RULES;

  const signInWithGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const res = await signInWithPopup(auth, provider);
      const u = res.user;
      const userDocRef = doc(db, 'users', u.uid);
      const existingSnap = await getDoc(userDocRef);
      if (existingSnap.exists()) {
        await updateDoc(userDocRef, {
          displayName: (u.displayName || 'Student').slice(0, 120),
          email: (u.email || '').slice(0, 120),
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(userDocRef, {
          uid: u.uid,
          displayName: (u.displayName || 'Student').slice(0, 120),
          email: (u.email || '').slice(0, 120),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      showToast('Login successful!', 'success');
    } catch (error) {
      showToast('Login fail hua. Dobara try karein.', 'error');
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setIsAdmin(false);
      if (activeTab === 'admin') setActiveTab('home');
      showToast('Successfully logged out.', 'info');
    } catch {
      showToast('Logout fail hua.', 'error');
    }
  };

  const requireUid = () => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Not authenticated');
    return uid;
  };

  const seedStandardRules = async () => {
    try {
      const uid = requireUid();
      const batch = writeBatch(db);
      for (const r of STANDARD_17_RULES) {
        const ref = doc(db, 'rules', r.id);
        batch.set(ref, {
          title: r.title,
          description: r.description,
          englishLabel: r.englishLabel,
          icon: r.icon,
          variant: r.variant,
          category: r.category,
          highlights: r.highlights || [],
          sortOrder: r.sortOrder,
          enabled: r.enabled,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          updatedBy: uid,
        });
      }
      await batch.commit();
      showToast('All 17 hostel rules saved to Firebase!', 'success');
    } catch (error) {
      showToast('Rules save nahi ho paaye.', 'error');
      handleFirestoreError(error, OperationType.WRITE, 'rules');
    }
  };

  const seedInitialData = async () => {
    try {
      const uid = requireUid();
      await seedStandardRules();

      await setDoc(doc(db, 'settings', 'general'), {
        ...defaultGeneral,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      await setDoc(doc(db, 'settings', 'parking'), {
        ...defaultParking,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      await setDoc(doc(db, 'settings', 'rooftop'), {
        ...defaultRooftop,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      await setDoc(doc(db, 'owner', 'profile'), {
        ...defaultOwner,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });

      const initialFacilities = [
        { name: 'Clean Rooms', icon: '🛏️', description: 'Saaf-suthre aur comfortable student rooms', enabled: true, sortOrder: 1 },
        { name: 'Peaceful Study', icon: '📚', description: 'Padhai ke liye quiet aur focused mahol', enabled: true, sortOrder: 2 },
        { name: '24×7 Water', icon: '💧', description: 'Regular water supply — please save water', enabled: true, sortOrder: 3 },
        { name: 'Electricity & Fan', icon: '💡', description: 'Clean lighting & ceiling fan in every room', enabled: true, sortOrder: 4 },
        { name: 'Cycle & Bike Parking', icon: '🛵', description: 'Hostel compound me vehicle parking space', enabled: true, sortOrder: 5 },
        { name: 'Safe Gate Timing', icon: '🚪', description: 'Main gate raat 9:00 PM par safely band hota hai', enabled: true, sortOrder: 6 },
      ];

      for (const f of initialFacilities) {
        await addDoc(collection(db, 'facilities'), {
          ...f,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          updatedBy: uid,
        });
      }

      showToast('Hostel starter data loaded successfully!', 'success');
    } catch (error) {
      showToast('Data save nahi ho paaya.', 'error');
      handleFirestoreError(error, OperationType.WRITE, 'seed');
    }
  };

  // Room CRUD
  const addRoom = async (data: Omit<Room, 'id'>) => {
    try {
      const uid = requireUid();
      await addDoc(collection(db, 'rooms'), {
        name: data.name.trim().slice(0, 120),
        roomNumber: data.roomNumber.trim().slice(0, 40),
        roomType: data.roomType.trim().slice(0, 60),
        size: (data.size || '').trim().slice(0, 60),
        maxGuests: Math.min(20, Math.max(1, Number(data.maxGuests) || 1)),
        price1: data.price1 ?? null,
        price2: data.price2 ?? null,
        price3: data.price3 ?? null,
        price4: data.price4 ?? null,
        extraPersonPrice: data.extraPersonPrice ?? null,
        facilities: (data.facilities || []).slice(0, 20),
        status: data.status,
        description: (data.description || '').trim().slice(0, 1200),
        imageUrl: (data.imageUrl || '').trim().slice(0, 2000),
        sortOrder: Number(data.sortOrder) || rooms.length + 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      showToast('जानकारी सफलतापूर्वक सेव हो गई।', 'success');
    } catch (error) {
      showToast('जानकारी सेव नहीं हो पाई।', 'error');
      handleFirestoreError(error, OperationType.CREATE, 'rooms');
    }
  };

  const updateRoom = async (id: string, data: Partial<Room>) => {
    try {
      const uid = requireUid();
      const clean: Record<string, unknown> = {
        ...data,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      };
      delete clean.id;
      delete clean.createdAt;
      await updateDoc(doc(db, 'rooms', id), clean);
      showToast('जानकारी सफलतापूर्वक सेव हो गई।', 'success');
    } catch (error) {
      showToast('जानकारी सेव नहीं हो पाई।', 'error');
      handleFirestoreError(error, OperationType.UPDATE, `rooms/${id}`);
    }
  };

  const deleteRoom = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'rooms', id));
      showToast('Room deleted.', 'info');
    } catch (error) {
      showToast('Delete fail hua.', 'error');
      handleFirestoreError(error, OperationType.DELETE, `rooms/${id}`);
    }
  };

  // Facility CRUD
  const addFacility = async (data: Omit<Facility, 'id'>) => {
    try {
      const uid = requireUid();
      await addDoc(collection(db, 'facilities'), {
        name: data.name.trim().slice(0, 100),
        icon: (data.icon || '✨').trim().slice(0, 40),
        description: (data.description || '').trim().slice(0, 500),
        enabled: Boolean(data.enabled),
        sortOrder: Number(data.sortOrder) || facilities.length + 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      showToast('जानकारी सफलतापूर्वक सेव हो गई।', 'success');
    } catch (error) {
      showToast('जानकारी सेव नहीं हो पाई।', 'error');
      handleFirestoreError(error, OperationType.CREATE, 'facilities');
    }
  };

  const updateFacility = async (id: string, data: Partial<Facility>) => {
    try {
      const uid = requireUid();
      const clean: Record<string, unknown> = { ...data, updatedAt: serverTimestamp(), updatedBy: uid };
      delete clean.id;
      delete clean.createdAt;
      await updateDoc(doc(db, 'facilities', id), clean);
      showToast('जानकारी सफलतापूर्वक सेव हो गई।', 'success');
    } catch (error) {
      showToast('जानकारी सेव नहीं हो पाई।', 'error');
      handleFirestoreError(error, OperationType.UPDATE, `facilities/${id}`);
    }
  };

  const deleteFacility = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'facilities', id));
      showToast('Facility removed.', 'info');
    } catch (error) {
      showToast('Delete fail hua.', 'error');
      handleFirestoreError(error, OperationType.DELETE, `facilities/${id}`);
    }
  };

  // Gallery CRUD
  const addGalleryItem = async (data: Omit<GalleryItem, 'id'>) => {
    try {
      const uid = requireUid();
      await addDoc(collection(db, 'gallery'), {
        title: data.title.trim().slice(0, 120),
        category: data.category,
        imageUrl: data.imageUrl.trim().slice(0, 2000),
        description: (data.description || '').trim().slice(0, 400),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      showToast('Photo added!', 'success');
    } catch (error) {
      showToast('Photo save nahi ho paayi.', 'error');
      handleFirestoreError(error, OperationType.CREATE, 'gallery');
    }
  };

  const deleteGalleryItem = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'gallery', id));
      showToast('Photo deleted.', 'info');
    } catch (error) {
      showToast('Delete fail hua.', 'error');
      handleFirestoreError(error, OperationType.DELETE, `gallery/${id}`);
    }
  };

  // Rule CRUD + Reorder
  const addRule = async (data: Omit<LodgeRule, 'id'>) => {
    try {
      const uid = requireUid();
      await addDoc(collection(db, 'rules'), {
        title: data.title.trim().slice(0, 140),
        description: (data.description || '').trim().slice(0, 800),
        englishLabel: (data.englishLabel || '').trim().slice(0, 140),
        icon: (data.icon || 'shield').trim().slice(0, 40),
        variant: data.variant || 'default',
        category: (data.category || 'discipline').trim().slice(0, 60),
        highlights: (data.highlights || []).slice(0, 10),
        sortOrder: Number(data.sortOrder) || firestoreRules.length + 1,
        enabled: Boolean(data.enabled),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      showToast('जानकारी सफलतापूर्वक सेव हो गई।', 'success');
    } catch (error) {
      showToast('जानकारी सेव नहीं हो पाई।', 'error');
      handleFirestoreError(error, OperationType.CREATE, 'rules');
    }
  };

  const updateRule = async (id: string, data: Partial<LodgeRule>) => {
    try {
      const uid = requireUid();
      const clean: Record<string, unknown> = { ...data, updatedAt: serverTimestamp(), updatedBy: uid };
      delete clean.id;
      delete clean.createdAt;
      await updateDoc(doc(db, 'rules', id), clean);
      showToast('Rule updated!', 'success');
    } catch (error) {
      showToast('Rule update nahi ho paaya.', 'error');
      handleFirestoreError(error, OperationType.UPDATE, `rules/${id}`);
    }
  };

  const deleteRule = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'rules', id));
      showToast('Rule removed.', 'info');
    } catch (error) {
      showToast('Delete fail hua.', 'error');
      handleFirestoreError(error, OperationType.DELETE, `rules/${id}`);
    }
  };

  const reorderRule = async (id: string, direction: 'up' | 'down') => {
    const sorted = [...firestoreRules].sort((a, b) => a.sortOrder - b.sortOrder);
    const idx = sorted.findIndex((r) => r.id === id);
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (idx === -1 || targetIdx < 0 || targetIdx >= sorted.length) return;

    try {
      const uid = requireUid();
      const current = sorted[idx];
      const neighbor = sorted[targetIdx];
      const batch = writeBatch(db);
      batch.update(doc(db, 'rules', current.id), {
        sortOrder: neighbor.sortOrder === current.sortOrder ? targetIdx + 1 : neighbor.sortOrder,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      batch.update(doc(db, 'rules', neighbor.id), {
        sortOrder: neighbor.sortOrder === current.sortOrder ? idx + 1 : current.sortOrder,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      await batch.commit();
      showToast('Rule order updated!', 'success');
    } catch (error) {
      showToast('Order change nahi ho paaya.', 'error');
      handleFirestoreError(error, OperationType.UPDATE, `rules/${id}`);
    }
  };

  // Singleton settings using setDoc with full validated payload
  const updateGeneralSettings = async (data: Partial<GeneralSettings>) => {
    try {
      const uid = requireUid();
      const merged = { ...generalSettings, ...data };
      await setDoc(doc(db, 'settings', 'general'), {
        lodgeName: merged.lodgeName.trim().slice(0, 120) || 'Student Hostel',
        lodgeNameHindi: merged.lodgeNameHindi.trim().slice(0, 120) || 'अमित भैया लॉज',
        introGreeting: merged.introGreeting.slice(0, 100),
        introSubtitle: merged.introSubtitle.slice(0, 200),
        welcomeBannerText: merged.welcomeBannerText.slice(0, 200),
        homeTagline: merged.homeTagline.slice(0, 200),
        aboutLodge: merged.aboutLodge.slice(0, 2000),
        heroImageUrl: merged.heroImageUrl.slice(0, 2000),
        startingPrice: merged.startingPrice ?? null,
        priceNote: merged.priceNote.slice(0, 400),
        defaultPrice1: merged.defaultPrice1 ?? null,
        defaultPrice2: merged.defaultPrice2 ?? null,
        defaultPrice3: merged.defaultPrice3 ?? null,
        defaultPrice4: merged.defaultPrice4 ?? null,
        checkInTime: merged.checkInTime.slice(0, 60),
        checkOutTime: merged.checkOutTime.slice(0, 60),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      showToast('जानकारी सफलतापूर्वक सेव हो गई।', 'success');
    } catch (error) {
      showToast('जानकारी सेव नहीं हो पाई।', 'error');
      handleFirestoreError(error, OperationType.WRITE, 'settings/general');
    }
  };

  const updateContactSettings = async (data: Partial<ContactSettings>) => {
    try {
      const uid = requireUid();
      const merged = { ...contactSettings, ...data };
      await setDoc(doc(db, 'settings', 'contact'), {
        phone: merged.phone.slice(0, 30),
        whatsapp: merged.whatsapp.slice(0, 30),
        email: merged.email.slice(0, 120),
        otherInfo: merged.otherInfo.slice(0, 500),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      showToast('जानकारी सफलतापूर्वक सेव हो गई।', 'success');
    } catch (error) {
      showToast('जानकारी सेव नहीं हो पाई।', 'error');
      handleFirestoreError(error, OperationType.WRITE, 'settings/contact');
    }
  };

  const updateLocationSettings = async (data: Partial<LocationSettings>) => {
    try {
      const uid = requireUid();
      const merged = { ...locationSettings, ...data };
      await setDoc(doc(db, 'settings', 'location'), {
        address: merged.address.slice(0, 500),
        landmark: merged.landmark.slice(0, 200),
        city: merged.city.slice(0, 100),
        googleMapsUrl: merged.googleMapsUrl.slice(0, 1000),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      showToast('जानकारी सफलतापूर्वक सेव हो गई।', 'success');
    } catch (error) {
      showToast('जानकारी सेव नहीं हो पाई।', 'error');
      handleFirestoreError(error, OperationType.WRITE, 'settings/location');
    }
  };

  const updateParkingSettings = async (data: Partial<ParkingSettings>) => {
    try {
      const uid = requireUid();
      const merged = { ...parkingSettings, ...data };
      await setDoc(doc(db, 'settings', 'parking'), {
        available: Boolean(merged.available),
        headline: merged.headline.slice(0, 200),
        bikeParking: Boolean(merged.bikeParking),
        carParking: Boolean(merged.carParking),
        capacity: merged.capacity.slice(0, 120),
        rules: merged.rules.slice(0, 800),
        extraCharge: merged.extraCharge.slice(0, 120),
        imageUrl: merged.imageUrl.slice(0, 2000),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      showToast('जानकारी सफलतापूर्वक सेव हो गई।', 'success');
    } catch (error) {
      showToast('जानकारी सेव नहीं हो पाई।', 'error');
      handleFirestoreError(error, OperationType.WRITE, 'settings/parking');
    }
  };

  const updateRooftopSettings = async (data: Partial<RooftopSettings>) => {
    try {
      const uid = requireUid();
      const merged = { ...rooftopSettings, ...data };
      await setDoc(doc(db, 'settings', 'rooftop'), {
        available: Boolean(merged.available),
        headline: merged.headline.slice(0, 200),
        description: merged.description.slice(0, 1000),
        features: (merged.features || []).slice(0, 15),
        imageUrl: merged.imageUrl.slice(0, 2000),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      showToast('जानकारी सफलतापूर्वक सेव हो गई।', 'success');
    } catch (error) {
      showToast('जानकारी सेव नहीं हो पाई।', 'error');
      handleFirestoreError(error, OperationType.WRITE, 'settings/rooftop');
    }
  };

  const updateOwnerProfile = async (data: Partial<OwnerProfile>) => {
    try {
      const uid = requireUid();
      const merged = { ...ownerProfile, ...data };
      await setDoc(doc(db, 'owner', 'profile'), {
        name: merged.name.trim().slice(0, 100) || 'अमित मिश्रा',
        role: merged.role.trim().slice(0, 100) || 'संचालक',
        photoUrl: merged.photoUrl.slice(0, 2000),
        about: merged.about.slice(0, 1500),
        phone: merged.phone.slice(0, 30),
        whatsapp: merged.whatsapp.slice(0, 30),
        address: merged.address.slice(0, 500),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      showToast('जानकारी सफलतापूर्वक सेव हो गई।', 'success');
    } catch (error) {
      showToast('जानकारी सेव नहीं हो पाई।', 'error');
      handleFirestoreError(error, OperationType.WRITE, 'owner/profile');
    }
  };

  const createBooking = async (data: Omit<Booking, 'id' | 'createdAt' | 'userId'>) => {
    if (!user) {
      showToast('Booking ke liye pehle Sign In karein.', 'info');
      return;
    }
    try {
      await addDoc(collection(db, 'bookings'), {
        guestName: data.guestName.trim().slice(0, 100),
        guestPhone: (data.guestPhone || '').trim().slice(0, 25),
        roomId: (data.roomId || '').slice(0, 128),
        roomName: data.roomName.trim().slice(0, 120),
        guestsCount: Math.min(20, Math.max(1, Number(data.guestsCount) || 1)),
        checkInDate: (data.checkInDate || '').slice(0, 30),
        checkOutDate: (data.checkOutDate || '').slice(0, 30),
        totalAmount: data.totalAmount ?? null,
        status: 'pending',
        notes: (data.notes || '').trim().slice(0, 500),
        userId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      showToast('Room inquiry bhej di gayi hai!', 'success');
    } catch (error) {
      showToast('Booking save nahi ho paayi.', 'error');
      handleFirestoreError(error, OperationType.CREATE, 'bookings');
    }
  };

  const updateBookingStatus = async (id: string, status: Booking['status']) => {
    try {
      await updateDoc(doc(db, 'bookings', id), {
        status,
        updatedAt: serverTimestamp(),
      });
      showToast('Booking status updated!', 'success');
    } catch (error) {
      showToast('Status update fail hua.', 'error');
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${id}`);
    }
  };

  return (
    <AppContext.Provider
      value={{
        user,
        isAdmin,
        authLoading,
        showIntro,
        setShowIntro,
        activeTab,
        setActiveTab,
        rooms,
        facilities,
        gallery,
        rules,
        hasFirestoreRules,
        generalSettings,
        contactSettings,
        locationSettings,
        parkingSettings,
        rooftopSettings,
        ownerProfile,
        bookings,
        dataLoading,
        dataError,
        toast,
        showToast,
        signInWithGoogle,
        logout,
        seedInitialData,
        seedStandardRules,
        addRoom,
        updateRoom,
        deleteRoom,
        addFacility,
        updateFacility,
        deleteFacility,
        addGalleryItem,
        deleteGalleryItem,
        addRule,
        updateRule,
        deleteRule,
        reorderRule,
        updateGeneralSettings,
        updateContactSettings,
        updateLocationSettings,
        updateParkingSettings,
        updateRooftopSettings,
        updateOwnerProfile,
        createBooking,
        updateBookingStatus,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
}
