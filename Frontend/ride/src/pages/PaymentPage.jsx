import React, { useState } from "react";
import { CheckCircle, CreditCard, Smartphone, Banknote, ChevronRight, Lock } from "lucide-react";

function PaymentPage({ amount, driver, destination, setCurrentPage, onPaymentDone }) {
  const [method, setMethod] = useState(null);
  const [upiId, setUpiId] = useState("");
  const [step, setStep] = useState("select"); // select | confirm | success

  const methods = [
    { id: "upi",  icon: <Smartphone size={28} className="text-purple-600" />, label: "UPI",          sub: "Google Pay, PhonePe, Paytm", color: "border-purple-200 bg-purple-50" },
    { id: "card", icon: <CreditCard size={28} className="text-blue-600" />,   label: "Debit/Credit Card", sub: "Visa, Mastercard, RuPay", color: "border-blue-200 bg-blue-50" },
    { id: "cash", icon: <Banknote size={28} className="text-green-600" />,     label: "Cash",         sub: "Pay driver directly",       color: "border-green-200 bg-green-50" },
  ];

  const handlePay = () => {
    if (method === "upi" && upiId.length < 5) return alert("Please enter valid UPI ID");
    setStep("confirm");
  };

  const handleConfirm = () => {
    setStep("success");
    setTimeout(() => {
      onPaymentDone?.();
    }, 2500);
  };

  if (step === "success") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl shadow-2xl p-12 text-center max-w-sm w-full">
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="text-green-500" size={60} />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Payment Done!</h2>
          <p className="text-gray-500 mb-4">₹{amount} paid successfully</p>
          <p className="text-sm text-gray-400">Redirecting...</p>
        </div>
      </div>
    );
  }

  if (step === "confirm") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-sm w-full">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Confirm Payment</h2>

          <div className="bg-orange-50 rounded-2xl p-5 mb-6 space-y-3">
            <div className="flex justify-between text-sm"><span className="text-gray-500">Ride Fare</span><span className="font-semibold">₹{amount}</span></div>
            <div className="flex justify-between text-sm"><span className="text-gray-500">Service Fee</span><span className="font-semibold">₹0</span></div>
            <div className="flex justify-between text-sm"><span className="text-gray-500">Destination</span><span className="font-semibold text-right max-w-[60%] truncate">{destination?.name?.split(",")[0]}</span></div>
            <div className="flex justify-between text-sm"><span className="text-gray-500">Driver</span><span className="font-semibold">{driver?.name}</span></div>
            <div className="border-t border-orange-200 pt-3 flex justify-between font-bold text-lg">
              <span>Total</span><span className="text-orange-600">₹{amount}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-500 mb-6 justify-center">
            <Lock size={14} /> Secured by 256-bit SSL encryption
          </div>

          <button onClick={handleConfirm} className="w-full py-4 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl transition-all mb-3">
            Pay ₹{amount}
          </button>
          <button onClick={() => setStep("select")} className="w-full py-3 border-2 border-gray-300 text-gray-600 rounded-2xl font-semibold hover:border-orange-400 transition-colors">
            Change Method
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 py-10 px-4">
      <div className="max-w-md mx-auto">

        {/* Amount */}
        <div className="bg-gradient-to-r from-orange-500 to-red-600 rounded-3xl p-8 text-white text-center mb-6 shadow-2xl">
          <p className="text-orange-100 text-sm mb-2">Amount to Pay</p>
          <p className="text-5xl font-bold">₹{amount}</p>
          <p className="text-orange-100 text-sm mt-2">{destination?.name?.split(",")[0]}</p>
        </div>

        {/* Payment Methods */}
        <div className="bg-white rounded-3xl shadow-xl p-6 mb-6 border border-orange-100">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Select Payment Method</h2>
          <div className="space-y-3">
            {methods.map((m) => (
              <div
                key={m.id}
                onClick={() => setMethod(m.id)}
                className={`flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                  method === m.id ? "border-orange-500 bg-orange-50 shadow-md" : `${m.color} hover:border-orange-300`
                }`}
              >
                <div className="flex-shrink-0">{m.icon}</div>
                <div className="flex-1">
                  <p className="font-bold text-gray-900">{m.label}</p>
                  <p className="text-xs text-gray-500">{m.sub}</p>
                </div>
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${method === m.id ? "border-orange-500 bg-orange-500" : "border-gray-300"}`}>
                  {method === m.id && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                </div>
              </div>
            ))}
          </div>

          {/* UPI ID input */}
          {method === "upi" && (
            <div className="mt-4">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Enter UPI ID</label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="yourname@upi"
                className="w-full border-2 border-gray-200 px-4 py-3 rounded-xl focus:border-orange-500 focus:outline-none text-sm"
              />
            </div>
          )}

          {method === "cash" && (
            <div className="mt-4 bg-green-50 border border-green-200 rounded-2xl p-4 text-sm text-green-800">
              💵 Pay <strong>₹{amount}</strong> directly to the driver after the ride.
            </div>
          )}
        </div>

        <button
          onClick={handlePay}
          disabled={!method}
          className={`w-full py-4 rounded-2xl font-bold text-lg shadow-lg transition-all flex items-center justify-center gap-2 ${
            method ? "bg-gradient-to-r from-orange-500 to-red-600 text-white hover:shadow-xl" : "bg-gray-300 text-gray-500 cursor-not-allowed"
          }`}
        >
          Proceed to Pay <ChevronRight size={22} />
        </button>
      </div>
    </div>
  );
}

export default PaymentPage;
