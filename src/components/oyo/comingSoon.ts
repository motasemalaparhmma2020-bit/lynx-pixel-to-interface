import { toast } from "sonner";

/** For entries whose screen arrives in a later batch. */
export function comingSoon(label: string) {
  toast.info(`«${label}» ضمن دفعة قادمة من الواجهات`);
}
