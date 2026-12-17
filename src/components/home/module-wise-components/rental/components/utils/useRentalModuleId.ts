import useGetModule from "api-manage/hooks/react-query/useGetModule";
import { useEffect } from "react";
import { useSelector } from "react-redux";

/** The rental module's id, also on a page opened directly with no modules loaded yet. */
export const useRentalModuleId = (): number | undefined => {
  const { modules } = useSelector((state: any) => state.configData);
  const { data: fetchedModules, refetch } = useGetModule() as any;
  const hasModules = Boolean(modules?.length);
  useEffect(() => {
    if (!hasModules) refetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasModules]);
  const list: any[] = hasModules ? modules : fetchedModules ?? [];
  return list.find((module) => module?.module_type === "rental")?.id;
};
