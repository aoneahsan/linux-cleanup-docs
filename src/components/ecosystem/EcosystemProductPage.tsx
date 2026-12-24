import { NewTab } from '@site/src/components/NewTab';
import React from 'react';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import OWNER from '@site/src/data/owner-profile.json';
import { fill } from './shared';

const PERSON_ID = 'https://aoneahsan.com/#person';

interface ProductCopy { card: string; title: string; intro: string; sections: { heading: string; body: string }[]; facts: string[] }
interface Copy { ecosystem: { band: Record<string, string>; detail: Record<string, string>; kind: Record<string, string>; products: Record<string, ProductCopy> } }
interface Product { id: string; name: string; visitName: string; kind: string; liveUrl: string; facts: { id: string; checked: string }[] }

/** An app's record, or for the builder's own site a WebSite about the Person every page already names. */
function jsonLd(product: Product, description: string): object {
  const about = { '@context': 'https://schema.org', name: product.name, url: product.liveUrl, description };
  return product.kind === 'person'
    ? { ...about, '@type': 'WebSite', about: { '@type': 'Person', '@id': PERSON_ID, name: OWNER.person.name, url: OWNER.person.url, jobTitle: OWNER.person.jobTitle } }
    : { ...about, '@type': 'SoftwareApplication', applicationCategory: 'UtilitiesApplication', publisher: { '@id': 'https://zaions.com/#organization' }, creator: { '@id': PERSON_ID } };
}

/** /ecosystem/<id>: one product, written from this site's own angle (four answer-first questions). */
export default function EcosystemProductPage({ copy, product }: { copy: Copy; product: Product }): React.JSX.Element {
  const e = copy.ecosystem;
  const c = e.products[product.id];
  const checked = product.facts.filter((f) => c.facts.includes(f.id)).reduce((d, f) => (f.checked > d ? f.checked : d), '');
  return (
    <Layout description={c.intro}>
      <Head>
        {/* The product title alone: with the site suffix most titles pass sixty characters. */}
        <title>{c.title}</title>
        <meta property="og:title" content={c.title} />
        <script type="application/ld+json">{JSON.stringify(jsonLd(product, c.intro))}</script>
      </Head>
      <main className="container margin-vert--lg eco-page">
        <p className="eco-eyebrow"><Link to="/ecosystem">{e.detail.back}</Link></p>
        <div className="eco-card-top">
          <img src={`/ecosystem/${product.id}.svg`} alt="" width={56} height={56} />
          <small>{e.kind[product.kind] ?? product.kind}</small>
        </div>
        <h1>{c.title}</h1>
        <p className="eco-lead">{c.intro}</p>
        <p><a className="button button--primary" href={product.liveUrl} target="_blank" rel="noopener">{fill(e.band.visit, { product: product.visitName })} <span aria-hidden="true">↗</span><NewTab /></a></p>
        {c.sections.map((s) => (
          <section key={s.heading}>
            <h2>{s.heading}</h2>
            <p>{s.body}</p>
          </section>
        ))}
        <p className="eco-note">{fill(product.kind === 'person' ? e.detail.factsPerson : e.detail.facts, { date: checked })}</p>
      </main>
    </Layout>
  );
}
