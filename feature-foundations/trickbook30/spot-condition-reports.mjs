export const feature = Object.freeze({
  key: "spot-condition-reports",
  title: "Add spot condition reports",
  description: "Track surface conditions, obstacles, closures, and other skate spot observations.",
  requiredFields: ["id"]
});

export function validateRecord(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return ["A record object is required."];
  }

  const errors = [];

  for (const field of feature.requiredFields) {
    if (
      input[field] === undefined ||
      input[field] === null ||
      String(input[field]).trim() === ""
    ) {
      errors.push(${field} is required.);
    }
  }

  return errors;
}

export function createRecord(input, now = new Date().toISOString()) {
  const errors = validateRecord(input);

  if (errors.length > 0) {
    throw new TypeError(errors.join(" "));
  }

  return Object.freeze({
    ...input,
    featureKey: feature.key,
    createdAt: input.createdAt ?? now,
    updatedAt: now
  });
}

export function summarizeRecords(records = []) {
  const items = Array.isArray(records) ? records : [];

  const timestamps = items
    .map((item) => item?.updatedAt ?? item?.createdAt)
    .filter((value) => typeof value === "string")
    .sort();

  return {
    featureKey: feature.key,
    totalRecords: items.length,
    latestActivityAt: timestamps.length > 0
      ? timestamps[timestamps.length - 1]
      : null
  };
}