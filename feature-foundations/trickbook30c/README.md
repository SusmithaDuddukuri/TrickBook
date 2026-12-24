# Add bookmark collections

## Purpose

Organizes saved pages and passages into named collections.

## Module

```javascript
import {
    createRecord,
    searchRecords,
    summarizeRecords
} from "./bookmark-collections.js";
```

## Available operations

- Validate an input record.
- Create a normalized record with timestamps.
- Search records using selected fields.
- Generate a basic record summary.
- Export records as JSON.

## Integration

This is a standalone extension foundation. Application integration,
persistence, authentication and UI wiring are not included in this module.
