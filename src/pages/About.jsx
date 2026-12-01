import Navbar from "../components/Navbar";

function About() {
  return (
    <>
      <Navbar />

      <main className="about-page">
        <h1>About SmartQueue</h1>

        <p>
          SmartQueue helps patients book clinic appointments
          and track their queue easily.
        </p>

        <h2>Our Goal</h2>

        <p>
          Our goal is to reduce waiting time and make clinic
          visits simple and convenient.
        </p>
      </main>
    </>
  );
}

export default About;