"use strict";
// src/models/Subject.ts
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Represents a subject (discipline).
 */
class Subject {
    /**
     * Creates an instance of Subject.
     * @param name The name of the subject.
     * @param longName The long name of the subject.
     * @param code The code of the subject.
     * @param comments Additional comments (defaults to "").
     */
    constructor(name, longName, code, comments = "") {
        this.name = name;
        this.longName = longName;
        this.code = code;
        this.comments = comments;
        // Initialize arrays for linked entities
        this.activities = [];
        this.students = [];
        this.teachers = [];
        // Initialize constraint reference as null
        this.subjectPreferredRooms = null;
    }
    /**
     * Adds an activity related to this subject.
     * @param activity The Activity instance to add.
     */
    addActivity(activity) {
        this.activities.push(activity);
    }
    /**
     * Adds a students set associated with this subject.
     * @param students The Year instance to add.
     */
    addStudents(students) {
        // Prevent adding duplicates
        if (!this.students.includes(students)) {
            this.students.push(students);
        }
    }
    /**
     * Adds a teacher associated with this subject.
     * @param teacher The Teacher instance to add.
     */
    addTeacher(teacher) {
        // Prevent adding duplicates
        if (!this.teachers.includes(teacher)) {
            this.teachers.push(teacher);
        }
    }
}
exports.default = Subject;
