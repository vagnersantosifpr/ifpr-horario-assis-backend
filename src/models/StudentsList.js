"use strict";
// src/models/StudentsList.ts
Object.defineProperty(exports, "__esModule", { value: true });
// No need to import Activity, Subject, Teacher here, as Year class already imports them
/**
 * Represents a list of students sets (Years/Classes).
 * Corresponds to StudentsList in Python.
 */
class StudentsList {
    /**
     * Creates an instance of StudentsList.
     * @param students An array of Year instances.
     */
    constructor(students) {
        this.students = students;
        this.numberOfStudents = students.length;
        this._fast = {};
        // Populate the fast lookup dictionary
        for (const year of this.students) {
            this._fast[year.name] = year;
        }
    }
    /**
     * Checks if a students set with the given name exists in the list.
     * @param name The name of the students set to check.
     * @returns True if the students set exists, false otherwise.
     */
    has(name) {
        return name in this._fast;
    }
    /**
     * Gets a students set by its name.
     * The Python version used `name.startswith(k)`. This implies it might
     * match partial names or prefixes. Let's replicate that behavior.
     * @param name The name or prefix of the students set to retrieve.
     * @returns The Year instance, or undefined if not found.
     */
    getByName(name) {
        // Find the first year whose name starts with the provided name/prefix
        return this.students.find(year => year.name.startsWith(name));
        // If exact match is needed, use: return this._fast[name];
    }
    /**
     * Gets an array of all students set names.
     * @returns An array of strings representing students set names.
     */
    getNames() {
        return this.students.map(year => year.name);
    }
    /**
     * Sorts the students sets list by name.
     */
    sort() {
        this.students.sort((a, b) => a.name.localeCompare(b.name));
    }
}
exports.default = StudentsList;
