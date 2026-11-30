"use strict";
// src/models/Teacher.ts
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Represents a teacher.
 */
class Teacher {
    /**
     * Creates an instance of Teacher.
     * @param name The name of the teacher.
     * @param longName The long name of the teacher.
     * @param code The code of the teacher.
     * @param targetNumberOfHours The target number of hours (as string).
     * @param qualifiedSubjects Qualified subjects (as string).
     * @param comments Additional comments (defaults to "").
     */
    constructor(name, longName, code, targetNumberOfHours, qualifiedSubjects, comments) {
        this.name = name;
        this.longName = longName;
        this.code = code;
        this.targetNumberOfHours = targetNumberOfHours;
        this.qualifiedSubjects = qualifiedSubjects;
        this.comments = comments;
        // Initialize arrays for linked entities
        this.activities = [];
        this.students = [];
        this.subjects = []; // Using array for subjects
        // Initialize constraint references as null
        this.notAvailableTimes = null;
        this.preferredTimeSlots = null;
    }
    /**
     * Adds an activity assigned to this teacher.
     * @param activity The Activity instance to add.
     */
    addActivity(activity) {
        this.activities.push(activity);
    }
    /**
     * Adds a students set taught by this teacher.
     * @param students The Year instance to add.
     */
    addStudents(students) {
        // Prevent adding duplicates
        if (!this.students.includes(students)) {
            this.students.push(students);
        }
    }
    /**
    * Adds a subject taught by this teacher.
    * (Renamed from setSubject in Python to reflect potential multiple subjects)
    * @param subject The Subject instance to add.
    */
    addSubject(subject) {
        // Prevent adding duplicates
        if (!this.subjects.includes(subject)) {
            this.subjects.push(subject);
        }
    }
    /**
     * Returns a string representation showing activity count.
     * @returns String with activity count and teacher name.
     */
    showCountActivities() {
        const totalDuration = this.activities.reduce((sum, activity) => sum + activity.duration, 0);
        return `${String(totalDuration).padStart(2, '0')}: ${this.name}`;
    }
}
exports.default = Teacher;
