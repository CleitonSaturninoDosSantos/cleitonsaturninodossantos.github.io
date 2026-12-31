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
  function calculate() {
    const [budget, leads, qualified, visits, sales] = fields.map(field => field.valueAsNumber)
    const values = [leads, qualified, visits, sales]
    const example = fields.every(field => field.value === field.defaultValue)
    const invalid = fields.findIndex((field, i) => !field.validity.valid ||
      !Number.isFinite(field.valueAsNumber) || (i >= 2 && field.valueAsNumber > values[i - 2]))
    const valid = invalid === -1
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
    if (!valid) {
      reading.textContent = !fields[invalid].validity.valid || invalid < 2 ?
        say('Use valores não negativos e quantidades inteiras de pessoas. Preencha os cinco campos.','Use nonnegative numbers and whole buyer counts. Complete all five fields.') :
        say('O total de cada etapa deve ser igual ou menor que o da etapa anterior.','Each stage must contain at most as many people as the previous stage.')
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
    input.setAttribute('aria-describedby','reading')
  })
  id('reset').addEventListener('click', () => {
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
  prepare()
})()
