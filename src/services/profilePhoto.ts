import { deleteField, doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase';

// Profil fotoğrafı Firestore'da users/{uid} dokümanında base64 metin olarak tutulur.
// Firebase Storage kurulumu gerektirmez; fotoğraf küçük ve sıkıştırılmış kaydedilir.

const MAX_PHOTO_LENGTH = 900_000; // Firestore doküman sınırı 1 MB, altında kalıyoruz

const userDoc = (uid: string) => doc(db, 'users', uid);

export const getProfilePhoto = async (uid: string): Promise<string | null> => {
  const snapshot = await getDoc(userDoc(uid));
  const data = snapshot.data();
  return typeof data?.photo === 'string' ? data.photo : null;
};

export const saveProfilePhoto = async (uid: string, photoDataUri: string): Promise<void> => {
  if (photoDataUri.length > MAX_PHOTO_LENGTH) {
    throw new Error('Fotoğraf çok büyük. Lütfen daha küçük bir fotoğraf seçin.');
  }
  await setDoc(userDoc(uid), { photo: photoDataUri, photoUpdatedAt: Date.now() }, { merge: true });
};

export const removeProfilePhoto = async (uid: string): Promise<void> => {
  await setDoc(userDoc(uid), { photo: deleteField() }, { merge: true });
};
