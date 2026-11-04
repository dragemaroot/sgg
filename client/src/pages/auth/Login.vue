<template>
  <WrapperBanner>
    <q-form class="q-pa-lg" ref="loginForm" @submit.prevent="onSubmit">
      <div class="title text-primary">
        Sistema de correlativos Gerencia General
      </div>
      <div style="margin: 100px 0" class="text-center">
        <img style="width: 120px" src="~assets/logo.jpg" />
      </div>
      <template v-if="!guestMode">
        <TextField
          lazy-rules
          :rules="[$validators.required]"
          v-model="email"
          label="Email"
        >
          <template v-slot:prepend>
            <q-icon name="person" />
          </template>
        </TextField>
        <PasswordField class="q-mt-md" label="Contraseña" v-model="password" />
        <Button
          type="submit"
          class="q-mt-lg full-width"
          label="Login"
          :loading="loading"
        />
        <Button
          flat
          color="secondary"
          class="q-mt-sm full-width"
          label="Entrar como invitado"
          @click="guestMode = true"
        />
      </template>
      <template v-else>
        <TextField
          lazy-rules
          :rules="[$validators.required, $validators.minLength(6)]"
          v-model="guestAlias"
          label="Alias"
        >
          <template v-slot:prepend>
            <q-icon name="badge" />
          </template>
        </TextField>
        <Button
          type="submit"
          class="q-mt-lg full-width"
          label="Entrar"
          :loading="loading"
        />
        <Button
          flat
          color="grey"
          class="q-mt-sm full-width"
          label="Volver al login"
          @click="guestMode = false"
        />
      </template>
    </q-form>
  </WrapperBanner>
</template>

<script>
import {
  getAuth,
  signInWithEmailAndPassword,
  signInWithCustomToken,
} from "firebase/auth";
import WrapperBanner from "./WrapperBanner.vue";
import { mapActions } from "vuex";

export default {
  components: {
    WrapperBanner,
  },
  created() {
    const token = this.$router.currentRoute.value?.query?.token || "";
    if (token) {
      signInWithCustomToken(getAuth(), token)
        .then(() => {
          this.$router.replace("/");
          this.$notify("Sesión iniciada correctamente");
        })
        .catch((e) => {
          this.$notify(e);
        });
    }
  },
  data() {
    return {
      email: "",
      password: "",
      guestMode: false,
      guestAlias: "",
      loading: false,
    };
  },
  methods: {
    ...mapActions("session", ["setStatus", "initAuthData"]),
    async onSubmit() {
      try {
        this.loading = true;
        const success = await this.$refs.loginForm.validate();
        if (!success) return;
        const email = this.guestMode
          ? "invitado@else.com.pe"
          : this.email.trim();
        const password = this.guestMode
          ? this.guestAlias.trim()
          : this.password;
        const resAuth = await signInWithEmailAndPassword(
          getAuth(),
          email,
          password
        );
        await this.initAuthData(resAuth.user);
        await this.setStatus("logged");
        this.$router.replace("/");
      } catch (e) {
        switch (e.code) {
          case "auth/user-not-found":
            this.$notify({
              message: "Nombre de usuario no encontrado",
              type: "negative",
            });
            break;
          case "auth/wrong-password":
            this.$notify({
              message: this.guestMode ? "Alias incorrecto" : "Passowrd incorrecto",
              type: "negative",
            });
            break;
          default:
            this.$notify({
              message: "Error no registrado, contacte a soporte",
              type: "negative",
            });
            break;
        }
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>

<style scoped>
.title {
  text-align: center;
  font-size: 1.2rem;
  font-weight: bold;
  margin-top: 30px;
}
</style>
