// src/models/FetXMLTag.ts

import XMLTag from './XMLTag'; // Assuming XMLTag.ts exists

/**
 * Base class for XML tags commonly found in FET files (like Activity, Constraint tags).
 * Adds Active and Comments properties.
 */
class FetXMLTag extends XMLTag {
    active: boolean;
    comments: string;

    /**
     * Creates an instance of FetXMLTag.
     * @param xmlTag The name of the XML tag.
     * @param active Whether the element is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(
        xmlTag: string,
        active: boolean = true,
        comments: string = "",
        multLine: boolean = true
    ) {
        super(xmlTag, multLine);
        this.active = active;
        this.comments = comments;
    }

    /**
     * Generates the XML string, including Active and Comments tags.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];
        for (const e of extras) {
            xml.push(e);
        }
        // Add Active and Comments tags with indentation relative to the parent tag's content
        xml.push(this.s(ident + 1) + this.wapperXml("Active", this.active));
        xml.push(this.s(ident + 1) + this.wapperXml("Comments", this.comments));
        return super.getXML(xml, ident);
    }
}

export default FetXMLTag;