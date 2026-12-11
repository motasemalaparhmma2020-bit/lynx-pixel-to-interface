import { Minus, Plus } from "lucide-react";

export function QtyStepper(props: { value: number; onChange: (value: number) => void }) {
  const btn =
    "flex size-8 items-center justify-center rounded-lg border border-border bg-card text-primary active:scale-95";
  return (
    <div className="flex items-center gap-2">
      <button type="button" aria-label="زيادة" className={btn} onClick={() => props.onChange(props.value + 1)}>
        <Plus className="size-4" />
      </button>
      <span className="w-6 text-center text-lg font-bold" dir="ltr">
        {props.value}
      </span>
      <button type="button" aria-label="إنقاص" className={btn} onClick={() => props.onChange(props.value - 1)}>
        <Minus className="size-4" />
      </button>
    </div>
  );
}
