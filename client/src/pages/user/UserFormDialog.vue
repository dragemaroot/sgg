<template>
  <Dialog
    :mobile="$q.screen.lt.sm"
    :modelValue="modelValue"
    persistent
    @update:modelValue="(val) => $emit('update:modelValue', val)"
    :onSubmit="save"
    :title="defaultValue ? 'Modificar Usuario' : 'Adicionar Usuario'"
  >
    <div class="grid-1">
      <TextField
        :rules="[$validators.required]"
        label="Nombre"
        :disabled="defaultValue"
        v-model="user.name"
      />
      <TextField
        :rules="[$validators.email, $validators.required]"
        label="Email"
        v-model="user.email"
      />
      <PasswordField
        v-if="!defaultValue"
        :rules="[$validators.required]"
        label="Contraseña"
        :disabled="defaultValue"
        v-model="user.password"
      />
      <Select
        :rules="[$validators.required]"
        label="Nivel de acceso"
        v-model="user.levelAccess"
        :options="levelAccessList"
      />
    </div>
  </Dialog>
</template>

<script>
import { userDB } from "src/database";
export default {
  props: ["modelValue", "defaultValue"],
  emits: ["changed"],
  async created() {
    if (this.defaultValue) {
      this.user = this.$util.object.copyObjectByTemplate(
        this.defaultValue,
        this.user
      );
    }
  },
  data() {
    return {
      user: {
        name: "",
        email: "",
        password: "",
        levelAccess: "",
      },
      levelAccessList: userDB.getLevelAccessList(),
    };
  },
  methods: {
    async save() {
      try {
        const dataToSend = { ...this.user };
        if (this.defaultValue) {
          delete dataToSend.email;
          delete dataToSend.password;
          await userDB.update({ id: this.defaultValue.id, data: dataToSend });
        } else {
          await userDB.create(dataToSend);
        }
        this.$notify("Guardado Correctamente");
        this.$emit("changed");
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
