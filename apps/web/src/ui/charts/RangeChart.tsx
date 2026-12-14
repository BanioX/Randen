import { formatDecimal } from '@randen/core';
import { displayMessages } from '../messages.display';
import { AXIS, seriesColor, toneColor } from './colors';
import {
  CHART_FONT,
  CHART_SVG,
  ChartFigure,
  ChartLegend,
  ChartTable,
  useChartWidth,
  type ChartBaseProps,
  type LegendItem,
} from './frame';
import { labelIndices, niceRange, px, textWidth } from './scale';

export interface RangeDatum {
  /** The day on the x axis («14.11.»). */
  label: string;
  /** The highest value of the day; undefined when nothing was measured that day. */
  high?: number | undefined;
  /** The lowest value of the day. */
  low?: number | undefined;
}

interface RangeChartProps extends ChartBaseProps {
  /** Every day of the period in order, also those without a value: they stay a gap. */
  data: readonly RangeDatum[];
  /** Name of the lowest values (`valueLabel` names the highest). */
  lowLabel: string;
  /** The allowed range; one side may be open (a freezer has only a maximum). */
  bandMin?: number | undefined;
  bandMax?: number | undefined;
  /** Legend entry of the allowed range. */
  bandLabel: string;
  /** What the table and the hint of a day without value say. */
  missingText: string;
  formatTick?: ((value: number) => string) | undefined;
  height?: number | undefined;
}

const TOP = 14;
const BOTTOM = 26;
const RIGHT = 10;

const has = (value: number | undefined): value is number =>
  typeof value === 'number' && Number.isFinite(value);

/**
 * The highest and lowest value of each day against an allowed range (TD-46): the axis also goes
 * below zero, the range lies behind as a light band with dashed limits, a day without value
 * leaves a gap in the lines, and a value outside the range is a larger dot in the danger colour.
 */
