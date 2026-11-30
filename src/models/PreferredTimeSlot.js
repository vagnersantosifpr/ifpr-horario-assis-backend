"use strict";
// src/models/PreferredTimeSlot.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const DayHourTag_1 = __importDefault(require("./DayHourTag")); // Assuming DayHourTag.ts exists
/**
 * Represents a Preferred_Time_Slot XML tag in FET.
 * Used in constraints that specify preferred time slots.
 */
class PreferredTimeSlot extends DayHourTag_1.default {
    /**
     * Creates an instance of PreferredTimeSlot.
     * @param day The name of the preferred day.
     * @param hour The name of the preferred hour.
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(day, hour, multLine = true) {
        // The XML tag name is "Preferred_Time_Slot"
        super("Preferred_Time_Slot", day, hour, "Preferred_Day", "Preferred_Hour", multLine);
    }
}
exports.default = PreferredTimeSlot;
