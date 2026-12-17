import { useQuery } from "react-query";
import { restock_requests_api } from "../../../ApiRoutes";
import MainApi from "../../../MainApi";
import useIsLoggedIn from "hooks/useIsLoggedIn";

const fetchRestockRequests = async () => {
  const { data } = await MainApi.get(restock_requests_api);
  return data;
};

export default function useGetRestockRequests(enabled = true) {
  const isLoggedIn = useIsLoggedIn();

  return useQuery(["restock-requests"], fetchRestockRequests, {
    enabled: Boolean(isLoggedIn) && Boolean(enabled),
  });
}
