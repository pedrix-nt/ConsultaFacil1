public class Medico extends Pessoa {
    private String especialidade;
    private String crm;

    public Medico(String nome, int idade, String cpf, String especialidade, String crm) {
        super(nome, idade, cpf);
        this.especialidade = especialidade;
        this.crm = crm;
    }

    public String getEspecialidade() { return especialidade; }
    public String getCrm() { return crm; }

    @Override
    public String exibirDados() {
        return "[MÉDICO] " + super.exibirDados() + " | Especialidade: " + especialidade + " | CRM: " + crm;
    }
}
