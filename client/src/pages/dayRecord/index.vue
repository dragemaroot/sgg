<template>
  <div class="q-mx-md">
    <div class="space q-pt-md">
      <div
        style="display: grid; grid-template-columns: 1fr 55px; grid-gap: 16px"
      >
        <div>
          <Filter
            ref="recordFilterForm"
            @selectedBook="(val) => (selectedBook = val)"
          />
        </div>
        <div>
          <Button
            style="height: 40px"
            color="primary"
            icon="search"
            @click="fetchData"
          />
        </div>
      </div>
      <Button
        class="q-ml-md"
        label="Correlativos"
        icon="add"
        color="positive"
        @click="open = true"
      />
    </div>

    <CorrelativeDialog
      v-model="open"
      v-if="open"
      @addRecord="addRecord"
      :defaultBookId="selectedBook"
      :preference="account.preference"
    />
    <Table
      class="q-mt-md"
      dense
      row-key="id"
      :rows="data"
      :pagination="pagination"
      :rows-per-page-options="[0]"
      :columns="columns"
      separator="cell"
    >
      <template v-slot:body="props">
        <q-tr :props="props">
          <q-td
            v-for="col in props.cols"
            :key="col.name"
            :style="
              col.styleRow ? col.styleRow(props.row, +props.rowIndex) : ''
            "
            :props="col.props"
          >
            <div
              style="min-width: 100px; min-height: 40px"
              v-if="col.name === 'origin'"
            >
              {{ col.value }}
              <q-popup-edit
                v-if="props.row.canEdit"
                label-set="Guardar"
                label-cancel="Cancelar"
                v-slot="scope"
                buttons
                persistent
                v-model="props.row.origin"
                @cancel="(val, preVal) => (props.row.origin = preVal)"
                @save="(val) => onChange(val, 'origin', props.row)"
                title="Modificar Procedencia"
              >
                <Autocomplete
                  @update:model-value="(val) => (scope.value = val)"
                  :options="origins"
                  v-model="props.row.origin"
                  autofocus
                />
              </q-popup-edit>
            </div>
            <div
              style="min-width: 100px; min-height: 40px"
              v-else-if="col.name === 'responsible'"
            >
              {{ col.value }}
              <q-popup-edit
                v-if="props.row.canEdit"
                label-set="Guardar"
                label-cancel="Cancelar"
                v-slot="scope"
                buttons
                persistent
                v-model="props.row.responsible"
                title="Modificar Responsable"
                @cancel="(val, preVal) => (props.row.responsible = preVal)"
                @save="(val) => onChange(val, 'responsible', props.row)"
              >
                <Autocomplete
                  @update:model-value="(val) => (scope.value = val)"
                  :options="responsibles"
                  v-model="props.row.responsible"
                  autofocus
                />
              </q-popup-edit>
            </div>
            <div
              style="min-width: 200px; min-height: 40px; white-space: initial"
              v-else-if="col.name === 'subject'"
            >
              {{ col.value || "-" }}
              <q-popup-edit
                v-if="props.row.canEdit"
                label-set="Guardar"
                label-cancel="Cancelar"
                v-slot="scope"
                buttons
                persistent
                v-model="props.row.subject"
                title="Modificar Asunto"
                @cancel="(val, preVal) => (props.row.subject = preVal)"
                @save="(val) => onChange(val, 'subject', props.row)"
              >
                <TextField
                  @update:model-value="(val) => (scope.value = val)"
                  type="textarea"
                  v-model="props.row.subject"
                  autofocus
                />
              </q-popup-edit>
            </div>
            <div v-else-if="col.name === 'destination'">
              <Autocomplete
                :options="destinations"
                :disable="!props.row.canEdit"
                :modelValue="props.row.destination"
                @update:model-value="
                  (val) => onChange(val, 'destination', props.row)
                "
                autofocus
              />
            </div>

            <div
              v-else-if="col.name === 'status'"
              :style="`background: ${
                statusList.find((x) => x.id === props.row.status)?.color
              }`"
            >
              <Select
                :options="statusList"
                :disabled="!props.row.canEdit"
                :modelValue="props.row.status"
                @update:modelValue="(val) => onChangeStatus(val, props.row)"
              />
            </div>

            <div v-else-if="col.name === 'actions'">
              <FileDialogBtn
                v-if="props.row.canEdit"
                :recordId="props.row.id"
              />
            </div>

            <div v-else>
              {{ col.value }}
            </div>
          </q-td>
        </q-tr>
      </template>
    </Table>
    <AddFileDialog
      v-model="fileOpen"
      v-if="fileOpen"
      :status="selectedStatus"
      :recordId="selectedRecordId"
      @saved="fetchData"
    />
  </div>
</template>
<script>
import dayjs from "dayjs";
import { createRecord } from "src/api";
import {
  bookDB,
  recordDB,
  originDB,
  responsibleDB,
  destinationDB,
} from "src/database";
import CorrelativeDialog from "./CorrelativeDialog.vue";
import AddFileDialog from "./AddFileDialog.vue";
import FileDialogBtn from "./FileDialogBtn.vue";
import Filter from "./Filter.vue";
import { Loading } from "quasar";
import { mapGetters } from "vuex";

export default {
  components: {
    CorrelativeDialog,
    AddFileDialog,
    FileDialogBtn,
    Filter,
  },
  computed: {
    ...mapGetters("session", ["claims", "account"]),
  },
  mounted() {
    this.fetchData();
  },
  data() {
    return {
      origins: originDB
        .collectionToArray()
        .filter((x) => x.active || x.active === undefined),
      responsibles: responsibleDB
        .collectionToArray()
        .filter((x) => x.active || x.active === undefined),
      destinations: destinationDB
        .collectionToArray()
        .filter((x) => x.active || x.active === undefined),
      statusList: recordDB.getStatusList(),
      books: bookDB
        .collectionToArray()
        .filter((x) => x.active || x.active === undefined),
      open: false,
      columns: [],
      data: [],
      fileOpen: false,
      selectedRecordId: null,
      selectedStatus: null,
      selectedBook: null,
      pagination: {
        sortBy: "correlative",
        descending: false,
        page: 1,
        rowsPerPage: 0,
      },
    };
  },
  methods: {
    async fetchData() {
      try {
        const filter = this.$refs.recordFilterForm.getData();
        this.setColumns();
        Loading.show();
        const data = await recordDB.getByFilter([
          ["createdAt", ">=", dayjs(filter.startDate).startOf("day").toDate()],
          ["createdAt", "<", dayjs(filter.endDate).endOf("day").toDate()],
          ["bookId", "==", filter.bookId],
        ]);
        this.data = data
          .filter((x) => x.status === filter.status || !filter.status)
          .sort((a, b) => a.createdAt - b.createdAt)
          .map((y) => ({
            ...y,
            canEdit:
              this.claims.levelAccess === "admin" ||
              y.lastUserId === this.account?.id,
          }));
      } catch (error) {
        this.$notify(error);
      } finally {
        Loading.hide();
      }
    },
    setColumns() {
      this.columns = [
        {
          name: "date",
          label: "Fecha",
          sortable: true,
          field: (row) => dayjs(row.createdAt).format("DD/MM/YYYY HH:mm"),
        },
        {
          name: "correlative",
          label: "Correlativo",
          sortable: true,
          field: (row) => row.correlative || "",
        },
        {
          name: "origin",
          label: "Procedencia",
          sortable: true,
          field: (row) => originDB.getByIdStored(row.origin)?.name || "",
        },
        {
          name: "responsible",
          label: "Responsable",
          sortable: true,
          field: (row) =>
            responsibleDB.getByIdStored(row.responsible)?.name || "",
        },
        {
          name: "subject",
          label: "Asunto",
          sortable: true,
          field: (row) => row.subject || "",
        },
        {
          name: "destination",
          sortable: true,
          label: "Destino",
        },
        {
          name: "status",
          sortable: true,
          label: "Estado",
        },
        {
          name: "actions",
          label: "",
        },
      ];
    },
    async onChange(val, key, record) {
      record[key] = val;
      await recordDB.update({ id: record.id, data: { [key]: val } });
    },
    async addRecord(record) {
      try {
        Loading.show();
        await createRecord(record);
        await this.fetchData();
      } catch (error) {
        this.$notify({
          type: "negative",
          message: error.message,
        });
      } finally {
        Loading.hide();
      }
    },
    onChangeStatus(val, record) {
      if (record.status === "confirmado") {
        this.$notify({
          type: "warning",
          message: "El registro ya fue confirmado",
        });
        return;
      }
      if (record.status === "anulado") {
        this.$notify({
          type: "warning",
          message: "El registro ya fue anulado",
        });
        return;
      }
      this.selectedRecordId = record.id;
      this.selectedStatus = val;

      this.fileOpen = true;
    },
  },
};
</script>
