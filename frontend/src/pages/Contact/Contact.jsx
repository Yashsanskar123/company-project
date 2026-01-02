import { useState } from "react"
import styles from "./Contact.module.css"
import axios from "axios"

export default function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: ""
  })

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  // ✅ ONLY THIS FUNCTION CHANGED
  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      await axios.post("http://127.0.0.1:8000/contact", form)

      alert("Message sent successfully ✅")

      setForm({ name: "", email: "", message: "" })
    } catch (error) {
      console.error("Contact submit error:", error)
      alert("Failed to send message ❌")
    }
  }

  return (
    <div className={styles.page}>
      <h1>Contact Us</h1>

      <p>
        Have a question, feedback, or need help?  
        Fill out the form below and we’ll get back to you.
      </p>

      <form className={styles.form} onSubmit={handleSubmit}>
        <input
          type="text"
          name="name"
          placeholder="Your Name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Your Email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <textarea
          name="message"
          placeholder="Your Message"
          value={form.message}
          onChange={handleChange}
          required
        />

        <button type="submit">Send Message</button>
      </form>
    </div>
  )
}
