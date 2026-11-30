// src/models/ConstraintBasicCompulsoryTime.ts

import TimeConstraint from './TimeConstraint';

/**
 * Represents the ConstraintBasicCompulsoryTime constraint in FET.
 * Forces all activities to be placed.
 */
class ConstraintBasicCompulsoryTime extends TimeConstraint {
    /**
     * Creates an instance of ConstraintBasicCompulsoryTime.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = ""
    ) {
        // The XML tag name is the class name itself
        super("ConstraintBasicCompulsoryTime", weightPercentage, active, comments);
    }

    /**
     * Generates the XML string for the constraint.
     * Inherits most of the structure from TimeConstraint.
     * @param extras Additional XML content strings (not typically used for this constraint).
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        // This constraint has no specific properties beyond the base ones
        return super.getXML(extras, ident);
    }
}

export default ConstraintBasicCompulsoryTime;
