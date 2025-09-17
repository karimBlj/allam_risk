import React, { useState, useCallback } from 'react';
import { Sword, Shield, Dices, Users, History, RotateCcw } from 'lucide-react';

interface BattleResult {
  attackerLosses: number;
  defenderLosses: number;
  attackerDice: number[];
  defenderDice: number[];
  timestamp: string;
}

function App() {
  const [attackerTroops, setAttackerTroops] = useState<number>(10);
  const [defenderTroops, setDefenderTroops] = useState<number>(8);
  const [battleHistory, setBattleHistory] = useState<BattleResult[]>([]);
  const [isRolling, setIsRolling] = useState<boolean>(false);
  const [lastBattle, setLastBattle] = useState<BattleResult | null>(null);

  const rollDice = (count: number): number[] => {
    return Array.from({ length: count }, () => Math.floor(Math.random() * 6) + 1);
  };

  const resolveBattle = useCallback(() => {
    if (attackerTroops < 1 || defenderTroops < 1) return;
    
    setIsRolling(true);
    
    // Simulate dice rolling delay
    setTimeout(() => {
      // Determine number of dice each side rolls (Risk rules)
      const attackerDiceCount = Math.min(5, attackerTroops);
      const defenderDiceCount = Math.min(5, defenderTroops);
      
      const attackerDice = rollDice(attackerDiceCount).sort((a, b) => b - a);
      const defenderDice = rollDice(defenderDiceCount).sort((a, b) => b - a);
      
      let attackerLosses = 0;
      let defenderLosses = 0;
      
      // Compare dice (highest vs highest, then second highest vs second highest)
      for (let i = 0; i < Math.min(attackerDice.length, defenderDice.length); i++) {
        if (attackerDice[i] === defenderDice[i]) {
          if (defenderTroops - defenderLosses > 1)
          {
            defenderLosses++;
          }
          attackerLosses++;
        }
        else {
          if (attackerDice[i] > defenderDice[i]) {
            defenderLosses++;
          } else {
            attackerLosses++;
          }
        }
      }
      
      const result: BattleResult = {
        attackerLosses,
        defenderLosses,
        attackerDice,
        defenderDice,
        timestamp: new Date().toLocaleTimeString()
      };
      
      setAttackerTroops(prev => Math.max(0, prev - attackerLosses));
      setDefenderTroops(prev => Math.max(0, prev - defenderLosses));
      setBattleHistory(prev => [result, ...prev.slice(0, 4)]);
      setLastBattle(result);
      setIsRolling(false);
    }, 1000);
  }, [attackerTroops, defenderTroops]);

  const resetBattle = () => {
    setAttackerTroops(10);
    setDefenderTroops(8);
    setBattleHistory([]);
    setLastBattle(null);
  };

  const DiceDisplay = ({ dice, color }: { dice: number[]; color: string }) => (
    <div className="flex gap-2 justify-center">
      {dice.map((value, index) => (
        <div
          key={index}
          className={`w-12 h-12 ${color} rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-md transform transition-transform duration-300 ${
            isRolling ? 'animate-bounce' : 'hover:scale-110'
          }`}
        >
          {isRolling ? '?' : value}
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2 flex items-center justify-center gap-3">
            <Sword className="text-red-400" size={36} />
            Risk Battle Simulator
            <Shield className="text-blue-400" size={36} />
          </h1>
          <p className="text-slate-300 text-lg">Command your armies and dominate the battlefield</p>
        </div>

        {/* Main Battle Interface */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {/* Attacker Side */}
          <div className="bg-gradient-to-br from-red-600 to-red-800 rounded-2xl p-6 shadow-2xl border border-red-500/20">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-white mb-2 flex items-center justify-center gap-2">
                <Sword size={24} />
                Attacker
              </h2>
              <div className="bg-red-500/30 rounded-lg p-4">
                <div className="text-3xl font-bold text-white mb-2">{attackerTroops}</div>
                <div className="text-red-100 text-sm">Troops Remaining</div>
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-red-100 text-sm font-medium mb-2">
                  Army Size
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={attackerTroops}
                  onChange={(e) => setAttackerTroops(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full px-3 py-2 bg-red-700/50 border border-red-500 rounded-lg text-white placeholder-red-200 focus:ring-2 focus:ring-red-400 focus:border-transparent"
                  disabled={isRolling}
                />
              </div>
              
              {lastBattle && (
                <div className="bg-red-500/20 rounded-lg p-3">
                  <div className="text-red-100 text-sm font-medium mb-2">Last Roll:</div>
                  <DiceDisplay dice={lastBattle.attackerDice} color="bg-red-600" />
                  {lastBattle.attackerLosses > 0 && (
                    <div className="text-red-200 text-sm mt-2 text-center">
                      -{lastBattle.attackerLosses} troops
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Battle Controls */}
          <div className="flex flex-col justify-center items-center space-y-6 bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
            <button
              onClick={resolveBattle}
              disabled={isRolling || attackerTroops < 1 || defenderTroops < 1}
              className="group relative bg-gradient-to-r from-yellow-500 to-orange-600 hover:from-yellow-400 hover:to-orange-500 disabled:from-gray-600 disabled:to-gray-700 text-white font-bold py-4 px-8 rounded-xl shadow-2xl transition-all duration-300 transform hover:scale-105 disabled:scale-100 disabled:cursor-not-allowed"
            >
              <div className="flex items-center gap-3">
                <Dices className={`${isRolling ? 'animate-spin' : ''}`} size={24} />
                {isRolling ? 'Rolling Dice...' : 'BATTLE!'}
              </div>
              {!isRolling && (
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-xl opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
              )}
            </button>
            
            <button
              onClick={resetBattle}
              className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors duration-200 px-4 py-2 rounded-lg hover:bg-slate-700/50"
            >
              <RotateCcw size={16} />
              Reset Battle
            </button>
            
            {(attackerTroops === 0 || defenderTroops === 0) && (
              <div className="text-center p-4 bg-yellow-500/20 rounded-lg border border-yellow-500/30">
                <div className="text-yellow-200 font-bold text-lg">
                  {attackerTroops === 0 ? '🛡️ Defender Wins!' : '⚔️ Attacker Wins!'}
                </div>
                <div className="text-yellow-300 text-sm mt-1">
                  The battle has ended!
                </div>
              </div>
            )}
          </div>

          {/* Defender Side */}
          <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-6 shadow-2xl border border-blue-500/20">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-white mb-2 flex items-center justify-center gap-2">
                <Shield size={24} />
                Defender
              </h2>
              <div className="bg-blue-500/30 rounded-lg p-4">
                <div className="text-3xl font-bold text-white mb-2">{defenderTroops}</div>
                <div className="text-blue-100 text-sm">Troops Remaining</div>
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-blue-100 text-sm font-medium mb-2">
                  Army Size
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={defenderTroops}
                  onChange={(e) => setDefenderTroops(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full px-3 py-2 bg-blue-700/50 border border-blue-500 rounded-lg text-white placeholder-blue-200 focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                  disabled={isRolling}
                />
              </div>
              
              {lastBattle && (
                <div className="bg-blue-500/20 rounded-lg p-3">
                  <div className="text-blue-100 text-sm font-medium mb-2">Last Roll:</div>
                  <DiceDisplay dice={lastBattle.defenderDice} color="bg-blue-600" />
                  {lastBattle.defenderLosses > 0 && (
                    <div className="text-blue-200 text-sm mt-2 text-center">
                      -{lastBattle.defenderLosses} troops
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Battle History */}
        {battleHistory.length > 0 && (
          <div className="bg-slate-800/70 rounded-2xl p-6 border border-slate-700">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <History size={20} />
              Battle History
            </h3>
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {battleHistory.map((battle, index) => (
                <div key={index} className="bg-slate-700/50 rounded-lg p-3 flex items-center justify-between text-sm">
                  <div className="flex items-center gap-4">
                    <span className="text-slate-400">{battle.timestamp}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-red-300">A: {battle.attackerDice.join(', ')}</span>
                      <span className="text-slate-500">vs</span>
                      <span className="text-blue-300">D: {battle.defenderDice.join(', ')}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    {battle.attackerLosses > 0 && (
                      <span className="text-red-400">-{battle.attackerLosses}A</span>
                    )}
                    {battle.defenderLosses > 0 && (
                      <span className="text-blue-400">-{battle.defenderLosses}D</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Rules Section */}
        <div className="mt-8 bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
          <h3 className="text-lg font-bold text-white mb-3">Battle Rules</h3>
          <div className="text-slate-300 space-y-2 text-sm">
            <p>• Attacker rolls up to 3 dice (limited by army size), Defender rolls up to 2 dice</p>
            <p>• Dice are compared highest to highest, then second highest to second highest</p>
            <p>• Attacker must roll higher than Defender to win each comparison (ties go to Defender)</p>
            <p>• Each lost comparison results in one troop casualty</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;