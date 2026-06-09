import { getAuth } from "firebase/auth";
import {
  originDB,
  responsibleDB,
  bookDB,
  destinationDB,
  userDB,
} from "src/database";
import { statusLogin } from "./sessionDef";

export async function getClaims() {
  try {
    // await firebaseAuth.currentUser.reload();
    const tokenInfo = await getAuth().currentUser.getIdTokenResult(true);
    return tokenInfo.claims || {};
  } catch (e) {
    return {};
  }
}

const state = {
  account: null,
  status: statusLogin.NO_LOGGED,
  claims: {},
};

const mutations = {
  setAccount(state, value) {
    state.account = value;
  },
  updateAccount(state, value) {
    state.account = { ...state.account, ...value };
  },
  setStatus(state, status) {
    state.status = status;
  },
  setClaims(state, claims) {
    state.claims = claims;
  },
};

const actions = {
  setAccount({ commit }, account) {
    commit("setAccount", account);
  },

  updateAccount({ commit }, account) {
    commit("updateAccount", account);
  },

  setStatus({ commit }, status) {
    commit("setStatus", status);
  },

  async initAuthData({ commit }) {
    const currentUser = getAuth().currentUser || null;

    if (!currentUser) await commit("setStatus", "no-logged");
    const claims = await getClaims();
    commit("setClaims", claims);
    const account = await userDB.getById(currentUser.uid);

    await Promise.all([
      originDB.getAll(true),
      responsibleDB.getAll(true),
      bookDB.getAll(true),
      destinationDB.getAll(true),
    ]);

    await commit("setAccount", account);
    await commit("setStatus", "logged");
  },

  async clearSession({ commit }) {
    await commit("setAccount", null);
    await commit("setStatus", "no-logged");
    await commit("setClaims", {});
  },
};

const getters = {
  claims: (state) => state.claims,
  account: (state) => state.account,
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters,
};
