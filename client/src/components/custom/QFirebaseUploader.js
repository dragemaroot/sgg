import { computed } from "vue";
import { createUploaderComponent } from "quasar";
import { getStorage, ref, uploadBytesResumable } from "firebase/storage";

const storage = getStorage();

const props = {
  src: {
    type: String,
    default: "",
  },
  useDateTime: {
    type: Boolean,
    default: false,
  },
};

const emits = ["uploaded", "failed", "uploading"];

function injectPlugin({ props, emit, helpers }) {
  // can call any other composables here
  // as this function will run in the component's setup()
  // const storageRef = storage.ref();
  let activeTasks = [];

  // [ REQUIRED! ]
  // We're working on uploading files
  const isUploading = computed(() => {
    return activeTasks.length > 0;
  });

  // [ optional ]
  // Shows overlay on top of the
  // uploader signaling it's waiting
  // on something (blocks all controls)
  const isBusy = computed(() => {
    return isUploading;
  });

  // [ REQUIRED! ]
  // Abort and clean up any process
  // that is in progress
  function abort() {
    activeTasks.forEach((task) => {
      task.cancel();
    });
    activeTasks = [];
  }

  // [ REQUIRED! ]
  // Start the uploading process
  async function upload() {
    try {
      const queue = helpers.queuedFiles.value.slice(0);
      const promises = [];
      if (queue.length > 0) {
        queue.forEach((file) => {
          promises.push(uploadSingleFile(file));
        });
      }
      const result = await Promise.all(promises);

      helpers.queuedFiles.value = [];
      emit("uploaded", result.length === 1 ? result[0] : result);
    } catch (e) {
      emit("failed", { e });
    }
  }

  function uploadSingleFile(file) {
    const pathPrefix = props.src || "";
    const date = props.useDateTime ? `${new Date().getTime()}` : "";
    // const fileRef = storageRef.child(pathPrefix + date + file.name);
    const storageRef = ref(storage, pathPrefix + date + file.name);
    helpers.updateFileStatus(file, "uploading", 0);
    const uploadTask = uploadBytesResumable(storageRef, file, {});
    activeTasks.push(uploadTask);

    return new Promise((resolve, reject) => {
      uploadTask.on(
        "state_changed",
        (snapshot) => {
          // Get task progress, including the number of bytes uploaded and the total number of bytes to be uploaded
          if (file.__status !== "failed") {
            const loaded = Math.min(
              snapshot.totalBytes,
              snapshot.bytesTransferred
            );
            helpers.updateFileStatus(file, "uploading", loaded);
          }
        },
        (error) => {
          // A full list of error codes is available at
          // https://firebase.google.com/docs/storage/web/handle-errors
          this.__updateFile(file, "failed");
          reject(error);
          this.uploadedSize -= file.__uploaded;
          this.activeTasks = this.activeTasks.filter((t) => t !== uploadTask);
        },
        () => {
          // Upload completed successfully, now we can get the download URL
          helpers.updateFileStatus(file, "uploaded");
          const fullPath = uploadTask.snapshot.ref.fullPath;
          const fileName = uploadTask.snapshot.ref.name;
          activeTasks = activeTasks.filter((t) => t !== uploadTask);
          resolve({ file, fullPath, fileName });
        }
      );
    });
  }

  return {
    isUploading,
    isBusy,
    abort,
    upload,
  };
}

export default createUploaderComponent({
  name: "FirestoreUploader",
  props,
  emits,
  injectPlugin,
});
