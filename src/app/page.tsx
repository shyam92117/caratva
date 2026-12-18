import Link from "next/link";
import { HeroStone } from "@/components/home/HeroStone";
import { Houses } from "@/components/home/Houses";
import { EarthToFinger } from "@/components/home/EarthToFinger";
import { StoneOfTheDay } from "@/components/home/StoneOfTheDay";
import { FindYourStone } from "@/components/home/FindYourStone";
import { SameLight } from "@/components/home/SameLight";
import { Closing } from "@/components/home/Closing";
import { TalkButton } from "@/components/TalkButton";
import styles from "./page.module.css";

export default function Home() {
  return (
    <>
      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={`wrap ${styles.heroGrid}`}>
          <div className={styles.heroText}>
            <h1 id="hero-title" className={styles.heroTitle}>
              Every stone, with its proof.
            </h1>
            <p className={styles.heroLede}>Certified diamonds and natural gems from India&rsquo;s cutting floors. Each comes with its report, the name of the town that cut it, and a price you can read line by line.</p>
            <div className={styles.heroActions}>
              <Link href="/stones?house=natural" className="button">Find your stone</Link>
              <TalkButton className="button quiet">Talk to a gemologist</TalkButton>
            </div>
          </div>
          <HeroStone />
        </div>
      </section>
      <Houses />
      <EarthToFinger />
      <StoneOfTheDay />
      <FindYourStone />
      <SameLight />
      <Closing />
    </>
  );
}
