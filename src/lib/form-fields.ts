export const FIELD_KEYS = ["name", "phone", "pickup", "destination", "date", "property", "lorry", "helpers", "notes"] as const;
export type FieldKey = (typeof FIELD_KEYS)[number];
export type FieldCfg = { enabled: boolean; required: boolean };
export type FormCfg = Record<FieldKey, FieldCfg>;
export const LOCKED: FieldKey[] = ["name", "phone"]; // contact details are always collected and required
export const DEFAULT_FORM_CFG: FormCfg = {
  name: { enabled: true, required: true }, phone: { enabled: true, required: true }, pickup: { enabled: true, required: true },
  destination: { enabled: true, required: true }, date: { enabled: true, required: true }, property: { enabled: true, required: true },
  lorry: { enabled: true, required: true }, helpers: { enabled: true, required: true }, notes: { enabled: true, required: false },
};
/** Merge a stored config over the defaults; name/phone can never be disabled or optional. */
export function mergeCfg(c?: Partial<Record<FieldKey, Partial<FieldCfg>>> | null): FormCfg {
  const out = {} as FormCfg;
  for (const k of FIELD_KEYS) {
    const v = { ...DEFAULT_FORM_CFG[k], ...(c?.[k] ?? {}) };
    out[k] = LOCKED.includes(k) ? { enabled: true, required: true } : { enabled: !!v.enabled, required: !!v.enabled && !!v.required };
  }
  return out;
}
