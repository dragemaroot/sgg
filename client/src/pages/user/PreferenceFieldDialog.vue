<template>
  <Dialog
    :mobile="$q.screen.lt.sm"
    :modelValue="modelValue"
    persistent
    @update:modelValue="(val) => $emit('update:modelValue', val)"
    :onSubmit="save"
    :title="'Preferencias de Usuario'"
  >
    <div class="grid-1">
      <Select
        label="Responsable"
        v-model="preference.responsible"
        :options="responsibles"
      />
      <Select label="origin" v-model="preference.origin" :options="origins" />
    </div>
  </Dialog>
</template>

<script>
import { userDB, originDB, responsibleDB } from "src/database";
export default {
  props: ["modelValue", "defaultValue"],
  async created() {
    if (this.defaultValue) {
      this.preference = this.$util.object.copyObjectByTemplate(
        this.defaultValue,
        this.preference
      );
    }
  },
  data() {
    return {
      origins: originDB.collectionToArray(),
      responsibles: responsibleDB.collectionToArray(),
      preference: {
        responsible: "",
        origin: "",
      },
    };
  },
  methods: {
    async save() {
      try {
        this.$notify("Guardado Correctamente");
      } catch (e) {
        this.$notify({
          message: e.message,
          type: "negative",
        });
      }
    },
  },
};
</script>
