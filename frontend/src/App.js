import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import { AuthClient } from '@dfinity/auth-client';
import { Principal } from '@dfinity/principal';

// Components
import Header from './components/Header';

// Pages
import Home from './pages/Home';
import Wallet from './pages/Wallet';
import Transfer from './pages/Transfer';
import Explorer from './pages/Explorer';
import Balance from './pages/Balance';
import About from './pages/About';

// ICP canister interface (for future use when DFX is set up)
// const createActor = (canisterId, options) => {
//   const agent = options.agent;
//   return {
//     getBalance: async (principal) => {
//       try {
//         const response = await agent.call(canisterId, {
//           methodName: 'getBalance',
//           args: [principal],
//         });
//         return response;
//       } catch (error) {
//         console.error('Error getting balance:', error);
//         return 1000;
//       }
//     },
//     transfer: async (to, amount) => {
//       try {
//         const response = await agent.call(canisterId, {
//           methodName: 'transfer',
//           args: [Principal.fromText(to), Number(amount)],
//         });
//         return response;
//       } catch (error) {
//         console.error('Error transferring:', error);
//         throw error;
//       }
//     },
//     mint: async (amount) => {
//       try {
//         const response = await agent.call(canisterId, {
//           methodName: 'mint',
//           args: [Number(amount)],
//         });
//         return response;
//       } catch (error) {
//         console.error('Error minting:', error);
//         throw error;
//       }
//     }
//   };
// };

