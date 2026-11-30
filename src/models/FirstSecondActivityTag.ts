// src/models/FirstSecondActivityTag.ts

import TimeConstraint from './TimeConstraint';

/**
 * Base class for time constraints that involve two activity tags.
 * Adds firstActivityTag and secondActivityTag properties.
 */
class FirstSecondActivityTag extends TimeConstraint {
    firstActivityTag: string;
    secondActivityTag: string;

    /**
     * Creates an instance of FirstSecondActivityTag.
     * @param xmlTag The name of the XML tag.
     * @param firstActivityTag The name of the first activity tag.
     * @param secondActivityTag The name of the second activity tag.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(
        xmlTag: string,
        firstActivityTag: string,
        secondActivityTag: string,
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = "",
        multLine: boolean = true
    ) {
        super(xmlTag, weightPercentage, active, comments, multLine);
        this.firstActivityTag = firstActivityTag;
        this.secondActivityTag = secondActivityTag;
    }

    /**
     * Generates the XML string, including the two activity tags.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];
        xml.push(this.s(ident + 1) + this.wapperXml("First_Activity_Tag", this.firstActivityTag));
        xml.push(this.s(ident + 1) + this.wapperXml("Second_Activity_Tag", this.secondActivityTag));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default FirstSecondActivityTag;
