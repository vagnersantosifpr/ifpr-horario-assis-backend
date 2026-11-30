"use strict";
// src/models/ConstraintActivitiesOccupyMaxTimeSlotsFromSelection.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const NumberOfActivities_1 = __importDefault(require("./NumberOfActivities"));
/**
 * Represents the ConstraintActivitiesOccupyMaxTimeSlotsFromSelection constraint in FET.
 * Limits the maximum number of selected time slots that can be occupied by a set of activities.
 */
class ConstraintActivitiesOccupyMaxTimeSlotsFromSelection extends NumberOfActivities_1.default {
    // allowEmptySlots: boolean; // Based on Python, but not in XML example in models.py
    /**
     * Creates an instance of ConstraintActivitiesOccupyMaxTimeSlotsFromSelection.
     * @param activitiesId An array of activity IDs.
     * @param selectedTimeSlot An array of SelectedTimeSlot instances.
     * @param maxNumberOfOccupiedTimeSlots The maximum number of selected time slots that can be occupied (defaults to 0).
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(activitiesId = [], selectedTimeSlot = [], maxNumberOfOccupiedTimeSlots = 0, 
    // allowEmptySlots: boolean = false, // Based on Python, but not in XML example
    weightPercentage = 100, active = true, comments = "", multLine = true) {
        super("ConstraintActivitiesOccupyMaxTimeSlotsFromSelection", activitiesId, weightPercentage, active, comments, multLine);
        this.selectedTimeSlot = selectedTimeSlot;
        this.maxNumberOfOccupiedTimeSlots = maxNumberOfOccupiedTimeSlots;
        // this.allowEmptySlots = allowEmptySlots; // Based on Python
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
        xml.push(this.s(ident + 1) + this.wapperXml("Max_Number_of_Occupied_Time_Slots", this.maxNumberOfOccupiedTimeSlots));
        // if (this.allowEmptySlots !== undefined) { // Include if property exists
        //     xml.push(this.s(ident + 1) + this.wapperXml("Allow_Empty_Slots", this.allowEmptySlots));
        // }
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}
exports.default = ConstraintActivitiesOccupyMaxTimeSlotsFromSelection;
