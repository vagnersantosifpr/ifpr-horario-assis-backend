"use strict";
// src/models/Constraint.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const ConstraintModel_1 = __importDefault(require("./ConstraintModel"));
/**
 * Base class for most constraints.
 * Adds active status and comments.
 */
class Constraint extends ConstraintModel_1.default {
    /**
     * Creates an instance of Constraint.
     * @param xmlTag The name of the XML tag for the constraint.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(xmlTag, weight = 100, active = true, comments = "", multLine = true) {
        super(xmlTag, weight, multLine);
        this.xmlTag = xmlTag;
        this.weight = weight;
        this.active = active;
        this.comments = comments;
    }
    /**
     * Generates the XML string for the constraint, including weight, status, and comments.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras = [], ident = 0) {
        const xml = [];
        // Weight is added by ConstraintModel's getXML
        for (const e of extras) {
            xml.push(e);
        }
        xml.push(this.s(ident + 1) + this.wapperXml("Active", this.active));
        xml.push(this.s(ident + 1) + this.wapperXml("Comments", this.comments));
        return super.getXML(xml, ident);
    }
}
exports.default = Constraint;
