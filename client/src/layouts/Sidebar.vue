<template>
  <div style="height: 100vh">
    <div class="q-pt-md">
      <img class="q-ml-lg" width="100" src="~/assets/logo.jpg" />
    </div>
    <q-list padding>
      <div v-for="item in items" :key="item.name">
        <!-- no use fragment-->
        <q-item
          v-if="!item.children"
          clickable
          v-ripple
          :exact="item.exact !== false"
          :to="item.link"
          class="items-hover"
          active-class="active-link"
        >
          <q-item-section avatar>
            <q-icon :name="item.icon" class="icon-material" />
          </q-item-section>

          <q-item-section class="title-menu">
            {{ item.name }}
          </q-item-section>
          <q-tooltip
            v-if="$q.screen.gt.xs"
            anchor="center right"
            self="center left"
          >
            {{ item.name }}
          </q-tooltip>
        </q-item>
        <div v-else>
          <q-tooltip
            v-if="$q.screen.gt.xs && (!item.open || mini)"
            anchor="center right"
            self="center left"
          >
            {{ item.name }}
          </q-tooltip>
        </div>
      </div>
    </q-list>
  </div>
</template>

<script>
import { mapState, mapActions } from "vuex";

const GUEST_UID = "xhQDZ7jZjLhP9eq6R6pVuLFJOr62";

export default {
  props: ["mini"],
  computed: mapState({
    claims: ({ session }) => session.claims || {},
    account: ({ session }) => session.account || {},
  }),
  created() {
    this.setRoutes();
    this.setSideBar();
  },

  watch: {
    claims() {
      this.setSideBar();
    },
    account() {
      this.setSideBar();
    },
  },

  data() {
    return {
      items: [],
      expanded: {},
    };
  },

  methods: {
    ...mapActions("session", ["updateClaims"]),
    setRoutes() {
      this.allRoutes = [
        {
          name: "Registro diario",
          id: "dayregister",
          icon: "today",
          link: "/day-record",
          permissions: "*",
        },
        {
          name: "Reportes",
          id: "reports",
          icon: "report",
          link: "/reports",
          permissions: ["admin"],
        },
        {
          name: "General",
          id: "general",
          icon: "handyman",
          link: "/general",
          permissions: ["admin"],
        },
        {
          name: "Usuarios",
          id: "users",
          icon: "group",
          link: "/users",
          permissions: ["admin"],
        },
      ];
    },

    setSideBar() {
      this.items = [];
      if (
        this.account?.id === GUEST_UID ||
        this.account?.email?.toLowerCase() === "invitado@else.com.pe"
      ) {
        this.items = this.allRoutes.filter((r) => r.id === "reports");
        return;
      }
      for (let route of this.allRoutes) {
        if (route.permissions === "*") {
          this.items.push(route);
          continue;
        }
        if (this.claims.root && route.root) {
          this.items.push(route);
          continue;
        }
        if ((route.permissions || []).includes(this.claims.levelAccess)) {
          this.items.push(route);
        }
      }
    },
  },
};
</script>
<style lang="scss">
.icon-material {
  opacity: 0.5;
}

.active-link .title-menu,
.active-link .icon-material {
  opacity: 1;
  color: $primary;
}
</style>
