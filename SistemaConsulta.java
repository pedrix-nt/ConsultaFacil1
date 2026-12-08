import java.util.ArrayList;
import java.util.List;

public class SistemaConsulta {
    private List<Pessoa> listaPessoas;

    public SistemaConsulta() {
        this.listaPessoas = new ArrayList<>();
    }

    public void cadastrarPessoa(Pessoa pessoa) {
        listaPessoas.add(pessoa);
        System.out.println("Cadastrado com sucesso: " + pessoa.getNome());
    }

    public void listarCadastrados() {
        System.out.println("\n--- LISTA GERAL DE CADASTROS DO CONSULTAFÁCIL ---");
        for (Pessoa p : listaPessoas) {
            System.out.println(p.exibirDados());
        }
    }
}
