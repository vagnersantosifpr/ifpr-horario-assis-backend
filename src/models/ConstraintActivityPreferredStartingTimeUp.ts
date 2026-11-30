// src/models/ConstraintActivityPreferredStartingTime.ts

import OneActivity from './OneActivity';
import PreferredStartingTime from './PreferredStartingTime'; // Import the DayHour-based class

/**
 * Represents the ConstraintActivityPreferredStartingTimes constraint in FET (for a single activity).
 * Specifies a list of preferred starting times for a specific activity.
 * Note: The XML tag is 'ConstraintActivityPreferredStartingTimes', but this class applies to one activity.
 */
class ConstraintActivityPreferredStartingTimes extends OneActivity {
    preferredStartingTimes: string; // Array of PreferredStartingTime instances

    /**
     * Creates an instance of ConstraintActivityPreferredStartingTimes for a single activity.
     * @param activityId The ID of the activity.
     * @param preferredStartingTimes An array of PreferredStartingTime instances.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(
        activityId: string,
        preferredStartingTimes: string,
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = "", 
        parametro: boolean,
        parametro2: string
    ) {
        // The XML tag name is "ConstraintActivityPreferredStartingTimes"
        super("ConstraintActivityPreferredStartingTimes", activityId, weightPercentage, active, comments);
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
            //xml.push(time.getXML([],ident + 1));
        }
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default ConstraintActivityPreferredStartingTimes;