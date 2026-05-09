using System.Text.Json.Serialization;

namespace RendaControl.Api;

public class ServicoRegistro
{
    public Guid Id { get; set; }

    [JsonIgnore]
    public string UsuarioId { get; set; }

    public Guid? ClienteId { get; set; }
    public string ClienteNome { get; set; }
    public string Descricao { get; set; }
    public decimal Valor { get; set; }
    public DateOnly DataRealizacao { get; set; }
    public string FormaPagamento { get; set; } = "PIX";
    public string Situacao { get; set; } = "pendente";
    public decimal MateriaisCusto { get; set; }
}

public class DespesaRegistro
{
    public Guid Id { get; set; }

    [JsonIgnore]
    public string UsuarioId { get; set; }

    public string Descricao { get; set; }
    public decimal Valor { get; set; }
    public DateOnly Data { get; set; }
    public string Categoria { get; set; } = "outros";
}
