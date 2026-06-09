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
       
      </q-toolbar-title>

      <div style="display: flex;">
        <div class="center q-mr-sm">{{account.name}}</div>
        <Avatar class="q-mr-sm" :name="account.name" :src="account.photo" />
        <Button size="sm" @click="logout" icon="logout" round color="secondary">
          <q-tooltip>Salir</q-tooltip>
        </Button>
      </div>
    </q-toolbar>
  </q-header>
</template>

<script>
import authMixin from 'src/mixins/auth';
import { mapState } from "vuex";
export default {
  mixins: [authMixin],
  computed: mapState({
    account: ({ session }) => session.account || {},
  }),
}

</script>