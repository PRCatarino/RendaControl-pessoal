# RendaControl Pessoal

Projeto acadêmico para controle financeiro simples, com cadastro de despesas, listagem de serviços, indicadores mensais e relatório anual.

## Tecnologias

- HTML, CSS e JavaScript
- API Web com ASP.NET Core
- Entity Framework Core
- PostgreSQL

## Como Rodar

1. Configure o PostgreSQL local com o banco `rendacontrol_pessoal`.
2. Confira a string de conexão em `backend/RendaControl.Api/appsettings.Development.json`.
3. Inicie a API:

```bash
dotnet run --project backend/RendaControl.Api
```

4. Abra `financeiro.html` no navegador usando um servidor local.

## Funcionalidades

- Resumo mensal de receita, despesas, lucro e valores pendentes
- Cadastro e exclusão de despesas
- Relatório anual por mês
- Lista simples de principais clientes

## Observações

O projeto usa um identificador local pelo cabecalho (`x-user-id`) para separar os dados. Em uma versão futura, esse ponto poderia ser substituído por autenticação de usuário.
