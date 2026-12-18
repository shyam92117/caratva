import { TalkButton } from "@/components/TalkButton";
import { ContactForm } from "@/components/ContactForm";
import styles from "./Closing.module.css";

const promises = [
  { title: "GIA and IGI reports", text: "Every diamond over 0.30 ct, checkable on the lab's own site" },
  { title: "BIS hallmarked gold", text: "With HUID on every piece" },
  { title: "Written buyback", text: "For natural diamonds, at a stated share of today's price" },
  { title: "Insured delivery", text: "Sealed, with OTP handover" },
  { title: "15-day returns", text: "On ready pieces, no questions asked" },
];

/** Blocks 7 to 10: made by hand, proof, the locked door, and a person to talk to. */
export function Closing() {
  return (
    <>
      <section className={`section wrap ${styles.hand}`} aria-labelledby="hand-title">
        <div>
          <h2 id="hand-title" className="title">Made by hand</h2>
          <p className="lede">Every piece is set by a named karigar, and their name and town travel with it on a signed card. Films from our workshops arrive with the first collection.</p>
        </div>
        <ol className={styles.steps}>
          <li><span className="num">Surat</span> Cutting and polishing</li>
          <li><span className="num">Jaipur</span> Coloured gems</li>
          <li><span className="num">Mumbai</span> Setting, in Zaveri Bazaar</li>
        </ol>
      </section>

      <section className={styles.proof} aria-label="Our promises">
        <ul className="wrap">
          {promises.map((p) => (
            <li key={p.title}>
              <strong>{p.title}</strong>
              <span>{p.text}</span>
            </li>
          ))}
        </ul>
      </section>

      <section id="vault" className={`section ${styles.vault}`} aria-labelledby="vault-title">
        <div className={`wrap ${styles.vaultGrid}`}>
          <div className={styles.door} aria-hidden>
            <span className={styles.seam} />
            <span className={styles.lock} />
          </div>
          <div>
            <p className={`deva ${styles.deva}`} lang="hi">तिजोरी</p>
            <h2 id="vault-title" className="title">The vault</h2>
            <p className="lede">One-of-one stones that are never shown publicly. Members see them first, by invitation only.</p>
            <ul className={`num ${styles.seats}`} aria-label="Seats taken per city">
              <li><span>Mumbai</span> 213 of 250</li>
              <li><span>Delhi</span> 168 of 250</li>
              <li><span>Surat</span> 91 of 150</li>
            </ul>
            <details className={styles.ask}>
              <summary className="button quiet">Request an invitation</summary>
              <div className={styles.askBody}>
                <ContactForm
                  target="requests"
                  kind="invitation"
                  withMessage
                  submitLabel="Request my invitation"
                  doneTitle="Your request is with us"
                  doneText="A member of the vault team will call you. Invitations are reviewed by hand."
                  idPrefix="vault"
                />
              </div>
            </details>
          </div>
        </div>
      </section>

      <section className="section wrap" aria-labelledby="talk-title-home">
        <h2 id="talk-title-home" className="title">Talk to a gemologist</h2>
        <p className="lede">A real person with a name, never a chatbot. Choose how you&rsquo;d like to meet the stone.</p>
        <div className={styles.channels}>
          <div>
            <h3>WhatsApp</h3>
            <p>Photos, videos and answers, usually within minutes in working hours.</p>
            <TalkButton detail={{ channel: "whatsapp" }}>Message us</TalkButton>
          </div>
          <div>
            <h3>Video call</h3>
            <p>See your stone under a loupe, live, from our vault desk.</p>
            <TalkButton detail={{ channel: "video" }} className="button quiet">Book a call</TalkButton>
          </div>
          <div>
            <h3>Home visit</h3>
            <p>In Mumbai, Surat and Delhi, with a gemologist and an insured courier.</p>
            <TalkButton detail={{ channel: "visit" }} className="button quiet">Book a visit</TalkButton>
          </div>
        </div>
      </section>
    </>
  );
}
