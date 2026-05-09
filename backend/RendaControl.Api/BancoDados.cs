using Microsoft.EntityFrameworkCore;

namespace RendaControl.Api;

// Mapeamento das tabelas usadas pelo EF Core.

public class BancoDados : DbContext
{
    public BancoDados(DbContextOptions<BancoDados> opt) : base(opt)
    {
    }

    public DbSet<ServicoRegistro> servicos => Set<ServicoRegistro>();
    public DbSet<DespesaRegistro> despesas => Set<DespesaRegistro>();

    protected override void OnModelCreating(ModelBuilder mb)
    {
        mb.Entity<ServicoRegistro>(e =>
        {
            e.ToTable("servicos");
            e.HasKey(x => x.Id);
            e.Property(x => x.UsuarioId).HasColumnName("user_id").HasMaxLength(80);
            e.Property(x => x.ClienteId).HasColumnName("cliente_id");
            e.Property(x => x.ClienteNome).HasColumnName("cliente_nome").HasMaxLength(120);
            e.Property(x => x.Descricao).HasColumnName("descricao").HasMaxLength(240);
            e.Property(x => x.Valor).HasColumnName("valor").HasColumnType("numeric(12,2)");
            e.Property(x => x.DataRealizacao).HasColumnName("data_realizacao");
            e.Property(x => x.Situacao).HasColumnName("status").HasMaxLength(20);
            e.Property(x => x.FormaPagamento).HasColumnName("forma_pagamento").HasMaxLength(40);
            e.Property(x => x.MateriaisCusto).HasColumnName("materiais_custo").HasColumnType("numeric(12,2)");
        });

        mb.Entity<DespesaRegistro>(e =>
        {
            e.ToTable("despesas");
            e.HasKey(x => x.Id);
            e.Property(x => x.UsuarioId).HasColumnName("user_id").HasMaxLength(80);
            e.Property(x => x.Descricao).HasColumnName("descricao").HasMaxLength(240);
            e.Property(x => x.Valor).HasColumnName("valor").HasColumnType("numeric(12,2)");
            e.Property(x => x.Data).HasColumnName("data");
            e.Property(x => x.Categoria).HasColumnName("categoria").HasMaxLength(50);
        });
    }
}
