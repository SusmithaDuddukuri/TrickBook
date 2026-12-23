const definition = Object.freeze({
  id: "protective-gear-inspections",
  title: "Protective gear inspections",
  category: "skatepark-community"
});

export function validate(input = {}) {
  const errors = [];

  if (!input || typeof input !== "object" || Array.isArray(input)) {
    errors.push("Input must be an object.");
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

export function createRecord(input = {}) {
  const result = validate(input);

  if (!result.valid) {
    throw new Error(result.errors.join(" "));
  }

  return {
    ...input,
    featureId: definition.id,
    createdAt: new Date().toISOString()
  };
}

export default definition;