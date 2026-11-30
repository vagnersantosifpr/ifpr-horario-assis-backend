// src/models/NotAvailableTime.ts

import DayHourTag from './DayHourTag'; // Assuming DayHourTag.ts exists

/**
 * Represents a Not_Available_Time XML tag in FET.
 * Used in constraints that specify times when activities cannot be scheduled.
 */
class NotAvailableTime extends DayHourTag {
    /**
     * Creates an instance of NotAvailableTime.
     * @param day The name of the not available day.
     * @param hour The name of the not available hour.
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(day: string, hour: string, multLine: boolean = true) {
        // The XML tag name is "Not_Available_Time"
        super("Not_Available_Time", day, hour, "Day", "Hour", multLine);
    }

    // getXML method is inherited from DayHourTag
}

export default NotAvailableTime;