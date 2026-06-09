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
      :rows="users"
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
  </div>
</template>
<script>
import { userDB } from "src/database";
import SearchInput from "src/components/custom/SearchInput.vue";
import UserFormDialog from "./UserFormDialog.vue";
import PreferenceFieldDialog from "./PreferenceFieldDialog.vue";

export default {
  components: {
    SearchInput,
    UserFormDialog,
    PreferenceFieldDialog,
  },
  created() {
    this.fetchData();
  },
  data() {
    return {
      open: false,
      openPreference: false,
      selectedRow: null,
      users: [],
      filter: "",
      columns: [
        {
          name: "name",
          label: "Nombre",
          field: (row) => row.name,
        },
        {
          name: "email",
          label: "Nombre",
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
      pagination: {
        sortBy: "name",
        descending: false,
        page: 1,
        rowsPerPage: 0,
      },
    };
  },
  methods: {
    async fetchData() {
      try {
        this.$q.loading.show();
        const users = await userDB.getAll(true);
        this.users = users;
      } catch (error) {
        console.error(error);
      } finally {
        this.$q.loading.hide();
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
