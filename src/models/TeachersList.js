"use strict";
// src/models/TeachersList.ts
Object.defineProperty(exports, "__esModule", { value: true });
// No need to import Activity, Year, Subject here, as Teacher class already imports them
/**
 * Represents a list of teachers.
 * Corresponds to TeachersList in Python.
 */
class TeachersList {
    /**
     * Creates an instance of TeachersList.
     * @param teachers An array of Teacher instances.
     */
    constructor(teachers) {
        this.teachers = teachers;
        this.numberOfTeachers = teachers.length;
        this._fast = {};
        // Populate the fast lookup dictionary
        for (const teacher of this.teachers) {
            this._fast[teacher.name] = teacher;
        }
    }
    /**
     * Checks if a teacher with the given name exists in the list.
     * @param name The name of the teacher to check.
     * @returns True if the teacher exists, false otherwise.
     */
    has(name) {
        return name in this._fast;
    }
    /**
     * Gets a teacher by their name.
     * @param name The name of the teacher to retrieve.
     * @returns The Teacher instance, or undefined if not found.
     */
    getByName(name) {
        return this._fast[name];
    }
    /**
     * Sorts the teachers list by name.
     */
    sort() {
        this.teachers.sort((a, b) => a.name.localeCompare(b.name));
    }
    /**
     * Sorts the teachers list by the total duration of their activities.
     * @param reverse Whether to sort in reverse (descending) order (defaults to false).
     */
    sortActivitiesCount(reverse = false) {
        this.teachers.sort((a, b) => {
            const durationA = a.activities.reduce((sum, activity) => sum + activity.duration, 0);
            const durationB = b.activities.reduce((sum, activity) => sum + activity.duration, 0);
            // Sort by duration first, then by name
            if (durationA !== durationB) {
                return reverse ? durationB - durationA : durationA - durationB;
            }
            return a.name.localeCompare(b.name);
        });
    }
}
exports.default = TeachersList;
