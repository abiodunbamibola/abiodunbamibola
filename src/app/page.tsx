import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Emergency banner */}
      <div className="bg-red-700 text-white text-center py-2 px-4 text-sm font-semibold tracking-wide">
        EVERY MINUTE COUNTS — ICE CAN TRANSFER WITHOUT NOTICE
      </div>

      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div>
            <span className="text-xl font-black text-red-700 tracking-tight">HABEAS</span>
            <span className="text-xl font-black text-gray-900 tracking-tight">NOW</span>
          </div>
          <div className="text-sm text-gray-500">
            Emergency Legal Filing Service
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <section className="bg-gradient-to-b from-red-700 to-red-900 text-white px-6 py-16 md:py-24">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-red-600 rounded-full px-4 py-1.5 text-sm font-semibold mb-6">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white"></span>
              </span>
              EMERGENCY ACTION REQUIRED
            </div>

            <h1 className="text-4xl md:text-5xl font-black leading-tight mb-6">
              Your loved one was detained.<br />
              <span className="text-yellow-300">Act in the next few hours.</span>
            </h1>

            <p className="text-xl text-red-100 mb-8 leading-relaxed max-w-2xl mx-auto">
              ICE can transfer detainees to Texas or Louisiana — courts where{' '}
              <strong className="text-white">over 90% of habeas petitions are denied.</strong>{' '}
              Filing now locks in jurisdiction in a more favorable federal court.
            </p>

            <Link href="/file" className="btn-primary bg-yellow-400 text-gray-900 hover:bg-yellow-300 focus:ring-yellow-200 text-xl px-10 py-5">
              File Emergency Petition — $105
            </Link>

            <p className="mt-4 text-red-200 text-sm">
              $5 court filing fee + $100 processing &nbsp;·&nbsp; Takes under 5 minutes
            </p>
          </div>
        </section>

        {/* How it works */}
        <section className="bg-white px-6 py-16">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-black text-center text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-center text-gray-500 mb-12 text-lg">
              From detained to petition-filed in under 5 minutes
            </p>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  step: '01',
                  title: 'Enter Their A-Number',
                  desc: 'The Alien Registration Number appears on any USCIS notice, EAD card, or immigration document. We use it to identify the detainee and their current holding location.',
                  icon: '🔢',
                },
                {
                  step: '02',
                  title: 'Confirm Jurisdiction',
                  desc: 'We automatically identify the correct federal district court based on the detention facility\'s location — locking in a favorable circuit before ICE can move them.',
                  icon: '⚖️',
                },
                {
                  step: '03',
                  title: 'Pay & File',
                  desc: 'Pay the $5 federal court filing fee and $100 processing fee. You\'ll immediately receive your petition document and exact filing instructions.',
                  icon: '📄',
                },
              ].map(({ step, title, desc, icon }) => (
                <div key={step} className="text-center">
                  <div className="text-4xl mb-3">{icon}</div>
                  <div className="text-xs font-black text-red-700 tracking-widest mb-2">STEP {step}</div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{title}</h3>
                  <p className="text-gray-600 leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Why jurisdiction matters */}
        <section className="bg-gray-50 px-6 py-16 border-t border-gray-200">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-black text-center text-gray-900 mb-10">
              Why Jurisdiction Is Life-Changing
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
                <div className="text-2xl mb-3">⚠️</div>
                <h3 className="font-black text-red-800 text-lg mb-2">5th Circuit (Texas & Louisiana)</h3>
                <ul className="text-red-700 space-y-2 text-sm">
                  <li className="flex gap-2"><span>✗</span> Denies over 90% of immigration habeas petitions</li>
                  <li className="flex gap-2"><span>✗</span> Where ICE routinely transfers detainees</li>
                  <li className="flex gap-2"><span>✗</span> Dilley, Port Isabel, Laredo, Winn, Pine Prairie facilities</li>
                  <li className="flex gap-2"><span>✗</span> Very limited due-process protections recognized</li>
                </ul>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-2xl p-6">
                <div className="text-2xl mb-3">✅</div>
                <h3 className="font-black text-green-800 text-lg mb-2">2nd, 3rd, 9th Circuits (NY, NJ, CA)</h3>
                <ul className="text-green-700 space-y-2 text-sm">
                  <li className="flex gap-2"><span>✓</span> Significantly higher success rates for detainees</li>
                  <li className="flex gap-2"><span>✓</span> Broader recognition of due-process rights</li>
                  <li className="flex gap-2"><span>✓</span> Courts of Appeals provide stronger protections</li>
                  <li className="flex gap-2"><span>✓</span> Filing now preserves jurisdiction in home circuit</li>
                </ul>
              </div>
            </div>
            <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-2xl p-6 text-center">
              <p className="text-yellow-800 font-semibold text-lg">
                Under <em>Padilla v. Kentucky</em> and <em>Zadvydas v. Davis</em>, filing a habeas petition
                (28 U.S.C. § 2241) in the district where your loved one is currently held{' '}
                <strong>locks in that court's jurisdiction</strong> — even if ICE later transfers them.
              </p>
            </div>
          </div>
        </section>

        {/* Fee breakdown */}
        <section className="bg-white px-6 py-16 border-t border-gray-200">
          <div className="max-w-lg mx-auto">
            <h2 className="text-3xl font-black text-center text-gray-900 mb-10">Fee Breakdown</h2>
            <div className="bg-gray-50 rounded-2xl overflow-hidden border border-gray-200">
              <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200">
                <span className="text-gray-700">Federal Court Filing Fee (28 U.S.C. § 1914)</span>
                <span className="font-bold text-gray-900">$5.00</span>
              </div>
              <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200">
                <div>
                  <p className="text-gray-700">Petition Preparation & Processing</p>
                  <p className="text-xs text-gray-500 mt-0.5">Document drafting, court identification, filing instructions</p>
                </div>
                <span className="font-bold text-gray-900 ml-4 shrink-0">$100.00</span>
              </div>
              <div className="flex justify-between items-center px-6 py-4 bg-red-700 text-white">
                <span className="font-black text-lg">Total</span>
                <span className="font-black text-2xl">$105.00</span>
              </div>
            </div>
            <div className="mt-8 text-center">
              <Link href="/file" className="btn-primary w-full justify-center text-xl py-5">
                Start Emergency Filing Now
              </Link>
            </div>
          </div>
        </section>

        {/* Emergency resources */}
        <section className="bg-gray-900 text-white px-6 py-12 border-t border-gray-200">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-black mb-6 text-center">Free Emergency Legal Resources</h2>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 text-sm">
              {[
                { name: 'ACLU Immigrants\' Rights Project', phone: '(212) 549-2500', url: 'aclu.org/immigrants-rights' },
                { name: 'National Immigration Law Center', phone: '(213) 639-3900', url: 'nilc.org' },
                { name: 'RAICES Emergency Hotline', phone: '(210) 222-0964', url: 'raicestexas.org' },
                { name: 'Immigrant Legal Resource Center', phone: '(415) 255-9499', url: 'ilrc.org' },
                { name: 'Catholic Legal Immigration Network', phone: '(301) 772-4300', url: 'cliniclegal.org' },
                { name: 'National Immigration Project', phone: '(617) 227-9727', url: 'nationalimmigrationproject.org' },
              ].map((r) => (
                <div key={r.name} className="bg-gray-800 rounded-xl p-4">
                  <p className="font-semibold text-white mb-1">{r.name}</p>
                  <p className="text-gray-400">{r.phone}</p>
                  <p className="text-gray-500 text-xs mt-1">{r.url}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 px-6 py-8 border-t border-gray-700">
        <div className="max-w-4xl mx-auto text-center text-sm space-y-2">
          <p className="font-semibold text-gray-300">Legal Disclaimer</p>
          <p>
            This service assists with petition preparation only and does not constitute legal advice.
            The information provided is for general educational purposes. We strongly recommend consulting
            a licensed immigration attorney. Filing a habeas petition does not guarantee release or a
            favorable outcome. Results may vary based on jurisdiction, case facts, and applicable law.
          </p>
          <p className="mt-4 text-xs text-gray-600">
            Habeas Now &copy; {new Date().getFullYear()} &nbsp;·&nbsp; Emergency Legal Filing Service
          </p>
        </div>
      </footer>
    </div>
  );
}
