import { useQueryStates } from "nuqs";
import { categoryParams } from "../server/params";

export const useCategoryParams = () => {
  return useQueryStates(categoryParams);
};
