<template>
  <div>
    <date-picker
      v-if="field.type === 'date' && field.label"
      dense
      outlined
      :label="field.label"
      @input="onInput"
      v-model="inputValue"
      :rules="getRules()"
    />
    <template v-if="field.type === 'select' && field.label">
      <q-select
        v-if="field.optionsType !== 'single'"
        dense
        outlined
        clearable
        map-options
        :option-value="optionValue || 'id'"
        :option-label="optionLabel || 'name'"
        emit-value
        @input="onInput"
        :options="field.options || []"
        :label="field.label"
        v-model="inputValue"
        :rules="getRules()"
      />
      <q-select
        v-else
        dense
        outlined
        clearable
        @input="onInput"
        :options="field.options || []"
        :label="field.label"
        v-model="inputValue"
        :rules="getRules()"
      />
    </template>
    <q-input
      v-if="field.type === 'text' && field.label"
      dense
      :mask="field.mask"
      @input="onInput"
      outlined
      :label="field.label"
      v-model="inputValue"
      :rules="getRules()"
    />
    <q-file
      v-if="field.type === 'file' && field.label"
      dense
      :accept="accept"
      :max-total-size="1024 * 1024 * 2"
      clearable
      counter
      :loading="loading"
      @input="onInput"
      outlined
      :label="field.label"
      v-model="inputValue"
      :rules="getRules()"
      @rejected="onRejected"
      @clear="onClear"
    >
      <template v-slot:prepend>
        <q-icon name="attach_file" />
      </template>
    </q-file>
  </div>
</template>
<script>
import DatePicker from "src/components/DatePicker";
import { storage } from "boot/firebase";
export default {
  components: {
    DatePicker,
  },
  props: {
    field: {
      type: [Object, String],
      default: function () {
        return {
          type: "text",
          name: "customField",
          label: "customField",
          mask: null,
          isRequired: false,
        };
      },
    },
    value: [String, Date, File],
    path: String,
    accept: String,
  },
  data() {
    return {
      inputValue: this.field.type === "file" ? null : this.value,
      loading: false,
    };
  },
  methods: {
    onInput(value) {
      if (!value) return this.$emit("input", null);
      if (this.field.type !== "file") {
        this.$emit("input", value);
        return;
      }
      this.loading = true;
      const ref = storage.ref().child(`${this.path}${value.name}`);

      const task = ref.put(value);

      task.on(
        "state_changed",
        (snapshot) => {
          // Observe state change events such as progress, pause, and resume
          // Get task progress, including the number of bytes uploaded and the total number of bytes to be uploaded
          var progress =
            (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          console.log("Upload is " + progress + "% done");
          switch (snapshot.state) {
            case storage.TaskState.PAUSED: // or 'paused'
              console.log("Upload is paused");
              break;
            case storage.TaskState.RUNNING: // or 'running'
              console.log("Upload is running");
              break;
          }
        },
        (error) => {
          // Handle unsuccessful uploads
        },
        () => {
          // Handle successful uploads on complete
          // For instance, get the download URL: https://firebasestorage.googleapis.com/...
          this.$emit("input", ref.fullPath);
          this.loading = false;
        }
      );
    },
    getRules() {
      const rules = [];
      if (this.field.required) {
        if (this.field.type !== "file") {
          rules.push(this.$validators.required);
        } else {
          rules.push((val) => val || "Please choose something");
        }
      }
      return rules;
    },
    onRejected() {
      this.$emit("input", null);
      this.$notify("Maximum file size is 10mb");
    },
    onClear() {
      this.$emit("input", null);
    },
  },
};
</script>
<style scoped></style>
