/* eslint-disable no-console */

import { LogType } from "./types.type";

const notify = (message: any, type: LogType = LogType.LOG) => {
  if (type === LogType.ERROR) console.error(message);
  else if (type === LogType.WARN) console.warn(message);
  else console.log(message);

};

export default notify;
