/* eslint-disable no-undef */
const shell = require("shelljs");
const fs = require("fs");

function camelToSnakeCase(str) {
  const res = str.replace(/[A-Z]/g, "_$&");
  return res.replace("U_R_L", "URL");
}

function jsonToEnvString(obj) {
  let str = "";
  for (let key in obj) {
    str += `${camelToSnakeCase(key).toUpperCase()}=${obj[key]}\n`;
  }
  return str;
}

const config = {
  master: {
    env: {
      apiKey: "AIzaSyCI2wP3NrZqH1UILrDjQ_EphZBkXNU6B4g",
      authDomain: "else-correlativos.firebaseapp.com",
      projectId: "else-correlativos",
      dataBaseURL: "https://else-correlativos.firebaseio.com",
      storageBucket: "else-correlativos.appspot.com",
      messagingSenderId: "757452337312",
      appId: "1:757452337312:web:9183736ab37e49946699c5",
      apiUrl: "https://us-central1-else-correlativos.cloudfunctions.net/api",
    },
    projectId: "else-correlativos",
  },
};

const mod = process.argv[2] || "develop";
const condition = process.argv[3] || "full";
// eslint-disable-next-line no-console
console.log(`mode = ${mod}, contiditon ${condition}`);
if (!config[mod]) {
  // eslint-disable-next-line no-console
  console.error("MODE is wrong");
  process.exit();
}

try {
  shell.exec(`firebase use ${config[mod].projectId}`);
  shell.cd("./client");
  if (["full", "only-hosting", "env"].includes(condition)) {
    shell.mv(".env", ".env.temp");
    fs.writeFileSync(".env", jsonToEnvString(config[mod].env));
  }
  if (["full", "only-hosting"].includes(condition)) {
    shell.exec(`quasar build`);
    shell.mv(".env.temp", ".env");
    shell.cd("..");
    shell.exec(`firebase deploy --only hosting`);
  }
  if (["full", "only-functions"].includes(condition)) {
    shell.exec(`firebase deploy --only functions`);
  }
} catch (e) {
  if (["full", "only-hosting"].includes(condition)) {
    shell.mv(".env.temp", ".env");
  }
}
