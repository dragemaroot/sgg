<template>
  <q-layout view="lHh Lpr lFf">
      <Header @toggle="leftDrawerOpen = !leftDrawerOpen" />
      
      <q-drawer
        v-model="leftDrawerOpen"
        show-if-above
        bordered
      >
        <Sidebar />
      </q-drawer>

      <q-page-container>
        <router-view  />
      </q-page-container>
  </q-layout>

</template>

<script>
import Sidebar from './Sidebar.vue';
import Header from './Header.vue';
export default {
  name: 'MainLayout',
  components: {
    Sidebar,
    Header
  },
  data() {
    return {
      leftDrawerOpen: false
    }
  }
}
</script>
