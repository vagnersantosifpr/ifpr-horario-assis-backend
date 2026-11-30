// src/models/ConstraintStudentsSetMinHoursDaily.ts

import OneStudent from './OneStudent';

/**
 * Represents the ConstraintStudentsSetMinHoursDaily constraint in FET.
 * Ensures a minimum number of hours per day for a students set.
 */
class ConstraintStudentsSetMinHoursDaily extends OneStudent {
    minimumHoursDaily: number;
    allowEmptyDays: boolean;

    /**
     * Creates an instance of ConstraintStudentsSetMinHoursDaily.
     * @param student The name of the students set.
     * @param minimumHoursDaily The minimum number of hours daily.
     * @param allowEmptyDays Whether empty days are allowed (defaults to true).
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(
        student: string,
        minimumHoursDaily: number,
        allowEmptyDays: boolean = true,
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = "",
        multLine: boolean = true
    ) {
        super("ConstraintStudentsSetMinHoursDaily", student, weightPercentage, active, comments, multLine);
        this.minimumHoursDaily = minimumHoursDaily;
        this.allowEmptyDays = allowEmptyDays;
    }

    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];
        xml.push(this.s(ident + 1) + this.wapperXml("Minimum_Hours_Daily", this.minimumHoursDaily));
        xml.push(this.s(ident + 1) + this.wapperXml("Allow_Empty_Days", this.allowEmptyDays));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default ConstraintStudentsSetMinHoursDaily;
