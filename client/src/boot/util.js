/* eslint-disable no-console */
import { boot } from 'quasar/wrappers';
import util from 'src/util';

export default boot(({ app }) => {
  app.config.globalProperties.$log = (obj) => console.log(JSON.stringify(obj, null, 2));
  app.config.globalProperties.$util = util;
})