"use strict";
// src/models/DaysList.ts
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Represents a list of days.
 * Corresponds to DaysList in Python.
 */
class DaysList {
    /**
     * Creates an instance of DaysList.
     * @param days An array of Day instances.
     */
    constructor(days) {
        this.days = days;
        this.numberOfDays = days.length;
    }
}
exports.default = DaysList;
