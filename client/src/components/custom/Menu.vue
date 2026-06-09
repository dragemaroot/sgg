<template>
  <div>
    <q-btn no-caps :color="color" :label="label" :icon="icon" flat>
      <q-icon class="q-ml-sm" name="keyboard_arrow_down" size="xs" />
      <q-menu anchor="bottom middle" self="top middle">
        <q-list>
          <q-item
            v-for="(item, id) in options"
            clickable
            v-close-popup
            :key="id"
            @click="$emit('select', item)"
          >
            <q-item-section>
              {{ item.label }}
            </q-item-section>
          </q-item>
        </q-list>
      </q-menu>
    </q-btn>
  </div>
</template>
<script>
export default {
  props: ["color", "label", "options", "icon"],
};
</script>
<style scoped></style>
