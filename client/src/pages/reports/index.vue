<template>
  <div class="q-mx-md q-mt-md">
    <div>
      <Select :options="books" label="Libro" v-model="bookId" />
    </div>
    <div
      class="q-mt-md"
      style="display: grid; grid-template-columns: 1fr 55px; grid-gap: 16px"
    >
      <div>
        <Filter ref="contractFilterForm" />
      </div>
      <div>
        <Button
          style="height: 40px"
          color="primary"
          icon="search"
          tooltip="Buscar"
          :loading="loadingSearch"
          @click="onSearch"
        />
        <Button
          tooltip="Generar Reporte(Docx)"
          class="q-mt-md"
          style="height: 40px"
          color="info"
          icon="assignment"
          :loading="loadingReport"
          @click="report"
        />
      </div>
    </div>
    <Table
      class="q-mt-md"
      dense
      row-key="id"
      :rows="data"
      :columns="columns"
      separator="cell"
      v-model:pagination="pagination"
      :rows-per-page-options="[10, 20, 50, 100]"
      @request="onRequest"
      :loading="loadingSearch"
    >
      <template v-slot:body-cell-actions="props">
        <q-td :props="props">
          <FileDialogBtn :recordId="props.row.id" />
        </q-td>
      </template>
    </Table>
    <div class="q-mt-md">.</div>
  </div>
</template>
<script>
import dayjs from "dayjs";
import {
  bookDB,
  recordDB,
  originDB,
  responsibleDB,
  destinationDB,
} from "src/database";
import Filter from "./Filter.vue";
import FileDialogBtn from "src/pages/dayRecord/FileDialogBtn.vue";
import { reportRecord } from "src/api";
import Joi from "joi";

const schemaReportDocx = Joi.object({
  bookId: Joi.string().required(),
  origin: Joi.array().items(Joi.string()),
  responsible: Joi.array().items(Joi.string()),
  startDate: Joi.date().required(),
  endDate: Joi.date().required(),
  destination: Joi.array().items(Joi.string()),
  status: Joi.array().items(Joi.string()),
});

export default {
  components: {
    Filter,
    FileDialogBtn,
  },
  watch: {
    bookId() {
      this.allItems = null;
      this.data = [];
    },
  },
  created() {
    this.setColumns();
    if (this.books.length > 0) {
      const defaultBook = this.books.find((x) => x.isdefault);
      this.bookId = defaultBook?.id || this.books[0].id;
    }
  },
  data() {
    return {
      origins: originDB.collectionToArray(),
      responsibles: responsibleDB.collectionToArray(),
      destinations: destinationDB.collectionToArray(),
      statusList: recordDB.getStatusList(),
      books: bookDB.collectionToArray(),
      columns: [],
      data: [],
      bookId: null,
      loadingSearch: false,
      loadingReport: false,
      pagination: {
        page: 1,
        rowsPerPage: 10,
      },
      allItems: null,
    };
  },
  methods: {
    async fetchData(pagination, force = false) {
      try {
        this.loadingSearch = true;
        const filter = this.$refs.contractFilterForm.getData();

        if (force || !this.allItems) {
          if (!filter.startDate || !filter.endDate) {
            this.$notify({
              type: "warning",
              message: "La fecha de inicio y fin son obligatorias para filtrar",
            });
            this.loadingSearch = false;
            return;
          }

          const start = dayjs(filter.startDate).toDate();
          const end = dayjs(filter.endDate).toDate();

          const dbFilters = [
            ["createdAt", ">=", start],
            ["createdAt", "<=", end],
          ];
          if (this.bookId) {
            dbFilters.push(["bookId", "==", this.bookId]);
          }

          const rawData = await recordDB.getByFilter(dbFilters);

          let filtered = rawData;
          if (filter.status) {
            filtered = filtered.filter((x) => x.status === filter.status);
          }
          if (filter.origin) {
            filtered = filtered.filter((x) => x.origin === filter.origin);
          }
          if (filter.responsible) {
            filtered = filtered.filter(
              (x) => x.responsible === filter.responsible
            );
          }
          if (filter.destination) {
            filtered = filtered.filter(
              (x) => x.destination === filter.destination
            );
          }
          if (filter.correlative) {
            filtered = filtered.filter((x) =>
              x.correlative
                ?.toString()
                .toLowerCase()
                .includes(filter.correlative.toString().toLowerCase())
            );
          }
          if (filter.subject) {
            filtered = filtered.filter(
              (x) =>
                x.subject
                  ?.toLowerCase()
                  .includes(filter.subject.toLowerCase()) ||
                x.correlative
                  ?.toString()
                  .toLowerCase()
                  .includes(filter.subject.toLowerCase())
            );
          }

          filtered.sort((a, b) => {
            const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
            const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
            return dateA - dateB;
          });

          this.allItems = filtered;
        }

        this.pagination = {
          ...this.pagination,
          page: pagination.page,
          rowsPerPage: pagination.rowsPerPage,
          rowsNumber: this.allItems.length,
        };

        const limit = pagination.rowsPerPage || this.allItems.length;
        const startIdx = (pagination.page - 1) * limit;
        this.data = this.allItems.slice(startIdx, startIdx + limit);
      } catch (error) {
        this.$log(error);
      } finally {
        this.loadingSearch = false;
      }
    },
    async onSearch() {
      this.pagination.page = 1;
      await this.fetchData(this.pagination, true);
    },
    async onRequest({ pagination }) {
      await this.fetchData(pagination, false);
    },
    setColumns() {
      this.columns = [
        {
          name: "date",
          label: "Fecha",
          field: (row) => dayjs(row.createdAt).format("DD/MM/YYYY HH:mm"),
        },
        {
          name: "correlative",
          label: "Correlativo",
          field: (row) => row.correlative || "",
        },
        {
          name: "origin",
          label: "Procedencia",
          // sortable: true,
          field: (row) => originDB.getByIdStored(row.origin)?.name || "",
        },
        {
          name: "responsible",
          label: "Responsable",
          // sortable: true,
          field: (row) =>
            responsibleDB.getByIdStored(row.responsible)?.name || "",
        },
        {
          name: "subject",
          label: "Asunto",
          // sortable: true,
          style: () => "white-space: initial",
          field: (row) => row.subject || "",
        },
        {
          name: "destination",
          label: "Destino",
          // sortable: true,
          field: (row) =>
            destinationDB.getByIdStored(row.destination)?.name || "",
        },
        {
          name: "status",
          label: "Estado",
          // sortable: true,
          field: (row) => row.status || "",
        },
        {
          name: "actions",
          label: "",
        },
      ];
    },
    async report() {
      const filter = this.$refs.contractFilterForm.getData();
      delete filter.correlative;
      delete filter.subject;
      filter.origin = filter.origin ? [filter.origin] : undefined;
      filter.responsible = filter.responsible
        ? [filter.responsible]
        : undefined;
      filter.destination = filter.destination
        ? [filter.destination]
        : undefined;
      filter.status = filter.status ? [filter.status] : undefined;
      const { error, value } = schemaReportDocx.validate({
        ...filter,
        bookId: this.bookId,
      });

      if (error) {
        this.$notify({
          message: error,
          type: "negative",
        });
        return;
      }

      try {
        this.$q.loading.show();
        const response = await reportRecord({
          ...value,
          startDate: value.startDate.getTime(),
          endDate: value.endDate.getTime(),
        });
        this.$util.firebase.download(response.data.link);
      } catch (error) {
        this.$log(error);
      } finally {
        this.$q.loading.hide();
      }
    },
  },
};
</script>
