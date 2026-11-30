// src/models/ConstraintStudentsSetIntervalMaxDaysPerWeek.ts

import OneStudent from './OneStudent';

/**
 * Represents the ConstraintStudentsSetIntervalMaxDaysPerWeek constraint in FET.
 * Limits the maximum number of days per week a students set can have activities within a specific time interval.
 */
class ConstraintStudentsSetIntervalMaxDaysPerWeek extends OneStudent {
    intervalStartHour: string;
    intervalEndHour: string;
    maxDaysPerWeek: number;

    /**
     * Creates an instance of ConstraintStudentsSetIntervalMaxDaysPerWeek.
     * @param student The name of the students set.
     * @param intervalStartHour The starting hour of the interval (as string).
     * @param intervalEndHour The ending hour of the interval (as string).
     * @param maxDaysPerWeek The maximum number of days per week within the interval.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(
        student: string,
        intervalStartHour: string,
        intervalEndHour: string,
        maxDaysPerWeek: number,
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = "",
        multLine: boolean = true
    ) {
        super("ConstraintStudentsSetIntervalMaxDaysPerWeek", student, weightPercentage, active, comments, multLine);
        this.intervalStartHour = intervalStartHour;
        this.intervalEndHour = intervalEndHour;
        this.maxDaysPerWeek = maxDaysPerWeek;
    }

    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];
        xml.push(this.s(ident + 1) + this.wapperXml("Interval_Start_Hour", this.intervalStartHour));
        xml.push(this.s(ident + 1) + this.wapperXml("Interval_End_Hour", this.intervalEndHour));
        xml.push(this.s(ident + 1) + this.wapperXml("Max_Days_Per_Week", this.maxDaysPerWeek));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default ConstraintStudentsSetIntervalMaxDaysPerWeek;
