/* eslint-disable no-console */
import { db } from "boot/firebase";
import {
  collection,
  doc,
  getDocs,
  getDoc,
  query,
  where,
  addDoc,
  setDoc,
  deleteDoc,
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { removeUndefined, castDates } from "src/util/object";

export default class Base {
  constructor() {
    this.collection = {};
    this.rawData = [];
    this.path = "";
  }

  toArray(querySnapshot, full) {
    const result = [];
    querySnapshot.forEach((docVal) => {
      result.push(this.toJson({ id: docVal.id, ...docVal.data() }));
    });
    return full ? result : result.filter((x) => !x.deletedAt);
  }

  collectionToArray(full) {
    return Object.entries(this.collection)
      .map(([id, val]) => ({ id, ...val }))
      .filter((x) => full || !x.deletedAt)
      .sort((a, b) => {
        if (typeof a.name === "string" && typeof b.name === "string") {
          return a.name.localeCompare(b.name);
        }
      });
  }

  toMap(querySnapshot) {
    const result = {};
    querySnapshot.forEach((docVal) => {
      result[docVal.id] = this.toJson(docVal.data());
    });
    return result;
  }

  link(path) {
    this.path = path;
    return this;
  }

  getLink() {
    return this.path;
  }

  doc(path) {
    return doc(db, this.getLink(), path);
  }

  ref() {
    return collection(db, this.getLink());
  }

  sanizate(data) {
    return removeUndefined({ ...data });
  }

  uid() {
    if (!getAuth()) return null;
    if (!getAuth().currentUser) return null;
    return getAuth().currentUser.uid;
  }

  async update({ id = null, data }) {
    const refDoc = doc(db, this.getLink(), id || this.uid());
    return setDoc(
      refDoc,
      { updatedAt: new Date(), lastUserId: this.uid(), ...this.sanizate(data) },
      { merge: true }
    );
  }

  toJson(data) {
    return castDates(data);
  }

  async getById(id) {
    const docRef = doc(db, this.getLink(), id || this.uid());
    const docVal = await getDoc(docRef);
    if (!docVal.exists) return null;
    return this.toJson({ id: docVal.id, ...docVal.data() });
  }

  async getAll(reload, full) {
    // get store data
    if (Object.keys(this.collection).length > 0 && !reload) {
      return this.collectionToArray(full);
    }
    const snap = await getDocs(this.ref());
    this.collection = this.toMap(snap);
    return this.collectionToArray(full);
  }

  async getByFilter(filter, full) {
    const q = query(
      this.ref(),
      ...filter.map(([key, condition, val]) => where(key, condition, val))
    );
    const snap = await getDocs(q);
    return this.toArray(snap, full);
  }

  async create(data) {
    const dataToSend = this.sanizate(data);
    const docRef = await addDoc(this.ref(), {
      createdAt: new Date(),
      lastUserId: this.uid(),
      ...dataToSend,
    });
    return docRef.id;
  }

  remove(id) {
    return deleteDoc(doc(db, this.getLink(), id));
  }

  softRemove(id) {
    return this.update({
      id: id || this.uid(),
      data: { deletedAt: new Date() },
    });
  }

  getByIdStored(id) {
    if (!this.collection[id]) return null;
    return {
      id,
      ...this.collection[id],
    };
  }
}
