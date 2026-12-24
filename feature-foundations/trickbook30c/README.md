# Add reading list priorities

## Purpose

Assigns priority levels and target dates to saved books.

## Module

```javascript
import {
    createRecord,
    searchRecords,
    summarizeRecords
} from "./reading-list-priorities.js";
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
