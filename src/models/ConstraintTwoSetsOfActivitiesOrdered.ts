// src/models/ConstraintTwoSetsOfActivitiesOrdered.ts

import TimeConstraint from './TimeConstraint';

/**
 * Represents the ConstraintTwoSetsOfActivitiesOrdered constraint in FET.
 * Ensures that all activities from the first set occur before all activities from the second set.
 */
class ConstraintTwoSetsOfActivitiesOrdered extends TimeConstraint {
    firstActivitiesIdsSet: string[]; // Array of activity IDs for the first set
    secondActivitiesIdsSet: string[]; // Array of activity IDs for the second set

    /**
     * Creates an instance of ConstraintTwoSetsOfActivitiesOrdered.
     * @param firstActivitiesIdsSet An array of activity IDs for the first set.
     * @param secondActivitiesIdsSet An array of activity IDs for the second set.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(
        firstActivitiesIdsSet: string[] = [],
        secondActivitiesIdsSet: string[] = [],
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = "",
        multLine: boolean = true
    ) {
        super("ConstraintTwoSetsOfActivitiesOrdered", weightPercentage, active, comments, multLine);
        this.firstActivitiesIdsSet = firstActivitiesIdsSet;
        this.secondActivitiesIdsSet = secondActivitiesIdsSet;
    }

    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];

        // Helper to generate the XML for a set of activity IDs
        const activitiesIdsSetXML = (ids: string[], prefix: string, currentIdent: number): string[] => {
            const setXml: string[] = [];
            const tag = `${prefix}_Activities_Ids_Set`;
            setXml.push(this.s(currentIdent + 1) + `<${tag}>`);
            setXml.push(this.s(currentIdent + 2) + this.wapperXml("Number_of_Activities", ids.length));
            for (const id of ids) {
                setXml.push(this.s(currentIdent + 2) + this.wapperXml("Activity_Id", id));
            }
            setXml.push(this.s(currentIdent + 1) + `</${tag}>`);
            return setXml;
        };

        xml.push(...activitiesIdsSetXML(this.firstActivitiesIdsSet, "First", ident));
        xml.push(...activitiesIdsSetXML(this.secondActivitiesIdsSet, "Second", ident));

        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default ConstraintTwoSetsOfActivitiesOrdered;
