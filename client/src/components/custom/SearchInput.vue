<template>
  <TextField
    color="accent"
    debounce="300"
    placeholder="Buscar"
    :modelValue="modelValue"
    @update:modelValue="(val) => $emit('update:modelValue', val)"
  >
    <template v-slot:append>
      <q-icon name="search" />
    </template>
  </TextField>
</template>

<script>
export default {
  props: ["modelValue"],
};
</script>
