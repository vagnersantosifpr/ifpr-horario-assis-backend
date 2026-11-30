"use strict";
// src/models/ConstraintActivitiesOccupyMinTimeSlotsFromSelection.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const NumberOfActivities_1 = __importDefault(require("./NumberOfActivities"));
/**
 * Represents the ConstraintActivitiesOccupyMinTimeSlotsFromSelection constraint in FET.
 * Ensures a minimum number of selected time slots are occupied by a set of activities.
 */
class ConstraintActivitiesOccupyMinTimeSlotsFromSelection extends NumberOfActivities_1.default {
    /**
     * Creates an instance of ConstraintActivitiesOccupyMinTimeSlotsFromSelection.
     * @param activitiesId An array of activity IDs.
     * @param selectedTimeSlot An array of SelectedTimeSlot instances.
     * @param minNumberOccupiedTimeSlots The minimum number of selected time slots that must be occupied (defaults to 0).
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(activitiesId = [], selectedTimeSlot = [], minNumberOccupiedTimeSlots = 0, weightPercentage = 100, active = true, comments = "", multLine = true) {
        super("ConstraintActivitiesOccupyMinTimeSlotsFromSelection", activitiesId, weightPercentage, active, comments, multLine);
        this.selectedTimeSlot = selectedTimeSlot;
        this.minNumberOccupiedTimeSlots = minNumberOccupiedTimeSlots;
    }
    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras = [], ident = 0) {
        const xml = [];
        for (const slot of this.selectedTimeSlot) {
            // SelectedTimeSlot's getXML handles its own indentation (ident+1)
            xml.push(slot.getXML([], ident + 1));
        }
        xml.push(this.s(ident + 1) + this.wapperXml("Number_of_Selected_Time_Slots", this.selectedTimeSlot.length));
        xml.push(this.s(ident + 1) + this.wapperXml("Min_Number_of_Occupied_Time_Slots", this.minNumberOccupiedTimeSlots));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}
exports.default = ConstraintActivitiesOccupyMinTimeSlotsFromSelection;
