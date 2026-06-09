/* eslint-disable no-console */
const admin = require("firebase-admin");
const { castDates } = require("@util/object");
function removeUndefined(obj) {
  for (const key in obj) {
    if (obj[key] === undefined) delete obj[key];
  }
  return obj;
}

class Base {
  constructor(path) {
    this.path = path;
    this.db = admin.firestore();
  }

  getLink() {
    return this.path;
  }

  link(path) {
    this.path = path;
    return this;
  }

  ref() {
    return this.db.collection(this.getLink());
  }

  toJson(data) {
    return castDates(data);
  }

  toArray(querySnapshot, full) {
    const result = [];
    querySnapshot.forEach((doc) => {
      result.push({ id: doc.id, ...this.toJson(doc.data()) });
    });
    return full ? result : result.filter((x) => !x.deletedAt);
  }

  sanizate(data) {
    return removeUndefined(data);
  }

  update({ id, data, options = { merge: true } }) {
    const refDoc = this.ref().doc(id);
    return refDoc.set(
      { updatedAt: new Date(), ...this.sanizate(data) },
      options
    );
  }

  async getById(id) {
    if (!id) return null;
    const ref = this.ref().doc(id);
    const doc = await ref.get();
    if (!doc.exists) return null;
    return { id: doc.id, ...this.toJson(doc.data()) };
  }

  async getAll(full) {
    const snap = await this.ref().get();
    return this.toArray(snap, full);
  }

  async getByFilter(filter, full) {
    let ref = this.ref();
    filter.forEach(([key, condition, val]) => {
      ref = ref.where(key, condition, val);
    });
    const snap = await ref.get();
    return this.toArray(snap, full);
  }

  async create(data) {
    const docRef = await this.ref().add({
      createdAt: new Date(),
      ...this.sanizate(data),
    });
    return docRef.id;
  }

  async bulkInsert(parmData) {
    try {
      const batch = this.db.batch();
      parmData.forEach(({ id, ...data }) => {
        if (id) {
          const refDoc = this.ref().doc(id);
          batch.set(refDoc, { updatedAt: new Date(), ...this.sanizate(data) });
        } else {
          const refDoc = this.ref().doc();
          batch.set(refDoc, {
            createdAt: new Date(),
            ...this.sanizate(data),
          });
        }
      });
      return batch.commit();
    } catch (e) {
      console.log("bulkinsert fail");
      console.log(e);
      return null;
    }
  }

  async bulkInsertIgnoreDuplicate(parmData) {
    try {
      const batch = this.db.batch();

      parmData.forEach(async ({ id, ...data }) => {
        const refDoc = this.ref().doc(id);
        const doc = await refDoc.get();
        if (!doc.exists) {
          batch.set(refDoc, { createdAt: new Date(), ...this.sanizate(data) });
        }
      });
      return batch.commit();
    } catch (e) {
      console.log("bulkinsert fail");
      console.log(e);
      return null;
    }
  }

  remove(id) {
    return this.ref().doc(id).delete();
  }

  async removeAll() {
    const collection = await this.getAll(true);
    const batch = this.db.batch();
    collection.forEach(({ id }) => {
      const refDoc = this.ref().doc(id);
      batch.delete(refDoc);
    });
    return batch.commit();
  }

  async removeMany(ids) {
    const batch = this.db.batch();
    ids.forEach((id) => {
      const refDoc = this.ref().doc(id);
      batch.delete(refDoc);
    });
    return batch.commit();
  }
}

let _base = null;

function base() {
  if (!_base) _base = new Base();
  return _base;
}

module.exports = base;
