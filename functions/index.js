const {onRequest} = require("firebase-functions/v2/https");
const admin = require("firebase-admin");
const services = require("./src/services");

admin.initializeApp();

exports.api = onRequest({cors: true, maxInstances: 5, memory: 512}, services);
