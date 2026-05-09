using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace RendaControl.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class FinanceiroController : ControllerBase
{
    private readonly BancoDados _db;

    public FinanceiroController(BancoDados db)
    {
        _db = db;
    }

    // Identificacao simples para separar os dados por usuario no ambiente local.
    private string pegarUsuarioId()
    {
        var cabecalhoUsuario = Request.Headers["x-user-id"].FirstOrDefault();
        if (string.IsNullOrWhiteSpace(cabecalhoUsuario))
            return "demo-local";
        return cabecalhoUsuario.Trim();
    }

    private static readonly string[] categoriasPermitidas =
    {
        "materiais", "software", "transporte", "marketing", "alimentacao", "outros"
    };

    [HttpGet]
    public async Task<IActionResult> obter([FromQuery] int? ano, [FromQuery] int? mes)
    {
        try
        {
            var usuarioId = pegarUsuarioId();
            var agora = DateTime.UtcNow;
            var anoFiltro = ano ?? agora.Year;
            var mesFiltro = mes ?? agora.Month;

            var listaServicos = await _db.servicos
                .Where(s => s.UsuarioId == usuarioId && s.DataRealizacao.Year == anoFiltro && s.DataRealizacao.Month == mesFiltro)
                .OrderByDescending(x => x.DataRealizacao)
                .ToListAsync();

            var listaDespesas = await _db.despesas
                .Where(d => d.UsuarioId == usuarioId && d.Data.Year == anoFiltro && d.Data.Month == mesFiltro)
                .OrderByDescending(x => x.Data)
                .ToListAsync();

            decimal receita = 0;
            decimal pendente = 0;
            foreach (var s in listaServicos)
            {
                if (s.Situacao.ToLower() == "pago")
                    receita += s.Valor;
                else
                    pendente += s.Valor;
            }

            decimal totalDespesas = 0;
            foreach (var d in listaDespesas)
            {
                totalDespesas += d.Valor;
            }

            var lucro = receita - totalDespesas;

            return Ok(new
            {
                receita,
                totalDespesas,
                lucro,
                pendente,
                servicos = listaServicos,
                despesas = listaDespesas
            });
        }
        catch (Exception)
        {
            return StatusCode(500, "erro servidor");
        }
    }

    [HttpPost("despesas")]
    public async Task<IActionResult> novaDespesa([FromBody] NovaDespesaEntrada entrada)
    {
        var usuarioId = pegarUsuarioId();

        if (entrada == null || string.IsNullOrWhiteSpace(entrada.descricao))
            return BadRequest("descricao obrigatoria");

        if (entrada.valor <= 0)
            return BadRequest("valor invalido");

        var categoria = entrada.categoria ?? "outros";
        var categoriaValida = false;
        foreach (var item in categoriasPermitidas)
        {
            if (string.Equals(item, categoria, StringComparison.OrdinalIgnoreCase))
            {
                categoriaValida = true;
                break;
            }
        }

        if (!categoriaValida)
            return BadRequest("categoria errada");

        var despesa = new DespesaRegistro
        {
            Id = Guid.NewGuid(),
            UsuarioId = usuarioId,
            Descricao = entrada.descricao.Trim(),
            Valor = entrada.valor,
            Data = entrada.data,
            Categoria = categoria.Trim()
        };

        _db.despesas.Add(despesa);
        await _db.SaveChangesAsync();

        return Created("", despesa);
    }

    [HttpDelete("despesas/{id}")]
    public async Task<IActionResult> apagarDespesa(Guid id)
    {
        var usuarioId = pegarUsuarioId();
        var despesa = await _db.despesas.FirstOrDefaultAsync(d => d.Id == id && d.UsuarioId == usuarioId);
        if (despesa != null)
        {
            _db.despesas.Remove(despesa);
            await _db.SaveChangesAsync();
        }

        return NoContent();
    }

    public class NovaDespesaEntrada
    {
        public string descricao { get; set; }
        public decimal valor { get; set; }
        public DateOnly data { get; set; }
        public string categoria { get; set; }
    }
}
