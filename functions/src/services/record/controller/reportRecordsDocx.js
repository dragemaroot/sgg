const _ = require("lodash");
const dayjs = require("dayjs");
const { template2Docx } = require("@util/docx");
const { uploadTempFile } = require("@util/storage");
const base = require("@util/base");

async function reportRecords(filter) {
  const [books, responsibles, destinations, origins] = await Promise.all([
    base().link("books").getAll(),
    base().link("responsibles").getAll(),
    base().link("destionations").getAll(),
    base().link("origins").getAll(),
  ]);

  const booksMap = _.keyBy(books, "id");
  const responsiblesMap = _.keyBy(responsibles, "id");
  const destinationsMap = _.keyBy(destinations, "id");
  const originsMap = _.keyBy(origins, "id");

  const Array2FilterLabel = (arr, map) => {
    if (!arr || arr.length === 0) return "TODOS";
    if (arr.length === 1) return map ? map[arr[0]]?.name || arr[0] : arr[0];
    return "VARIOS";
  };

  const filterReport = {
    book: booksMap[filter.bookId]?.name || "",
    responsible: Array2FilterLabel(filter.responsible, responsiblesMap),
    destination: Array2FilterLabel(filter.destination, destinationsMap),
    origin: Array2FilterLabel(filter.origin, originsMap),
    status: Array2FilterLabel(filter.status),
    year: new Date().getFullYear(),
    startDate: dayjs(filter.startDate).format("DD/MM/YYYY"),
    endDate: dayjs(filter.endDate).format("DD/MM/YYYY"),
  };

  const start = new Date(filter.startDate);
  const end = new Date(filter.endDate);

  const dbFilters = [
    ["createdAt", ">=", start],
    ["createdAt", "<=", end],
  ];
  if (filter.bookId) {
    dbFilters.push(["bookId", "==", filter.bookId]);
  }

  const rawData = await base().link("records").getByFilter(dbFilters);

  let records = rawData;
  if (filter.status && filter.status.length > 0) {
    records = records.filter((x) => filter.status.includes(x.status));
  }
  if (filter.origin && filter.origin.length > 0) {
    records = records.filter((x) => filter.origin.includes(x.origin));
  }
  if (filter.responsible && filter.responsible.length > 0) {
    records = records.filter((x) => filter.responsible.includes(x.responsible));
  }
  if (filter.destination && filter.destination.length > 0) {
    records = records.filter((x) => filter.destination.includes(x.destination));
  }

  // Ordenar por fecha (createdAt)
  records.sort((a, b) => {
    const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return dateA - dateB;
  });

  const path = "./src/templates/ReporteCorrelativos.docx";
  const castRowToReport = (record) => {
    return {
      date: dayjs(record.createdAt).format("DD/MM/YYYY"),
      correlative: record.correlative || "",
      origin: originsMap[record.origin]?.name || "",
      destination: destinationsMap[record.destination]?.name || "",
      responsible: responsiblesMap[record.responsible]?.name || "",
      status: record.status || "",
      subject: record.subject || "",
    };
  };

  const file = await template2Docx(path, {
    ...filterReport,
    rows: records.map(castRowToReport),
  });
  const link = await uploadTempFile(file, `ReporteCorrelativos.docx`);
  return link;
}

module.exports = reportRecords;
