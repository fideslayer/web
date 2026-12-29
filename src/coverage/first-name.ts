/**
 * The first word of a name, for showing an approver. Null when there is no name,
 * or when the value is an email: an email is not a name.
 * @param value
 */
export function firstName(value: string | null | undefined): string | null {
  const word = (value ?? "").trim().split(/\s+/)[0] ?? "";
  return word && !word.includes("@") ? word : null;
}
