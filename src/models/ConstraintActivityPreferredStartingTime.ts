// src/models/ConstraintActivityPreferredStartingTime.ts

import OneActivity from './OneActivity';
import PreferredStartingTime from './PreferredStartingTime'; // Import the DayHour-based class

/**
 * Represents the ConstraintActivityPreferredStartingTime constraint in FET.
 * Specifies a list of preferred starting times for a single activity.
 * Note: Based on the Python code, this singular constraint name actually
 * expects and stores a list of PreferredStartingTime objects.
 */
class ConstraintActivityPreferredStartingTime extends OneActivity {
    preferredStartingTimes: PreferredStartingTime[]; // This should be a list

    // The 'permanentlyLocked' property was in the previous TS version,
    // but it's not a direct property of this constraint in the Python models.py __init__.
    // It seems to be a property of the PreferredStartingTime *object* itself in standard FET XML,
    // but your Python models.py doesn't include it in the PreferredStartingTime class.
    // Let's omit it from this constraint class for now, matching the Python model structure.
    // If 'Permanently_Locked' appears directly under the constraint tag in your XML,
    // we might need to revisit this. Assuming it's not based on the Python model.

    /**
     * Creates an instance of ConstraintActivityPreferredStartingTime.
     * @param activityId The ID of the activity.
     * @param preferredStartingTimes An array of PreferredStartingTime instances.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(
        activityId: string,
        preferredStartingTimes: PreferredStartingTime[], // Expect a list here
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = ""
        // multLine defaults to true in OneActivity constructor
    ) {
        // The XML tag name is "ConstraintActivityPreferredStartingTime"
        super("ConstraintActivityPreferredStartingTime", activityId, weightPercentage, active, comments);
        this.preferredStartingTimes = preferredStartingTimes;
    }
    

    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];
        xml.push(this.s(ident + 1) + this.wapperXml("Number_of_Preferred_Starting_Times", this.preferredStartingTimes.length));
        for (const time of this.preferredStartingTimes) {
            // PreferredStartingTime's getXML handles its own indentation (ident+1)
            xml.push(time.getXML([], ident + 1));
        }
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default ConstraintActivityPreferredStartingTime;