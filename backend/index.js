const express = require('express')
const cors = require('cors')

const app = express()
app.use(cors())
app.use(express.json())

let persons = [
  { id: '1', name: 'محمد أحمد', number: '0912345678' },
  { id: '2', name: 'سارة علي', number: '0923456789' },
  { id: '3', name: 'خالد حسن', number: '0934567890' }
]

const requestLogger = (request, response, next) => {
  console.log('Method:', request.method)
  console.log('Path:', request.path)
  console.log('Body:', request.body)
  console.log('---')
  next()
}

app.use(requestLogger)

app.get('/', (req, res) => {
  res.send('<h1>Phonebook REST API</h1>')
})

app.get('/info', (req, res) => {
  res.send(`
    <p>دليل الهاتف يحتوي على ${persons.length} جهات اتصال</p>
    <p>${new Date()}</p>
  `)
})

app.get('/api/persons', (req, res) => {
  res.json(persons)
})

app.get('/api/persons/:id', (req, res) => {
  const person = persons.find(p => p.id === req.params.id)
  if (person) {
    res.json(person)
  } else {
    res.status(404).json({ error: 'جهة الاتصال غير موجودة' })
  }
})

app.post('/api/persons', (req, res) => {
  const { name, number } = req.body

  if (!name || !number) {
    return res.status(400).json({ error: 'الاسم والرقم مطلوبان' })
  }

  if (persons.find(p => p.name.toLowerCase() === name.toLowerCase())) {
    return res.status(400).json({ error: 'الاسم موجود مسبقًا' })
  }

  const person = {
    id: String(Math.floor(Math.random() * 1000000)),
    name,
    number
  }

  persons = persons.concat(person)
  res.status(201).json(person)
})

app.delete('/api/persons/:id', (req, res) => {
  persons = persons.filter(p => p.id !== req.params.id)
  res.status(204).end()
})

app.put('/api/persons/:id', (req, res) => {
  const { name, number } = req.body
  const id = req.params.id

  if (!name || !number) {
    return res.status(400).json({ error: 'الاسم والرقم مطلوبان' })
  }

  const personExists = persons.find(p => p.id === id)
  if (!personExists) {
    return res.status(404).json({ error: 'جهة الاتصال غير موجودة' })
  }

  const updatedPerson = { id, name, number }
  persons = persons.map(p => p.id !== id ? p : updatedPerson)
  res.json(updatedPerson)
})

app.use((req, res) => {
  res.status(404).json({ error: 'المسار غير موجود' })
})

const PORT = 3001
app.listen(PORT, () => {
  console.log(`الخادم يعمل على المنفذ ${PORT}`)
})
