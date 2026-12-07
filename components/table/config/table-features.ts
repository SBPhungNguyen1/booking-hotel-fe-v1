import {
  rowPaginationFeature,
  rowSelectionFeature,
  tableFeatures,
} from "@tanstack/react-table";

export const tableFeaturesConfig = tableFeatures({
  rowPaginationFeature,
  rowSelectionFeature,
});
