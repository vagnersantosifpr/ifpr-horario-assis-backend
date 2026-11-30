// src/models/TimeConstraint.ts

import Constraint from './Constraint';

/**
 * Base class for time-related constraints.
 * Currently just inherits from Constraint, but serves as a semantic marker.
 */
class TimeConstraint extends Constraint {
    /**
     * Creates an instance of TimeConstraint.
     * @param xmlTag The name of the XML tag.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(
        xmlTag: string,
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = "",
        multLine: boolean = true
    ) {
        super(xmlTag, weightPercentage, active, comments, multLine);
    }
}

export default TimeConstraint;
