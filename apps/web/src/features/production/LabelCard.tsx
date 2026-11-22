import type { ProductionLabel } from '@randen/core';
import { productionMessages } from './messages';
import { labelCode, labelFacts } from './print-text';
import { Fact } from './shared';

const t = productionMessages;

/**
 * The label of a component: a small card that a label printer or a strip of paper takes
 * (the print dialog, `usePrintAction`). On the screen it is a card; in print the page around
 * it is left out. Its PDF (`label-pdf.ts`) writes the same facts.
 */
export function LabelCard({ label }: { label: ProductionLabel }) {
  return (
    <section
      aria-labelledby="label-title"
      className="mx-auto w-full max-w-sm rounded-2xl border border-line-strong bg-surface p-5 print:max-w-[80mm] print:rounded-none print:border-2 print:border-black print:bg-white print:p-3 print:text-black"
    >
      <h2 id="label-title" className="sr-only">
        {t.runPage.labelTitle}
      </h2>
      <p className="text-2xl leading-tight font-bold break-words print:text-xl">{label.name}</p>
      <dl className="mt-3 divide-y divide-line print:divide-black">
        {labelFacts(label).map((fact) => (
          <Fact key={fact.label} label={fact.label}>
            {fact.value}
          </Fact>
        ))}
      </dl>
      {label.incomplete ? (
        <p className="mt-3 text-[0.9375rem] font-semibold print:text-black">{t.label.incomplete}</p>
      ) : null}
      <p className="mt-4 font-mono text-lg tracking-wider print:text-base">{labelCode(label)}</p>
    </section>
  );
}
