import React, { useState, useEffect } from "react";
import {
  Wallet, ArrowUpCircle, ArrowDownCircle,
  RefreshCw, Clock, CheckCircle, Plus
} from "lucide-react";
import { walletAPI } from "../api";

export default function WalletPage({ user, setCurrentPage }) {
  const [balance,   setBalance]   = useState(null);
  const [history,   setHistory]   = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [topupMode, setTopupMode] = useState(false);
  const [amount,    setAmount]    = useState("");
  const [msg,       setMsg]       = useState("");

const load = async () => {
  setLoading(true);
  try {
    const [balRes, histRes] = await Promise.all([
      walletAPI.getBalance(),
      walletAPI.getHistory()
    ]);

    console.log("HISTORY RESPONSE:", histRes); // 🔍 debug

    // ✅ balance fix
    setBalance(balRes?.balance ?? 0);

    // ✅ IMPORTANT FIX (THIS SOLVES YOUR ERROR)
    const safeHistory = Array.isArray(histRes?.history)
      ? histRes.history
      : [];

    setHistory(safeHistory);
    // ✅ USE setMsg here
    setMsg("✅ Wallet loaded successfully!");
    

  } catch (e) {
    console.error(e);

    setMsg("❌ Failed to load wallet. Please try again.");
    setHistory([]);

    // ✅ prevent crash
    setHistory([]);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => { load(); }, []); 

  const quickAmounts = [50, 100, 200, 500, 1000];

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <RefreshCw className="animate-spin text-orange-500" size={40}/>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 py-8 px-4">
      <div className="max-w-xl mx-auto">

        {/* Balance card */}
        <div className="bg-gradient-to-br from-orange-500 via-red-500 to-red-600 rounded-3xl p-8 mb-6 text-white shadow-2xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <Wallet size={24}/>
            </div>
            <div>
              <p className="text-orange-100 text-sm">Senior Wallet</p>
              <p className="font-bold">{user?.name}</p>
            </div>
          </div>
          <p className="text-orange-100 text-sm mb-1">Available Balance</p>
          <p className="text-5xl font-bold mb-6">
            ₹{balance !== null ? Number(balance).toFixed(2) : "—"}
          </p>
          <div className="flex gap-3">
            <button onClick={() => setTopupMode(!topupMode)}
              className="flex-1 bg-white/20 hover:bg-white/30 text-white py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 border border-white/30">
              <Plus size={16}/> Add Money
            </button>
            <button onClick={load}
              className="flex-1 bg-white/20 hover:bg-white/30 text-white py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 border border-white/30">
              <RefreshCw size={16}/> Refresh
            </button>
          </div>
        </div>

        {/* Top-up section */}
        {topupMode && (
          <div className="bg-white rounded-3xl shadow-xl p-6 mb-6 border border-orange-100">
            <h3 className="font-bold text-gray-900 mb-1">Add Money to Wallet</h3>
            <p className="text-gray-400 text-xs mb-4">
              💡 Tip: Family members bhi aapke wallet mein paise add kar sakte hain "Family Dashboard" se
            </p>
            <div className="flex gap-2 flex-wrap mb-4">
              {quickAmounts.map(a => (
                <button key={a} onClick={() => setAmount(String(a))}
                  className={`px-4 py-2 rounded-xl text-sm font-bold border-2 transition-all ${
                    amount === String(a)
                      ? "border-orange-500 bg-orange-50 text-orange-600"
                      : "border-gray-200 text-gray-500 hover:border-orange-300"
                  }`}>
                  ₹{a}
                </button>
              ))}
            </div>
            <input type="number" placeholder="Custom amount..." value={amount}
              onChange={e => setAmount(e.target.value)}
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-2xl font-bold text-center focus:border-orange-500 focus:outline-none mb-4"/>
            {msg && (
              <p className={`text-sm font-semibold text-center mb-3 ${msg.startsWith("✅") ? "text-green-600" : "text-red-500"}`}>
                {msg}
              </p>
            )}
            <p className="text-xs text-amber-600 bg-amber-50 rounded-xl px-3 py-2 mb-4 text-center">
              ℹ️ Direct top-up sirf family members kar sakte hain. Apni family ko "Family Dashboard" link share karein.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setTopupMode(false)}
                className="flex-1 border-2 border-gray-200 text-gray-600 py-3 rounded-2xl font-semibold">
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Transaction history */}
        <div className="bg-white rounded-3xl shadow-xl p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-bold text-gray-900">Transaction History</h3>
            <span className="text-xs text-gray-400">{history.length} transactions</span>
          </div>

          {history.length === 0 ? (
            <div className="text-center py-10">
              <Wallet className="text-gray-200 mx-auto mb-3" size={48}/>
              <p className="text-gray-400 text-sm">Koi transaction nahi abhi tak</p>
              <p className="text-gray-300 text-xs mt-1">Family member se wallet top-up karwayein</p>
            </div>
          ) : (
            <div className="space-y-3">
              {history.map((tx, i) => (
                <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 border border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      tx.type === "topup"  ? "bg-green-100" :
                      tx.type === "refund" ? "bg-blue-100"  : "bg-red-100"
                    }`}>
                      {tx.type === "topup"  ? <ArrowUpCircle  className="text-green-600" size={20}/> :
                       tx.type === "refund" ? <CheckCircle    className="text-blue-600"  size={20}/> :
                                              <ArrowDownCircle className="text-red-600"  size={20}/>}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{tx.description}</p>
                      <p className="text-xs text-gray-400 flex items-center gap-1">
                        <Clock size={10}/>
                        {new Date(tx.created_at || tx.date).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })}
                        {tx.topped_by_name && <span className="ml-1 text-blue-500">by {tx.topped_by_name}</span>}
                      </p>
                    </div>
                  </div>
                  <div className={`text-sm font-bold ${
                    tx.type === "topup" || tx.type === "refund" ? "text-green-600" : "text-red-600"
                  }`}>
                    {tx.type === "debit" ? "−" : "+"}₹{Number(tx.amount).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* How it works */}
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 mt-5">
          <h4 className="font-bold text-blue-800 text-sm mb-3">💳 Senior Wallet kaise kaam karta hai?</h4>
          <div className="space-y-2 text-xs text-blue-700">
            <p>1. 👨‍👩‍👧 Family member "Family Dashboard" se aapke wallet mein paise add karta hai</p>
            <p>2. 🚗 Aap ride complete karne ke baad "Pay from Wallet" choose karein</p>
            <p>3. ✅ Paisa automatically katega — cash ya card ki zaroorat nahi!</p>
          </div>
        </div>

        <button onClick={() => setCurrentPage("dashboard")}
          className="w-full mt-5 py-4 border-2 border-orange-300 text-orange-600 rounded-2xl font-bold hover:bg-orange-50">
          ← Back to Dashboard
        </button>
      </div>
    </div>
  );
}
