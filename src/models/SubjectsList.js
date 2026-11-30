"use strict";
// src/models/SubjectsList.ts
Object.defineProperty(exports, "__esModule", { value: true });
// No need to import Activity, Year, Teacher here, as Subject class already imports them
/**
 * Represents a list of subjects.
 * Corresponds to SubjectsList in Python.
 */
class SubjectsList {
    /**
     * Creates an instance of SubjectsList.
     * @param subjects An array of Subject instances.
     */
    constructor(subjects) {
        this.subjects = subjects;
        this.numberOfSubjects = subjects.length;
        this._fast = {};
        // Populate the fast lookup dictionary
        for (const subject of this.subjects) {
            this._fast[subject.name] = subject;
        }
    }
    /**
     * Checks if a subject with the given name exists in the list.
     * @param name The name of the subject to check.
     * @returns True if the subject exists, false otherwise.
     */
    has(name) {
        return name in this._fast;
    }
    /**
     * Gets a subject by its name.
     * @param name The name of the subject to retrieve.
     * @returns The Subject instance, or undefined if not found.
     */
    getByName(name) {
        return this._fast[name];
    }
    /**
     * Sorts the subjects list.
     * The Python version had a sortStudents method, but the key function
     * seemed to sort by subject name primarily. Let's provide a general sort.
     */
    sort() {
        this.subjects.sort((a, b) => a.name.localeCompare(b.name));
    }
    /**
    * Sorts the subjects list, potentially by student association (as in Python's sortStudents).
    * Note: The Python logic `s.students[0]` might fail if students list is empty.
    * A safer approach is needed. Let's sort primarily by name for now,
    * or by the name of the first student if available.
    */
    sortStudents() {
        this.subjects.sort((a, b) => {
            const studentNameA = a.students.length > 0 ? a.students[0].name : '';
            const studentNameB = b.students.length > 0 ? b.students[0].name : '';
            // Sort by student name first, then by subject name
            if (studentNameA !== studentNameB) {
                return studentNameA.localeCompare(studentNameB);
            }
            return a.name.localeCompare(b.name);
        });
    }
}
exports.default = SubjectsList;
