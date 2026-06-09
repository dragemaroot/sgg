import { boot } from "quasar/wrappers";
import { Notify } from "quasar";
// import { errorLogDB } from "src/database";

Notify.setDefaults({
  timeout: 6000,
  progress: true,
});

Notify.registerType("negative", {
  icon: "error",
  html: true,
  group: "negative",
  position: "top-right",
  color: "white",
  textColor: "negative",
  progress: true,
  classes: "customNotifyNegative",
  actions: [
    {
      icon: "close",
      color: "black",
      size: "xs",
      round: true,
    },
  ],
});

Notify.registerType("positive", {
  icon: "done",
  html: true,
  group: "positive",
  position: "top-right",
  color: "white",
  textColor: "positive",
  progress: true,
  classes: "customNotifyPositive",
  actions: [
    {
      icon: "close",
      color: "black",
      size: "xs",
      round: true,
    },
  ],
});

Notify.registerType("warning", {
  group: "warning",
  html: true,
  icon: "warning",
  position: "top-right",
  color: "white",
  textColor: "warning",
  progress: true,
  classes: "customNotifyWarning",
  actions: [
    {
      icon: "close",
      color: "black",
      size: "xs",
      round: true,
    },
  ],
});

export default boot(({ app }) => {
  app.config.globalProperties.$notify = (props) => {
    let messageT = "";
    let titleT = "";
    let othersT = {};
    if (typeof props === "string") {
      messageT = props;
      othersT = { type: "positive", html: true };
    } else if (props instanceof Error) {
      // eslint-disable-next-line no-console
      console.log(props);
      messageT = props.message;
      const stack = props.stack;
      // try {
      //   if (process.env.PROD) {
      //     errorLogDB.create({
      //       stack,
      //       message: messageT,
      //       route:
      //         app.config.globalProperties.$router.currentRoute.value.fullPath,
      //     });
      //   }
      // } catch (e) {}
      othersT = { type: "negative", html: true };
    } else {
      const { message, title, ...others } = props;
      messageT = message;
      titleT = title;
      othersT = others;
    }

    let titleSpan = titleT
      ? `<span style="color: black;"><strong>${titleT}</strong></span>`
      : "";
    return app.config.globalProperties.$q.notify({
      message: `<div style="min-height: 40px; display: flex;justify-content: center; flex-direction: column;">${titleSpan}<span style="color: #3c3c3c;">${messageT}</span></div>`,
      ...othersT,
      html: true,
    });
  };
});
