"use strict";
// src/models/SelectedTimeSlot.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const DayHourTag_1 = __importDefault(require("./DayHourTag")); // Assuming DayHourTag.ts exists
/**
 * Represents a Selected_Time_Slot XML tag in FET.
 * Used in constraints that involve selecting specific time slots.
 */
class SelectedTimeSlot extends DayHourTag_1.default {
    /**
     * Creates an instance of SelectedTimeSlot.
     * @param day The name of the selected day.
     * @param hour The name of the selected hour.
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(day, hour, multLine = true) {
        // The XML tag name is "Selected_Time_Slot"
        super("Selected_Time_Slot", day, hour, "Selected_Day", "Selected_Hour", multLine);
    }
}
exports.default = SelectedTimeSlot;
