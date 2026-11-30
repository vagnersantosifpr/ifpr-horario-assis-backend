"use strict";
// src/models/DayHour.ts
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Represents a specific day and hour combination.
 * Used for time slots in constraints.
 */
class DayHour {
    /**
     * Creates an instance of DayHour.
     * @param day The name of the day.
     * @param hour The name of the hour.
     */
    constructor(day, hour) {
        this.day = day;
        this.hour = hour;
    }
}
exports.default = DayHour;
