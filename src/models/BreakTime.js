"use strict";
// src/models/BreakTime.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const DayHourTag_1 = __importDefault(require("./DayHourTag")); // Assuming DayHourTag.ts exists
/**
 * Represents a Break_Time XML tag in FET.
 * Used to define break times.
 */
class BreakTime extends DayHourTag_1.default {
    /**
     * Creates an instance of BreakTime.
     * @param day The name of the break day.
     * @param hour The name of the break hour.
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(day, hour, multLine = true) {
        // The XML tag name is "Break_Time"
        super("Break_Time", day, hour, "Day", "Hour", multLine);
    }
}
exports.default = BreakTime;
