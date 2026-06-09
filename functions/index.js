const {onRequest} = require("firebase-functions/v2/https");
const {onSchedule} = require("firebase-functions/v2/scheduler");
const admin = require("firebase-admin");
const services = require("./src/services");
const { backup } = require("./src/util/backup");

admin.initializeApp();

exports.api = onRequest({cors: true, maxInstances: 5, memory: 512}, services);

exports.scheduledSunday = onSchedule("0 0 * * SUN", () => backup())
