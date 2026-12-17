import React from "react";
import dayjs from "dayjs";
import localizedFormat from "dayjs/plugin/localizedFormat";

dayjs.extend(localizedFormat);

export const CustomDateFormat = (date) => {
  return dayjs(date).format("ll");
};
