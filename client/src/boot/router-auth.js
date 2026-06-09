import { onAuthStateChanged, getAuth } from "firebase/auth";
import { statusLogin } from "src/store/sessionDef";

import { boot } from "quasar/wrappers";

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
          if (["/login", "/signup", "/auth"].includes(to.path)) {
            next("/");
          }
          await store.dispatch("session/initAuthData", user);
          await store.dispatch("session/setStatus", statusLogin.LOGGED);
        } else {
          store.dispatch("session/setStatus", statusLogin.NO_LOGGED);
        }
      } catch (e) {
        await store.dispatch("session/setStatus", statusLogin.NO_LOGGED);
      }
    }
    if (!getAuth().currentUser) {
      if (
        ["/login", "/signup", "/action", "/auth", "/link"].includes(to.path)
      ) {
        next();
      } else {
        next("login");
      }
      return;
    }

    if (!to.meta.permissions) return next();

    if (!to.meta.permissions.includes(store.state.session.claims.levelAccess)) {
      return next("/no-found");
    }

    return next();
  });
});