export function RangeChart({
  summary,
  categoryLabel,
  valueLabel,
  lowLabel,
  data,
  bandMin,
  bandMax,
  bandLabel,
  missingText,
  formatValue = formatDecimal,
  formatTick = formatValue,
  showTable = false,
  height = 220,
  className,
}: RangeChartProps) {
  const [ref, width] = useChartWidth();
  const values = data.flatMap((day) => [day.high, day.low]).filter(has);
  const limits = [bandMin, bandMax].filter(has);
  const scale = niceRange(Math.min(...values, ...limits), Math.max(...values, ...limits));

  const tickLabels = scale.ticks.map(formatTick);
  const left = Math.min(84, Math.max(20, ...tickLabels.map((label) => textWidth(label))) + 8);
  const plotWidth = Math.max(40, width - left - RIGHT);
  const plotHeight = Math.max(40, height - TOP - BOTTOM);
  const baseline = TOP + plotHeight;
  const step = data.length > 1 ? plotWidth / (data.length - 1) : 0;
  const x = (index: number) => (data.length > 1 ? left + step * index : left + plotWidth / 2);
  const y = (value: number) =>
    baseline - ((value - scale.min) / (scale.max - scale.min)) * plotHeight;
  const outside = (value: number) =>
    (has(bandMin) && value < bandMin) || (has(bandMax) && value > bandMax);

  /** The line of one series, broken where a day has no value. */
  const line = (pick: (day: RangeDatum) => number | undefined) => {
    let open = false;
    return data
      .map((day, index) => {
        const value = pick(day);
        if (!has(value)) {
          open = false;
          return '';
        }
        const command = open ? 'L' : 'M';
        open = true;
        return `${command}${px(x(index))},${px(y(value))}`;
      })
      .join('');
  };

  const xLabels = new Set(
    labelIndices(
      data.length,
      step === 0 ? plotWidth : step,
      Math.max(0, ...data.map((day) => textWidth(day.label))),
    ),
  );
  const series = [
    { label: valueLabel, color: seriesColor(0), pick: (day: RangeDatum) => day.high },
    { label: lowLabel, color: seriesColor(1), pick: (day: RangeDatum) => day.low },
  ];
  const ok = toneColor('ok');
  const legend: LegendItem[] = [
    ...series.map((entry) => ({ label: entry.label, color: entry.color, mark: 'line' as const })),
    ...(limits.length > 0 ? [{ label: bandLabel, color: ok, mark: 'dash' as const }] : []),
  ];

  return (
    <ChartFigure className={className}>
      <div ref={ref}>
        <svg
          role="img"
          aria-label={summary}
          viewBox={`0 0 ${width} ${height}`}
          width="100%"
          height={height}
          className={CHART_SVG}
          style={CHART_FONT}
        >
          {limits.length > 0 ? (
            <rect
              data-band=""
              x={px(left)}
              width={px(plotWidth)}
              y={px(y(has(bandMax) ? bandMax : scale.max))}
              height={px(
                y(has(bandMin) ? bandMin : scale.min) - y(has(bandMax) ? bandMax : scale.max),
              )}
              fill={ok}
              fillOpacity={0.1}
            />
          ) : null}

          {scale.ticks.map((tick, index) => (
            <g key={tick}>
              <line
                x1={px(left)}
                x2={px(left + plotWidth)}
                y1={px(y(tick))}
                y2={px(y(tick))}
                stroke={AXIS.grid}
                strokeWidth={1}
              />
              <text
                x={px(left - 8)}
                y={px(y(tick) + 4)}
                textAnchor="end"
                fill={AXIS.label}
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {tickLabels[index]}
              </text>
            </g>
          ))}

          {limits.map((limit) => (
            <line
              key={limit}
              data-limit=""
              x1={px(left)}
              x2={px(left + plotWidth)}
              y1={px(y(limit))}
              y2={px(y(limit))}
              stroke={ok}
              strokeWidth={1.5}
              strokeDasharray="4 3"
            />
          ))}

          {data.map((day, index) =>
            xLabels.has(index) ? (
              <text
                key={`${String(index)}-${day.label}`}
                x={px(x(index))}
                y={px(baseline + 18)}
                textAnchor={
                  data.length === 1
                    ? 'middle'
                    : index === 0
                      ? 'start'
                      : index === data.length - 1
                        ? 'end'
                        : 'middle'
                }
                fill={AXIS.label}
              >
                {day.label}
              </text>
            ) : null,
          )}

          {values.length === 0 ? (
            <text
              x={px(left + plotWidth / 2)}
              y={px(TOP + plotHeight / 2)}
              textAnchor="middle"
              fill={AXIS.label}
            >
              {displayMessages.chart.empty}
            </text>
          ) : (
            series.map((entry) => (
              <g key={entry.label}>
                <path
                  d={line(entry.pick)}
                  fill="none"
                  stroke={entry.color}
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                {data.map((day, index) => {
                  const value = entry.pick(day);
                  if (!has(value)) {
                    return null;
                  }
                  const wrong = outside(value);
                  return (
                    <circle
                      key={`${String(index)}-${day.label}`}
                      data-outside={wrong ? '' : undefined}
                      cx={px(x(index))}
                      cy={px(y(value))}
                      r={wrong ? 4.5 : 3}
                      fill={wrong ? toneColor('danger') : entry.color}
                      stroke={AXIS.surface}
                      strokeWidth={wrong ? 2 : 1}
                    />
                  );
                })}
              </g>
            ))
          )}

          {/* One hit area per day: the pointer finds the day, not the 2 px line. */}
          {data.map((day, index) => (
            <rect
              key={`${String(index)}-${day.label}`}
              x={px(data.length > 1 ? x(index) - step / 2 : left)}
              y={TOP}
              width={px(data.length > 1 ? step : plotWidth)}
              height={px(plotHeight)}
              fill="transparent"
            >
              <title>
                {has(day.high) && has(day.low)
                  ? `${day.label}: ${valueLabel} ${formatValue(day.high)}, ${lowLabel} ${formatValue(day.low)}`
                  : `${day.label}: ${missingText}`}
              </title>
            </rect>
          ))}
        </svg>
      </div>
      <ChartLegend items={legend} />
      <ChartTable
        visible={showTable}
        caption={displayMessages.chart.tableCaption(valueLabel, categoryLabel)}
        headers={[categoryLabel, valueLabel, lowLabel]}
        rows={data.map((day) =>
          has(day.high) && has(day.low)
            ? [day.label, formatValue(day.high), formatValue(day.low)]
            : [day.label, missingText, missingText],
        )}
      />
    </ChartFigure>
  );
}
