import { useState, useEffect } from 'react';
import { Connection, PublicKey, clusterApiUrl } from '@solana/web3.js';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Program, Provider, web3, utils } from '@project-serum/anchor';
import dynamic from 'next/dynamic';

// Dynamically import WalletMultiButton to avoid SSR issues
const WalletMultiButtonDynamic = dynamic(
  () => import('@solana/wallet-adapter-react-ui').then(mod => mod.WalletMultiButton),
  { ssr: false }
);

// Placeholder for our program ID
const PROGRAM_ID = 'Fg6PaFpoGXkYsidMpWTK6W2BeZ7FEfcYkg476zPFsLnS';

export default function Home() {
  const [connection, setConnection] = useState(null);
  const [stakedNFTs, setStakedNFTs] = useState([]);
  const [userNFTs, setUserNFTs] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  
  const { publicKey, signTransaction, connected } = useWallet();

  useEffect(() => {
    setConnection(new Connection(clusterApiUrl('devnet'), 'confirmed'));
  }, []);

  // Mock function to get user NFTs
  const getUserNFTs = async () => {
    if (!publicKey) return [];
    
    // In a real implementation, this would fetch NFTs from the user's wallet
    return [
      { mint: 'ABC123...', name: 'CyberPunk #1', image: '/nft-placeholder.jpg', attributes: { trait1: 'rare', trait2: 'epic' } },
      { mint: 'DEF456...', name: 'Solana Monkey #42', image: '/nft-placeholder.jpg', attributes: { trait1: 'common', trait2: 'uncommon' } },
      { mint: 'GHI789...', name: 'Metaverse Hero #7', image: '/nft-placeholder.jpg', attributes: { trait1: 'legendary', trait2: 'mythic' } }
    ];
  };

  // Mock function to stake NFT
  const stakeNFT = async (nftMint) => {
    if (!connected || !publicKey) {
      alert('Please connect your wallet first');
      return;
    }
    
    setIsLoading(true);
    
    try {
      // In a real implementation, this would interact with our smart contract
      console.log(`Staking NFT: ${nftMint}`);
      
      // Simulate transaction
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      alert(`Successfully staked NFT: ${nftMint}`);
      setUserNFTs(prev => prev.filter(nft => nft.mint !== nftMint));
      setStakedNFTs(prev => [...prev, { ...userNFTs.find(nft => nft.mint === nftMint), stakeTime: Date.now() }]);
    } catch (error) {
      console.error('Error staking NFT:', error);
      alert('Failed to stake NFT');
    } finally {
      setIsLoading(false);
    }
  };

  // Mock function to unstake NFT
  const unstakeNFT = async (nftMint) => {
    if (!connected || !publicKey) {
      alert('Please connect your wallet first');
      return;
    }
    
    setIsLoading(true);
    
    try {
      // In a real implementation, this would interact with our smart contract
      console.log(`Unstaking NFT: ${nftMint}`);
      
      // Simulate transaction
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      alert(`Successfully unstaked NFT: ${nftMint}`);
      setStakedNFTs(prev => prev.filter(nft => nft.mint !== nftMint));
      setUserNFTs(prev => [...prev, stakedNFTs.find(nft => nft.mint === nftMint)]);
    } catch (error) {
      console.error('Error unstaking NFT:', error);
      alert('Failed to unstake NFT');
    } finally {
      setIsLoading(false);
    }
  };

  // Mock function for AI analysis
  const analyzeNFTs = async () => {
    if (!connected || !publicKey) {
      alert('Please connect your wallet first');
      return;
    }
    
    setIsLoading(true);
    
    try {
      // Simulate AI analysis
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock AI analysis result
      const mockAnalysis = {
        totalValue: '$12,500',
        avgRarity: 'Epic',
        potentialRewards: '$850/day',
        recommendations: [
          'Stake rare NFTs for maximum rewards',
          'Consider unstaking low-performing assets'
        ]
      };
      
      setAiAnalysis(mockAnalysis);
    } catch (error) {
      console.error('Error analyzing NFTs:', error);
      alert('Failed to analyze NFTs');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (connected && publicKey) {
      getUserNFTs().then(setUserNFTs);
    }
  }, [connected, publicKey]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800">
      {/* Header */}
      <header className="bg-black/30 backdrop-blur-md border-b border-white/10">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-white">AI NFT Staking</h1>
          <div className="flex items-center space-x-4">
            <WalletMultiButtonDynamic />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {!connected ? (
          <div className="flex flex-col items-center justify-center h-[60vh]">
            <h2 className="text-3xl font-bold text-white mb-4">Connect Your Wallet to Begin</h2>
            <p className="text-gray-300 mb-8">Connect your Solana wallet to stake NFTs and earn AI-powered rewards</p>
            <WalletMultiButtonDynamic className="h-12 px-6 text-lg" />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Panel - User NFTs */}
            <div className="lg:col-span-2">
              <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-white">Your NFTs</h2>
                  <button 
                    onClick={analyzeNFTs}
                    disabled={isLoading}
                    className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white px-4 py-2 rounded-lg transition-all duration-300 disabled:opacity-50"
                  >
                    AI Analyze
                  </button>
                </div>
                
                {isLoading ? (
                  <div className="flex justify-center items-center h-40">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {userNFTs.map((nft, index) => (
                      <div key={index} className="bg-white/5 rounded-lg overflow-hidden border border-white/10">
                        <div className="h-40 bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                          <img src={nft.image} alt={nft.name} className="w-32 h-32 object-contain" />
                        </div>
                        <div className="p-4">
                          <h3 className="font-semibold text-white">{nft.name}</h3>
                          <div className="mt-2 flex flex-wrap gap-1">
                            {Object.entries(nft.attributes).map(([key, value]) => (
                              <span key={key} className="bg-purple-600/50 text-xs px-2 py-1 rounded text-white">
                                {key}: {value}
                              </span>
                            ))}
                          </div>
                          <button 
                            onClick={() => stakeNFT(nft.mint)}
                            className="mt-3 w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg transition-colors"
                          >
                            Stake
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              {/* Staked NFTs */}
              <div className="mt-8 bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
                <h2 className="text-xl font-bold text-white mb-6">Staked NFTs</h2>
                
                {isLoading ? (
                  <div className="flex justify-center items-center h-40">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
                  </div>
                ) : stakedNFTs.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {stakedNFTs.map((nft, index) => (
                      <div key={index} className="bg-white/5 rounded-lg overflow-hidden border border-white/10">
                        <div className="h-40 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center">
                          <img src={nft.image} alt={nft.name} className="w-32 h-32 object-contain" />
                        </div>
                        <div className="p-4">
                          <h3 className="font-semibold text-white">{nft.name}</h3>
                          <p className="text-sm text-gray-300 mt-1">Staked: {new Date(nft.stakeTime).toLocaleDateString()}</p>
                          <button 
                            onClick={() => unstakeNFT(nft.mint)}
                            className="mt-3 w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg transition-colors"
                          >
                            Unstake
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 text-center py-8">No NFTs currently staked</p>
                )}
              </div>
            </div>
            
            {/* Right Panel - AI Analysis */}
            <div>
              <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 sticky top-4">
                <h2 className="text-xl font-bold text-white mb-6">AI Analytics Dashboard</h2>
                
                {aiAnalysis ? (
                  <div className="space-y-4">
                    <div className="bg-white/5 p-4 rounded-lg">
                      <h3 className="text-sm text-gray-400">Portfolio Value</h3>
                      <p className="text-2xl font-bold text-white">{aiAnalysis.totalValue}</p>
                    </div>
                    
                    <div className="bg-white/5 p-4 rounded-lg">
                      <h3 className="text-sm text-gray-400">Avg. Rarity</h3>
                      <p className="text-2xl font-bold text-white">{aiAnalysis.avgRarity}</p>
                    </div>
                    
                    <div className="bg-white/5 p-4 rounded-lg">
                      <h3 className="text-sm text-gray-400">Potential Rewards</h3>
                      <p className="text-2xl font-bold text-white">{aiAnalysis.potentialRewards}</p>
                    </div>
                    
                    <div className="bg-white/5 p-4 rounded-lg">
                      <h3 className="text-lg font-semibold text-white mb-2">Recommendations</h3>
                      <ul className="space-y-2">
                        {aiAnalysis.recommendations.map((rec, idx) => (
                          <li key={idx} className="flex items-start">
                            <span className="text-cyan-400 mr-2">•</span>
                            <span className="text-gray-300">{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-400 mb-4">Connect your wallet and click "AI Analyze" to get insights</p>
                    <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 p-4 rounded-lg">
                      <p className="text-sm text-gray-300">Our AI analyzes NFT traits to optimize your staking strategy</p>
                    </div>
                  </div>
                )}
              </div>
              
              {/* Stats */}
              <div className="mt-6 bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
                <h2 className="text-xl font-bold text-white mb-4">Network Stats</h2>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Total Staked NFTs</span>
                    <span className="text-white">1,248</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Total Value Locked</span>
                    <span className="text-white">$2.4M</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Avg. APY</span>
                    <span className="text-white">142%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Active Users</span>
                    <span className="text-white">387</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
      
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        body {
          font-family: 'Inter', sans-serif;
          background-color: #0f0f23;
        }
        .wallet-adapter-button {
          background: linear-gradient(90deg, #8b5cf6, #ec4899) !important;
          border-radius: 8px !important;
          padding: 8px 16px !important;
        }
      `}</style>
    </div>
  );
}