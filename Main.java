public class Main {
    public static void main(String[] args) {
        SistemaConsulta sistema = new SistemaConsulta();

        Paciente p1 = new Paciente("Maria Silva", 32, "111.222.333-44", "89800123");
        Medico m1 = new Medico("Dr. Carlos Souza", 45, "555.666.777-88", "Cardiologia", "CRM 1234");
        Atendente a1 = new Atendente("Ana Paula", 26, "999.888.777-66", "MAT-99");

        sistema.cadastrarPessoa(p1);
        sistema.cadastrarPessoa(m1);
        sistema.cadastrarPessoa(a1);

        sistema.listarCadastrados();
    }
}
