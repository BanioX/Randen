import { rappen, type LocalDate, type Rappen, type SaleView } from '@randen/core';
import { useState } from 'react';
import { errorText, useCommand, useMoney, useQuery, useToday } from '../../app/hooks';
import { Button } from '../../ui/Button';
import { ChoiceChips } from '../../ui/ChoiceChips';
import { DateField } from '../../ui/DateField';
import { FormActions } from '../../ui/FormActions';
import { MoneyField } from '../../ui/MoneyField';
import { Notice } from '../../ui/Notice';
import { QuantityField } from '../../ui/QuantityField';
import { ConfirmDialog, Sheet } from '../../ui/Sheet';
import { TextField } from '../../ui/TextField';
import { RecipePicker } from '../../ui/pickers';
import { useToast } from '../../ui/Toast';
import { salesMessages as t } from './messages';

type Kind = 'dish' | 'label';

interface SaleSheetProps {
  /** The sale to change; none for a new one. */
  sale: SaleView | undefined;
  /** The day a new sale starts on. */
  day: LocalDate;
  onClose: () => void;
}

/**
 * Adds, changes or removes one sale: a dish with portions and the price of one portion (VAT
 * included), or revenue without a dish. A dish brings its menu price along. Removing asks first;
 * the stock is never touched (ADR-0037).
 */
export function SaleSheet({ sale, day, onClose }: SaleSheetProps) {
  const run = useCommand();
  const toast = useToast();
  const money = useMoney();
  const [kind, setKind] = useState<Kind>(sale?.recipeId === undefined && sale ? 'label' : 'dish');
  const [recipeId, setRecipeId] = useState(sale?.recipeId ?? null);
  const [label, setLabel] = useState(sale?.recipeId === undefined ? (sale?.label ?? '') : '');
  const [soldOn, setSoldOn] = useState<LocalDate | null>(sale?.soldOn ?? day);
  const today = useToday();
  const [portions, setPortions] = useState<number | null>(sale?.portions ?? 1);
  const [price, setPrice] = useState<Rappen | null>(sale?.unitPriceRappen ?? null);
  const [menuPrice, setMenuPrice] = useState<{ name: string; price: Rappen } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  // A dish that was deleted since: the sale stays as it is and can only be removed.
  const recipes = useQuery('lookup.recipes', { includeInactive: true });
  const dishGone =
    sale?.recipeId !== undefined &&
    recipes !== undefined &&
    !recipes.recipes.some((recipe) => recipe.id === sale.recipeId);

  async function save() {
    const problem =
      soldOn === null
        ? t.sheet.day
        : kind === 'dish' && recipeId === null
          ? t.sheet.dishMissing
          : kind === 'label' && label.trim() === ''
            ? t.sheet.labelMissing
            : portions === null || portions <= 0
              ? t.sheet.portionsMissing
              : price === null
                ? t.sheet.priceMissing
                : null;
    if (problem !== null || soldOn === null || portions === null || price === null) {
      setError(problem ?? t.sheet.day);
      return;
    }
    setBusy(true);
    setError(null);
    const fields = {
      soldOn,
      portions,
      unitPriceRappen: price,
      ...(kind === 'dish' && recipeId !== null ? { recipeId } : { label: label.trim() }),
      // Price and portions as they were: send the stored line back, so rounding cannot move it.
      ...(sale?.portions === portions && sale.unitPriceRappen === price
        ? { grossRappen: sale.grossRappen }
        : {}),
      // A change keeps the rate the sale already has; a new one takes the rate of its dish.
      ...(sale === undefined ? {} : { vatBps: sale.vatBps }),
    };
    try {
      const result =
        sale === undefined
          ? await run('sales.record', fields)
          : await run('sales.update', { saleId: sale.id, ...fields });
      const name = result.sale.name;
      toast({ text: sale === undefined ? t.sheet.saved(name) : t.sheet.changed(name), tone: 'ok' });
      onClose();
    } catch (failure) {
      setError(errorText(failure));
      setBusy(false);
    }
  }

  async function remove() {
    if (sale === undefined) {
      return;
    }
    try {
      await run('sales.remove', { saleId: sale.id });
      toast({ text: t.sheet.removed(sale.name) });
      onClose();
    } catch (failure) {
      setError(errorText(failure));
      setAsking(false);
    }
  }

  return (
    <>
      <Sheet
        open
        onClose={onClose}
        title={sale === undefined ? t.sheet.createTitle : t.sheet.editTitle}
      >
        {dishGone ? (
          <Notice tone="info">{t.sheet.dishGone}</Notice>
        ) : (
          <form
            className="space-y-5"
            onSubmit={(event) => {
              event.preventDefault();
              if (!busy) {
                void save();
              }
            }}
          >
            <ChoiceChips<Kind>
              legend={t.sheet.kind}
              options={[
                { value: 'dish', label: t.sheet.dish },
                { value: 'label', label: t.sheet.noDish },
              ]}
              value={kind}
              onChange={setKind}
              segmented
            />
            {kind === 'dish' ? (
              <RecipePicker
                label={t.sheet.recipe}
                kind="dish"
                value={recipeId}
                onChange={(next, recipe) => {
                  setRecipeId(next);
                  // The menu price is the proposal; what the person typed stays.
                  if (recipe?.priceRappen !== undefined && recipe.priceRappen > 0) {
                    setMenuPrice({ name: recipe.name, price: rappen(recipe.priceRappen) });
                    if (price === null) {
                      setPrice(rappen(recipe.priceRappen));
                    }
                  } else {
                    setMenuPrice(null);
                  }
                }}
              />
            ) : (
              <TextField
                label={t.sheet.label}
                hint={t.sheet.labelHint}
                value={label}
                onChange={setLabel}
                maxLength={80}
              />
            )}
            <DateField label={t.sheet.day} value={soldOn} onChange={setSoldOn} max={today} />
            <QuantityField
              label={t.sheet.portions}
              unit="pcs"
              positive
              value={portions}
              onChange={setPortions}
            />
            <MoneyField
              label={t.sheet.price}
              hint={
                menuPrice === null
                  ? t.sheet.priceHint
                  : `${t.sheet.priceHint} ${t.sheet.priceFor(menuPrice.name, money.format(menuPrice.price))}`
              }
              value={price}
              onChange={setPrice}
            />
            <FormActions
              primaryLabel={t.sheet.save}
              primaryBusy={busy}
              secondaryLabel={t.sheet.cancel}
              onSecondary={onClose}
              error={error}
              placement="inline"
            />
          </form>
        )}
        {sale === undefined ? null : (
          <div className="mt-6 border-t border-line pt-5">
            <Button
              variant="danger"
              fullWidth
              onClick={() => {
                setAsking(true);
              }}
            >
              {t.sheet.remove}
            </Button>
          </div>
        )}
      </Sheet>
      <ConfirmDialog
        open={asking}
        tone="danger"
        title={t.sheet.removeTitle}
        text={t.sheet.removeText(sale?.name ?? '')}
        confirmLabel={t.sheet.remove}
        cancelLabel={t.sheet.keep}
        onConfirm={() => void remove()}
        onCancel={() => {
          setAsking(false);
        }}
      />
    </>
  );
}
