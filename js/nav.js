function renderizarMenu(linkAtivo) {
  var el = document.getElementById('nav')
  if (!el) return

  var links = [
    { href: 'financeiro.html', label: 'Financeiro' },
    { href: 'relatorios.html', label: 'Relatórios' },
  ]

  var html =
    '<nav class="topnav">' +
    '<a href="financeiro.html" class="brand"><span class="brand-w">Renda</span><span class="brand-g">Control</span></a>' +
    '<div class="nav-links">'

  for (var i = 0; i < links.length; i++) {
    var link = links[i]
    var ativo = linkAtivo === link.href ? ' nav-active' : ''
    html += '<a href="' + link.href + '" class="nav-link' + ativo + '">' + link.label + '</a>'
  }

  html += '</div></nav>'

  el.innerHTML = html
}
