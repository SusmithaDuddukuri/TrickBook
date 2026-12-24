// TrickBook - Add reading recommendation rules
// Standalone extension module.
// This module is not automatically wired into the application.

const MODULE_NAME = "ReadingRecommendationRules";
const MODULE_VERSION = "1.0.0";

function validateRecord(record) {
    if (!record || typeof record !== "object" || Array.isArray(record)) {
        throw new TypeError("A valid record object is required.");
    }

    return record;
}

function createRecord(data) {
    validateRecord(data);

    return {
        id: data.id || null,
        ...data,
        createdAt: data.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
}

function searchRecords(records, query, fields = []) {
    const normalizedQuery = String(query || "").trim().toLowerCase();

    if (!normalizedQuery) {
        return [...records];
    }

    return records.filter((record) =>
        fields.some((field) =>
            String(record[field] ?? "")
                .toLowerCase()
                .includes(normalizedQuery)
        )
    );
}

function summarizeRecords(records) {
    return {
        total: records.length,
        generatedAt: new Date().toISOString()
    };
}

function exportRecords(records) {
    return JSON.stringify(records, null, 2);
}

export {
    MODULE_NAME,
    MODULE_VERSION,
    validateRecord,
    createRecord,
    searchRecords,
    summarizeRecords,
    exportRecords
};
