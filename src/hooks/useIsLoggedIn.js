import { getToken } from "helper-functions/getToken";
import { useSelector } from "react-redux";

const useIsLoggedIn = () => {
  const profileInfo = useSelector((state) => state.profileInfo?.profileInfo);
  return Boolean(profileInfo) && Boolean(getToken());
};

export default useIsLoggedIn;
