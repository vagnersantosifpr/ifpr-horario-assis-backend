// src/index.ts

// Importa a classe LoadDataFull responsável por carregar os dados do arquivo .fet
import { LoadDataFull } from './data/LoadDataFull.js';

/**
 * Função principal assíncrona para carregar e verificar os dados do arquivo .fet.
 * Utiliza a classe LoadDataFull para realizar a operação de carregamento.
 */
async function main() {
    // Define o caminho para o arquivo .fet de teste.
    // Substitua 'files/exportacao.fet' pelo caminho real para o seu arquivo .fet de teste.
    // Você pode usar um dos arquivos .fet da pasta 'sge-frag' do repositório Python original.
    const fetFilePath = '../files/exportacao.fet'; // <-- ATUALIZE ESTA LINHA

    console.log(`Tentando carregar dados do arquivo: ${fetFilePath}`);

    try {
        // Cria uma instância do carregador de dados com o caminho do arquivo
        const dataLoader = new LoadDataFull(fetFilePath, "path");
        // Chama o método de carregamento assíncrono para ler e parsear o XML
        await dataLoader.load();

        //console.log(dataLoader);

        console.log('Dados carregados com sucesso!');

        // Exibe a contagem de entidades carregadas para verificação inicial
        console.log(`Dias carregados: ${dataLoader.daysList?.numberOfDays}`);
        console.log(`Horas carregadas: ${dataLoader.hoursList?.numberOfHours}`);
        console.log(`Disciplinas carregadas: ${dataLoader.subjectsList?.numberOfSubjects}`);
        console.log(`Professores carregados: ${dataLoader.teachersList?.numberOfTeachers}`);
        console.log(`Turmas (Students Sets) carregadas: ${dataLoader.studentsList?.numberOfStudents}`); // Clarificando "Students Sets"
        console.log(`Atividades (Aulas) carregadas: ${dataLoader.activitiesList?.numberOfActivities}`); // Clarificando "Activities"

        // Nota: O carregamento completo das restrições ainda não está implementado,
        // então dataLoader.timeConstraints ainda não conterá os objetos de restrição parseados.
        // No entanto, as restrições brutas do XML já foram lidas.
        // console.log(`Restrições brutas (XML) carregadas: ${dataLoader.rawTimeConstraintsXml.length}`);


    } catch (error) {
        // Captura e exibe qualquer erro que ocorra durante o carregamento
        console.error('Falha ao carregar dados:', error);
    }
}

// Executa a função principal para iniciar o processo
main();