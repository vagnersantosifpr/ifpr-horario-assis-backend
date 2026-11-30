// src/models/SelectedTimeSlot.ts

import DayHourTag from './DayHourTag'; // Assuming DayHourTag.ts exists

/**
 * Represents a Selected_Time_Slot XML tag in FET.
 * Used in constraints that involve selecting specific time slots.
 */
class SelectedTimeSlot extends DayHourTag {
    /**
     * Creates an instance of SelectedTimeSlot.
     * @param day The name of the selected day.
     * @param hour The name of the selected hour.
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(day: string, hour: string, multLine: boolean = true) {
        // The XML tag name is "Selected_Time_Slot"
        super("Selected_Time_Slot", day, hour, "Selected_Day", "Selected_Hour", multLine);
    }

    // getXML method is inherited from DayHourTag
}

export default SelectedTimeSlot;