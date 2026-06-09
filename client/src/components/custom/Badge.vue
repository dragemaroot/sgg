<template>
  <q-badge :class="`badge-general badge-status-${status}`">
    <span style="font-weight: bold; font-size: 12px;">
      {{ label }}
    </span>
  </q-badge>
</template>
<script>
export default {
  props: ["status", "label"],
  components: {},
  data() {
    return {};
  }
};
</script>
<style scoped>
  .badge-general {
    display: flex;
    justify-content: center;
    padding: 6px;
    font-size: 12px;
    font-weight: bold;
  }
  .badge-status-success {
    background-color: rgba(76, 168, 22, 0.25);
    color: rgba(76, 168, 22, 1);
  }
  .badge-status-warning {
    background-color: rgba(235, 190, 64, 0.2);
    color: rgba(235, 192, 71, 1);
  }
  .badge-status-error {
    background-color: rgba(255, 201, 201, 0.58);
    color: rgba(252, 8, 8, 1);
  }
  .badge-status-info {
    background-color: rgb(64 114 235 / 20%);
    color: rgb(71 123 235);
  }
</style>
