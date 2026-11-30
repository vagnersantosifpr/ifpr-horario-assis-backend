"use strict";
// src/index.ts
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
// Importa a classe LoadDataFull responsável por carregar os dados do arquivo .fet
const LoadDataFull_js_1 = require("./data/LoadDataFull.js");
/**
 * Função principal assíncrona para carregar e verificar os dados do arquivo .fet.
 * Utiliza a classe LoadDataFull para realizar a operação de carregamento.
 */
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        var _a, _b, _c, _d, _e, _f;
        // Define o caminho para o arquivo .fet de teste.
        // Substitua 'files/exportacao.fet' pelo caminho real para o seu arquivo .fet de teste.
        // Você pode usar um dos arquivos .fet da pasta 'sge-frag' do repositório Python original.
        const fetFilePath = '../files/exportacao.fet'; // <-- ATUALIZE ESTA LINHA
        console.log(`Tentando carregar dados do arquivo: ${fetFilePath}`);
        try {
            // Cria uma instância do carregador de dados com o caminho do arquivo
            const dataLoader = new LoadDataFull_js_1.LoadDataFull(fetFilePath, "path");
            // Chama o método de carregamento assíncrono para ler e parsear o XML
            yield dataLoader.load();
            //console.log(dataLoader);
            console.log('Dados carregados com sucesso!');
            // Exibe a contagem de entidades carregadas para verificação inicial
            console.log(`Dias carregados: ${(_a = dataLoader.daysList) === null || _a === void 0 ? void 0 : _a.numberOfDays}`);
            console.log(`Horas carregadas: ${(_b = dataLoader.hoursList) === null || _b === void 0 ? void 0 : _b.numberOfHours}`);
            console.log(`Disciplinas carregadas: ${(_c = dataLoader.subjectsList) === null || _c === void 0 ? void 0 : _c.numberOfSubjects}`);
            console.log(`Professores carregados: ${(_d = dataLoader.teachersList) === null || _d === void 0 ? void 0 : _d.numberOfTeachers}`);
            console.log(`Turmas (Students Sets) carregadas: ${(_e = dataLoader.studentsList) === null || _e === void 0 ? void 0 : _e.numberOfStudents}`); // Clarificando "Students Sets"
            console.log(`Atividades (Aulas) carregadas: ${(_f = dataLoader.activitiesList) === null || _f === void 0 ? void 0 : _f.numberOfActivities}`); // Clarificando "Activities"
            // Nota: O carregamento completo das restrições ainda não está implementado,
            // então dataLoader.timeConstraints ainda não conterá os objetos de restrição parseados.
            // No entanto, as restrições brutas do XML já foram lidas.
            // console.log(`Restrições brutas (XML) carregadas: ${dataLoader.rawTimeConstraintsXml.length}`);
        }
        catch (error) {
            // Captura e exibe qualquer erro que ocorra durante o carregamento
            console.error('Falha ao carregar dados:', error);
        }
    });
}
// Executa a função principal para iniciar o processo
main();
