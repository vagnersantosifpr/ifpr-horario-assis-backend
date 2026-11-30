"use strict";
// src/models/YearGroup.ts
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Represents a group within a Year (Students Set).
 * Corresponds to the nested Group class in Python's Year.
 */
class YearGroup {
    /**
     * Creates an instance of YearGroup.
     * @param name The name of the group.
     * @param numberOfStudents The number of students in the group (defaults to 0).
     * @param comments Additional comments about the group (defaults to "").
     */
    constructor(name, numberOfStudents = 0, comments = "") {
        this.name = name;
        this.numberOfStudents = numberOfStudents;
        this.comments = comments;
    }
}
exports.default = YearGroup;
