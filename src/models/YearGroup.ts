// src/models/YearGroup.ts

/**
 * Represents a group within a Year (Students Set).
 * Corresponds to the nested Group class in Python's Year.
 */
class YearGroup {
    name: string;
    numberOfStudents: number;
    comments: string;

    /**
     * Creates an instance of YearGroup.
     * @param name The name of the group.
     * @param numberOfStudents The number of students in the group (defaults to 0).
     * @param comments Additional comments about the group (defaults to "").
     */
    constructor(name: string, numberOfStudents: number = 0, comments: string = "") {
        this.name = name;
        this.numberOfStudents = numberOfStudents;
        this.comments = comments;
    }
}

export default YearGroup;