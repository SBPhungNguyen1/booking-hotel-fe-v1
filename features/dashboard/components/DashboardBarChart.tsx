export type DashboardBarChartDatum = {
  label: string;
  value: number;
};

type DashboardBarChartProps = {
  data: DashboardBarChartDatum[];
  valueFormat?: (
    value: number,
    datum: DashboardBarChartDatum,
    index: number
  ) => string;
};

/**
 * Simple responsive bar chart built from the dashboard response data.
 * Each bar shows one data point; the native `title` attribute provides the
 * formatted tooltip value.
 */
export default function DashboardBarChart({
  data,
  valueFormat,
}: DashboardBarChartProps) {
  const max = data.reduce((currentMax, datum) => Math.max(currentMax, datum.value), 0);

  return (
    <div className="w-full overflow-x-auto pb-1">
      <div
        className="flex w-full items-end gap-2"
        style={
          data.length > 14 ? { minWidth: `${data.length * 48}px` } : undefined
        }
      >
        {data.map((datum, index) => {
          const ratio = max > 0 ? datum.value / max : 0;
          const tooltip = `${datum.label}: ${valueFormat ? valueFormat(datum.value, datum, index) : datum.value}`;

          return (
            <div
              key={`${datum.label}-${index}`}
              className="flex min-w-0 flex-1 flex-col items-center gap-1"
              title={tooltip}
            >
            <div className="flex h-40 w-full items-end justify-center">
              <div
                className="w-full rounded-t bg-[#0071c2]"
                style={{ height: `${Math.max(ratio * 100, datum.value > 0 ? 4 : 0)}%` }}
              />
            </div>
            <span className="max-w-full truncate text-[10px] text-[#595959] dark:text-gray-400">
              {datum.label}
            </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
