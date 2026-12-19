import mark from "@/assets/oyo-ai-mark.png.asset.json";
import { cn } from "@/lib/utils";

export function AiMark({ className }: { className?: string }) {
  return (
    <img
      src={mark.url}
      alt="علامة OYO AI"
      width={512}
      height={512}
      className={cn("size-11 shrink-0 rounded-xl object-cover", className)}
    />
  );
}
