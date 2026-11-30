"use strict";
// src/models/Activity.ts
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Represents a single activity (a class session) in the timetable.
 */
class Activity {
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
    constructor(teacher, subject, activityTag, students, duration, totalDuration, id, activityGroupId, active, comments) {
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
    show() {
        return `${this.id} | ${this.subject} | ${this.duration} | ${this.students.join('+')} | ${this.teacher.join('+')}`;
    }
    /**
     * Returns a simplified string for comments.
     * Corresponds to the toComent method in Python.
     * @returns Simplified string.
     */
    toComent() {
        return `${this.id},${this.students.join('+')},${this.subject}`;
    }
    /**
     * Checks if the activity is part of a divided activity group.
     * Corresponds to the isDivided method in Python.
     * @returns True if divided, false otherwise.
     */
    isDivided() {
        // Assuming the Python logic `str(self.id)[1] != '0'` is correct
        // This checks the second character of the ID string.
        return this.id.length > 1 && this.id[1] !== '0';
    }
}
exports.default = Activity;
