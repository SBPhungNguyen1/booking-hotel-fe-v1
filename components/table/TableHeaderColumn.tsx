"use client";
import { useTranslations } from "next-intl";

export type TableHeaderColumnProps = {
  text: string;
};

export default function TableHeaderColumn(props: TableHeaderColumnProps) {
  const t = useTranslations("index");
  return <div className="text-center">{t(props.text)}</div>;
}
