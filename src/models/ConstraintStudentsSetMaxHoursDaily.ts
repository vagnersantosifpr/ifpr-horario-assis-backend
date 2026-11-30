// src/models/ConstraintStudentsSetMaxHoursDaily.ts

import OneStudent from './OneStudent';

/**
 * Represents the ConstraintStudentsSetMaxHoursDaily constraint in FET.
 * Limits the maximum number of hours per day for a students set.
 */
class ConstraintStudentsSetMaxHoursDaily extends OneStudent {
    max: number;

    /**
     * Creates an instance of ConstraintStudentsSetMaxHoursDaily.
     * @param student The name of the students set.
     * @param max The maximum number of hours daily.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(
        student: string,
        max: number,
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = "",
        multLine: boolean = true
    ) {
        super("ConstraintStudentsSetMaxHoursDaily", student, weightPercentage, active, comments, multLine);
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
        xml.push(this.s(ident + 1) + this.wapperXml("Maximum_Hours_Daily", this.max));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default ConstraintStudentsSetMaxHoursDaily;