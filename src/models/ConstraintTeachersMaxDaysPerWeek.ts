// src/models/ConstraintTeachersMaxDaysPerWeek.ts

import TimeConstraint from './TimeConstraint';

/**
 * Represents the ConstraintTeachersMaxDaysPerWeek constraint in FET.
 * Limits the maximum number of working days per week for all teachers.
 */
class ConstraintTeachersMaxDaysPerWeek extends TimeConstraint {
    max: number;

    /**
     * Creates an instance of ConstraintTeachersMaxDaysPerWeek.
     * @param max The maximum number of working days per week.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(
        max: number,
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = ""
    ) {
        super("ConstraintTeachersMaxDaysPerWeek", weightPercentage, active, comments);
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

export default ConstraintTeachersMaxDaysPerWeek;