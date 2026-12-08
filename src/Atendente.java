public class Atendente extends Pessoa {
    private String matricula;

    public Atendente(String nome, int idade, String cpf, String matricula) {
        super(nome, idade, cpf);
        this.matricula = matricula;
    }

    public String getMatricula() { return matricula; }

    @Override
    public String exibirDados() {
        return "[ATENDENTE] " + super.exibirDados() + " | Matrícula: " + matricula;
    }
}
