// src/models/ConstraintActivitiesOccupyMaxTimeSlotsFromSelection.ts

import NumberOfActivities from './NumberOfActivities';
import SelectedTimeSlot from './SelectedTimeSlot'; // Import the DayHour-based class

/**
 * Represents the ConstraintActivitiesOccupyMaxTimeSlotsFromSelection constraint in FET.
 * Limits the maximum number of selected time slots that can be occupied by a set of activities.
 */
class ConstraintActivitiesOccupyMaxTimeSlotsFromSelection extends NumberOfActivities {
    selectedTimeSlot: SelectedTimeSlot[]; // Array of SelectedTimeSlot instances
    maxNumberOfOccupiedTimeSlots: number;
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
    constructor(
        activitiesId: string[] = [],
        selectedTimeSlot: SelectedTimeSlot[] = [],
        maxNumberOfOccupiedTimeSlots: number = 0,
        // allowEmptySlots: boolean = false, // Based on Python, but not in XML example
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = "",
        multLine: boolean = true
    ) {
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
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];

        for (const slot of this.selectedTimeSlot) {
            // SelectedTimeSlot's getXML handles its own indentation (ident+1)
            xml.push(slot.getXML([],ident + 1));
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

export default ConstraintActivitiesOccupyMaxTimeSlotsFromSelection;