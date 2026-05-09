;(function () {
  renderizarMenu('financeiro.html')

  var filtroMes = document.getElementById('filtro-mes')
  var erroEl = document.getElementById('erro')
  var btnNovaDespesa = document.getElementById('btn-nova-despesa')
  var painel = document.getElementById('painel-despesa')
  var btnFecharPainel = document.getElementById('btn-fechar-painel')
  var btnCancelarDespesa = document.getElementById('btn-cancelar-despesa')
  var formDespesa = document.getElementById('form-despesa')
  var corpoTabelaServicos = document.querySelector('#tbl-servicos tbody')
  var corpoTabelaDespesas = document.querySelector('#tbl-despesas tbody')
  document.getElementById('d-data').value = new Date().toISOString().split('T')[0]

  // últimos 12 meses no select
  for (var i = 0; i < 12; i++) {
    var d = new Date()
    d.setMonth(d.getMonth() - i)
    var v = d.toISOString().slice(0, 7)
    var opt = document.createElement('option')
    opt.value = v
    opt.textContent = new Date(v + '-15').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
    filtroMes.appendChild(opt)
  }

  function limparErro() {
    erroEl.textContent = ''
    erroEl.classList.add('hidden')
  }

  function mostrarErro(erro) {
    erroEl.textContent = erro.message || 'Erro ao carregar.'
    erroEl.classList.remove('hidden')
  }

  function carregarDados() {
    limparErro()
    var partes = filtroMes.value.split('-')
    var ano = parseInt(partes[0], 10)
    var mes = parseInt(partes[1], 10)

    chamarApi('/api/financeiro?ano=' + ano + '&mes=' + mes)
      .then(function (dados) {
        var servicos = dados.servicos || []
        var despesas = dados.despesas || []

        var receita = 0
        var pendente = 0
        var pagos = 0
        var pendentes = 0
        for (var j = 0; j < servicos.length; j++) {
          var s = servicos[j]
          if ((s.situacao || '').toLowerCase() == 'pago') {
            receita += Number(s.valor)
            pagos++
          } else {
            pendente += Number(s.valor)
            pendentes++
          }
        }

        var totalDespesas = 0
        for (var k = 0; k < despesas.length; k++) {
          totalDespesas += Number(despesas[k].valor)
        }
        var lucro = receita - totalDespesas
        var margem = receita > 0 ? Math.round((lucro / receita) * 100) : 0

        document.getElementById('kpi-receita').textContent = formatarMoeda(receita)
        document.getElementById('kpi-receita-sub').textContent = pagos + ' serviços pagos'
        document.getElementById('kpi-despesas').textContent = formatarMoeda(totalDespesas)
        document.getElementById('kpi-despesas-sub').textContent = despesas.length + ' lançamentos'
        document.getElementById('kpi-lucro').textContent = formatarMoeda(lucro)
        document.getElementById('kpi-lucro').className = 'kpi-valor ' + (lucro >= 0 ? 'text-green' : 'text-red')
        document.getElementById('kpi-lucro-sub').textContent = 'margem ' + margem + '%'
        document.getElementById('kpi-pendente').textContent = formatarMoeda(pendente)
        document.getElementById('kpi-pendente-sub').textContent = pendentes + ' pendentes'

        corpoTabelaServicos.innerHTML = ''
        if (servicos.length === 0) {
          corpoTabelaServicos.innerHTML =
            '<tr><td colspan="4" class="cell-empty">Sem serviços neste período.</td></tr>'
        } else {
          servicos.forEach(function (s) {
            var tr = document.createElement('tr')
            tr.innerHTML =
              '<td class="muted">' +
              (s.clienteNome || '—') +
              '</td><td>' +
              (s.descricao || '') +
              '</td><td class="td-right">' +
              formatarMoeda(Number(s.valor)) +
              '</td><td class="td-center">' +
              montarSituacao(s.situacao) +
              '</td>'
            corpoTabelaServicos.appendChild(tr)
          })
        }

        corpoTabelaDespesas.innerHTML = ''
        if (despesas.length === 0) {
          corpoTabelaDespesas.innerHTML =
            '<tr><td colspan="4" class="cell-empty">Sem despesas neste período.</td></tr>'
        } else {
          despesas.forEach(function (d) {
            var tr = document.createElement('tr')
            tr.className = 'row-hover'
            tr.innerHTML =
              '<td>' +
              (d.descricao || '') +
              '</td><td class="muted">' +
              formatarData(String(d.data).slice(0, 10)) +
              '</td><td class="muted capitalize">' +
              (d.categoria || '') +
              '</td><td class="td-right text-red">' +
              '<span class="row-actions">' +
              formatarMoeda(Number(d.valor)) +
              ' <button type="button" class="btn-icon-del" data-id="' +
              d.id +
              '" title="Excluir">×</button></span></td>'
            corpoTabelaDespesas.appendChild(tr)
          })
          corpoTabelaDespesas.querySelectorAll('.btn-icon-del').forEach(function (btn) {
            btn.onclick = function () {
              var id = btn.getAttribute('data-id')
              if (!confirm('Excluir esta despesa?')) return
              chamarApi('/api/financeiro/despesas/' + id, { method: 'DELETE' }).then(carregarDados).catch(mostrarErro)
            }
          })
        }
      })
      .catch(mostrarErro)
  }

  filtroMes.onchange = carregarDados

  btnNovaDespesa.onclick = function () {
    painel.classList.remove('hidden')
  }
  btnFecharPainel.onclick = function () {
    painel.classList.add('hidden')
  }
  btnCancelarDespesa.onclick = function () {
    painel.classList.add('hidden')
  }

  formDespesa.onsubmit = function (e) {
    e.preventDefault()
    limparErro()
    var dadosDespesa = JSON.stringify({
      descricao: document.getElementById('d-desc').value.trim(),
      valor: parseFloat(document.getElementById('d-valor').value),
      data: document.getElementById('d-data').value,
      categoria: document.getElementById('d-cat').value,
    })

    chamarApi('/api/financeiro/despesas', { method: 'POST', body: dadosDespesa })
      .then(function () {
        formDespesa.reset()
        document.getElementById('d-data').value = new Date().toISOString().split('T')[0]
        document.getElementById('d-cat').value = 'outros'
        painel.classList.add('hidden')
        carregarDados()
      })
      .catch(mostrarErro)
  }

  carregarDados()
})()
