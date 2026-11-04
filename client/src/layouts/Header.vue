<template>
  <q-header>
    <q-toolbar>
      <q-btn
        flat
        dense
        round
        icon="menu"
        aria-label="Menu"
        @click="$emit('toggle')"
      />

      <q-toolbar-title>
        <span v-if="isGuest && timeLeftText" class="text-subtitle2">
          <q-icon name="schedule" class="q-mr-xs" />
          Tiempo restante: {{ timeLeftText }}
        </span>
      </q-toolbar-title>

      <div style="display: flex">
        <div class="center q-mr-sm">{{ account.name }}</div>
        <Avatar class="q-mr-sm" :name="account.name" :src="account.photo" />
        <Button size="sm" @click="logout" icon="logout" round color="secondary">
          <q-tooltip>Salir</q-tooltip>
        </Button>
      </div>
    </q-toolbar>
  </q-header>
</template>

<script>
import authMixin from "src/mixins/auth";
import { mapState } from "vuex";

const GUEST_UID = "xhQDZ7jZjLhP9eq6R6pVuLFJOr62";

export default {
  mixins: [authMixin],
  data() {
    return {
      now: Date.now(),
      timer: null,
    };
  },
  computed: {
    ...mapState({
      account: ({ session }) => session.account || {},
      claims: ({ session }) => session.claims || {},
    }),
    isGuest() {
      return (
        this.account?.id === GUEST_UID ||
        this.account?.email?.toLowerCase() === "invitado@else.com.pe"
      );
    },
    expiresAt() {
      return Number(this.claims?.expiresAt ?? this.account?.expiresAt ?? 0);
    },
    timeLeftText() {
      if (!this.isGuest || !this.expiresAt) return "";
      const diff = this.expiresAt - this.now;
      if (diff <= 0) return "0h 0m";
      const hours = Math.floor(diff / 3600000);
      const minutes = Math.floor((diff % 3600000) / 60000);
      return `${hours}h ${minutes}m`;
    },
  },
  mounted() {
    this.startTimer();
  },
  beforeUnmount() {
    if (this.timer) clearInterval(this.timer);
  },
  methods: {
    startTimer() {
      this.checkExpiration();
      this.timer = setInterval(() => {
        this.now = Date.now();
        this.checkExpiration();
      }, 10000);
    },
    checkExpiration() {
      if (!this.isGuest) return;
      if (!this.expiresAt || this.expiresAt - this.now <= 0) {
        if (this.timer) clearInterval(this.timer);
        this.$notify({
          message: "El tiempo de sesión ha expirado",
          type: "negative",
        });
        this.logout();
      }
    },
  },
};
</script>