function App() {
  const [authClient, setAuthClient] = useState(null);
  const [actor, setActor] = useState(null);
  const [principal, setPrincipal] = useState('');
  const [balance, setBalance] = useState('1000');
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [transactionHistory, setTransactionHistory] = useState([]);
  const [demoMode] = useState(true); // Demo mode - no setter needed currently
  const [transferMessage, setTransferMessage] = useState('');
  const [transferStatus, setTransferStatus] = useState(''); // 'success' or 'error'
  const [users, setUsers] = useState([
    { id: 'alice-edu-2024', name: 'Alice Johnson', balance: 2450, role: 'Student', joined: '2024-01-15' },
    { id: 'bob-teacher-2024', name: 'Bob Smith', balance: 1875, role: 'Teacher', joined: '2024-02-03' },
    { id: 'carol-research-2024', name: 'Carol Davis', balance: 3200, role: 'Researcher', joined: '2024-01-28' },
    { id: 'david-admin-2024', name: 'David Wilson', balance: 950, role: 'Admin', joined: '2024-02-10' },
    { id: 'emma-student-2024', name: 'Emma Brown', balance: 1650, role: 'Student', joined: '2024-02-14' },
    { id: 'frank-mentor-2024', name: 'Frank Miller', balance: 2800, role: 'Mentor', joined: '2024-01-20' },
    { id: 'grace-dev-2024', name: 'Grace Taylor', balance: 4100, role: 'Developer', joined: '2024-01-08' },
    { id: 'henry-analyst-2024', name: 'Henry Anderson', balance: 750, role: 'Analyst', joined: '2024-02-18' }
  ]);

  const initAuth = useCallback(async () => {
    try {
      const client = await AuthClient.create();
      setAuthClient(client);
      
      const isAuthenticated = await client.isAuthenticated();
      setIsAuthenticated(isAuthenticated);
      
      if (isAuthenticated) {
        const identity = client.getIdentity();
        const principal = identity.getPrincipal().toString();
        setPrincipal(principal);
        
        // In a real app, you would create an actor here with your canister ID
        // const agent = new HttpAgent({ identity });
        // const actor = createActor('your-canister-id', { agent });
        // setActor(actor);
        
        console.log('ICP Identity connected:', principal);
      }
    } catch (error) {
      console.error('Failed to initialize ICP auth:', error);
    }
  }, []);

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  const signIn = async () => {
    if (!authClient) return;
    
    try {
      await authClient.login({
        identityProvider: process.env.DFX_NETWORK === 'local' 
          ? `http://localhost:4943/?canisterId=${process.env.CANISTER_ID_INTERNET_IDENTITY}`
          : 'https://identity.ic0.app',
        onSuccess: () => {
          initAuth();
        },
      });
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const signOut = async () => {
    if (!authClient) return;
    
    await authClient.logout();
    setIsAuthenticated(false);
    setPrincipal('');
    setActor(null);
    setBalance('1000');
  };

  const handleDemoTransfer = async () => {
    // Clear previous messages
    setTransferMessage('');
    setTransferStatus('');
    
    if (!recipient || !amount) {
      setTransferMessage('Please enter recipient and amount');
      setTransferStatus('error');
      return;
    }
    
    const transferAmount = parseInt(amount);
    const currentBalance = parseInt(balance);
    
    if (transferAmount <= 0) {
      setTransferMessage('Amount must be greater than 0');
      setTransferStatus('error');
      return;
    }
    
    if (transferAmount > currentBalance) {
      setTransferMessage('❌ Not enough tokens!');
      setTransferStatus('error');
      return;
    }
    
    setLoading(true);
    
    // Simulate network delay
    setTimeout(() => {
      const newBalance = currentBalance - transferAmount;
      setBalance(newBalance.toString());
      
      // Update recipient's balance in users list
      setUsers(prevUsers => 
        prevUsers.map(user => 
          user.id === recipient 
            ? { ...user, balance: user.balance + transferAmount }
            : user
        )
      );
      
      // Add to transaction history
      const newTransaction = {
        id: Date.now(),
        type: 'transfer',
        to: recipient,
        amount: transferAmount,
        timestamp: new Date().toLocaleString()
      };
      setTransactionHistory(prev => [newTransaction, ...prev.slice(0, 4)]);
      
      setRecipient('');
      setAmount('');
      setLoading(false);
      setTransferMessage('✅ Transfer successful!');
      setTransferStatus('success');
      
      // Clear message after 5 seconds
      setTimeout(() => {
        setTransferMessage('');
        setTransferStatus('');
      }, 5000);
    }, 1500);
  };

  const handleTransfer = async () => {
    if (demoMode) {
      handleDemoTransfer();
      return;
    }
    
    if (!actor || !recipient || !amount) return;
    
    setLoading(true);
    try {
      await actor.transfer(recipient, parseInt(amount));
      
      // Refresh balance after transfer
      const newBalance = await actor.getBalance(Principal.fromText(principal));
      setBalance(newBalance.toString());
      setRecipient('');
      setAmount('');
      alert('Transfer successful!');
    } catch (error) {
      console.error('Transfer failed:', error);
      alert('Transfer failed: ' + error.message);
    }
    setLoading(false);
  };

  const mintTokens = async () => {
    const mintAmount = 500;
    
    if (demoMode) {
      const currentBalance = parseInt(balance);
      const newBalance = currentBalance + mintAmount;
      setBalance(newBalance.toString());
      
      const newTransaction = {
        id: Date.now(),
        type: 'mint',
        amount: mintAmount,
        timestamp: new Date().toLocaleString()
      };
      setTransactionHistory(prev => [newTransaction, ...prev.slice(0, 4)]);
      
      alert(`✅ Minted ${mintAmount} EDU tokens!\nNew Balance: ${newBalance} EDU`);
      return;
    }
    
    if (!actor) return;
    
    try {
      await actor.mint(mintAmount);
      
      // Refresh balance after minting
      const newBalance = await actor.getBalance(Principal.fromText(principal));
      setBalance(newBalance.toString());
      alert(`✅ Minted ${mintAmount} EDU tokens!`);
    } catch (error) {
      console.error('Minting failed:', error);
      alert('Minting failed: ' + error.message);
    }
  };

  return (
    <Router>
      <div className="App">
        <Header 
          isAuthenticated={isAuthenticated}
          principal={principal}
          onSignIn={signIn}
          onSignOut={signOut}
          authClient={authClient}
        />

        <main className="app-main">
          {!authClient ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Initializing EduCoin...</p>
            </div>
          ) : (
            <Routes>
              <Route 
                path="/" 
                element={
                  <Home 
                    isAuthenticated={isAuthenticated}
                    balance={balance}
                    transactionHistory={transactionHistory}
                  />
                } 
              />
              <Route 
                path="/wallet" 
                element={
                  <Wallet 
                    balance={balance}
                    transactionHistory={transactionHistory}
                    isAuthenticated={isAuthenticated}
                    principal={principal}
                    onMintTokens={mintTokens}
                  />
                } 
              />
              <Route 
                path="/transfer" 
                element={
                  <Transfer 
                    balance={balance}
                    users={users}
                    onTransfer={handleTransfer}
                    loading={loading}
                    transferMessage={transferMessage}
                    transferStatus={transferStatus}
                    recipient={recipient}
                    setRecipient={setRecipient}
                    amount={amount}
                    setAmount={setAmount}
                  />
                } 
              />
              <Route 
                path="/explorer" 
                element={
                  <Explorer 
                    users={users}
                    setRecipient={setRecipient}
                  />
                } 
              />
              <Route 
                path="/balance" 
                element={
                  <Balance 
                    users={users}
                  />
                } 
              />
              <Route 
                path="/about" 
                element={<About />} 
              />
            </Routes>
          )}
        </main>

        <footer className="app-footer">
          <div className="footer-content">
            <div className="footer-section">
              <h4>About EduCoin</h4>
              <p>EduCoin is an educational token built on Internet Computer Protocol to help students learn about blockchain technology and cryptocurrency.</p>
            </div>
            <div className="footer-section">
              <h4>Features</h4>
              <ul>
                <li>✅ Demo Mode for Learning</li>
                <li>🔐 ICP Identity Integration</li>
                <li>💸 Token Transfers</li>
                <li>🏭 Token Minting</li>
                <li>📊 Transaction History</li>
              </ul>
            </div>
            <div className="footer-section">
              <h4>Status</h4>
              <p className="status-indicator">
                {isAuthenticated ? (
                  <span className="status-connected">🟢 Connected to ICP</span>
                ) : (
                  <span className="status-demo">🟡 Demo Mode Active</span>
                )}
              </p>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2024 EduCoin - Educational Blockchain Learning Platform</p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
