<template>
  <div class="q-mx-md">
    <div class="q-mt-md title"><strong>Usuarios</strong></div>
    <div class="space q-mt-md">
      <SearchInput v-model="filter" />
      <Button
        icon="add"
        @click="
          selectedRow = null;
          open = true;
        "
      />
    </div>
    <UserFormDialog
      @changed="fetchData"
      :defaultValue="selectedRow"
      v-model="open"
      v-if="open"
    />
    <PreferenceFieldDialog
      :defaultValue="selectedRow.preference"
      v-model="openPreference"
      v-if="openPreference"
    />
    <Table
      filter
      class="q-mt-md"
      dense
      row-key="id"
      :rows="regularUsers"
      :pagination="pagination"
      :rows-per-page-options="[0]"
      :columns="columns"
    >
      <template v-slot:body-cell-actions="props">
        <q-td :props="props">
          <Button
            round
            flat
            size="sm"
            tooltip="Campos de Preferencia"
            icon="star"
            @click="
              selectedRow = props.row;
              openPreference = true;
            "
          />
          <Button
            round
            flat
            size="sm"
            tooltip="Modificar"
            icon="edit"
            @click="
              selectedRow = props.row;
              open = true;
            "
          />
          <ButtonConfirm
            round
            flat
            size="sm"
            tooltip="Eliminar"
            icon="delete"
            color="negative"
            @onOk="remove(props.row)"
          />
        </q-td>
      </template>
    </Table>

    <div class="space q-mt-xl">
      <div class="title"><strong>Usuario Invitado</strong></div>
      <Button
        icon="add"
        @click="
          guest = { alias: '', days: 1 };
          openGuest = true;
        "
      />
    </div>
    <Dialog
      :mobile="$q.screen.lt.sm"
      v-model="openGuest"
      v-if="openGuest"
      persistent
      :onSubmit="saveGuest"
      title="Configurar Usuario Invitado"
    >
      <div class="grid-1">
        <TextField
          :rules="[$validators.required, $validators.minLength(6)]"
          label="Alias (contraseña)"
          v-model="guest.alias"
        />
        <Select
          :rules="[$validators.required]"
          label="Días activo"
          v-model="guest.days"
          :options="daysOptions"
        />
      </div>
    </Dialog>
    <Table
      class="q-mt-md q-mb-lg"
      dense
      row-key="id"
      :rows="guestUsers"
      :pagination="guestPagination"
      :rows-per-page-options="[0]"
      :columns="guestColumns"
    />
  </div>
</template>
<script>
import dayjs from "dayjs";
import { userDB, guestUserDB } from "src/database";
import SearchInput from "src/components/custom/SearchInput.vue";
import UserFormDialog from "./UserFormDialog.vue";
import PreferenceFieldDialog from "./PreferenceFieldDialog.vue";

const GUEST_UID = "xhQDZ7jZjLhP9eq6R6pVuLFJOr62";

export default {
  components: {
    SearchInput,
    UserFormDialog,
    PreferenceFieldDialog,
  },
  created() {
    this.fetchData();
    this.timer = setInterval(() => {
      this.now = Date.now();
    }, 30000);
  },
  beforeUnmount() {
    if (this.timer) clearInterval(this.timer);
  },
  computed: {
    regularUsers() {
      return this.users.filter(
        (u) =>
          u.id !== GUEST_UID &&
          u.email?.toLowerCase() !== "invitado@else.com.pe"
      );
    },
  },
  data() {
    return {
      open: false,
      openGuest: false,
      now: Date.now(),
      timer: null,
      guest: {
        alias: "",
        days: 1,
      },
      daysOptions: Array.from({ length: 11 }, (_, i) => ({
        id: i,
        name: `${i} ${i === 1 ? "día" : "días"}`,
      })),
      openPreference: false,
      selectedRow: null,
      users: [],
      guestUsers: [],
      filter: "",
      columns: [
        {
          name: "name",
          label: "Nombre",
          field: (row) => row.name,
        },
        {
          name: "email",
          label: "Email",
          field: (row) => row.email,
        },
        {
          name: "levelAcess",
          label: "Nivel de acceso",
          field: (row) => row.levelAccess,
        },
        {
          name: "actions",
          label: "",
          align: "right",
        },
      ],
      guestColumns: [
        {
          name: "alias",
          label: "Alias",
          field: (row) => row.alias,
        },
        {
          name: "createdAt",
          label: "Fecha",
          field: (row) =>
            row.createdAt ? dayjs(row.createdAt).format("DD/MM/YYYY HH:mm") : "",
        },
        {
          name: "days",
          label: "Días",
          field: (row) => row.days,
        },
        {
          name: "expiresAt",
          label: "Tiempo restante",
          field: (row) => {
            const diff = Number(row.expiresAt || 0) - this.now;
            if (diff <= 0) return "Expirado";
            const hours = Math.floor(diff / 3600000);
            const minutes = Math.floor((diff % 3600000) / 60000);
            return `${hours}h ${minutes}m`;
          },
        },
      ],
      pagination: {
        sortBy: "name",
        descending: false,
        page: 1,
        rowsPerPage: 0,
      },
      guestPagination: {
        sortBy: "createdAt",
        descending: true,
        page: 1,
        rowsPerPage: 0,
      },
    };
  },
  methods: {
    async fetchData() {
      try {
        this.$q.loading.show();
        const [users, guestUsers] = await Promise.all([
          userDB.getAll(true),
          guestUserDB.getAll(true),
        ]);
        this.users = users;
        this.guestUsers = guestUsers.sort(
          (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        );
      } catch (error) {
        console.error(error);
      } finally {
        this.$q.loading.hide();
      }
    },
    async saveGuest() {
      try {
        await userDB.updateGuest({
          alias: this.guest.alias.trim(),
          days: Number(this.guest.days),
        });
        this.$notify("Usuario invitado actualizado correctamente");
        this.fetchData();
      } catch (e) {
        this.$notify({
          message: e.message,
          type: "negative",
        });
      }
    },
    async remove(user) {
      try {
        this.$q.loading.show();
        await userDB.remove(user.id);
        this.fetchData();
        this.$notify("Usuario eliminado correctamente");
      } catch (error) {
        console.error(error);
      } finally {
        this.$q.loading.hide();
      }
    },
  },
};
</script>
