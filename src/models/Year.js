"use strict";
// src/models/Year.ts
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Represents a set of students (a Year or Class in FET).
 */
class Year {
    /**
     * Creates an instance of Year.
     * @param name The name of the students set.
     * @param numberOfStudents The total number of students (defaults to 0).
     * @param comments Additional comments (defaults to "").
     * @param groups Array of YearGroup instances (defaults to empty array).
     */
    constructor(name, numberOfStudents = 0, comments = "", groups = []) {
        this.name = name;
        this.numberOfStudents = numberOfStudents;
        this.comments = comments;
        this.groups = groups;
        // Initialize arrays for linked entities
        this.activities = [];
        this.subject = [];
        this.teacher = [];
        // Initialize constraint references as null
        this.notAvailableTimes = null;
        this.studentsSetHomeRooms = null;
    }
    /**
     * Adds an activity to this students set.
     * @param activity The Activity instance to add.
     */
    addActivity(activity) {
        this.activities.push(activity);
    }
    /**
     * Adds a subject associated with this students set.
     * @param subject The Subject instance to add.
     */
    addSubject(subject) {
        // Prevent adding duplicates
        if (!this.subject.includes(subject)) {
            this.subject.push(subject);
        }
    }
    /**
     * Adds a teacher associated with this students set.
     * @param teacher The Teacher instance to add.
     */
    addTeacher(teacher) {
        // Prevent adding duplicates
        if (!this.teacher.includes(teacher)) {
            this.teacher.push(teacher);
        }
    }
}
exports.default = Year;
