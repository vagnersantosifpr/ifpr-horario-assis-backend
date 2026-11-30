// src/models/ConstraintModel.ts

import XMLTag from './XMLTag';

/**
 * Base class for all constraint models.
 * Adds a weight percentage property.
 */
class ConstraintModel extends XMLTag {
    weightPercentage: number;

    /**
     * Creates an instance of ConstraintModel.
     * @param xmlTag The name of the XML tag for the constraint.
     * @param weightPercentage The weight percentage of the constraint (defaults to 100).
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(xmlTag: string, weightPercentage: number = 100, multLine: boolean = true) {
        super(xmlTag, multLine);
        this.weightPercentage = weightPercentage;
    }

    /**
     * Generates the XML string for the constraint model, including weight.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];
        xml.push(this.s(ident + 1) + this.wapperXml("Weight_Percentage", this.weightPercentage));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default ConstraintModel;
