"use strict";
// src/models/NotAvailableTime.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const DayHourTag_1 = __importDefault(require("./DayHourTag")); // Assuming DayHourTag.ts exists
/**
 * Represents a Not_Available_Time XML tag in FET.
 * Used in constraints that specify times when activities cannot be scheduled.
 */
class NotAvailableTime extends DayHourTag_1.default {
    /**
     * Creates an instance of NotAvailableTime.
     * @param day The name of the not available day.
     * @param hour The name of the not available hour.
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(day, hour, multLine = true) {
        // The XML tag name is "Not_Available_Time"
        super("Not_Available_Time", day, hour, "Day", "Hour", multLine);
    }
}
exports.default = NotAvailableTime;
