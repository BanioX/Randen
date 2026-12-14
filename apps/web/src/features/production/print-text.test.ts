import { ProductionLabelSchema, type PlanLineDay, type ProductionLabel } from '@randen/core';
import { describe, expect, it } from 'vitest';
import { productionMessages } from './messages';
import { labelFacts, lineDeclaration, lineWarning } from './print-text';

const t = productionMessages;

const label: ProductionLabel = ProductionLabelSchema.parse({
  productionId: '0190a1b2-0000-7000-8000-000000000001',
  name: 'Crevetten an Rahm',
  producedOn: '2026-11-14',
  portions: 2,
  allergens: [],
  traces: [],
  diet: 'vegetarian',
  incomplete: false,
  code: '0000a1b2',
});

const day: PlanLineDay = {
  name: 'Menü 1',
  entries: 1,
  portions: 4,
  allergens: [],
  traces: [],
  diet: 'vegan',
  incomplete: false,
  declarationIncomplete: false,
  warnings: [],
};

describe('labelFacts', () => {
  it('says «keine» and the diet for a complete declaration', () => {
    const facts = labelFacts(label);
    expect(facts).toContainEqual({ label: t.label.allergens, value: t.label.noAllergens });
    expect(facts).toContainEqual({ label: t.label.diet, value: t.diets.vegetarian });
  });

  it('says «Allergene nicht geprüft» and no diet for an incomplete declaration', () => {
    const facts = labelFacts({ ...label, incomplete: true, diet: undefined });
    expect(facts).toContainEqual({ label: t.label.allergens, value: 'Allergene nicht geprüft' });
    expect(facts.map((fact) => fact.label)).not.toContain(t.label.diet);
    expect(JSON.stringify(facts)).not.toContain(t.label.noAllergens);
  });

  it('lists the known allergens and says that more are unchecked', () => {
    const facts = labelFacts({ ...label, incomplete: true, diet: undefined, allergens: ['milk'] });
    expect(facts).toContainEqual({
      label: t.label.allergens,
      value: `Milch · ${t.label.partlyChecked}`,
    });
  });
});

describe('lineDeclaration', () => {
  it('says «keine Allergene» only for a complete declaration', () => {
    expect(lineDeclaration(day)).toBe('keine Allergene');
    expect(lineDeclaration({ ...day, declarationIncomplete: true })).toBe(
      'Allergene nicht geprüft',
    );
  });
});

describe('lineWarning', () => {
  it('words the unchecked promise of a line', () => {
    expect(lineWarning({ kind: 'unchecked', allergen: 'gluten' })).toBe(
      'Die Linie verspricht frei von Gluten, die Allergene der Gerichte sind nicht geprüft.',
    );
    expect(lineWarning({ kind: 'unchecked', requiredDiet: 'vegan' })).toContain('vegan');
  });
});
