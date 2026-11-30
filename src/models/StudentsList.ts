// src/models/StudentsList.ts

import Year from './Year'; // Import the Year entity class
// No need to import Activity, Subject, Teacher here, as Year class already imports them

/**
 * Represents a list of students sets (Years/Classes).
 * Corresponds to StudentsList in Python.
 */
class StudentsList {
    students: Year[]; // Renamed from 'years' to 'students' for consistency with Python property name
    numberOfStudents: number; // Renamed from 'numberOfYears'
    private _fast: { [name: string]: Year }; // For quick lookup by name

    /**
     * Creates an instance of StudentsList.
     * @param students An array of Year instances.
     */
    constructor(students: Year[]) {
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
    has(name: string): boolean {
        return name in this._fast;
    }

    /**
     * Gets a students set by its name.
     * The Python version used `name.startswith(k)`. This implies it might
     * match partial names or prefixes. Let's replicate that behavior.
     * @param name The name or prefix of the students set to retrieve.
     * @returns The Year instance, or undefined if not found.
     */
    getByName(name: string): Year | undefined {
         // Find the first year whose name starts with the provided name/prefix
        return this.students.find(year => year.name.startsWith(name));
        // If exact match is needed, use: return this._fast[name];
    }

    /**
     * Gets an array of all students set names.
     * @returns An array of strings representing students set names.
     */
    getNames(): string[] {
        return this.students.map(year => year.name);
    }

    /**
     * Sorts the students sets list by name.
     */
    sort(): void {
        this.students.sort((a, b) => a.name.localeCompare(b.name));
    }

    // Note: Methods like getActivities, getSubjects, getTeachers that filter
    // students based on associated entities are typically implemented
    // in a higher-level data loading/management class, not the list class itself.
}

export default StudentsList;
