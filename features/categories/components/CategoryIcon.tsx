import { createElement } from "react";

import { getCategoryIcon } from "../utils/category-icons";

interface CategoryIconProps {
  name: string;
  className?: string;
}

/**
 * Renders the stored Lucide icon identifier without creating a component
 * during render.
 */
export default function CategoryIcon({ name, className }: CategoryIconProps) {
  return createElement(getCategoryIcon(name), { className });
}
