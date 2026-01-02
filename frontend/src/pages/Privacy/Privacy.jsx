import styles from "./Privacy.module.css"

export default function Privacy() {
  return (
    <div className={styles.page}>
      <h1>Privacy Policy</h1>

      <p>
        At Smart Shopping Cart, we value your privacy and are committed
        to protecting your personal information.
      </p>

      <section>
        <h3>Information We Collect</h3>
        <p>
          We collect basic information such as name, email address,
          shipping details, and order history to process your purchases.
        </p>
      </section>

      <section>
        <h3>How We Use Your Data</h3>
        <ul>
          <li>To process and deliver orders</li>
          <li>To improve user experience</li>
          <li>To provide customer support</li>
        </ul>
      </section>

      <section>
        <h3>Data Protection</h3>
        <p>
          Your data is securely stored and never sold or shared with
          third parties.
        </p>
      </section>

      <section>
        <h3>Cookies</h3>
        <p>
          We use cookies to enhance functionality and analyze site
          traffic.
        </p>
      </section>
    </div>
  )
}
