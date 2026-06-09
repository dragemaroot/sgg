<template>
  <div class="q-mx-md q-pb-md grid-2">
    <BookTable />
    <DestinationTable />
    <OriginTable />
    <ResponsibleTable />
  </div>
</template>
<script>
import BookTable from "./BookTable.vue";
import DestinationTable from "./DestinationTable.vue";
import OriginTable from "./OriginTable.vue";
import ResponsibleTable from "./ResponsibleTable.vue";
export default {
  components: {
    BookTable,
    DestinationTable,
    OriginTable,
    ResponsibleTable,
  },
};
</script>
