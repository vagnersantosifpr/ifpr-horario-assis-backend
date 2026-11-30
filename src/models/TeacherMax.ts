// src/models/TeacherMax.ts

import TimeConstraint from './TimeConstraint';

/**
 * Base class for time constraints that limit a maximum value for a teacher.
 * Adds teacher, max, and customizable tag names for these properties.
 */
class TeacherMax extends TimeConstraint {
    teacher: string;
    max: number;
    teacherTag: string;
    maxTag: string;

    /**
     * Creates an instance of TeacherMax.
     * @param xmlTag The name of the XML tag.
     * @param teacher The name of the teacher.
     * @param max The maximum value.
     * @param teacherTag The XML tag name for the teacher property (defaults to "Teacher_Name").
     * @param maxTag The XML tag name for the max property (defaults to "Max").
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(
        xmlTag: string,
        teacher: string,
        max: number,
        teacherTag: string = "Teacher_Name",
        maxTag: string = "Max",
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = "",
        multLine: boolean = true
    ) {
        super(xmlTag, weightPercentage, active, comments, multLine);
        this.teacher = teacher;
        this.max = max;
        this.teacherTag = teacherTag;
        this.maxTag = maxTag;
    }

    /**
     * Generates the XML string, including the teacher and max values with custom tags.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];
        xml.push(this.s(ident + 1) + this.wapperXml(this.teacherTag, this.teacher));
        xml.push(this.s(ident + 1) + this.wapperXml(this.maxTag, this.max));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default TeacherMax;
