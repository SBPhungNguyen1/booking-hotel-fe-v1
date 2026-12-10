"use client";
import { useTranslations } from "next-intl";

export type TableHeaderColumnProps = {
  text: string;
};

export default function TableHeaderLeftColumn(props: TableHeaderColumnProps) {
  const t = useTranslations("common.fields");
  return <div>{t(props.text)}</div>;
}
