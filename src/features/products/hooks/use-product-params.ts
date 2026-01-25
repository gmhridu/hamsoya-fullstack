import { useQueryStates } from "nuqs";
import { productParams } from "../server/params";

export const useProductParams = () => {
  return useQueryStates(productParams);
};
