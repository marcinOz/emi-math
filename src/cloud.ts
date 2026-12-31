import { initializeApp } from "firebase/app";
import { getAuth, signInAnonymously } from "firebase/auth";
import {
  Bytes,
  doc,
  getDoc,
  getFirestore,
  writeBatch,
  setLogLevel,
} from "firebase/firestore/lite";
import { advance, vault, type Entry } from "./history.ts";

const app = initializeApp({
  projectId: "emi-math",
  appId: "1:452754147650:web:8ddd7a4b36ba79502660db",
  apiKey: "AIzaSyAVrOvQwF5-08GYgtJ-Dnni0gPm8Xvh_YM",
});
// Failed writes can contain the private proof. Keep SDK request bodies out of logs.
setLogLevel("silent");
const auth = getAuth(app);
const db = getFirestore(app);
export async function fetchHistory(code: string) {
  const box = await vault(code);
  await auth.authStateReady();
  const user = auth.currentUser ?? (await signInAnonymously(auth)).user;
  const uid = user.uid;
  async function authorized<T>(operation: () => Promise<T>) {
    try {
      return await operation();
    } catch (error) {
      if ((error as { code?: string }).code !== "permission-denied")
        throw error;
      await user.getIdToken(true);
      return operation();
    }
  }
  const ref = doc(db, "histories", box.id);
  const snapshot = await authorized(() => getDoc(ref));
  const revision: number = snapshot.get("revision") ?? 0;
  const entries: Entry[] = snapshot.exists()
    ? await box.open(snapshot.get("payload").toUint8Array(), revision)
    : [];
  return {
    entries,
    revision,
    async publish(raw: string, claim: boolean) {
      const next = advance(entries, raw);
      if (next === entries && !claim) return revision;
      const payload = Bytes.fromUint8Array(await box.seal(next, revision + 1));
      await authorized(async () => {
        const batch = writeBatch(db);
        if (claim || !revision)
          batch.set(doc(db, "claims", box.id), { proof: box.proof, uid });
        batch.set(ref, { revision: revision + 1, payload });
        await batch.commit();
      });
      return revision + 1;
    },
  };
}
