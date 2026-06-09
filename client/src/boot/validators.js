import dayjs from "dayjs";
import { boot } from "quasar/wrappers";

const validators = {
  required: (val) => {
    if (val === null || val === undefined) return "Por favor escriba algo.";
    return (`${val}` && `${val}`.length > 0) || "Por favor escriba algo.";
  },

  email: (val) => {
    if (!val) return;
    const re =
      /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return re.test(String(val).trim().toLowerCase()) || "Email invalido.";
  },

  minPassword: (val) => (val && val.length > 8) || "Min size is 4 characters",

  maxPassword: (val) => (val && val.length < 15) || "Max size is 15 characters",

  minLength: (min) => (val) =>
    (val && val.length >= min) || `${"Tamaño mínimo"} ${min}`,

  maxLength: (max) => (val) =>
    (val && val.length <= max) || `${"Tamaño máximo"} ${max}`,

  length: (len) => (val) =>
    (val && val.length === len) || `${"Tamaño "} ${len}`,

  numeric: (val) => {
    const re = /^[0-9]*$/;
    return re.test(val) || "Value must be numeric";
  },

  min: (min) => (val) =>
    (val && Number(val) >= min) || `${"valor mínimo es"} ${min}`,

  max: (max) => (val) =>
    (val && Number(val) <= max) || `${"valor máximo es"} ${max}`,

  date: (format, msg) => (val) => {
    try {
      if (!val) return;
      const mDate = dayjs(val, format, true);
      return !mDate.isValid() ? msg || "Fecha incorrecta" : null;
    } catch (e) {
      return;
    }
  },

  isAfter: (date, format, msg) => (val) => {
    try {
      if (!val) return;
      return dayjs(val, format).isAfter(date) || msg || "Date can't be less";
    } catch (e) {
      return;
    }
  },

  isValidLinkedinURL: (str) => {
    if (str === "" || str === undefined || str === null) return;
    const regex = /^(http(s)?:\/\/)?([\w]+\.)?linkedin\.com\/(pub|in|profile)?/;
    return regex.test(str) || "invalid url";
  },
};

export default boot(({ app }) => {
  app.config.globalProperties.$validators = validators;
});

export { validators };
