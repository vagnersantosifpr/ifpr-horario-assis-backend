// src/models/TeachersList.ts

import Teacher from './Teacher'; // Import the Teacher entity class
// No need to import Activity, Year, Subject here, as Teacher class already imports them

/**
 * Represents a list of teachers.
 * Corresponds to TeachersList in Python.
 */
class TeachersList {
    teachers: Teacher[];
    numberOfTeachers: number;
    private _fast: { [name: string]: Teacher }; // For quick lookup by name

    /**
     * Creates an instance of TeachersList.
     * @param teachers An array of Teacher instances.
     */
    constructor(teachers: Teacher[]) {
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
    has(name: string): boolean {
        return name in this._fast;
    }

    /**
     * Gets a teacher by their name.
     * @param name The name of the teacher to retrieve.
     * @returns The Teacher instance, or undefined if not found.
     */
    getByName(name: string): Teacher | undefined {
        return this._fast[name];
    }

    /**
     * Sorts the teachers list by name.
     */
    sort(): void {
        this.teachers.sort((a, b) => a.name.localeCompare(b.name));
    }

    /**
     * Sorts the teachers list by the total duration of their activities.
     * @param reverse Whether to sort in reverse (descending) order (defaults to false).
     */
    sortActivitiesCount(reverse: boolean = false): void {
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

    // Note: Methods like getActivities, getStudents, getSubjects that filter
    // teachers based on associated entities are typically implemented
    // in a higher-level data loading/management class, not the list class itself.
}

export default TeachersList;