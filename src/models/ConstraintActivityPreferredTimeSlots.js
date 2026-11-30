"use strict";
// src/models/ConstraintActivityPreferredTimeSlots.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const OneActivity_1 = __importDefault(require("./OneActivity"));
/**
 * Represents the ConstraintActivityPreferredTimeSlots constraint in FET.
 * Specifies a list of preferred time slots for a single activity.
 */
class ConstraintActivityPreferredTimeSlots extends OneActivity_1.default {
    /**
     * Creates an instance of ConstraintActivityPreferredTimeSlots.
     * @param activityId The ID of the activity.
     * @param preferredTimeSlots An array of PreferredTimeSlot instances.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(activityId, preferredTimeSlots, weightPercentage = 100, active = true, comments = "") {
        super("ConstraintActivityPreferredTimeSlots", activityId, weightPercentage, active, comments);
        this.preferredTimeSlots = preferredTimeSlots;
    }
    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras = [], ident = 0) {
        const xml = [];
        xml.push(this.s(ident + 1) + this.wapperXml("Number_of_Preferred_Time_Slots", this.preferredTimeSlots.length));
        for (const slot of this.preferredTimeSlots) {
            // PreferredTimeSlot's getXML handles its own indentation (ident+1)
            xml.push(slot.getXML([], ident + 1));
        }
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}
exports.default = ConstraintActivityPreferredTimeSlots;
