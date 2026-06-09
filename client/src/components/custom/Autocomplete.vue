<template>
  <q-select
    v-bind="$attrs"
    outlined
    dense
    options-dense
    :modelValue="modelValue"
    clearable
    use-input
    map-value
    map-options
    emit-value
    hide-bottom-space
    :use-chips="multiple"
    :multiple="multiple"
    :options="filterOptions"
    @filter="filterFn"
    :option-value="optionValue"
    :option-label="optionLabel"
  >
    <template v-slot:no-option>
      <q-item v-if="!noShowNoOptions">
        <q-item-section class="text-grey">
          {{ noOptionLabel }}
        </q-item-section>
      </q-item>
    </template>
    <template v-if="hasOptionSlot" v-slot:option="{ opt, selected, toggleOption }">
      <q-item clickable :selected="selected" @click="() => toggleOption(opt)">
        <slot name="option" :opt="opt" />
      </q-item>
    </template>
  </q-select>
</template>

<script>
export default {
  inheritAttrs: false,
  props: {
    modelValue: {
      type: [Object, Number, String, Array],
    },
    options: {
      type: Array,
    },
    'option-value': {
      type: String,
      default: 'id',
    },
    'option-label': {
      type: [String, Function],
      default: 'name',
    },
    multiple: {
      type: Boolean,
      default: false,
    },
    noOptionLabel: {
      type: String,
      default: 'No results',
    },
    noShowNoOptions: Boolean,
  },
  computed: {
    hasOptionSlot() {
      return !!this.$slots.option;
    },
  },
  data() {
    return {
      filterOptions: this.options || [],
      msgRequiredSelect: 'You must make a selection!',
    };
  },
  methods: {
    filterFn(val, update) {
      update(() => {
        if (val === '') {
          this.filterOptions = this.options;
        } else {
          const needle = val.toLowerCase();
          this.filterOptions = this.options.filter((v) => v[this.optionLabel].toLowerCase().indexOf(needle) > -1);
        }
      });
    },
  },
};
</script>
