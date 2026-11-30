// src/models/ConstraintStudentsSetMaxDaysPerWeek.ts

import OneStudent from './OneStudent';

/**
 * Represents the ConstraintStudentsSetMaxDaysPerWeek constraint in FET.
 * Limits the maximum number of days per week for a specific students set.
 */
class ConstraintStudentsSetMaxDaysPerWeek extends OneStudent {
    max: number;

    /**
     * Creates an instance of ConstraintStudentsSetMaxDaysPerWeek.
     * @param student The name of the students set.
     * @param max The maximum number of days per week.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(
        student: string,
        max: number,
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = ""
    ) {
        super("ConstraintStudentsSetMaxDaysPerWeek", student, weightPercentage, active, comments); // Note: multLine defaults to true
        this.max = max;
    }

    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];
        xml.push(this.s(ident + 1) + this.wapperXml("Max_Days_Per_Week", this.max));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default ConstraintStudentsSetMaxDaysPerWeek;
