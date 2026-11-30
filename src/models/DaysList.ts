// src/models/DaysList.ts

import Day from './Day'; // Import the Day entity class

/**
 * Represents a list of days.
 * Corresponds to DaysList in Python.
 */
class DaysList {
    days: Day[];
    numberOfDays: number;

    /**
     * Creates an instance of DaysList.
     * @param days An array of Day instances.
     */
    constructor(days: Day[]) {
        this.days = days;
        this.numberOfDays = days.length;
    }

    // No specific utility methods were defined directly in the Python DaysList class,
    // but methods that operate on days might be in LoadData or other places.
    // We can add sorting or filtering methods here later if needed.
}

export default DaysList;