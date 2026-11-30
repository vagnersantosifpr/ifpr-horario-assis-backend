"use strict";
// src/models/ConstraintModel.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const XMLTag_1 = __importDefault(require("./XMLTag"));
/**
 * Base class for all constraint models.
 * Adds a weight percentage property.
 */
class ConstraintModel extends XMLTag_1.default {
    /**
     * Creates an instance of ConstraintModel.
     * @param xmlTag The name of the XML tag for the constraint.
     * @param weightPercentage The weight percentage of the constraint (defaults to 100).
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(xmlTag, weightPercentage = 100, multLine = true) {
        super(xmlTag, multLine);
        this.weightPercentage = weightPercentage;
    }
    /**
     * Generates the XML string for the constraint model, including weight.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras = [], ident = 0) {
        const xml = [];
        xml.push(this.s(ident + 1) + this.wapperXml("Weight_Percentage", this.weightPercentage));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}
exports.default = ConstraintModel;
