import styles from "./Terms.module.css"

export default function Terms() {
  return (
    <div className={styles.page}>
      <h1>Terms & Conditions</h1>

      <section>
        <h3>Acceptance of Terms</h3>
        <p>
          By accessing or using Smart Shopping Cart, you agree to comply
          with and be bound by these terms and conditions.
        </p>
      </section>

      <section>
        <h3>User Responsibilities</h3>
        <ul>
          <li>Provide accurate and complete information</li>
          <li>Do not misuse the platform or services</li>
          <li>Respect applicable laws and regulations</li>
        </ul>
      </section>

      <section>
        <h3>Orders & Payments</h3>
        <p>
          All orders placed are subject to availability and confirmation.
          Payments must be completed before order processing.
        </p>
      </section>

      <section>
        <h3>Account Termination</h3>
        <p>
          We reserve the right to suspend or terminate accounts in case
          of policy violations or misuse.
        </p>
      </section>

      <section>
        <h3>Limitation of Liability</h3>
        <p>
          Smart Shopping Cart is not responsible for any indirect or
          incidental damages arising from the use of the platform.
        </p>
      </section>
    </div>
  )
}
