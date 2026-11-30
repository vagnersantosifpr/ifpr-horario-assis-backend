// src/models/Activity.ts

// Import placeholder for constraint class referenced by Activity
import { ConstraintActivityPreferredRoom } from './ConstraintActivityPreferredRoom.js';


/**
 * Represents a single activity (a class session) in the timetable.
 */
class Activity {
    teacher: string[]; // Array of teacher names (strings)
    subject: string; // Subject name (string)
    activityTag: string[]; // Array of activity tag names (strings)
    students: string[]; // Array of students set names (strings)
    duration: number; // Duration in hours (number)
    totalDuration: number; // Total duration for the activity group (number)
    id: string; // Unique ID (string)
    activityGroupId: string; // ID for grouping related activities (string)
    active: boolean; // Whether the activity is active (boolean)
    comments: string; // Additional comments (string)

    // Reference to constraint object (can be null)
    preferredRoom: ConstraintActivityPreferredRoom | null;

    /**
     * Creates an instance of Activity.
     * @param teacher Array of teacher names.
     * @param subject Subject name.
     * @param activityTag Array of activity tag names.
     * @param students Array of students set names.
     * @param duration Duration in hours.
     * @param totalDuration Total duration for the activity group.
     * @param id Unique ID.
     * @param activityGroupId ID for grouping related activities.
     * @param active Whether the activity is active.
     * @param comments Additional comments.
     */
    constructor(
        teacher: string[],
        subject: string,
        activityTag: string[],
        students: string[],
        duration: number,
        totalDuration: number,
        id: string,
        activityGroupId: string,
        active: boolean,
        comments: string
    ) {
        this.teacher = teacher;
        this.subject = subject;
        this.activityTag = activityTag;
        this.students = students;
        this.duration = duration;
        this.totalDuration = totalDuration;
        this.id = id;
        this.activityGroupId = activityGroupId;
        this.active = active;
        this.comments = comments;

        // Initialize constraint reference as null
        this.preferredRoom = null;
    }

    /**
     * Returns a string representation of the activity.
     * Corresponds to the show method in Python.
     * @returns String representation.
     */
    show(): string {
        return `${this.id} | ${this.subject} | ${this.duration} | ${this.students.join('+')} | ${this.teacher.join('+')}`;
    }

    /**
     * Returns a simplified string for comments.
     * Corresponds to the toComent method in Python.
     * @returns Simplified string.
     */
    toComent(): string {
         return `${this.id},${this.students.join('+')},${this.subject}`;
    }

    /**
     * Checks if the activity is part of a divided activity group.
     * Corresponds to the isDivided method in Python.
     * @returns True if divided, false otherwise.
     */
    isDivided(): boolean {
        // Assuming the Python logic `str(self.id)[1] != '0'` is correct
        // This checks the second character of the ID string.
        return this.id.length > 1 && this.id[1] !== '0';
    }

    // Note: Complex methods like getXML, etc., will be implemented later.
}

export default Activity;