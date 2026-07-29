const { db } = require('./firebaseAdmin');

const COLLECTIONS = new Set(['articles', 'bookings', 'preorders', 'contacts']);

function isValidCollection(name) {
  return COLLECTIONS.has(String(name || '').toLowerCase());
}

function ref(name) {
  const normalized = String(name || '').toLowerCase();
  if (!isValidCollection(normalized)) throw new Error(`Unknown collection: ${name}`);
  return db.ref(normalized);
}

async function getAll(name) {
  const snapshot = await ref(name).once('value');
  const value = snapshot.val() || {};
  return Object.keys(value)
    .map((id) => value[id])
    .sort((a, b) => Number(b.id) - Number(a.id));
}

async function addItem(name, data) {
  const id = `${Date.now()}`;
  const item = { ...data, id };
  await ref(name).child(id).set(item);
  return item;
}

async function updateItem(name, id, patch) {
  const itemRef = ref(name).child(id);
  const snapshot = await itemRef.once('value');
  if (!snapshot.exists()) return null;

  const updated = { ...snapshot.val(), ...patch, id };
  await itemRef.set(updated);
  return updated;
}

async function deleteItem(name, id) {
  const itemRef = ref(name).child(id);
  const snapshot = await itemRef.once('value');
  if (!snapshot.exists()) return false;

  await itemRef.remove();
  return true;
}

module.exports = { isValidCollection, getAll, addItem, updateItem, deleteItem };
