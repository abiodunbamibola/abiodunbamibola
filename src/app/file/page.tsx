'use client';

import { useState, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { getStripe } from '@/lib/stripe';
import { getCourtForState, US_STATES, type StateInfo } from '@/lib/courts';

interface FilingData {
  // Step 1: Detainee
  aNumber: string;
  detaineeFirstName: string;
  detaineeLastName: string;
  dateOfBirth: string;
  countryOfOrigin: string;
  dateDetained: string;
  detentionFacility: string;
  detentionState: string;

  // Step 2: Filer (petitioner)
  filerFirstName: string;
  filerLastName: string;
  relationship: string;
  filerEmail: string;
  filerPhone: string;
  filerAddress: string;
  filerCity: string;
  filerState: string;
  filerZip: string;
}

const EMPTY: FilingData = {
  aNumber: '',
  detaineeFirstName: '',
  detaineeLastName: '',
  dateOfBirth: '',
  countryOfOrigin: '',
  dateDetained: '',
  detentionFacility: '',
  detentionState: '',
  filerFirstName: '',
  filerLastName: '',
  relationship: '',
  filerEmail: '',
  filerPhone: '',
  filerAddress: '',
  filerCity: '',
  filerState: '',
  filerZip: '',
};

const STEPS = ['Detainee Info', 'Your Info', 'Jurisdiction', 'Payment'];

function StepIndicator({ current }: { current: number }) {
  return (
    <div className="flex items-center justify-center gap-0 mb-10">
      {STEPS.map((label, idx) => {
        const done = idx < current;
        const active = idx === current;
        return (
          <div key={label} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all
                  ${done ? 'bg-green-600 border-green-600 text-white' : active ? 'bg-red-700 border-red-700 text-white' : 'bg-white border-gray-300 text-gray-400'}`}
              >
                {done ? '✓' : idx + 1}
              </div>
              <span className={`text-xs mt-1 font-medium hidden sm:block ${active ? 'text-red-700' : done ? 'text-green-600' : 'text-gray-400'}`}>
                {label}
              </span>
            </div>
            {idx < STEPS.length - 1 && (
              <div className={`w-12 sm:w-20 h-0.5 mx-1 ${done ? 'bg-green-600' : 'bg-gray-200'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

function InputField({
  label, name, type = 'text', required, value, onChange, placeholder, hint,
}: {
  label: string; name: keyof FilingData; type?: string; required?: boolean;
  value: string; onChange: (name: keyof FilingData, val: string) => void;
  placeholder?: string; hint?: string;
}) {
  return (
    <div>
      <label className="form-label" htmlFor={name}>
        {label} {required && <span className="text-red-600">*</span>}
      </label>
      {hint && <p className="text-xs text-gray-500 mb-1">{hint}</p>}
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(name, e.target.value)}
        className="form-input"
      />
    </div>
  );
}

function SelectField({
  label, name, required, value, onChange, options, placeholder,
}: {
  label: string; name: keyof FilingData; required?: boolean;
  value: string; onChange: (name: keyof FilingData, val: string) => void;
  options: { value: string; label: string }[]; placeholder?: string;
}) {
  return (
    <div>
      <label className="form-label" htmlFor={name}>
        {label} {required && <span className="text-red-600">*</span>}
      </label>
      <select
        id={name}
        name={name}
        required={required}
        value={value}
        onChange={(e) => onChange(name, e.target.value)}
        className="form-select"
      >
        <option value="">{placeholder ?? 'Select...'}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}

// ─── Step 1: Detainee Information ────────────────────────────────────────────
function Step1({ data, onChange }: { data: FilingData; onChange: (k: keyof FilingData, v: string) => void }) {
  return (
    <div className="space-y-5">
      <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
        <strong>Where to find the A-Number:</strong> On any USCIS notice, Employment Authorization Card,
        Permanent Resident Card, or immigration court documents. Format: A-XXX-XXX-XXX
      </div>

      <InputField
        label="Alien Registration Number (A-Number)"
        name="aNumber"
        required
        value={data.aNumber}
        onChange={onChange}
        placeholder="A-123-456-789"
        hint="9-digit number beginning with A — the most important piece of information"
      />

      <div className="grid sm:grid-cols-2 gap-4">
        <InputField label="First Name" name="detaineeFirstName" required value={data.detaineeFirstName} onChange={onChange} placeholder="Maria" />
        <InputField label="Last Name" name="detaineeLastName" required value={data.detaineeLastName} onChange={onChange} placeholder="Garcia" />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <InputField label="Date of Birth" name="dateOfBirth" type="date" required value={data.dateOfBirth} onChange={onChange} />
        <InputField label="Country of Origin" name="countryOfOrigin" required value={data.countryOfOrigin} onChange={onChange} placeholder="Mexico" />
      </div>

      <InputField
        label="Date Detained"
        name="dateDetained"
        type="date"
        required
        value={data.dateDetained}
        onChange={onChange}
        hint="The earlier this is, the more urgent your filing"
      />

      <InputField
        label="Detention Facility Name (if known)"
        name="detentionFacility"
        value={data.detentionFacility}
        onChange={onChange}
        placeholder="e.g., Krome Service Processing Center"
        hint="Leave blank if unknown — we'll work with the state"
      />

      <SelectField
        label="State Where Detained"
        name="detentionState"
        required
        value={data.detentionState}
        onChange={onChange}
        options={US_STATES}
        placeholder="Select state..."
      />
    </div>
  );
}

// ─── Step 2: Filer Information ────────────────────────────────────────────────
function Step2({ data, onChange }: { data: FilingData; onChange: (k: keyof FilingData, v: string) => void }) {
  return (
    <div className="space-y-5">
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-700">
        The <strong>petitioner</strong> is typically a family member, close friend, or the detainee themselves
        (through a representative). You don't need to be an attorney to file a 28 U.S.C. § 2241 petition.
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <InputField label="Your First Name" name="filerFirstName" required value={data.filerFirstName} onChange={onChange} />
        <InputField label="Your Last Name" name="filerLastName" required value={data.filerLastName} onChange={onChange} />
      </div>

      <SelectField
        label="Your Relationship to the Detainee"
        name="relationship"
        required
        value={data.relationship}
        onChange={onChange}
        options={[
          { value: 'spouse', label: 'Spouse / Partner' },
          { value: 'parent', label: 'Parent' },
          { value: 'child', label: 'Child (adult)' },
          { value: 'sibling', label: 'Sibling' },
          { value: 'other_family', label: 'Other Family Member' },
          { value: 'friend', label: 'Close Friend' },
          { value: 'attorney', label: 'Attorney / Legal Representative' },
          { value: 'self', label: 'Self (detainee filing pro se)' },
        ]}
      />

      <div className="grid sm:grid-cols-2 gap-4">
        <InputField label="Email Address" name="filerEmail" type="email" required value={data.filerEmail} onChange={onChange} placeholder="you@example.com" />
        <InputField label="Phone Number" name="filerPhone" type="tel" required value={data.filerPhone} onChange={onChange} placeholder="(555) 000-0000" />
      </div>

      <InputField label="Street Address" name="filerAddress" required value={data.filerAddress} onChange={onChange} placeholder="123 Main Street" />

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="col-span-2 sm:col-span-1">
          <InputField label="City" name="filerCity" required value={data.filerCity} onChange={onChange} />
        </div>
        <SelectField label="State" name="filerState" required value={data.filerState} onChange={onChange} options={US_STATES} placeholder="State" />
        <InputField label="ZIP Code" name="filerZip" required value={data.filerZip} onChange={onChange} placeholder="10001" />
      </div>
    </div>
  );
}

// ─── Step 3: Jurisdiction Review ─────────────────────────────────────────────
function Step3({ data }: { data: FilingData }) {
  const courtInfo: StateInfo | null = getCourtForState(data.detentionState);

  if (!courtInfo) {
    return (
      <div className="bg-yellow-50 border border-yellow-300 rounded-xl p-6 text-yellow-800">
        <p className="font-bold mb-2">State not found in our database</p>
        <p className="text-sm">
          Please contact us directly or consult an immigration attorney for jurisdiction guidance
          for {data.detentionState}.
        </p>
      </div>
    );
  }

  const { court } = courtInfo;
  const isFifthCircuit = court.circuitNumber === 5;

  return (
    <div className="space-y-6">
      {/* Jurisdiction alert */}
      {isFifthCircuit ? (
        <div className="bg-red-50 border-2 border-red-500 rounded-xl p-5">
          <div className="flex items-start gap-3">
            <span className="text-2xl">🚨</span>
            <div>
              <h3 className="font-black text-red-800 text-lg">URGENT: 5th Circuit Detected</h3>
              <p className="text-red-700 text-sm mt-1">
                {court.warning}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-green-50 border border-green-300 rounded-xl p-5">
          <div className="flex items-start gap-3">
            <span className="text-2xl">✅</span>
            <div>
              <h3 className="font-black text-green-800 text-lg">{court.circuit} — Relatively Favorable Circuit</h3>
              <p className="text-green-700 text-sm mt-1">
                Filing now secures jurisdiction in the {court.circuit}, which has a stronger track record
                of upholding detainee rights. <strong>File before any transfer occurs.</strong>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Court details */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="bg-gray-50 px-6 py-3 border-b border-gray-200">
          <h3 className="font-black text-gray-900">Filing Court</h3>
        </div>
        <div className="px-6 py-5 space-y-3">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Court</p>
            <p className="font-bold text-gray-900 text-lg">{court.name}</p>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Address</p>
              <p className="text-gray-700">{court.address}<br />{court.city}, {court.state} {court.zip}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Phone</p>
              <p className="text-gray-700">{court.phone}</p>
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Circuit</p>
            <p className="font-semibold text-gray-900">{court.circuit}</p>
          </div>
        </div>
      </div>

      {/* Petition summary */}
      <div className="bg-gray-50 border border-gray-200 rounded-xl overflow-hidden">
        <div className="bg-gray-50 px-6 py-3 border-b border-gray-200">
          <h3 className="font-black text-gray-900">Petition Summary</h3>
        </div>
        <div className="px-6 py-5 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Petitioner</span>
            <span className="font-semibold text-gray-900">{data.filerFirstName} {data.filerLastName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Respondent (Detainee)</span>
            <span className="font-semibold text-gray-900">{data.detaineeFirstName} {data.detaineeLastName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">A-Number</span>
            <span className="font-semibold font-mono text-gray-900">{data.aNumber}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Detention State</span>
            <span className="font-semibold text-gray-900">{data.detentionState}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Legal Basis</span>
            <span className="font-semibold text-gray-900">28 U.S.C. § 2241</span>
          </div>
        </div>
      </div>

      <p className="text-xs text-gray-500 leading-relaxed">
        * This filing uses the standard federal habeas corpus statute (28 U.S.C. § 2241) which applies to
        immigration detainees. The named respondent will typically be the warden of the facility or the
        District Director of ICE. After payment, you will receive the complete petition document and
        step-by-step filing instructions.
      </p>
    </div>
  );
}

// ─── Step 4: Payment ──────────────────────────────────────────────────────────
function CheckoutForm({ onSuccess }: { onSuccess: (paymentIntentId: string) => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const appUrl =
    (typeof window !== 'undefined' ? window.location.origin : '') ||
    process.env.NEXT_PUBLIC_APP_URL ||
    '';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;

    setLoading(true);
    setError(null);

    const { error: confirmError, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${appUrl}/success`,
      },
      redirect: 'if_required',
    });

    if (confirmError) {
      setError(confirmError.message ?? 'Payment failed. Please try again.');
      setLoading(false);
    } else if (paymentIntent?.status === 'succeeded') {
      onSuccess(paymentIntent.id);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Fee summary */}
      <div className="bg-gray-50 rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-3 border-b border-gray-200 bg-gray-100">
          <p className="font-bold text-gray-900 text-sm uppercase tracking-wide">Payment Summary</p>
        </div>
        <div className="px-6 py-4 space-y-2 text-sm">
          <div className="flex justify-between text-gray-700">
            <span>Federal Court Filing Fee (28 U.S.C. § 1914)</span>
            <span className="font-semibold">$5.00</span>
          </div>
          <div className="flex justify-between text-gray-700">
            <span>Petition Preparation & Processing</span>
            <span className="font-semibold">$100.00</span>
          </div>
          <div className="flex justify-between text-gray-900 font-black text-base border-t border-gray-200 pt-2 mt-2">
            <span>Total</span>
            <span>$105.00</span>
          </div>
        </div>
      </div>

      {/* Stripe Payment Element */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Card Details</p>
        <PaymentElement />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-300 rounded-xl p-4 text-red-700 text-sm">
          {error}
        </div>
      )}

      <button type="submit" disabled={!stripe || loading} className="btn-primary w-full text-xl py-5">
        {loading ? (
          <span className="flex items-center gap-2">
            <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            Processing...
          </span>
        ) : (
          'Pay $105 & Submit Filing'
        )}
      </button>

      <p className="text-center text-xs text-gray-500">
        Secured by Stripe &nbsp;·&nbsp; 256-bit SSL encryption &nbsp;·&nbsp; PCI compliant
      </p>
    </form>
  );
}

function Step4({ data, onSuccess }: { data: FilingData; onSuccess: (piId: string) => void }) {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [initError, setInitError] = useState<string | null>(null);
  const [initLoading, setInitLoading] = useState(false);
  const stripePromise = getStripe();

  const initPayment = useCallback(async () => {
    setInitLoading(true);
    setInitError(null);
    try {
      const res = await fetch('/api/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          aNumber: data.aNumber,
          detaineeName: `${data.detaineeFirstName} ${data.detaineeLastName}`,
          court: getCourtForState(data.detentionState)?.court.name ?? '',
          filerEmail: data.filerEmail,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Failed to initialize payment');
      setClientSecret(json.clientSecret);
    } catch (err: unknown) {
      setInitError(err instanceof Error ? err.message : 'Payment initialization failed');
    } finally {
      setInitLoading(false);
    }
  }, [data]);

  // Auto-initialize on mount
  useEffect(() => { initPayment(); }, [initPayment]);

  if (initLoading) {
    return (
      <div className="flex flex-col items-center py-12 gap-4">
        <svg className="animate-spin h-10 w-10 text-red-700" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
        </svg>
        <p className="text-gray-600">Initializing secure payment...</p>
      </div>
    );
  }

  if (initError) {
    return (
      <div className="space-y-4">
        <div className="bg-red-50 border border-red-300 rounded-xl p-5 text-red-700">
          <p className="font-bold mb-1">Payment Initialization Error</p>
          <p className="text-sm">{initError}</p>
        </div>
        <button onClick={initPayment} className="btn-secondary w-full">Try Again</button>
      </div>
    );
  }

  if (!clientSecret) return null;

  return (
    <Elements
      stripe={stripePromise}
      options={{ clientSecret, appearance: { theme: 'stripe', variables: { colorPrimary: '#b91c1c' } } }}
    >
      <CheckoutForm onSuccess={onSuccess} />
    </Elements>
  );
}

// ─── Main Filing Page ─────────────────────────────────────────────────────────
export default function FilePage() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<FilingData>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof FilingData, string>>>({});

  const handleChange = useCallback((key: keyof FilingData, val: string) => {
    setData((prev) => ({ ...prev, [key]: val }));
    setErrors((prev) => { const n = { ...prev }; delete n[key]; return n; });
  }, []);

  function validateStep(s: number): boolean {
    const newErrors: Partial<Record<keyof FilingData, string>> = {};

    if (s === 0) {
      if (!data.aNumber.trim()) newErrors.aNumber = 'A-Number is required';
      if (!data.detaineeFirstName.trim()) newErrors.detaineeFirstName = 'First name is required';
      if (!data.detaineeLastName.trim()) newErrors.detaineeLastName = 'Last name is required';
      if (!data.dateOfBirth) newErrors.dateOfBirth = 'Date of birth is required';
      if (!data.countryOfOrigin.trim()) newErrors.countryOfOrigin = 'Country of origin is required';
      if (!data.dateDetained) newErrors.dateDetained = 'Date detained is required';
      if (!data.detentionState) newErrors.detentionState = 'Detention state is required';
    }

    if (s === 1) {
      if (!data.filerFirstName.trim()) newErrors.filerFirstName = 'First name is required';
      if (!data.filerLastName.trim()) newErrors.filerLastName = 'Last name is required';
      if (!data.relationship) newErrors.relationship = 'Relationship is required';
      if (!data.filerEmail.trim()) newErrors.filerEmail = 'Email is required';
      if (!data.filerPhone.trim()) newErrors.filerPhone = 'Phone is required';
      if (!data.filerAddress.trim()) newErrors.filerAddress = 'Address is required';
      if (!data.filerCity.trim()) newErrors.filerCity = 'City is required';
      if (!data.filerState) newErrors.filerState = 'State is required';
      if (!data.filerZip.trim()) newErrors.filerZip = 'ZIP code is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function next() {
    if (validateStep(step)) setStep((s) => s + 1);
  }

  function handlePaymentSuccess(paymentIntentId: string) {
    // Store filing data in sessionStorage for success page
    sessionStorage.setItem(
      'habeas_filing',
      JSON.stringify({ ...data, paymentIntentId, filedAt: new Date().toISOString() })
    );
    window.location.href = '/success';
  }

  // Show inline field errors below inputs
  function fieldError(name: keyof FilingData) {
    return errors[name] ? (
      <p className="text-red-600 text-xs mt-1">{errors[name]}</p>
    ) : null;
  }

  const stepContent: Record<number, React.ReactNode> = {
    0: (
      <>
        <Step1 data={data} onChange={handleChange} />
        {Object.keys(errors).length > 0 && (
          <div className="mt-2 text-red-600 text-sm">Please fill in all required fields.</div>
        )}
        {/* Show field-level errors */}
        {(Object.keys(errors) as (keyof FilingData)[]).map((k) => fieldError(k))}
      </>
    ),
    1: (
      <>
        <Step2 data={data} onChange={handleChange} />
        {Object.keys(errors).length > 0 && (
          <div className="mt-2 text-red-600 text-sm">Please fill in all required fields.</div>
        )}
      </>
    ),
    2: <Step3 data={data} />,
    3: <Step4 data={data} onSuccess={handlePaymentSuccess} />,
  };

  const stepTitles = [
    'Detainee Information',
    'Your Information',
    'Jurisdiction Review',
    'Secure Payment',
  ];

  const stepSubtitles = [
    'Enter the detained person\'s details',
    'Tell us who is filing this petition',
    'Review your filing court and confirm',
    'Complete payment to file your petition',
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-10 shadow-sm">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1">
            ← Back
          </Link>
          <div>
            <span className="text-lg font-black text-red-700">HABEAS</span>
            <span className="text-lg font-black text-gray-900">NOW</span>
          </div>
          <div className="text-xs text-gray-500 text-right">
            Step {step + 1} of {STEPS.length}
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        <StepIndicator current={step} />

        {/* Step header */}
        <div className="mb-8 text-center">
          <h1 className="text-2xl md:text-3xl font-black text-gray-900">
            {stepTitles[step]}
          </h1>
          <p className="text-gray-500 mt-2">{stepSubtitles[step]}</p>
        </div>

        {/* Step content */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 md:p-8">
          {stepContent[step]}
        </div>

        {/* Navigation */}
        {step < 3 && (
          <div className="flex gap-3 mt-6">
            {step > 0 && (
              <button onClick={() => setStep((s) => s - 1)} className="btn-secondary flex-1">
                ← Back
              </button>
            )}
            <button onClick={next} className="btn-primary flex-1">
              {step === 2 ? 'Proceed to Payment →' : 'Continue →'}
            </button>
          </div>
        )}

        {/* Disclaimer */}
        <p className="text-xs text-gray-400 text-center mt-6 leading-relaxed">
          This service prepares petition documents only. It does not constitute legal advice.
          Consult a licensed immigration attorney. Filing does not guarantee any specific outcome.
        </p>
      </main>
    </div>
  );
}
