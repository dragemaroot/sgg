<template>
  <Dialog
    :mobile="$q.screen.lt.sm"
    @update:modelValue="(val) => $emit('update:modelValue', val)"
    :modelValue="modelValue"
    :noActions="true"
    :persistent="true"
    :title="'Anexar archivos'"
  >
    <QFirebaseUploader
      flat
      :useDateTime="true"
      bordered
      multiple
      label="Suba o arrastre los archivo pdf"
      :max-file-size="10 * 1024 * 1024"
      style="width: 100%"
      :src="`records/${this.recordId}/${this.status}/`"
      accept="application/pdf"
      @uploaded="onUploaded"
    />
    <span>Los archivos deben ser menores a 10 mb</span>
  </Dialog>
</template>
<script>
import { recordDB } from "src/database";
export default {
  props: ["modelValue", "recordId", "status"],
  emits: ["saved"],
  methods: {
    async onUploaded(info) {
      await recordDB.update({
        data: {
          status: this.status,
          docs: {
            [this.status]: Array.isArray(info)
              ? info.map((i) => i.fullPath)
              : info.fullPath,
          },
        },
        id: this.recordId,
      });
      this.$notify("Se actulizó correctamente");
      this.$emit("saved");
      this.$emit("update:modelValue", false);
    },
  },
};
</script>
<style scoped></style>
