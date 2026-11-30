// src/models/ConstraintActivitiesOccupyMinTimeSlotsFromSelection.ts

import NumberOfActivities from './NumberOfActivities';
import SelectedTimeSlot from './SelectedTimeSlot'; // Import the DayHour-based class

/**
 * Represents the ConstraintActivitiesOccupyMinTimeSlotsFromSelection constraint in FET.
 * Ensures a minimum number of selected time slots are occupied by a set of activities.
 */
class ConstraintActivitiesOccupyMinTimeSlotsFromSelection extends NumberOfActivities {
    selectedTimeSlot: SelectedTimeSlot[]; // Array of SelectedTimeSlot instances
    minNumberOccupiedTimeSlots: number;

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
    constructor(
        activitiesId: string[] = [],
        selectedTimeSlot: SelectedTimeSlot[] = [],
        minNumberOccupiedTimeSlots: number = 0,
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = "",
        multLine: boolean = true
    ) {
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
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];

        for (const slot of this.selectedTimeSlot) {
            // SelectedTimeSlot's getXML handles its own indentation (ident+1)
            xml.push(slot.getXML([],ident + 1));
        }

        xml.push(this.s(ident + 1) + this.wapperXml("Number_of_Selected_Time_Slots", this.selectedTimeSlot.length));
        xml.push(this.s(ident + 1) + this.wapperXml("Min_Number_of_Occupied_Time_Slots", this.minNumberOccupiedTimeSlots));

        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default ConstraintActivitiesOccupyMinTimeSlotsFromSelection;
