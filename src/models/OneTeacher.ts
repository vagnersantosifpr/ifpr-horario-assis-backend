// src/models/OneTeacher.ts

import TimeConstraint from './TimeConstraint';

/**
 * Base class for time constraints that apply to a single teacher.
 * Adds the teacherName property.
 */
class OneTeacher extends TimeConstraint {
    teacherName: string;

    /**
     * Creates an instance of OneTeacher.
     * @param xmlTag The name of the XML tag.
     * @param teacherName The name of the teacher.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(
        xmlTag: string,
        teacherName: string,
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = "",
        multLine: boolean = true
    ) {
        super(xmlTag, weightPercentage, active, comments, multLine);
        this.teacherName = teacherName;
    }

    /**
     * Generates the XML string, including the teacher name.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];
        xml.push(this.s(ident + 1) + this.wapperXml("Teacher_Name", this.teacherName));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default OneTeacher;
