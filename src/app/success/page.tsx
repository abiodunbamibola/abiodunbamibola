'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getCourtForState } from '@/lib/courts';

interface FilingRecord {
  aNumber: string;
  detaineeFirstName: string;
  detaineeLastName: string;
  dateOfBirth: string;
  countryOfOrigin: string;
  dateDetained: string;
  detentionFacility: string;
  detentionState: string;
  filerFirstName: string;
  filerLastName: string;
  relationship: string;
  filerEmail: string;
  filerPhone: string;
  filerAddress: string;
  filerCity: string;
  filerState: string;
  filerZip: string;
  paymentIntentId: string;
  filedAt: string;
}

function generateRefNumber(paymentIntentId: string): string {
  const suffix = paymentIntentId.slice(-8).toUpperCase();
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  return `HN-${date}-${suffix}`;
}

export default function SuccessPage() {
  const [filing, setFiling] = useState<FilingRecord | null>(null);
  const [refNumber, setRefNumber] = useState('');

  useEffect(() => {
    const stored = sessionStorage.getItem('habeas_filing');
    if (stored) {
      const record: FilingRecord = JSON.parse(stored);
      setFiling(record);
      setRefNumber(generateRefNumber(record.paymentIntentId));
    }
  }, []);

  if (!filing) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">No filing data found.</p>
          <Link href="/file" className="btn-primary">Start a New Filing</Link>
        </div>
      </div>
    );
  }

  const courtInfo = getCourtForState(filing.detentionState);
  const court = courtInfo?.court;
  const filedDate = new Date(filing.filedAt);
  const deadlineDate = new Date(filedDate.getTime() + 3 * 24 * 60 * 60 * 1000);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-sm text-gray-500 hover:text-gray-700">← Home</Link>
          <div>
            <span className="text-lg font-black text-red-700">HABEAS</span>
            <span className="text-lg font-black text-gray-900">NOW</span>
          </div>
          <div />
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-10 space-y-8">
        {/* Success banner */}
        <div className="bg-green-600 text-white rounded-2xl p-8 text-center shadow-lg">
          <div className="text-5xl mb-4">✅</div>
          <h1 className="text-3xl font-black mb-2">Petition Initiated</h1>
          <p className="text-green-100 text-lg mb-4">
            Payment received. Your emergency habeas corpus filing has been processed.
          </p>
          <div className="bg-green-700 rounded-xl px-6 py-3 inline-block">
            <p className="text-xs text-green-300 uppercase tracking-wider font-semibold mb-1">Filing Reference Number</p>
            <p className="text-2xl font-black font-mono tracking-wider">{refNumber}</p>
          </div>
        </div>

        {/* CRITICAL NEXT STEPS */}
        <div className="bg-red-50 border-2 border-red-500 rounded-2xl overflow-hidden">
          <div className="bg-red-700 px-6 py-4">
            <h2 className="text-white font-black text-xl">CRITICAL NEXT STEPS — Act Within 24–48 Hours</h2>
          </div>
          <div className="px-6 py-6 space-y-4">
            {[
              {
                num: '1',
                title: 'File the Petition at the Federal Court',
                body: court
                  ? `Take or mail the petition to: ${court.name}, ${court.address}, ${court.city}, ${court.state} ${court.zip}. Pay the $5 filing fee at the clerk's window (or by check). Request an emergency TRO (Temporary Restraining Order) against transfer simultaneously.`
                  : 'File at the federal district court in the state of detention. Pay the $5 filing fee at the clerk\'s window.',
                urgent: true,
              },
              {
                num: '2',
                title: 'Serve ICE & the Facility Warden',
                body: 'After filing, serve copies on: (1) the warden of the detention facility, (2) the ICE Field Office Director, and (3) the U.S. Attorney\'s Office. Keep proof of service.',
                urgent: true,
              },
              {
                num: '3',
                title: 'Request Emergency Stay of Removal',
                body: 'If the detainee has a removal order, simultaneously file an Emergency Motion for Stay of Removal to prevent deportation while the habeas petition is pending.',
                urgent: true,
              },
              {
                num: '4',
                title: 'Contact an Immigration Attorney',
                body: 'A licensed immigration attorney should review and, if possible, be the attorney of record on the petition. See the emergency legal resources below. Many offer free emergency consultations for detainee cases.',
                urgent: false,
              },
              {
                num: '5',
                title: 'Monitor Transfer Activity',
                body: 'Call the ICE Detainee Locator at 1-888-351-4024 or visit locator.ice.gov to track the detainee\'s location. If a transfer occurs, notify the court immediately and request jurisdiction be maintained.',
                urgent: false,
              },
            ].map(({ num, title, body, urgent }) => (
              <div key={num} className={`rounded-xl p-4 ${urgent ? 'bg-white border border-red-200' : 'bg-gray-50 border border-gray-200'}`}>
                <div className="flex items-start gap-3">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-black shrink-0 mt-0.5 ${urgent ? 'bg-red-700 text-white' : 'bg-gray-400 text-white'}`}>
                    {num}
                  </div>
                  <div>
                    <h3 className={`font-black mb-1 ${urgent ? 'text-red-800' : 'text-gray-800'}`}>{title}</h3>
                    <p className="text-sm text-gray-700 leading-relaxed">{body}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Filing details */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
          <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
            <h2 className="font-black text-gray-900 text-lg">Filing Details</h2>
          </div>
          <div className="px-6 py-5 grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">Petitioner</p>
              <p className="font-semibold text-gray-900">{filing.filerFirstName} {filing.filerLastName}</p>
              <p className="text-gray-600">{filing.relationship}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">Detainee</p>
              <p className="font-semibold text-gray-900">{filing.detaineeFirstName} {filing.detaineeLastName}</p>
              <p className="font-mono text-gray-600">{filing.aNumber}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">Detention Location</p>
              <p className="text-gray-900">{filing.detentionFacility || 'Facility not specified'}</p>
              <p className="text-gray-600">{filing.detentionState}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">Filing Court</p>
              <p className="font-semibold text-gray-900">{court?.name ?? 'See filing instructions'}</p>
              <p className="text-gray-600">{court ? `${court.circuit}` : ''}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">Filed At</p>
              <p className="text-gray-900">{filedDate.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">Suggested Physical Filing Deadline</p>
              <p className="font-semibold text-red-700">{deadlineDate.toLocaleDateString()} (within 72 hours)</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">Legal Basis</p>
              <p className="text-gray-900">28 U.S.C. § 2241 — Habeas Corpus</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">Reference Number</p>
              <p className="font-mono font-bold text-gray-900">{refNumber}</p>
            </div>
          </div>
        </div>

        {/* Petition template */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
          <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="font-black text-gray-900 text-lg">Petition Template</h2>
            <button
              onClick={() => window.print()}
              className="text-sm text-red-700 font-semibold hover:underline"
            >
              Print / Save PDF
            </button>
          </div>
          <div className="px-6 py-6">
            <div id="petition-document" className="font-mono text-sm leading-relaxed text-gray-800 bg-gray-50 rounded-xl p-6 border border-gray-200 whitespace-pre-wrap">
{`IN THE UNITED STATES DISTRICT COURT
FOR THE ${court ? courtInfo.stateName.toUpperCase() : '[STATE]'} DISTRICT

-------------------------------------------

In re ${filing.detaineeFirstName.toUpperCase()} ${filing.detaineeLastName.toUpperCase()},

  Petitioner,

    vs.

WARDEN OF ${filing.detentionFacility.toUpperCase() || '[DETENTION FACILITY]'},
FIELD OFFICE DIRECTOR, U.S. IMMIGRATION
AND CUSTOMS ENFORCEMENT,

  Respondents.

Case No.: _____________

-------------------------------------------

EMERGENCY PETITION FOR WRIT OF HABEAS CORPUS
PURSUANT TO 28 U.S.C. § 2241

-------------------------------------------

PETITIONER ${filing.filerFirstName.toUpperCase()} ${filing.filerLastName.toUpperCase()},
on behalf of ${filing.detaineeFirstName} ${filing.detaineeLastName},
respectfully petitions this Court for a Writ of
Habeas Corpus.

A-Number: ${filing.aNumber}
Date of Birth: ${filing.dateOfBirth}
Country of Origin: ${filing.countryOfOrigin}
Date of Detention: ${filing.dateDetained}
Current Facility: ${filing.detentionFacility || '[FACILITY NAME]'}

JURISDICTION: This Court has jurisdiction under
28 U.S.C. § 2241(c)(3) because Petitioner is in
custody in violation of the Constitution and laws
of the United States.

VENUE: Venue is proper in this district because
Petitioner is physically detained within this
district.

GROUNDS FOR RELIEF:
1. The detention is unlawful and in violation of
   due process under the Fifth Amendment.
2. Respondents have failed to provide a bond
   hearing as required by law.
3. The continued detention without a meaningful
   bond hearing violates Petitioner's rights.

RELIEF REQUESTED:
1. Issue a Writ of Habeas Corpus requiring
   Respondents to immediately release Petitioner
   or provide a bond hearing.
2. Issue a Temporary Restraining Order prohibiting
   transfer of Petitioner to any facility outside
   this Court's jurisdiction.
3. Such other relief as the Court deems just.

Respectfully submitted,

_______________________________
${filing.filerFirstName} ${filing.filerLastName}
${filing.filerAddress}
${filing.filerCity}, ${filing.filerState} ${filing.filerZip}
${filing.filerPhone}
${filing.filerEmail}

Date: ${new Date().toLocaleDateString()}

[NOTE: This is a template. Have an attorney review
before filing. The court clerk can assist with
pro se filing requirements.]`}
            </div>
          </div>
        </div>

        {/* Emergency legal resources */}
        <div className="bg-gray-900 text-white rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-700">
            <h2 className="font-black text-lg">Emergency Legal Resources — Call Now</h2>
          </div>
          <div className="px-6 py-5 grid sm:grid-cols-2 gap-4 text-sm">
            {[
              { name: 'ACLU Immigrants\' Rights', phone: '(212) 549-2500' },
              { name: 'RAICES Emergency Hotline', phone: '(210) 222-0964' },
              { name: 'Nat\'l Immigration Law Center', phone: '(213) 639-3900' },
              { name: 'ICE Detainee Locator', phone: '1-888-351-4024' },
              { name: 'Immigrant Legal Resource Center', phone: '(415) 255-9499' },
              { name: 'National Immigration Project', phone: '(617) 227-9727' },
            ].map((r) => (
              <div key={r.name} className="flex justify-between items-center bg-gray-800 rounded-xl px-4 py-3">
                <span className="text-gray-300">{r.name}</span>
                <a href={`tel:${r.phone.replace(/\D/g, '')}`} className="font-bold text-yellow-400 hover:text-yellow-300">
                  {r.phone}
                </a>
              </div>
            ))}
          </div>
        </div>

        {/* Another filing */}
        <div className="text-center pb-8">
          <p className="text-gray-500 text-sm mb-4">Need to file for another person?</p>
          <Link href="/file" className="btn-secondary">
            Start Another Filing
          </Link>
        </div>
      </main>

      <footer className="bg-gray-900 text-gray-500 text-xs text-center px-6 py-6">
        This service provides petition document templates only, not legal advice.
        Always consult a licensed immigration attorney. Reference: {refNumber}
      </footer>
    </div>
  );
}
