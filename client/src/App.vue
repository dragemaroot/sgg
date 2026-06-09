<template>
  <div id="q-app" class="fit">
    <div
      v-if="status === 'loading'"
      style="height: 100vh; z-index: 999"
      class="center bg-primary"
    >
      <q-spinner color="secondary" size="3em" :thickness="10" />
    </div>
    <router-view v-else />
  </div>
</template>
<script>
import { mapState } from "vuex";
import { axiosConfig } from "src/api";
import { versionAppDB } from "src/database";
import { onSnapshot } from "firebase/firestore";

import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import "dayjs/locale/es";

export default {
  name: "App",
  computed: mapState({
    status: ({ session }) => session.status || {},
  }),
  created() {
    axiosConfig();

    dayjs.locale("es");

    dayjs.extend(customParseFormat);
  },
  mounted() {
    this.suscribeVersion();
  },
  data() {
    return {
      unsubVersion: null,
    };
  },
  beforeUnmount() {
    if (this.unsubVersion) this.unsubVersion();
  },
  methods: {
    suscribeVersion() {
      this.unsubVersion = onSnapshot(versionAppDB.doc("frontend"), (doc) => {
        if (!doc.exists) return;
        const version = doc.data().version;

        const storedVersion = localStorage.getItem("version");
        if (!version) return;
        if (!storedVersion) {
          localStorage.setItem("version", version);
        } else if (storedVersion !== version) {
          this.$q.notify({
            message: "Existe una versión para actulizar",
            timeout: 0,
            actions: [
              {
                label: "Actualizar",
                textColor: "white",
                color: "gray",
                position: "bottom",
                handler: () => {
                  localStorage.setItem("version", version);
                  window.location.reload(true);
                },
              },
            ],
          });
        }
      });
    },
  },
};
</script>
