// src/models/Constraint.ts

import ConstraintModel from './ConstraintModel';

/**
 * Base class for most constraints.
 * Adds active status and comments.
 */
class Constraint extends ConstraintModel {
    public xmlTag: string;
    public weight: number;

    public active: boolean;
    public comments: string;

    /**
     * Creates an instance of Constraint.
     * @param xmlTag The name of the XML tag for the constraint.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(
        xmlTag: string,
        weight: number = 100,
        active: boolean = true,
        comments: string = "",
        multLine: boolean = true
    ) {
        super(xmlTag, weight, multLine);
        this.xmlTag = xmlTag;
        this.weight = weight;
        this.active = active;
        this.comments = comments;
    }

    /**
     * Generates the XML string for the constraint, including weight, status, and comments.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];
        // Weight is added by ConstraintModel's getXML
        for (const e of extras) {
            xml.push(e);
        }
        xml.push(this.s(ident + 1) + this.wapperXml("Active", this.active));
        xml.push(this.s(ident + 1) + this.wapperXml("Comments", this.comments));
        return super.getXML(xml, ident);
    }
}

export default Constraint;
