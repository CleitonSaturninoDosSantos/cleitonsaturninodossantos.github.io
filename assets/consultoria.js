// The funnel runs locally. Only the selected topic is included in the message.
(() => {
  const en = document.documentElement.lang === 'en'
  const say = (pt, english) => en ? english : pt
  const id = key => document.getElementById(key)
  const fields = [...document.querySelectorAll('#simulador input')]
  const bars = [...document.querySelectorAll('.bars i > i')]
  const locale = say('pt-BR', 'en-US')
  const money = new Intl.NumberFormat(locale, {style:'currency',currency:'BRL'})
  const percent = new Intl.NumberFormat(locale, {style:'percent', maximumFractionDigits:2})
  const count = new Intl.NumberFormat(locale)
  const reading = id('reading')
  const label = id('reportLabel')
  // One valid scenario and one subsequent contact per page view.
  // Only event names stay in memory. No analytics provider or visitor identifiers.
  const review = id('review-funnel')
  let simulated = false
  let contacted = false
  function countEvent(event) {
    ;(window.dataLayer = window.dataLayer || []).push({event})
  }
  review.addEventListener('click', () => {
    if (review.hidden || !simulated || contacted) return
    contacted = true
    countEvent('contato_pos_simulacao')
  })
  // Only keep the reference in this tab's memory. No URL or storage writes.
  let reference = null
  let current = null
  const costsOf = (budget, leads, visits, sales) => [
    money.format(budget), count.format(visits), count.format(sales),
    visits ? money.format(budget / visits) : '—',
    sales ? money.format(budget / sales) : '—',
    leads ? percent.format(sales / leads) : '—'
  ]
  function compare() {
    const note = id('compare-note')
    id('pin').disabled = !current
    id('pin').textContent = reference ? say('Substituir A pelos dados atuais','Replace A with current data') : say('Fixar campanha A','Set campaign A')
    id('comparison').hidden = !reference
    if (!reference) {
      // Clearing the comparison also removes numbers from the hidden table.
      for (let i=0; i<6; i++) {
        id('before-'+i).textContent = id('after-'+i).textContent = ''
      }
      id('ref-label').textContent = 'A'
      id('live-label').textContent = 'B'
      note.textContent = !current ? say('Corrija os campos para comparar.', 'Correct the inputs to compare.')
        : say('Fixe os dados atuais como A. Depois, edite os números ou escolha outro canal para B. Use o mesmo período e critério de contagem.',
              'Set the current data as A, then edit the numbers or select another channel for B. Use the same period and counting rules.')
      return
    }
    id('ref-label').textContent = 'A · ' + reference.name
    id('live-label').textContent = 'B · ' + (current?.name || say('Revisar','Check inputs'))
    reference.cells.forEach((value,i) => {
      id('before-'+i).textContent = value
      id('after-'+i).textContent = current ? current.cells[i] : '—'
    })
    if (!current) {
      note.textContent = say('A foi mantida. Revise os dados de B.', 'A is saved. Check the inputs for B.')
    } else if (!reference.visits || !current.visits) {
      note.textContent = say('Cada campanha precisa de pelo menos uma visita para comparar o custo por visita.', 'Each campaign needs at least one viewing to compare cost per viewing.')
    } else {
      const cents = c => Math.round(Math.round(c.budget * 100) / c.visits)
      const diff = cents(current) - cents(reference)
      const value = money.format(Math.abs(diff) / 100)
      note.textContent = !diff ? say('Mesmo custo por visita. Altere os dados de B no simulador para comparar.', 'Same cost per viewing. Edit B in the calculator to compare.')
        : say('Cada visita em B custa ' + value + (diff < 0 ? ' a menos' : ' a mais') + ' que em A.',
              'Each viewing in B costs ' + value + (diff < 0 ? ' less' : ' more') + ' than in A.')
    }
  }
  id('pin').addEventListener('click', () => {
    if (current) {reference = current; compare()}
  })
  id('unpin').addEventListener('click', () => {
    reference = null
    compare()
    if (current) id('pin').focus()
    else fields.find(field => field.getAttribute('aria-invalid') === 'true')?.focus()
  })
  const tips = [
    ['paginas','pages','Teste o formulário até a chegada do contato ao CRM.','Test the form through to CRM delivery.','Conferir a página','Check the page'],
    ['midia-paga','paid-media','Compare bairro, preço e entrada no anúncio com o que os contatos procuram.','Compare the advertised area, price and down payment with what leads want.','Revisar a campanha','Review the campaign'],
    ['consultoria-de-vendas','sales-consulting','Confira se os qualificados receberam opções de horário e uma confirmação de visita.','Check whether qualified buyers received time options and a confirmation.','Revisar o atendimento','Review sales follow-up'],
    ['crm','crm','Confira no CRM se cada visita tem um responsável e uma data de retorno.','Check whether every viewing has an owner and a follow-up date in the CRM.','Organizar os retornos','Organize follow-ups'],
    ['assessoria-de-marketing-digital','marketing-advisory','Compare a mesma etapa em duas campanhas antes de mudar a verba.','Compare the same stage across campaigns before adjusting spend.','Planejar a análise','Plan the review']
  ]
  function stages(values, valid) {
    id('stage-view').hidden = !valid
    if (!valid) return
    const rates = values.slice(1).map((n,i) => {
      const base = values[i]
      id('stage-'+i).textContent = base ? percent.format(n/base) : '—'
      id('volume-'+i).textContent = count.format(n) + say(' de ',' of ') + count.format(base)
      return base ? n / base : Infinity
    })
    const low = Math.min(...rates)
    const diagnostic = !values[0] ? 0 : low === 1 || rates.filter(x => x === low).length > 1 ? 4 : rates.indexOf(low)+1
    const [pt,eng,tip,hint,action,link] = tips[diagnostic]
    const prefix = diagnostic > 0 && diagnostic < 4
      ? say('Menor conversão na etapa ' + diagnostic + '. ', 'Lowest conversion at stage ' + diagnostic + '. ')
      : ''
    id('stage-tip').textContent = prefix + say(tip,hint)
    id('stage-action').textContent = say(action,link) + ' →'
    id('stage-action').href = say('/marketing/solucoes/'+pt+'/', '/marketing/en/solutions/'+eng+'/')
  }
  function calculate(event) {
    const [budget, leads, qualified, visits, sales] = fields.map(field => field.valueAsNumber)
    const values = [leads, qualified, visits, sales]
    const example = fields.every(field => field.value === field.defaultValue)
    const invalid = fields.findIndex((field, i) => !field.validity.valid ||
      !Number.isFinite(field.valueAsNumber) || (i >= 2 && field.valueAsNumber > values[i - 2]))
    const valid = invalid === -1
    stages(values,valid)
    current = valid ? {budget, visits, cells:costsOf(budget, leads, visits, sales),
      name:event?.detail?.channel || (example ? say('Exemplo','Example') : say('Manual','Manual'))} : null
    compare()
    review.hidden = !valid
    if (valid && !example && !simulated) {
      simulated = true
      countEvent('simulacao_valida')
    }
    fields.forEach((el,i) => el.setAttribute('aria-invalid', String(i === invalid)))
    label.textContent = !valid ? say('Revise os campos','Check your numbers') :
      example ? say('Exemplo ilustrativo','Illustrative example') : say('Sua simulação','Your scenario')
    const costs = [leads, qualified, sales, null, visits]
    costs.forEach((denominator,i) => {
      const result = i === 3 ? (leads ? percent.format(sales / leads) : null)
        : denominator ? money.format(budget / denominator) : null
      id('m'+i).textContent = valid && result ? result : '—'
    })
    // Only the lead-to-sale rate has the same denominator as the survey range.
    // Keep the example distinct from visitor input and the fixed external data.
    id('market-scenario').hidden = false
    id('market-label').textContent = label.textContent
    id('market-rate').textContent = id('m3').textContent
    id('market-counts').textContent = !valid
      ? say('Revise os dados da simulação.', 'Check the calculator inputs.')
      : !leads ? say('Informe o total de contatos.', 'Enter your total leads.')
      : say(`${count.format(sales)} ${sales === 1 ? 'venda' : 'vendas'} em ${count.format(leads)} ${leads === 1 ? 'contato' : 'contatos'}`,
            `${count.format(sales)} ${sales === 1 ? 'sale' : 'sales'} from ${count.format(leads)} ${leads === 1 ? 'lead' : 'leads'}`)
    values.forEach((n,i) => {
      id('n'+i).textContent = valid ? count.format(n) : '—'
      bars[i].style.transform = `scaleX(${valid && leads ? n / leads : 0})`
    })
    const problem = id('input-error')
    if (valid) problem.textContent = ''
    problem.hidden = valid
    if (!valid) {
      reading.textContent = !fields[invalid].validity.valid || invalid < 2 ?
        say('Use valores não negativos e quantidades inteiras de pessoas. Preencha os cinco campos.','Use nonnegative numbers and whole buyer counts. Complete all five fields.') :
        say('O total de cada etapa deve ser igual ou menor que o da etapa anterior.','Each stage must contain at most as many people as the previous stage.')
      const names = en ? ['Ad spend','Leads','Qualified leads','Viewings','Sales'] :
        ['Verba de anúncios','Contatos','Qualificados','Visitas','Vendas']
      problem.textContent = names[invalid] + ' — ' + (fields[invalid].validity.rangeOverflow
        ? say('o limite é 999.999.999.', 'the limit is 999,999,999.')
        : fields[invalid].validity.valid && invalid >= 2
          ? say('informe no máximo ', 'enter at most ') + count.format(values[invalid-2]) + '.'
          : say('informe um valor válido.', 'enter a valid value.'))
    } else if (!leads) {
      reading.textContent = say('Ainda não há contatos. Confira o anúncio e teste o formulário de ponta a ponta.','No enquiries yet. Check the ad and test the entire form.')
    } else if (!qualified) {
      reading.textContent = say('Nenhum contato qualificado. O anúncio deixa claros o bairro, o preço e as condições de entrada?','No qualified leads. Does the listing specify the area, price and down payment?')
    } else if (!visits) {
      reading.textContent = say('Há interessados qualificados, mas nenhuma visita. Confira quem recebeu uma sugestão de horário.','You have qualified leads but no viewings. Check who was offered a time slot.')
    } else {
      reading.textContent = say(
        `${percent.format(visits / qualified)} dos qualificados visitaram o imóvel. `+
        (sales ? 'Compare esse percentual entre os anúncios do mesmo empreendimento.' : 'Sem vendas registradas, vale revisar os retornos após a visita.'),
        `${percent.format(visits / qualified)} of qualified buyers attended a viewing. `+
        (sales ? 'Compare this rate across ads for the same development.' : 'With no sales yet, review your follow-ups after viewings.'))
    }
  }
  fields.forEach(input => {
    input.addEventListener('input',calculate)
    input.setAttribute('aria-describedby','input-error reading')
  })
  id('reset').addEventListener('click', () => {
    reference = null
    fields.forEach(input => { input.value = input.defaultValue })
    calculate()
  })
  const service = id('service')
  function prepare() {
    const topic = service.selectedOptions[0].textContent
    const text = say(
      `Olá, Cleiton! Trabalho com imóveis e tenho interesse em ${topic}. Podemos conversar sobre uma proposta?`,
      `Hi Cleiton! I work in real estate and I’m interested in ${topic}. Could we discuss a proposal?`)
    id('message').textContent = text
    id('whats').href = 'https://wa.me/5531920077792?text=' + encodeURIComponent(text)
  }
  service.addEventListener('change',prepare)
  document.querySelectorAll('[data-offer]').forEach(a => a.addEventListener('click',event => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    service.value = a.dataset.offer
    prepare()
  }))
  calculate()
  id('jump-result').hidden = id('compare').hidden = false
  prepare()
})()
