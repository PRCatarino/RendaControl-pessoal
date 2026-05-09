;(function () {
  renderizarMenu('relatorios.html')

  var anoSel = document.getElementById('filtro-ano')
  var erroEl = document.getElementById('erro')
  var carregandoEl = document.getElementById('loading-chart')
  var graficoEl = document.getElementById('chart-bars')
  var corpoTabelaMeses = document.querySelector('#tbl-meses tbody')
  var listaClientesEl = document.getElementById('lista-clientes')

  var nomesMeses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

  var y = new Date().getFullYear()
  for (var i = 0; i < 3; i++) {
    var opt = document.createElement('option')
    opt.value = String(y - i)
    opt.textContent = String(y - i)
    anoSel.appendChild(opt)
  }

  function carregarDados() {
    erroEl.textContent = ''
    erroEl.classList.add('hidden')
    var ano = parseInt(anoSel.value, 10)
    carregandoEl.classList.remove('hidden')
    graficoEl.classList.add('hidden')
    graficoEl.innerHTML = ''

    chamarApi('/api/relatorios?ano=' + ano)
      .then(function (dados) {
        carregandoEl.classList.add('hidden')
        graficoEl.classList.remove('hidden')
        var meses = dados.meses || []
        var clientes = dados.clientes || []

        var totalReceita = 0
        var totalDespesas = 0
        for (var i = 0; i < meses.length; i++) {
          totalReceita += Number(meses[i].receita)
          totalDespesas += Number(meses[i].despesas)
        }
        var totalLucro = totalReceita - totalDespesas
        var margem = totalReceita > 0 ? Math.round((totalLucro / totalReceita) * 100) : 0

        document.getElementById('sum-rec').textContent = formatarMoeda(totalReceita)
        document.getElementById('sum-des').textContent = formatarMoeda(totalDespesas)
        document.getElementById('sum-luc').textContent = formatarMoeda(totalLucro)
        document.getElementById('sum-luc').className = 'kpi-valor ' + (totalLucro >= 0 ? 'text-green' : 'text-red')
        document.getElementById('sum-mar').textContent = margem + '%'

        var maxReceita = 1
        for (var m = 0; m < meses.length; m++) {
          if (meses[m].receita > maxReceita) maxReceita = meses[m].receita
        }

        graficoEl.innerHTML = ''
        meses.forEach(function (mm, idx) {
          var col = document.createElement('div')
          col.className = 'bar-col'
          var pct = maxReceita > 0 ? (mm.receita / maxReceita) * 100 : 0
          var h = Math.max(pct, mm.receita > 0 ? 4 : 0)
          var labelValor =
            mm.receita > 0 ? formatarMoeda(mm.receita).replace(/\u00a0/g, ' ').replace(/^R\$\s*/, '') : ''
          col.innerHTML =
            '<span class="bar-tip">' +
            labelValor +
            '</span>' +
            '<div class="bar-track"><div class="bar-fill ' +
            (mm.receita > 0 ? 'bar-on' : '') +
            '" style="height:' +
            h +
            '%"></div></div>' +
            '<span class="bar-m">' +
            nomesMeses[idx] +
            '</span>'
          graficoEl.appendChild(col)
        })

        corpoTabelaMeses.innerHTML = ''
        var temLinha = false
        meses.forEach(function (mm) {
          if (mm.receita <= 0 && mm.despesas <= 0) return
          temLinha = true
          var mesNum = parseInt(mm.mes.split('-')[1], 10) - 1
          var tr = document.createElement('tr')
          tr.innerHTML =
            '<td class="font-medium">' +
            nomesMeses[mesNum] +
            '</td>' +
            '<td class="td-right text-green">' +
            formatarMoeda(mm.receita) +
            '</td>' +
            '<td class="td-right text-red">' +
            formatarMoeda(mm.despesas) +
            '</td>' +
            '<td class="td-right font-bold ' +
            (mm.lucro >= 0 ? 'text-green-d' : 'text-red') +
            '">' +
            formatarMoeda(mm.lucro) +
            '</td>'
          corpoTabelaMeses.appendChild(tr)
        })
        if (!temLinha) {
          corpoTabelaMeses.innerHTML =
            '<tr><td colspan="4" class="cell-empty">Nenhum dado para ' + ano + '.</td></tr>'
        }

        listaClientesEl.innerHTML = ''
        if (clientes.length === 0) {
          listaClientesEl.innerHTML = '<p class="cell-empty block-pad">Sem dados para este período.</p>'
        } else {
          clientes.forEach(function (c, idx) {
            var div = document.createElement('div')
            div.className = 'cli-row'
            div.innerHTML =
              '<div class="cli-left">' +
              '<span class="cli-num">' +
              (idx + 1) +
              '</span>' +
              '<div><p class="cli-nome">' +
              c.nome +
              '</p><p class="cli-sub">' +
              c.servicos +
              ' serviço' +
              (c.servicos !== 1 ? 's' : '') +
              '</p></div></div>' +
              '<span class="cli-total">' +
              formatarMoeda(c.total) +
              '</span>'
            listaClientesEl.appendChild(div)
          })
        }
      })
      .catch(function (erro) {
        carregandoEl.classList.add('hidden')
        erroEl.textContent = erro.message || 'Erro ao carregar relatórios.'
        erroEl.classList.remove('hidden')
      })
  }

  anoSel.onchange = carregarDados
  carregarDados()
})()
