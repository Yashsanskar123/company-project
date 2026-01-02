import styles from "./Returns.module.css"

export default function Returns() {
  return (
    <div className={styles.page}>
      <h1>Returns & Refund Policy</h1>

      <section>
        <h3>Return Eligibility</h3>
        <p>
          Products can be returned within <strong>7 days</strong> of
          delivery.
        </p>
      </section>

      <section>
        <h3>Conditions for Return</h3>
        <ul>
          <li>Item must be unused and in original condition</li>
          <li>Original packaging and invoice required</li>
          <li>Damaged or altered items are not eligible</li>
        </ul>
      </section>

      <section>
        <h3>Non-Returnable Items</h3>
        <p>
          Certain items such as personal care products and perishable
          goods are not eligible for return.
        </p>
      </section>

      <section>
        <h3>Refund Process</h3>
        <p>
          Once the returned item is inspected, refunds are processed
          within <strong>5–7 business days</strong>.
        </p>
      </section>

      <section>
        <h3>Need Help?</h3>
        <p>
          For return related queries, please reach out via the
          <strong> Contact Us</strong> page.
        </p>
      </section>
    </div>
  )
}
