// src/models/ConstraintActivityPreferredTimeSlots.ts

import OneActivity from './OneActivity';
import PreferredTimeSlot from './PreferredTimeSlot'; // Import the DayHour-based class

/**
 * Represents the ConstraintActivityPreferredTimeSlots constraint in FET.
 * Specifies a list of preferred time slots for a single activity.
 */
class ConstraintActivityPreferredTimeSlots extends OneActivity {
    preferredTimeSlots: PreferredTimeSlot[]; // Array of PreferredTimeSlot instances

    /**
     * Creates an instance of ConstraintActivityPreferredTimeSlots.
     * @param activityId The ID of the activity.
     * @param preferredTimeSlots An array of PreferredTimeSlot instances.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(
        activityId: string,
        preferredTimeSlots: PreferredTimeSlot[],
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = ""
    ) {
        super("ConstraintActivityPreferredTimeSlots", activityId, weightPercentage, active, comments);
        this.preferredTimeSlots = preferredTimeSlots;
    }

    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];
        xml.push(this.s(ident + 1) + this.wapperXml("Number_of_Preferred_Time_Slots", this.preferredTimeSlots.length));
        for (const slot of this.preferredTimeSlots) {
            // PreferredTimeSlot's getXML handles its own indentation (ident+1)
            xml.push(slot.getXML([],ident + 1));
        }
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default ConstraintActivityPreferredTimeSlots;