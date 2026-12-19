"use client";

import { useMemo, useState } from "react";
import { Check } from "lucide-react";
import type { Product, SelectedModifier } from "@/types/catalog";
import { defaultModifiers, unitPrice } from "@/services/catalog/pricing";
import { useI18n } from "@/components/i18n/locale-provider";
import { CartQuantityStepper } from "@/components/cart/cart-quantity-stepper";
import { useCart } from "@/stores/cart-store";
import { formatMoney } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const cardClass =
  "rounded-2xl border border-[#E9E0D4]/80 bg-white p-4 shadow-[0_10px_36px_-28px_rgba(62,39,35,0.28)] sm:p-5";

const INLINE_VARIANT_IDS = new Set(["size", "color"]);

function ModifierGroupFields({
  group,
  selected,
  choose,
  compact = false,
}: {
  group: Product["modifierGroups"][number];
  selected: SelectedModifier[];
  choose: (groupId: string, optionId: string, multiple: boolean) => void;
  compact?: boolean;
}) {
  const { t } = useI18n();
  const multi = group.maximum > 1;

  const content = (
    <div className={cn("grid gap-2", compact ? "grid-cols-3 sm:grid-cols-5" : group.options.length > 3 ? "sm:grid-cols-2" : "grid-cols-1")}>
      {group.options.map((option) => {
        const checked = selected.some((item) => item.groupId === group.id && item.optionId === option.id);
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={checked}
            onClick={() => choose(group.id, option.id, multi)}
            className={cn(
              "flex min-h-[2.65rem] w-full items-center justify-center gap-2 rounded-xl border-2 px-3 py-2 text-center text-sm font-medium transition",
              compact && "min-h-[2.35rem] text-xs sm:text-sm",
              checked
                ? "border-accent bg-accent/10 text-foreground shadow-[0_4px_14px_-8px_rgba(223,163,43,0.65)]"
                : "border-transparent bg-[#F4F2EE]/85 text-foreground hover:border-[#E9E0D4]",
            )}
          >
            <span>{option.name}</span>
            {!compact && (
              <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                {option.priceCents ? `+${formatMoney(option.priceCents)}` : t("product.included")}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  if (compact) {
    return (
      <div className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          {group.name}
          {group.required && <span className="text-error"> *</span>}
        </p>
        {content}
      </div>
    );
  }

  return (
    <section className={cardClass}>
      <header className="mb-3 flex items-start justify-between gap-2 border-b border-[#E9E0D4]/60 pb-3">
        <div>
          <h3 className="font-serif text-lg font-semibold text-[#3E2723]">
            {group.name}
            {group.required && <span className="text-error"> *</span>}
          </h3>
          <p className="mt-0.5 text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
            {group.required ? t("product.chooseOne") : t("product.optional")}
          </p>
        </div>
      </header>
      {content}
    </section>
  );
}

export function ProductCustomizer({ product }: { product: Product }) {
  const { t } = useI18n();
  const [selected, setSelected] = useState<SelectedModifier[]>(defaultModifiers(product));
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const addLine = useCart((state) => state.addLine);
  const price = useMemo(() => unitPrice(product, selected), [product, selected]);

  const inlineGroups = product.modifierGroups.filter((group) => INLINE_VARIANT_IDS.has(group.id));
  const extraGroups = product.modifierGroups.filter((group) => !INLINE_VARIANT_IDS.has(group.id));

  function choose(groupId: string, optionId: string, multiple: boolean) {
    setSelected((current) =>
      multiple
        ? current.some((item) => item.groupId === groupId && item.optionId === optionId)
          ? current.filter((item) => !(item.groupId === groupId && item.optionId === optionId))
          : [...current, { groupId, optionId }]
        : [...current.filter((item) => item.groupId !== groupId), { groupId, optionId }],
    );
  }

  function add() {
    addLine({ productId: product.id, modifiers: selected, quantity, instructions: "" });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
  <>
    <div className="mb-6 space-y-4 border-b border-[#E9E0D4]/70 pb-6">
      <div className="space-y-3">
        {product.isSeasonal && (
          <p className="eyebrow text-primary">{t("product.seasonal")}</p>
        )}
        <h1 className="display-title text-[42px] leading-[1.05] md:text-[56px] lg:text-[60px]">{product.name}</h1>
        <p className="text-xl font-semibold tabular-nums text-primary">{formatMoney(product.basePriceCents)}</p>
        <p className="max-w-md text-sm leading-7 text-muted-foreground">{product.description}</p>
        {!product.isAvailable && (
          <p className="rounded-xl border border-error/30 bg-error/5 px-4 py-3 text-sm text-error">{t("product.soldOut")}</p>
        )}
      </div>
      {inlineGroups.length > 0 && (
        <div className="space-y-4 pt-1">
          {inlineGroups.map((group) => (
            <ModifierGroupFields
              key={group.id}
              group={group}
              selected={selected}
              choose={choose}
              compact
            />
          ))}
        </div>
      )}
    </div>

    <div className="space-y-4">
      {extraGroups.map((group) => (
        <ModifierGroupFields key={group.id} group={group} selected={selected} choose={choose} />
      ))}

      <div className="sticky bottom-0 z-10 -mx-4 border-t border-[#E9E0D4]/80 bg-background/95 px-4 py-4 backdrop-blur-md sm:-mx-0 sm:rounded-2xl sm:border sm:px-5 lg:static lg:rounded-2xl lg:bg-[#FAF9F6] lg:shadow-[0_12px_40px_-28px_rgba(62,39,35,0.25)]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <CartQuantityStepper
            quantity={quantity}
            onDecrease={() => setQuantity(Math.max(1, quantity - 1))}
            onIncrease={() => setQuantity(Math.min(99, quantity + 1))}
            decreaseLabel={t("product.decreaseQty")}
            increaseLabel={t("product.increaseQty")}
            className="shrink-0 self-start sm:self-center"
          />
          <Button className="h-12 min-h-12 flex-1 text-[15px]" onClick={add} disabled={!product.isAvailable} variant="accent">
            {added ? (
              <>
                <Check size={16} strokeWidth={2.5} />
                {t("product.addedToBag")}
              </>
            ) : (
              t("product.addToBagTotal", { total: formatMoney(price * quantity) })
            )}
          </Button>
        </div>
      </div>
    </div>
  </>
  );
}