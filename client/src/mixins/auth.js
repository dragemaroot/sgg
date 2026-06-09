import { getAuth, signOut } from "firebase/auth";
import { mapActions } from "vuex";

export default {
  methods: {
    ...mapActions("session", ["setStatus"]),
    logout() {
      signOut(getAuth())
        .then(() => {
          this.setStatus("no-logged");
          localStorage.removeItem("levelAccess");
          this.$router.push("/login").catch(() => {});
        })
        .catch((e) => this.$notify(e));
    },
  },
};
