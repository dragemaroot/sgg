import QFirebaseUploader from "components/custom/QFirebaseUploader.js";
import {
  TextField,
  PasswordField,
  Button,
  TitlePage,
  Select,
  Table,
  Dialog,
  Avatar,
  ScrollArea,
  DatePicker,
  Banner,
  // Autocomplete,
  NavigateDate,
} from "quasar-extra-components";
import ButtonConfirm from "components/custom/ButtonConfirm.vue";
import Autocomplete from "components/custom/Autocomplete.vue";
import { boot } from "quasar/wrappers";

export default boot(({ app }) => {
  app.component("TextField", TextField);
  app.component("PasswordField", PasswordField);
  app.component("Button", Button);
  app.component("ScrollArea", ScrollArea);
  app.component("TitlePage", TitlePage);
  app.component("Avatar", Avatar);
  app.component("Select", Select);
  app.component("Table", Table);
  app.component("Dialog", Dialog);
  app.component("DatePicker", DatePicker);
  app.component("QFirebaseUploader", QFirebaseUploader);
  app.component("Banner", Banner);
  app.component("Autocomplete", Autocomplete);
  app.component("NavigateDate", NavigateDate);

  app.component("ButtonConfirm", ButtonConfirm);
});
