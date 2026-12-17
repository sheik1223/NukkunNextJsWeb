import { useSelector } from "react-redux";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";

dayjs.extend(customParseFormat);

const CustomTimeFormat = ({ time }) => {
  const { configData } = useSelector((state) => state.configData);
  let timeFormat = configData?.timeformat;
  const myMoment = dayjs(time, "HH:mm:ss");

  if (timeFormat === "12") {
    return myMoment.format("hh:mm a");
  } else {
    return myMoment.format("HH:mm");
  }
};

export default CustomTimeFormat;
