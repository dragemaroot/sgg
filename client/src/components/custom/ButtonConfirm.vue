<template>
  <Button v-bind="$attrs" @click="confirm" />
</template>
<script>
export default {
  inheritAttrs: false,
  methods: {
    confirm() {
      this.$q
        .dialog({
          title: "Confirmación",
          message: "Estas seguro de que quieres realizar esta acción?",
          cancel: true,
        })
        .onOk(() => {
          this.$emit("onOk");
        });
    },
  },
};
</script>
