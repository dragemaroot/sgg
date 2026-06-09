const firestore = require("@google-cloud/firestore");
const { Storage } = require("@google-cloud/storage");
const storage = new Storage();
const client = new firestore.v1.FirestoreAdminClient();

async function backup(collectionIds = []) {
  try {
    const projectId = process.env.GCP_PROJECT || process.env.GCLOUD_PROJECT;
    const databaseName = client.databasePath(projectId, "(default)");
    const responses = await client.exportDocuments({
      name: databaseName,
      outputUriPrefix: `${process.env.BUCKET_BACKUP}/backups/${new Date().toISOString()}`,
      collectionIds,
    });

    const response = responses[0];
    console.log(`Operation Name: ${response["name"]}`);
  } catch (err) {
    console.error(err);
    throw new Error("Export operation failed");
  }
}

module.exports = {
  backup,
};
