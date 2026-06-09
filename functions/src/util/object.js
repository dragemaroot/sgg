function pad(num, size) {
  num = num.toString();
  while (num.length < size) num = "0" + num;
  return num;
}

function replaceAll(str, match, replacement) {
  return str.replace(new RegExp(match, "g"), () => replacement);
}

const applyFormat = (data, format) => {
  let ans = format;
  for (const key in data) {
    ans = replaceAll(ans, `{${key}}`, `${data[key]}`);
  }
  return ans;
};

function isObject(obj) {
  return (
    typeof obj === "object" &&
    !Array.isArray(obj) &&
    obj !== null &&
    !(obj instanceof Date)
  );
}

function toDate(timestamp) {
  if (!timestamp) return null;
  if (typeof timestamp === "string") return new Date(timestamp);
  return new Date(timestamp.seconds * 1000);
}

function castDates(obj) {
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

module.exports = {
  pad,
  applyFormat,
  toDate,
  castDates,
};
