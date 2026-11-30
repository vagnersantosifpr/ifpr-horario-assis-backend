// src/models/ConstraintStudentsSetMaxGapsPerWeek.ts

import OneStudent from './OneStudent';

/**
 * Represents the ConstraintStudentsSetMaxGapsPerWeek constraint in FET.
 * Limits the maximum number of gaps per week for a students set.
 */
class ConstraintStudentsSetMaxGapsPerWeek extends OneStudent {
    maxGaps: number;

    /**
     * Creates an instance of ConstraintStudentsSetMaxGapsPerWeek.
     * @param student The name of the students set.
     * @param maxGaps The maximum number of gaps.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(
        student: string,
        maxGaps: number,
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = "",
        multLine: boolean = true
    ) {
        super("ConstraintStudentsSetMaxGapsPerWeek", student, weightPercentage, active, comments, multLine);
        this.maxGaps = maxGaps;
    }

    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];
        xml.push(this.s(ident + 1) + this.wapperXml("Max_Gaps", this.maxGaps));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default ConstraintStudentsSetMaxGapsPerWeek;
