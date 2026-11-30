"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateDisableRuleConfig = generateDisableRuleConfig;
const fs_1 = __importDefault(require("fs"));
const xml_js_1 = require("xml-js");
// Mapeia os tipos de restrição para as chaves do nosso novo JSON
const ruleCategoryMap = {
    ConstraintTeacherNotAvailableTimes: 'teacherRules',
    ConstraintActivitiesPreferredTimeSlots: 'teacherRules',
    ConstraintTeachersMaxDaysPerWeek: 'teacherRules',
    // ... adicione outras regras de professor aqui
    ConstraintStudentsSetNotAvailableTimes: 'classRules',
    ConstraintTwoActivitiesConsecutive: 'classRules',
    // ... adicione outras regras de turma aqui
    ConstraintTwoActivitiesGrouped: 'courseRules',
    ConstraintTwoActivitiesOrderedIfSameDay: 'courseRules',
    ConstraintMinDaysBetweenActivities: 'courseRules',
    // ... adicione outras regras de curso aqui
    ConstraintBasicCompulsoryTime: 'genericRules',
    ConstraintTeachersMinGapsBetweenOrderedPairOfActivityTags: 'genericRules',
    // ... adicione outras regras genéricas aqui
};
// Mapeia os tipos de restrição para traduções legíveis
const translationMap = {
    ConstraintTeacherNotAvailableTimes: "Define horários indisponíveis para um docente.",
    ConstraintActivitiesPreferredTimeSlots: "Define horários preferenciais para as atividades de um docente.",
    ConstraintStudentsSetNotAvailableTimes: "Define horários em que uma turma está indisponível.",
    ConstraintTwoActivitiesConsecutive: "Força duas aulas a serem em horários consecutivos (aulas geminadas).",
    ConstraintTwoActivitiesGrouped: "Agrupa duas aulas para que ocorram simultaneamente para turmas diferentes.",
    // ... adicione traduções para todos os outros tipos de regras
};
function generateDisableRuleConfig(inputFilePath, outputFilePath) {
    var _a, _b, _c, _d, _e;
    console.log(`Lendo o arquivo de entrada: ${inputFilePath}`);
    const xmlFile = fs_1.default.readFileSync(inputFilePath, 'utf8');
    const result = (0, xml_js_1.xml2js)(xmlFile, { compact: true, alwaysArray: true });
    const timeConstraintsList = result.fet[0].Time_Constraints_List[0];
    const ruleConfig = {
        teacherRules: [],
        courseRules: [],
        classRules: [],
        genericRules: []
    };
    for (const constraintType in timeConstraintsList) {
        if (!Object.prototype.hasOwnProperty.call(timeConstraintsList, constraintType))
            continue;
        const category = ruleCategoryMap[constraintType] || 'genericRules'; // Categoria padrão é 'generic'
        for (const constraint of timeConstraintsList[constraintType]) {
            let explanation = '';
            if ((_a = constraint.Teacher) === null || _a === void 0 ? void 0 : _a._text)
                explanation += `Docente: ${constraint.Teacher._text}. `;
            if ((_b = constraint.Students) === null || _b === void 0 ? void 0 : _b._text)
                explanation += `Turma: ${constraint.Students._text}. `;
            if ((_c = constraint.Subject) === null || _c === void 0 ? void 0 : _c._text)
                explanation += `Disciplina: ${constraint.Subject._text}. `;
            if ((_d = constraint.Comments) === null || _d === void 0 ? void 0 : _d._text)
                explanation += `Comentário: ${constraint.Comments._text}`;
            const ruleEntry = {
                type: constraintType,
                active: true,
                details: {
                    translation: translationMap[constraintType] || `Regra do tipo ${constraintType}.`,
                    explanation: explanation.trim()
                }
            };
            // Adiciona a chave extra para regras de docente
            if (category === 'teacherRules' && ((_e = constraint.Teacher) === null || _e === void 0 ? void 0 : _e._text)) {
                ruleEntry.teacher = constraint.Teacher._text;
            }
            ruleConfig[category].push(ruleEntry);
        }
    }
    // Ordena as regras de docente por nome
    ruleConfig.teacherRules.sort((a, b) => (a.teacher || '').localeCompare(b.teacher || ''));
    fs_1.default.writeFileSync(outputFilePath, JSON.stringify(ruleConfig, null, 2));
    console.log(`Arquivo de configuração "${outputFilePath}" gerado com sucesso!`);
}
