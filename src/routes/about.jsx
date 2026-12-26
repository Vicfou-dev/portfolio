import { WhatsApp } from '../components/Contact'
import { useOutletContext } from 'react-router'
import { Reading } from '../components/Reading'

export const handle = {
  metadata: (fr) =>
    fr
      ? [
          'À propos de Victor Morel | COO de PowerX',
          'Parcours de Victor Morel, COO de PowerX et cofondateur de Talkr.ai. Projets d’IA vocale, produits, formation à l’EPSI et coordonnées.',
        ]
      : [
          'About Victor Morel | COO at PowerX',
          'Background and contact details for Victor Morel, PowerX COO and Talkr.ai co-founder. Voice AI projects, products and education at EPSI.',
        ],
}

function Topic({ id, title, children }) {
  return (
    <section id={id} className="topic">
      <h2>{title}</h2>
      <div className="body-copy">{children}</div>
    </section>
  )
}

export default function About() {
  const { fr } = useOutletContext()
  return (
    <Reading>
      <article className="profile">
        <div className="mast">
          <h1>
            Victor
            <br /> Morel
          </h1>
          <p>
            {fr
              ? 'Victor Morel est le COO de PowerX. Il est français et basé à Paris. Il a cofondé Talkr.ai et en a été le CTO.'
              : 'Victor Morel is the COO of PowerX. He is French and based in Paris. He co-founded Talkr.ai and served as its CTO.'}
          </p>
        </div>
        <Topic
          id="powerx"
          title={
            fr
              ? 'Quel est son rôle chez PowerX ?'
              : 'What does Victor Morel do at PowerX?'
          }
        >
          <p>
            {fr
              ? 'Victor Morel est directeur des opérations (COO) de '
              : 'Victor Morel is Chief Operating Officer (COO) at '}
            <a href="https://www.powerx.one/">PowerX</a>
            {fr
              ? '. Ce portefeuille crypto en auto-garde réunit un fil social, la messagerie, la vidéo et l’échange de cryptoactifs sous une même identité.'
              : '. PowerX is a self-custodial crypto wallet that brings a social feed, messaging, video and crypto exchange together under one identity.'}
          </p>
        </Topic>
        <Topic
          id="talkr"
          title={fr ? 'Qu’est-ce que Talkr.ai ?' : 'What is Talkr.ai?'}
        >
          <p>
            {fr
              ? 'Talkr.ai est une startup française spécialisée dans l’intelligence artificielle vocale. Victor Morel en est le cofondateur et l’ancien directeur technique (CTO).'
              : 'Talkr.ai is a French voice AI startup. Victor Morel is its co-founder and former Chief Technology Officer (CTO).'}
          </p>
          <p>
            {fr
              ? 'Victor Morel a présenté les solutions d’IA vocale de Talkr.ai lors de quatre éditions du CES à Las Vegas.'
              : 'Victor Morel presented Talkr.ai’s voice AI solutions at four editions of CES in Las Vegas.'}
          </p>
        </Topic>
        <Topic
          id="projects"
          title={
            fr
              ? 'Avec quelles entreprises a‑t‑il travaillé ?'
              : 'Which companies has he worked with?'
          }
        >
          <p>
            {fr
              ? 'Chez Talkr.ai, Victor Morel a travaillé sur les assistants vocaux des centres d’appels d’EDF. Pour Naval Group, il a travaillé sur une application de diffusion d’informations critiques en temps réel et sur un chatbot de formation des équipages.'
              : 'At Talkr.ai, Victor Morel worked on voice assistants for EDF’s call centers. His work for Naval Group included an app for sharing critical information in real time and a chatbot for crew training.'}
          </p>
          <p>
            {fr
              ? 'Avec Talkr.ai, Victor Morel a contribué à Common Voice de Mozilla et a travaillé sur l’intégration de Talkr.ai à Genesys Cloud.'
              : 'Through Talkr.ai, Victor Morel contributed to Mozilla’s Common Voice and worked on the integration of Talkr.ai with Genesys Cloud.'}
          </p>
        </Topic>
        <Topic
          id="products"
          title={
            fr ? 'Quels produits a‑t‑il créés ?' : 'What products has he built?'
          }
        >
          <p>
            {fr
              ? 'Victor Morel a créé au moins cinq produits. Au total, ses produits comptent plus de 10 000 utilisateurs et traitent plus de 5 millions de requêtes par jour.'
              : 'Victor Morel has built at least five products. Collectively, his products have over 10,000 users and handle over 5 million requests per day.'}
          </p>
          <ul>
            <li>
              <strong>Cadence</strong>{' '}
              {fr
                ? 'propose du coaching par IA sur iOS et Android.'
                : 'offers AI coaching on iOS and Android.'}
            </li>
            <li>
              <strong>Yunaza</strong>{' '}
              {fr
                ? 'est une application d’IA consacrée à l’introspection et aux relations. Elle sera bientôt disponible.'
                : 'is an upcoming AI app for self-reflection and relationships.'}
            </li>
            <li>
              <a href="https://manju.pro/">manju.pro</a>{' '}
              {fr
                ? 'traduit le texte dans les images.'
                : 'translates text in images.'}
            </li>
          </ul>
        </Topic>
        <Topic
          id="epsi"
          title={fr ? 'Quelle est sa formation ?' : 'Where did he study?'}
        >
          <p>
            {fr
              ? 'Victor Morel a étudié l’informatique à l’EPSI de 2016 à 2021 et y a obtenu un diplôme de niveau master. Il a ensuite enseigné à l’EPSI de 2021 à 2023.'
              : 'Victor Morel studied computer science at EPSI from 2016 to 2021, earning a master’s-level qualification. He taught at EPSI from 2021 to 2023.'}
          </p>
        </Topic>
        <Topic
          id="contact-details"
          title={fr ? 'Comment le contacter ?' : 'How can I contact him?'}
        >
          <p>
            {fr
              ? 'Vous pouvez joindre Victor Morel par e-mail à '
              : 'You can reach Victor Morel by email at '}
            <a href="mailto:victormorel.pro@gmail.com">
              victormorel.pro@gmail.com
            </a>
            {fr ? ', sur ' : ', on '}
            <WhatsApp inline />
            {fr ? ' ou sur ' : ' or on '}
            <a href="https://www.linkedin.com/in/victor-morel-pro">LinkedIn</a>.
          </p>
        </Topic>
      </article>
    </Reading>
  )
}
