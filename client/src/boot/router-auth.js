import { onAuthStateChanged, getAuth } from "firebase/auth";
import { statusLogin } from "src/store/sessionDef";
import { Notify } from "quasar";

import { boot } from "quasar/wrappers";

const GUEST_UID = "xhQDZ7jZjLhP9eq6R6pVuLFJOr62";

export default boot(({ router, store }) => {
  router.beforeEach(async (to, from, next) => {
    if (store.state.session.status === statusLogin.NO_LOGGED) {
      await store.dispatch("session/setStatus", statusLogin.LOADING);
      try {
        const user = await new Promise((resolve, reject) => {
          const unsubscribe = onAuthStateChanged(
            getAuth(),
            (user) => {
              unsubscribe();
              resolve(user);
            },
            reject
          );
        });
        if (user) {
          await store.dispatch("session/initAuthData", user);
          await store.dispatch("session/setStatus", statusLogin.LOGGED);
          if (["/login", "/signup", "/auth"].includes(to.path)) {
            return next("/");
          }
        } else {
          store.dispatch("session/setStatus", statusLogin.NO_LOGGED);
        }
      } catch (e) {
        await store.dispatch("session/setStatus", statusLogin.NO_LOGGED);
      }
    }
    const currentUser = getAuth().currentUser;
    if (!currentUser) {
      if (
        ["/login", "/signup", "/action", "/auth", "/link"].includes(to.path)
      ) {
        next();
      } else {
        next("login");
      }
      return;
    }

    if (
      currentUser.uid === GUEST_UID ||
      currentUser.email?.toLowerCase() === "invitado@else.com.pe"
    ) {
      const expiresAt =
        store.state.session.claims?.expiresAt ??
        store.state.session.account?.expiresAt ??
        0;
      if (!expiresAt || Date.now() > Number(expiresAt)) {
        await getAuth().signOut();
        await store.dispatch("session/clearSession");
        Notify.create({
          message: "El acceso temporal ha expirado",
          type: "negative",
        });
        return next("/login");
      }
      if (to.path !== "/reports") {
        return next("/reports");
      }
      return next();
    }

    if (!to.meta.permissions) return next();

    if (!to.meta.permissions.includes(store.state.session.claims.levelAccess)) {
      return next("/no-found");
    }

    return next();
  });
});
