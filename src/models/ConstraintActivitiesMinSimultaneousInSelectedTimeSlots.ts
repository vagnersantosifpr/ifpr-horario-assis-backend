// src/models/ConstraintActivitiesMinSimultaneousInSelectedTimeSlots.ts

import NumberOfActivities from './NumberOfActivities';
import SelectedTimeSlot from './SelectedTimeSlot'; // Import the DayHour-based class

/**
 * Represents the ConstraintActivitiesMinSimultaneousInSelectedTimeSlots constraint in FET.
 * Ensures a minimum number of activities from a set are simultaneous in selected time slots.
 */
class ConstraintActivitiesMinSimultaneousInSelectedTimeSlots extends NumberOfActivities {
    selectedTimeSlot: SelectedTimeSlot[]; // Array of SelectedTimeSlot instances
    minNumberOfSimultaneousActivities: number;
    allowEmptySlots: boolean;

    /**
     * Creates an instance of ConstraintActivitiesMinSimultaneousInSelectedTimeSlots.
     * @param activitiesId An array of activity IDs.
     * @param selectedTimeSlot An array of SelectedTimeSlot instances.
     * @param minNumberOfSimultaneousActivities The minimum number of simultaneous activities (defaults to 1).
     * @param allowEmptySlots Whether empty slots are allowed (defaults to false).
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(
        activitiesId: string[] = [],
        selectedTimeSlot: SelectedTimeSlot[] = [],
        minNumberOfSimultaneousActivities: number = 1,
        allowEmptySlots: boolean = false,
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = "",
        multLine: boolean = true
    ) {
        super("ConstraintActivitiesMinSimultaneousInSelectedTimeSlots", activitiesId, weightPercentage, active, comments, multLine);
        this.selectedTimeSlot = selectedTimeSlot;
        this.minNumberOfSimultaneousActivities = minNumberOfSimultaneousActivities;
        this.allowEmptySlots = allowEmptySlots;
    }

    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];

        for (const slot of this.selectedTimeSlot) {
            // SelectedTimeSlot's getXML handles its own indentation (ident+1)
            xml.push(slot.getXML([],ident + 1));
        }

        xml.push(this.s(ident + 1) + this.wapperXml("Number_of_Selected_Time_Slots", this.selectedTimeSlot.length));
        xml.push(this.s(ident + 1) + this.wapperXml("Min_Number_of_Simultaneous_Activities", this.minNumberOfSimultaneousActivities));
        xml.push(this.s(ident + 1) + this.wapperXml("Allow_Empty_Slots", this.allowEmptySlots));

        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default ConstraintActivitiesMinSimultaneousInSelectedTimeSlots;
