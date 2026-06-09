<template>
  <div :class="$q.screen.lt.sm ? 'grid-1' : 'grid-3'">
    <DatePicker
      format="DD/MM/YYYY"
      v-model="filter.startDate"
      label="Fecha inicio"
    />
    <DatePicker
      format="DD/MM/YYYY"
      v-model="filter.endDate"
      label="fecha fin"
    />
    <TextField v-model="filter.correlative" label="Correlativo" />
    <Autocomplete
      v-model="filter.origin"
      :options="origins"
      label="Procedencia"
    />
    <Autocomplete
      v-model="filter.responsible"
      :options="responsibles"
      label="Responsable"
    />
    <Select
      clearable
      v-model="filter.destination"
      :options="destinations"
      label="Destino"
    />
    <Select
      clearable
      v-model="filter.status"
      :options="statusList"
      label="Estado"
    />
    <TextField
      :style="`grid-column: 1 / 4`"
      type="textarea"
      v-model="filter.subject"
      label="Asunto"
    />
  </div>
</template>

<script>
import { originDB, responsibleDB, destinationDB, recordDB } from "src/database";
export default {
  data() {
    return {
      filter: {
        startDate: null,
        endDate: null,
        correlative: "",
        origin: null,
        responsible: null,
        destination: null,
        status: null,
        subject: "",
      },
      origins: originDB.collectionToArray(),
      responsibles: responsibleDB.collectionToArray(),
      destinations: destinationDB.collectionToArray(),
      statusList: recordDB.getStatusList(),
    };
  },
  methods: {
    getData() {
      const ans = {};
      for (const key in this.filter) {
        if (this.filter[key] === null) continue;
        if (key === "startDate" || key === "endDate") {
          ans[key] = this.filter[key].getTime();
        } else {
          ans[key] = this.filter[key];
        }
      }
      return ans;
    },
  },
};
</script>
