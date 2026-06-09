import _ from "lodash";

function isObject(obj) {
  return (
    typeof obj === "object" &&
    !Array.isArray(obj) &&
    obj !== null &&
    !(obj instanceof Date)
  );
}

export function toDate(timestamp) {
  if (!timestamp) return null;
  if (typeof timestamp === "string") return new Date(timestamp);
  return new Date(timestamp.seconds * 1000);
}

export function removeUndefined(obj) {
  if (!isObject(obj)) return {};
  for (const key in obj) {
    if (isObject(obj[key])) obj[key] = removeUndefined(obj[key]);
    if (obj[key] === undefined) delete obj[key];
  }
  return obj;
}

export function castDates(obj) {
  for (let key in obj) {
    if (
      isObject(obj[key]) &&
      "seconds" in obj[key] &&
      "nanoseconds" in obj[key]
    ) {
      obj[key] = toDate(obj[key]);
      continue;
    }
    if (isObject(obj[key])) {
      obj[key] = castDates(obj[key]);
    }
  }
  return obj;
}

export function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function clone(obj) {
  try {
    return JSON.parse(JSON.stringify(obj));
  } catch (e) {
    return {};
  }
}

export function objectToRowData(columns, row) {
  return columns.map((col) => {
    if (!col.field) return _.get(row, col.name, "");
    return col.field(row);
  });
}

export function downloadLink(url) {
  window.open(url);
}

export function sub(obj, params) {
  return obj.map((x) => {
    const o = {};
    params.forEach((p) => (o[p] = x[p]));
    return o;
  });
}

export function copyObjectByTemplate(objParm, template) {
  const obj = { ...objParm };
  const ans = {};

  if (!template) return ans;
  if (!obj) return template;
  for (const key in template) {
    if (isObject(template[key]) && isObject(obj[key]))
      ans[key] = copyObjectByTemplate(obj[key], template[key]);
    else ans[key] = obj[key];
  }

  return ans;
}

export function currencyFormat(value, currency = "PEN") {
  try {
    if (isNaN(value) || value === "") return "-";
    const formatter = new Intl.NumberFormat(
      currency === "PEN" ? "es-PE" : "en-US",
      {
        style: "currency",
        currency: currency,
      }
    );
    return formatter.format(value);
  } catch (e) {
    // eslint-disable-next-line no-console
    console.log(value, currency, e);
    return "-";
  }
}

export function numberFormat(value) {
  if (isNaN(value) || value === "") return "-";
  return new Intl.NumberFormat().format(value);
}

export function doFilter(arr, filter) {
  if (!filter) return arr;
  return arr.filter((x) => {
    for (const key in filter) {
      if (filter[key].value === "") continue;
      switch (filter[key].operator) {
        case "=":
          if (x[key] !== filter[key].value) return false;
        case "like":
          if (
            !`${x[key]}`.toLowerCase().includes(filter[key].value.toLowerCase())
          )
            return false;
      }
    }
    return true;
  });
}

export function addAlloption(options) {
  return [...options, { name: "Todos", id: "" }];
}
