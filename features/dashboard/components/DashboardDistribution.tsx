export type DashboardDistributionDatum = {
  label: string;
  value: number;
};

type DashboardDistributionProps = {
  data: DashboardDistributionDatum[];
  valueFormat?: (value: number) => string;
};

/** Simple horizontal distribution list built from dashboard response data. */
export default function DashboardDistribution({
  data,
  valueFormat,
}: DashboardDistributionProps) {
  if (data.length === 0) return null;

  const max = data.reduce((currentMax, datum) => Math.max(currentMax, datum.value), 0);

  return (
    <div className="space-y-2">
      {data.map((datum) => {
        const ratio = max > 0 ? datum.value / max : 0;

        return (
          <div key={datum.label} className="flex items-center gap-2">
            <span className="w-32 shrink-0 truncate text-sm text-[#003580] dark:text-gray-50">
              {datum.label}
            </span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-[#0071c2]"
                style={{ width: `${ratio * 100}%` }}
              />
            </div>
            <span className="min-w-8 shrink-0 text-right text-sm font-medium text-[#595959] dark:text-gray-400">
              {valueFormat ? valueFormat(datum.value) : datum.value}
            </span>
          </div>
        );
      })}
    </div>
  );
}
