// src/models/PreferredTimeSlot.ts

import DayHourTag from './DayHourTag'; // Assuming DayHourTag.ts exists

/**
 * Represents a Preferred_Time_Slot XML tag in FET.
 * Used in constraints that specify preferred time slots.
 */
class PreferredTimeSlot extends DayHourTag {
    /**
     * Creates an instance of PreferredTimeSlot.
     * @param day The name of the preferred day.
     * @param hour The name of the preferred hour.
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(day: string, hour: string, multLine: boolean = true) {
        // The XML tag name is "Preferred_Time_Slot"
        super("Preferred_Time_Slot", day, hour, "Preferred_Day", "Preferred_Hour", multLine);
    }

    // getXML method is inherited from DayHourTag
}

export default PreferredTimeSlot;