"use strict";
// src/models/Hour.ts
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Represents a time slot (hour interval).
 */
class Hour {
    /**
     * Creates an instance of Hour.
     * @param name The short name of the hour (e.g., "07:30 - 08:20").
     * @param longName The long name of the hour (defaults to name if not provided).
     */
    constructor(name, longName = "") {
        this.name = name;
        // Replicando a lógica do Python: se longName for vazio, usa o name
        this.longName = longName === "" ? name : longName;
    }
}
exports.default = Hour;
