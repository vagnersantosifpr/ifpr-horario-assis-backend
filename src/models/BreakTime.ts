// src/models/BreakTime.ts

import DayHourTag from './DayHourTag'; // Assuming DayHourTag.ts exists

/**
 * Represents a Break_Time XML tag in FET.
 * Used to define break times.
 */
class BreakTime extends DayHourTag {
    /**
     * Creates an instance of BreakTime.
     * @param day The name of the break day.
     * @param hour The name of the break hour.
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(day: string, hour: string, multLine: boolean = true) {
        // The XML tag name is "Break_Time"
        super("Break_Time", day, hour, "Day", "Hour", multLine);
    }

    // getXML method is inherited from DayHourTag
}

export default BreakTime;