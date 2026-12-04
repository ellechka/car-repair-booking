// Trim whitespace from selected fields and convert their values to strings.
// Missing or null values are replaced with empty strings.
export const trimFields = (obj, fields) =>
  Object.fromEntries(fields.map((f) => [f, String(obj[f] ?? '').trim()]));

// Check whether all selected fields have the same values in both objects.
// Whitespace is ignored when comparing the values.
export const isUnchanged = (a, b, fields) =>
  fields.every((f) => String(a[f] ?? '').trim() === String(b[f] ?? '').trim());
