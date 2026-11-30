"use strict";
// src/models/HoursList.ts
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Represents a list of hours (time slots).
 * Corresponds to HoursList in Python.
 */
class HoursList {
    /**
     * Creates an instance of HoursList.
     * @param hours An array of Hour instances.
     */
    constructor(hours) {
        this.hours = hours;
        this.numberOfHours = hours.length;
        // Populate derived lists based on the input hours
        this.hoursListFull = hours.map(h => h.name);
        // Filter out interval hours for hoursListT
        const nonIntervalHours = hours.filter(h => !h.name.startsWith('Intervalo'));
        this.hoursListT = nonIntervalHours.map(h => h.name);
        // Assuming the structure based on typical timetables and usage in Python code
        // This might need adjustment based on the actual hour names in your .fet file
        const nonIntervalNames = this.hoursListT;
        this.hoursListManha = nonIntervalNames.slice(0, 5); // Assuming first 5 are Manha
        this.hoursListTarde = nonIntervalNames.slice(5, 10); // Assuming next 5 are Tarde
        this.hoursListNoite = nonIntervalNames.slice(10); // Assuming the rest are Noite
    }
}
exports.default = HoursList;
