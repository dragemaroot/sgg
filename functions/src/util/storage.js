require("dotenv").config();
const { Storage } = require("@google-cloud/storage");

async function getSignedUrl(path) {
  try {
    const storage = new Storage();
    // options of temporary access to file
    const options = {
      version: "v2", // default value
      action: "read", // read | write | delete | resumable
      expires: Date.now() + 1000 * 60 * 60 * 2, // expire date, two minute from now
    };
    const [url] = await storage
      .bucket(process.env.BUCKET) // name of the storage bucket
      .file(path) // path of the file inside the bucket
      .getSignedUrl(options);
    return url;
  } catch (e) {
    console.log(e);
    return null;
  }
}

async function uploadTempFile(buffer, filename) {
  const storage = new Storage();

  await storage.bucket(process.env.BUCKET).file(`tmp/${filename}`).save(buffer);
  return getSignedUrl(`tmp/${filename}`);
}

function getFile(filename) {
  const storage = new Storage();
  return storage.bucket(process.env.BUCKET).file(filename);
}

function removeTempFolder() {
  const storage = new Storage();
  return storage.bucket(process.env.BUCKET).deleteFiles({
    prefix: "tmp/",
  });
}

module.exports = {
  getSignedUrl,
  uploadTempFile,
  getFile,
  removeTempFolder,
};
