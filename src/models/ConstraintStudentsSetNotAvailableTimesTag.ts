// src/models/ConstraintStudentsSetNotAvailableTimes.ts

import OneStudent from './OneStudent';
import NotAvailableTime from './NotAvailableTime'; // Import the DayHour-based class

/**
 * Represents the ConstraintStudentsSetNotAvailableTimes constraint in FET.
 * Specifies times when a students set is not available.
 */
class ConstraintStudentsSetNotAvailableTimes extends OneStudent {
    notAvailableTimes: NotAvailableTime[]; // Array of NotAvailableTime instances

    /**
     * Creates an instance of ConstraintStudentsSetNotAvailableTimes.
     * @param students The name of the students set.
     * @param notAvailableTimes An array of NotAvailableTime instances.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(
        students: string,
        notAvailableTimes: NotAvailableTime[] = [],
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = ""
    ) {
        // The XML tag name is "ConstraintStudentsSetNotAvailableTimes"
        super("ConstraintStudentsSetNotAvailableTimes", students, weightPercentage, active, comments); // Note: multLine defaults to true
        this.notAvailableTimes = notAvailableTimes;
    }

    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];
        xml.push(this.s(ident + 1) + this.wapperXml("Number_of_Not_Available_Times", this.notAvailableTimes.length));
        for (const time of this.notAvailableTimes) {
            // NotAvailableTime's getXML handles its own indentation (ident+1)
            xml.push(time.getXML([],ident + 1));
        }
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default ConstraintStudentsSetNotAvailableTimes;