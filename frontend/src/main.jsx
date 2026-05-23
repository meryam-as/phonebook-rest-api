import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import personService from './services/persons'
import './style.css'

const Notification = ({ message, type }) => {
  if (!message) return null
  return <div className={`notification ${type}`}>{message}</div>
}

const Filter = ({ value, onChange }) => (
  <div className="form-row">
    <label>البحث: </label>
    <input value={value} onChange={onChange} placeholder="ابحث عن اسم" />
  </div>
)

const PersonForm = ({ onSubmit, name, number, onNameChange, onNumberChange }) => (
  <form onSubmit={onSubmit} className="card">
    <div className="form-row">
      <label>الاسم: </label>
      <input value={name} onChange={onNameChange} placeholder="اكتب الاسم" />
    </div>
    <div className="form-row">
      <label>الرقم: </label>
      <input value={number} onChange={onNumberChange} placeholder="اكتب الرقم" />
    </div>
    <button type="submit">إضافة</button>
  </form>
)

const Person = ({ person, onDelete }) => (
  <li>
    <span>{person.name}: {person.number}</span>
    <button className="delete-button" onClick={() => onDelete(person.id, person.name)}>
      حذف
    </button>
  </li>
)

const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [filter, setFilter] = useState('')
  const [message, setMessage] = useState(null)
  const [messageType, setMessageType] = useState('success')

  const showNotification = (text, type = 'success') => {
    setMessage(text)
    setMessageType(type)
    setTimeout(() => setMessage(null), 5000)
  }

  useEffect(() => {
    personService
      .getAll()
      .then(data => setPersons(data))
      .catch(() => {
        showNotification('تعذر الاتصال بالخادم. تأكد أن backend يعمل على المنفذ 3001', 'error')
      })
  }, [])

  const addPerson = event => {
    event.preventDefault()

    if (!newName.trim() || !newNumber.trim()) {
      showNotification('الاسم والرقم مطلوبان', 'error')
      return
    }

    const existing = persons.find(
      p => p.name.toLowerCase() === newName.toLowerCase()
    )

    if (existing) {
      if (window.confirm(`${newName} موجود مسبقًا. هل تريد تحديث الرقم؟`)) {
        const updated = { ...existing, number: newNumber }

        personService
          .update(existing.id, updated)
          .then(returnedPerson => {
            setPersons(persons.map(p => p.id !== existing.id ? p : returnedPerson))
            showNotification(`تم تحديث رقم ${newName}`)
            setNewName('')
            setNewNumber('')
          })
          .catch(() => {
            showNotification(`${newName} حُذف مسبقًا من الخادم`, 'error')
            setPersons(persons.filter(p => p.id !== existing.id))
          })
      }
      return
    }

    const personObject = { name: newName, number: newNumber }

    personService
      .create(personObject)
      .then(returnedPerson => {
        setPersons(persons.concat(returnedPerson))
        showNotification(`تمت إضافة ${newName}`)
        setNewName('')
        setNewNumber('')
      })
      .catch(error => {
        const errorMessage = error.response?.data?.error || 'حدث خطأ أثناء الإضافة'
        showNotification(errorMessage, 'error')
      })
  }

  const deletePerson = (id, name) => {
    if (window.confirm(`هل تريد حذف ${name}؟`)) {
      personService
        .remove(id)
        .then(() => {
          setPersons(persons.filter(p => p.id !== id))
          showNotification(`تم حذف ${name}`)
        })
        .catch(() => {
          showNotification(`${name} حُذف مسبقًا من الخادم`, 'error')
          setPersons(persons.filter(p => p.id !== id))
        })
    }
  }

  const filtered = filter
    ? persons.filter(p => p.name.toLowerCase().includes(filter.toLowerCase()))
    : persons

  return (
    <main>
      <h1>تطبيق دليل الهاتف الكامل + REST API</h1>
      <Notification message={message} type={messageType} />

      <section>
        <h2>بحث</h2>
        <Filter value={filter} onChange={e => setFilter(e.target.value)} />
      </section>

      <section>
        <h2>إضافة جديدة</h2>
        <PersonForm
          onSubmit={addPerson}
          name={newName}
          number={newNumber}
          onNameChange={e => setNewName(e.target.value)}
          onNumberChange={e => setNewNumber(e.target.value)}
        />
      </section>

      <section>
        <h2>الأرقام</h2>
        <ul>
          {filtered.map(person => (
            <Person key={person.id} person={person} onDelete={deletePerson} />
          ))}
        </ul>
      </section>

      <section className="api-info">
        <h2>API REST</h2>
        <p>الخادم يستخدم Express ويدعم GET, POST, PUT, DELETE.</p>
        <p>جرّب الرابط: http://localhost:3001/api/persons</p>
      </section>
    </main>
  )
}

createRoot(document.getElementById('root')).render(<App />)
