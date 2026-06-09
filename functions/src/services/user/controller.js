const base = require("@util/base");
const admin = require("firebase-admin");

async function createUser(data) {
  const user = await admin.auth().createUser({
    email: data.email,
    emailVerified: true,
    password: data.password,
    displayName: data.name,
  });

  const dataToSave = { ...data };
  delete dataToSave.password;

  await Promise.all([
    admin.auth().setCustomUserClaims(user.uid, {
      levelAccess: data.levelAccess,
    }),
    base().link("users").update({ id: user.uid, data: dataToSave }),
  ]);
}

async function updateUser(uid, data) {
  const dataToSave = { ...data };
  dataToSave.displayName = data.name;
  delete dataToSave.name;
  await Promise.all([
    admin.auth().updateUser(uid, dataToSave),
    admin.auth().setCustomUserClaims(uid, {
      levelAccess: dataToSave.levelAccess,
    }),
    base().link("users").update({ id: uid, data }),
  ]);
}

async function removeUser(uid) {
  await Promise.all([
    admin.auth().deleteUser(uid),
    base().link("users").remove(uid),
  ]);
}

async function getAuthLink(userId) {
  const customToken = await admin.auth().createCustomToken(userId)
  return `${process.env.GENERAL_HOST}/login?token=${customToken}`
}

async function setClaims(userId, values) {
  const user = await admin.auth().getUser(userId)
  return admin
    .auth()
    .setCustomUserClaims(user.uid, { ...user.customClaims, ...values })
}

async function getClaims(userId) {
  const user = await admin.auth().getUser(userId)
  return user.customClaims
}

module.exports = {
  createUser,
  updateUser,
  removeUser,
  getAuthLink,
  setClaims,
  getClaims
};
