import { useSearchParams } from 'react-router';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { salesMessages as t } from './messages';
import { parsePeriod, PERIODS, type Period } from './shared';

/** The period of a page of sales, kept in the address (`?period=`). */
export function usePeriod(): [Period, (period: Period) => void] {
  const [params, setParams] = useSearchParams();
  const period = parsePeriod(params.get('period'));
  return [
    period,
    (next) => {
      setParams(
        (current) => {
          const following = new URLSearchParams(current);
          following.set('period', next);
          return following;
        },
        { replace: true },
      );
    },
  ];
}

export function PeriodSwitch({
  period,
  onChange,
}: {
  period: Period;
  onChange: (period: Period) => void;
}) {
  return (
    <SegmentedControl
      label={t.period.label}
      value={period}
      options={PERIODS.map((value) => ({
        value,
        label: value === '7' ? t.period.week : value === '30' ? t.period.days : t.period.month,
      }))}
      onChange={onChange}
    />
  );
}
