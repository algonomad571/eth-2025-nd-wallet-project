import { Route, Routes } from "react-router-dom";
import {
  useWeb3AuthConnect,
  useWeb3AuthDisconnect,
  useWeb3AuthUser,
} from "@web3auth/modal/react";
// IMP START - Blockchain Calls
import { useAccount, useChainId, useSwitchChain } from "wagmi";
import { SendTransaction } from "../components/sendTransaction";
import { Balance } from "../components/getBalance";
import { Header } from "../components/Header";
import PotHome from "./zero-risk-pot-pages/pot-home";
import SafeTransfer from "./payment/safe-transfer";
// IMP END - Blockchain Calls

function App() {
  // IMP START - Login
  const {
    connect,
    isConnected,
    connectorName,
    loading: connectLoading,
    error: connectError,
  } = useWeb3AuthConnect();
  // IMP END - Login
  // IMP START - Logout
  const {
    disconnect,
    loading: disconnectLoading,
    error: disconnectError,
  } = useWeb3AuthDisconnect();
  // IMP END - Logout
  const { userInfo } = useWeb3AuthUser();
  // IMP START - Blockchain Calls
  const { address } = useAccount();
  const chainId = useChainId();
  const { chains } = useSwitchChain();
  const currentChain = chains.find(
    (chain: { id: number; name: string }) => chain.id === chainId
  );
  // IMP END - Blockchain Calls

  const loggedInView = (
    <div className="grid gap-6 max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8 hover:shadow-xl transition-all duration-300">
        <h2 className="text-2xl font-semibold text-slate-800 mb-6">Account Information</h2>
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-600">Network:</label>
            <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl hover:border-blue-300 transition-colors">
              <span className="font-mono text-sm text-slate-800 break-all">
                {currentChain?.name || "Unknown Network"}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-600">Chain ID:</label>
            <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl hover:border-blue-300 transition-colors">
              <span className="font-mono text-sm text-slate-800 break-all">{chainId || "Unknown"}</span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-600">Wallet Address:</label>
            <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl hover:border-blue-300 transition-colors">
              <span className="font-mono text-sm text-slate-800 break-all flex-1">{address}</span>
              <button
                className="flex items-center justify-center w-8 h-8 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                onClick={() => navigator.clipboard.writeText(address || "")}
                title="Copy address"
              >
                📋
              </button>
            </div>
          </div>
          <div className="pt-4 border-t border-slate-200">
            <Balance />
          </div>
        </div>
      </div>

      {/* IMP START - Blockchain Calls */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8 hover:shadow-xl transition-all duration-300">
        <SendTransaction />
      </div>

      {/* IMP END - Blockchain Calls */}
    </div>
  );

  const unloggedInView = (
    // IMP START - Login
    <div className="grid gap-6 max-w-md mx-auto">
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8 text-center hover:shadow-xl transition-all duration-300">
        <h2 className="text-2xl font-semibold text-slate-800 mb-4">🔗 Connect Your Wallet</h2>
        <p className="text-slate-600 mb-6">
          Connect your Web3 wallet to start interacting with the blockchain
        </p>
        <button 
          onClick={() => connect()} 
          className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white font-semibold py-4 px-8 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg hover:-translate-y-0.5"
        >
          Connect Wallet
        </button>
        {connectLoading && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-blue-700">
            Connecting...
          </div>
        )}
        {connectError && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {connectError.message}
          </div>
        )}
      </div>
    </div>
    // IMP END - Login
  );

  return (
    <Routes>
      <Route
        path="/"
        element={
          <>
            {isConnected && <Header />}
            <div className={`min-h-screen bg-gradient-to-br from-blue-50 via-white to-slate-50 ${isConnected ? 'pt-20' : 'pt-8'}`}>
              <div className="max-w-6xl mx-auto px-4 py-12">
                <h1 className="text-center text-4xl md:text-5xl font-bold mb-12 leading-tight">
                  <a
                    target="_blank"
                    href="https://web3auth.io/docs/sdk/pnp/web/modal"
                    rel="noreferrer"
                    className="text-blue-600 hover:text-blue-700 transition-colors"
                  >
                    Web3Auth{" "}
                  </a>
                  <span className="text-slate-800">& React Modal Quick Start</span>
                </h1>

                {isConnected ? loggedInView : unloggedInView}
              </div>
            </div>
          </>
        }
      />
      <Route path="/pot-home" element={<PotHome />} />
      <Route path="/safe-transfer" element={<SafeTransfer />} />
    </Routes>
  );
}

export default App;
