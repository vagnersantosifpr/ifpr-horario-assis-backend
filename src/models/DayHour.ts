// src/models/DayHour.ts

/**
 * Represents a specific day and hour combination.
 * Used for time slots in constraints.
 */
class DayHour {
    day: string; // Assuming day name is a string
    hour: string; // Assuming hour name is a string

    /**
     * Creates an instance of DayHour.
     * @param day The name of the day.
     * @param hour The name of the hour.
     */
    constructor(day: string, hour: string) {
        this.day = day;
        this.hour = hour;
    }
}

export default DayHour;
