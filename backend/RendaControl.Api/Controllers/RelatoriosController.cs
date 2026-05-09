using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace RendaControl.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RelatoriosController : ControllerBase
{
    private readonly BancoDados _db;

    public RelatoriosController(BancoDados db)
    {
        _db = db;
    }

    private string pegarUsuarioId()
    {
        var cabecalhoUsuario = Request.Headers["x-user-id"].FirstOrDefault();
        if (string.IsNullOrWhiteSpace(cabecalhoUsuario))
            return "demo-local";
        return cabecalhoUsuario.Trim();
    }

    [HttpGet]
    public async Task<IActionResult> obter([FromQuery] int? ano)
    {
        try
        {
            var usuarioId = pegarUsuarioId();
            var anoFiltro = ano ?? DateTime.UtcNow.Year;

            var todosServicos = await _db.servicos
                .Where(s => s.UsuarioId == usuarioId && s.DataRealizacao.Year == anoFiltro)
                .ToListAsync();

            var todasDespesas = await _db.despesas
                .Where(d => d.UsuarioId == usuarioId && d.Data.Year == anoFiltro)
                .ToListAsync();

            var listaMeses = new List<object>();
            for (var mm = 1; mm <= 12; mm++)
            {
                var chave = $"{anoFiltro}-{mm:00}";

                decimal receita = 0;
                decimal despesas = 0;
                var quantidadeServicos = 0;

                foreach (var sv in todosServicos)
                {
                    if (sv.DataRealizacao.Year == anoFiltro && sv.DataRealizacao.Month == mm)
                    {
                        quantidadeServicos++;
                        if (sv.Situacao.ToLower() == "pago")
                            receita += sv.Valor;
                    }
                }

                foreach (var dp in todasDespesas)
                {
                    if (dp.Data.Year == anoFiltro && dp.Data.Month == mm)
                        despesas += dp.Valor;
                }

                var lucroMes = receita - despesas;

                listaMeses.Add(new
                {
                    mes = chave,
                    receita,
                    despesas,
                    lucro = lucroMes,
                    servicos = quantidadeServicos
                });
            }

            var clientes = new Dictionary<string, (decimal total, int quantidade)>();
            foreach (var sv in todosServicos)
            {
                if (string.IsNullOrWhiteSpace(sv.ClienteNome))
                    continue;

                if (!clientes.ContainsKey(sv.ClienteNome))
                    clientes[sv.ClienteNome] = (0, 0);

                var atual = clientes[sv.ClienteNome];
                var novaQuantidade = atual.quantidade + 1;
                var novoTotal = atual.total;
                if (sv.Situacao.ToLower() == "pago")
                    novoTotal += sv.Valor;

                clientes[sv.ClienteNome] = (novoTotal, novaQuantidade);
            }

            var listaClientes = clientes
                .Select(kv => new { nome = kv.Key, total = kv.Value.total, servicos = kv.Value.quantidade })
                .OrderByDescending(x => x.total)
                .Take(10)
                .ToList();

            return Ok(new { ano = anoFiltro, meses = listaMeses, clientes = listaClientes });
        }
        catch (Exception)
        {
            return StatusCode(500, "erro servidor");
        }
    }
}
