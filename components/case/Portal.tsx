import './portal.css';

/* The dealer portal before and after, redrawn from the facts in the case study. Not a screenshot: the tyres,
   the filter names and the layout are made up. What each side could do is not. */
export default function Portal() {
  return (
    <figure className="pt">
      <div className="pt-two">
        <section aria-label="Before">
          <p className="pt-when">Before</p>
          <div className="pt-screen">
            <p className="pt-title">Find a tyre</p>
            <ul className="pt-filters">{['Vehicle', 'Width', 'Profile', 'Rim'].map((f) => <li key={f}>{f}<span aria-hidden="true">Choose</span></li>)}</ul>
            <div className="pt-wait"><b>Loading every tyre</b><i aria-hidden="true" /><span>30 seconds or more</span></div>
          </div>
          <p>Dealers worked through filters to find a tyre they could already name. The page fetched everything first.</p>
        </section>
        <section aria-label="After">
          <p className="pt-when">After</p>
          <div className="pt-screen">
            <div className="pt-find"><span>Model number</span><b>Heron 205</b><ul><li>Heron 205/55 R16</li><li>Heron 205/60 R16</li></ul></div>
            <div className="pt-cols">
              <div><p>Frequent orders</p><ul><li>Tarn 185/60 R15</li><li>Birch 295/70 R22</li></ul><p>Past orders</p><ul><li>Last order <mark>Copy and send again</mark></li></ul></div>
              <div className="pt-basket"><p>Basket</p><ul><li>4 × Heron 205/55 R16</li></ul><p>Address</p><p>Payment</p></div>
            </div>
          </div>
          <p>They type the model, reorder the usual or copy a past order. The basket, address and payment stay on the same page.</p>
        </section>
      </div>
      <figcaption>Redrawn for this site from the facts on this page. These aren’t screenshots, and the tyres, filter names and layout are made up.</figcaption>
    </figure>
  );
}
